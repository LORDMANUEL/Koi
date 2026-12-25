package com.kin.wallpaper.next;
import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.*;
import org.json.JSONObject;
import javax.net.ssl.HttpsURLConnection;
import java.io.*;
import java.net.URL;
import java.security.*;
import java.util.*;

final class UpdateChecker{
    static final int CURRENT=63,MAX_MANIFEST=16384,MAX_APK=25*1024*1024;
    static final String PAGE=GitHubReleasePolicy.PAGE,MANIFEST=GitHubReleasePolicy.MANIFEST;
    static final String FILE_NAME="kin-verified-update.apk";
    static final class Release{
        final int code;final String name,url,hash;final long size;
        Release(int code,String name,String url,String hash,long size){this.code=code;this.name=name;this.url=url;this.hash=hash;this.size=size;}
        boolean installable(){return validDownload(url)&&hash.matches("[0-9a-f]{64}")&&size>0&&size<=MAX_APK;}
    }
    static boolean validDownload(String value){return GitHubReleasePolicy.initialApk(value);}
    static HttpsURLConnection connection(String url,boolean apk)throws IOException{
        if(!(apk?GitHubReleasePolicy.initialApk(url):GitHubReleasePolicy.initialManifest(url)))throw new IOException("invalid release URL");
        for(int redirects=0;;redirects++){
            if(!GitHubReleasePolicy.allowedHop(url,apk))throw new IOException("unexpected release redirect");
            HttpsURLConnection c=(HttpsURLConnection)new URL(url).openConnection();
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(3500);c.setReadTimeout(6000);c.setRequestMethod("GET");
            c.setRequestProperty("Accept-Encoding","identity");c.setRequestProperty("User-Agent","KIN-Android-Next/6.3");
            try{
                final int code=c.getResponseCode();
                if(code==200)return c;
                if(code!=301&&code!=302&&code!=303&&code!=307&&code!=308)throw new IOException("release HTTP "+code);
                String next=GitHubReleasePolicy.redirect(url,c.getHeaderField("Location"),apk,redirects);
                if(next==null)throw new IOException("redirect not allowed");
                url=next;
            }catch(IOException|RuntimeException ex){c.disconnect();throw ex;}
            c.disconnect();
        }
    }
    static Release parseManifest(String json)throws Exception{
        JSONObject a=new JSONObject(json).getJSONObject("android");
        Object codeValue=a.opt("versionCode"),nameValue=a.opt("versionName");
        if(!(codeValue instanceof Integer)||!(nameValue instanceof String))return null;
        int code=(Integer)codeValue;String name=(String)nameValue;
        if(code<=CURRENT||!name.matches("[0-9A-Za-z._-]{1,24}"))return null;
        Object sizeValue=a.has("sizeBytes")?a.opt("sizeBytes"):a.opt("size");
        long size=(sizeValue instanceof Integer||sizeValue instanceof Long)?((Number)sizeValue).longValue():0;
        if(a.has("sizeBytes")&&a.has("size")){
            Object other=a.opt("size");if(!(other instanceof Integer||other instanceof Long)||((Number)other).longValue()!=size)size=0;
        }
        Object url=a.opt("downloadUrl"),hash=a.opt("sha256");
        return new Release(code,name,url instanceof String?(String)url:"",hash instanceof String?(String)hash:"",size);
    }
    static Release check()throws Exception{
        HttpsURLConnection c=connection(MANIFEST,false);
        try {
            if(c.getResponseCode()!=200||c.getContentLength()>MAX_MANIFEST)return null;
            ByteArrayOutputStream result=new ByteArrayOutputStream();
            try(InputStream in=c.getInputStream()){
                byte[] b=new byte[4096];int n;
                while((n=in.read(b))!=-1){if(result.size()+n>MAX_MANIFEST)return null;result.write(b,0,n);}
            }
            return parseManifest(result.toString("UTF-8"));
        }finally{c.disconnect();}
    }
    static String hex(byte[] d){StringBuilder s=new StringBuilder(d.length*2);for(byte b:d)s.append(String.format(Locale.ROOT,"%02x",b&255));return s.toString();}
    static Set<String> signers(PackageInfo p)throws Exception{
        android.content.pm.Signature[] input;
        if(Build.VERSION.SDK_INT>=28)input=p.signingInfo==null?null:p.signingInfo.getApkContentsSigners();
        else input=p.signatures;
        if(input==null||input.length==0)throw new SecurityException("missing signer");
        Set<String> result=new HashSet<>();for(android.content.pm.Signature sig:input)result.add(hex(MessageDigest.getInstance("SHA-256").digest(sig.toByteArray())));return result;
    }
    static void verifyPackage(Activity activity,File file,Release release)throws Exception{
        PackageManager pm=activity.getPackageManager();int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
        PackageInfo candidate=pm.getPackageArchiveInfo(file.getAbsolutePath(),flags);
        PackageInfo installed=pm.getPackageInfo(activity.getPackageName(),flags);
        if(candidate==null||!activity.getPackageName().equals(candidate.packageName))throw new SecurityException("wrong package");
        long incoming=Build.VERSION.SDK_INT>=28?candidate.getLongVersionCode():candidate.versionCode;
        long current=Build.VERSION.SDK_INT>=28?installed.getLongVersionCode():installed.versionCode;
        if(incoming!=release.code||incoming<=current||!signers(candidate).equals(signers(installed)))throw new SecurityException("version or signer mismatch");
    }
    static File download(Activity activity,Release release)throws Exception{
        if(!release.installable())throw new SecurityException("incomplete manifest");
        File tmp=File.createTempFile("kin-update-",".apk",activity.getCacheDir());
        File ready=new File(activity.getCacheDir(),FILE_NAME);
        HttpsURLConnection c=connection(release.url,true);
        try{
            if(c.getResponseCode()!=200)throw new IOException("download refused");
            int sizeHeader=c.getContentLength();if(sizeHeader>=0&&sizeHeader!=release.size)throw new IOException("unexpected size");
            MessageDigest digest=MessageDigest.getInstance("SHA-256");long total=0;
            try(InputStream in=c.getInputStream();OutputStream out=new FileOutputStream(tmp)){
                byte[] b=new byte[32*1024];int n;
                while((n=in.read(b))!=-1){
                    total+=n;if(total>release.size||total>MAX_APK)throw new IOException("size limit");
                    digest.update(b,0,n);out.write(b,0,n);
                }
            }
            if(total!=release.size||!hex(digest.digest()).equals(release.hash))throw new SecurityException("hash mismatch");
            verifyPackage(activity,tmp,release);
            if(ready.exists()&&!ready.delete())throw new IOException("existing cache");
            if(!tmp.renameTo(ready))throw new IOException("cache not writable");
            return ready;
        }finally{c.disconnect();if(tmp.exists())tmp.delete();}
    }
    static void show(Activity activity,LinearLayout target){
        Thread check=new Thread(()->{
            final Release release;
            try{release=check();}catch(Exception unavailable){return;}
            if(release==null)return;
            activity.runOnUiThread(()->{
                if(activity.isFinishing()||activity.isDestroyed())return;
                TextView title=new TextView(activity);title.setTextColor(0xffe8c583);title.setTextSize(16);
                title.setText("Hay una actualización · KIN "+release.name);target.addView(title);
                Button page=new Button(activity);page.setAllCaps(false);page.setText("Ver versión en GitHub");target.addView(page);
                page.setOnClickListener(v->{try{activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(PAGE)));}catch(ActivityNotFoundException ignored){}});
                if(release.installable()){
                    Button get=new Button(activity);get.setAllCaps(false);get.setText("Descargar e instalar");target.addView(get);
                    get.setOnClickListener(v->{
                        if(Build.VERSION.SDK_INT>=26&&!activity.getPackageManager().canRequestPackageInstalls()){
                            new android.app.AlertDialog.Builder(activity).setTitle("Instalación de actualización")
                                .setMessage("Android requiere autorizar a KIN para iniciar el instalador. Después, regresá y tocá Descargar e instalar. Nada se instala sin tu confirmación.")
                                .setNegativeButton("Cancelar",null).setPositiveButton("Abrir ajustes",(d,x)->{
                                    try{activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));}catch(ActivityNotFoundException ignored){}
                                }).show();return;
                        }
                        get.setEnabled(false);get.setText("Descargando y verificando…");
                        new Thread(()->{
                            boolean verified=false;try{download(activity,release);verified=true;}catch(Exception bad){}
                            final boolean ok=verified;
                            activity.runOnUiThread(()->{
                                if(activity.isFinishing()||activity.isDestroyed())return;
                                get.setEnabled(true);get.setText("Descargar e instalar");
                                if(!ok){Toast.makeText(activity,"Archivo no verificado; no se instalará.",Toast.LENGTH_LONG).show();return;}
                                Uri apk=Uri.parse("content://"+activity.getPackageName()+".updates/verified.apk");
                                Intent installer=new Intent(Intent.ACTION_VIEW).setDataAndType(apk,"application/vnd.android.package-archive");
                                installer.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                installer.setClipData(ClipData.newRawUri("KIN APK",apk));
                                try{activity.startActivity(installer);}catch(ActivityNotFoundException|SecurityException blocked){Toast.makeText(activity,"No se pudo abrir el instalador. Usá GitHub Releases.",Toast.LENGTH_LONG).show();}
                            });
                        },"KIN-update-download").start();
                    });
                }
            });
        },"KIN-update-check");check.start();
    }
}
