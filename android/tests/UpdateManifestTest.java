package com.kin.wallpaper.next;
public class UpdateManifestTest {
 static int count;
 static void check(boolean value,String label){count++;if(!value)throw new AssertionError(label);}
 static String h="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
 static String good=GitHubReleasePolicy.REPO+"/releases/download/v6.4/KIN-6.4.apk";
 static String manifest=GitHubReleasePolicy.MANIFEST;
 static String tagged=GitHubReleasePolicy.REPO+"/releases/download/v6.4/updates.json";
 static String cdn="https://release-assets.githubusercontent.com/github-production-release-asset/1234/abc-def?sig=example&expires=123";
 static String objects="https://objects.githubusercontent.com/github-production-release-asset-2e65be/1234/abc-def?sig=example";
 static String json(String code,String name,String url,String hash,String size,String other){
   return "{\"android\":{\"versionCode\":"+code+",\"versionName\":\""+name+"\",\"downloadUrl\":\""+url+"\",\"sha256\":\""+hash+"\",\"sizeBytes\":"+size+other+"},\"windows\":{\"versionCode\":99}}";
 }
 static UpdateChecker.Release release(String url,String hash,String size,String other)throws Exception{return UpdateChecker.parseManifest(json("64","6.4",url,hash,size,other));}
 public static void main(String[] args)throws Exception{
   check(release(good,h,"2000000",",\"size\":2000000").installable(),"valid manifest");
   check(release(good,h,"2000000","").installable(),"sizeBytes only");
   check(UpdateChecker.parseManifest(json("63","6.3",good,h,"1",""))==null,"no update");
   check(UpdateChecker.parseManifest(json("62","6.2",good,h,"1",""))==null,"downgrade");
   check(UpdateChecker.parseManifest(json("\"64\"","6.4",good,h,"1",""))==null,"strict version type");
   check(UpdateChecker.parseManifest(json("64","<bad>",good,h,"1",""))==null,"unsafe version name");
   check(!release(good,h,"2000000",",\"size\":2000001").installable(),"size mismatch");
   check(!release(good,h,"\"2000000\"","").installable(),"strict size type");
   check(!release(good,h,"0","").installable(),"zero size");
   check(!release(good,h,"26214401","").installable(),"max size");
   check(!release(good,"bad","1","").installable(),"invalid SHA");
   check(!release(good,h.toUpperCase(),"1","").installable(),"uppercase SHA rejected");
   check(!release(good.replace("https:","http:"),h,"1","").installable(),"HTTP");
   check(!release("https://github.com/another/kin-wallpaper/releases/download/v6.4/a.apk",h,"1","").installable(),"wrong repo");
   check(!release(GitHubReleasePolicy.REPO+"/raw/main/a.apk",h,"1","").installable(),"not release");
   check(!release(good.replace("/KIN-","/../KIN-"),h,"1","").installable(),"path traversal");
   check(!release(good.replace("/KIN-","/%2e%2e/KIN-"),h,"1","").installable(),"encoded path");
   check(!release(good+"?x=1",h,"1","").installable(),"query");
   check(!release(good+"#x",h,"1","").installable(),"fragment");
   check(!release(good.replace("github.com","other@github.com"),h,"1","").installable(),"userinfo");
   check(!release(good.replace("github.com","github.com:443"),h,"1","").installable(),"explicit port rejected");
   check(UpdateChecker.parseManifest("{\"android\":{\"versionCode\":64,\"versionName\":\"6.4\",\"downloadUrl\":\""+good+"\",\"sha256\":\""+h+"\",\"size\":100}}").installable(),"size alias supported");
   check(!GitHubReleasePolicy.initialApk(cdn),"manifest cannot grant arbitrary CDN initial download");
   check(GitHubReleasePolicy.initialManifest(manifest),"manifest initial exact");
   check(!GitHubReleasePolicy.initialManifest(tagged),"initial manifest only fixed");
   check(tagged.equals(GitHubReleasePolicy.redirect(manifest,tagged,false,0)),"latest tag redirect");
   check(cdn.equals(GitHubReleasePolicy.redirect(tagged,cdn,false,1)),"manifest official CDN");
   check(cdn.equals(GitHubReleasePolicy.redirect(good,cdn,true,0)),"APK official CDN");
   check(objects.equals(GitHubReleasePolicy.redirect(good,objects,true,0)),"APK official objects");
   check(tagged.equals(GitHubReleasePolicy.redirect(manifest,"/LORDMANUEL/Koi/releases/download/v6.4/updates.json",false,0)),"relative official redirect");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("https:","http:"),true,0)==null,"redirect downgrade");
   check(GitHubReleasePolicy.redirect(good,"https://evil.invalid/github-production-release-asset/1234/a?x=y",true,0)==null,"redirect wrong host");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("release-assets.githubusercontent.com","release-assets.githubusercontent.com.evil.invalid"),true,0)==null,"lookalike host");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("release-assets.githubusercontent.com","release-assets.githubusercontent.com@evil.invalid"),true,0)==null,"userinfo redirect");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("/github-production-release-asset/","/not-release/"),true,0)==null,"CDN wrong path");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("/1234/","/%2e%2e/"),true,0)==null,"encoded traversal CDN");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("?sig=example&expires=123",""),true,0)==null,"unsigned CDN URL denied");
   check(GitHubReleasePolicy.redirect(good,cdn,true,4)==null,"redirect limit");
   check(GitHubReleasePolicy.redirect(cdn,good,true,1)==null,"CDN return hop denied");
   check(GitHubReleasePolicy.redirect(manifest,good,false,0)==null,"manifest cannot redirect APK");
   check(GitHubReleasePolicy.redirect(good,tagged,true,0)==null,"APK cannot redirect manifest");
   check(GitHubReleasePolicy.redirect(good,"//evil.invalid/path.apk",true,0)==null,"protocol-relative attacker");
   check(GitHubReleasePolicy.redirect(good,"../x.apk",true,0)==null,"relative traversal rejected");
   check(GitHubReleasePolicy.redirect(good,cdn+"#fragment",true,0)==null,"fragment redirect rejected");
   check(GitHubReleasePolicy.redirect(good,cdn.replace("release-assets.githubusercontent.com","release-assets.githubusercontent.com:443"),true,0)==null,"explicit port CDN");
   System.out.println("PASS "+count+" manifest and redirect policy checks");
 }
}
