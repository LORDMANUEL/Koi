package com.kin.wallpaper.next;

import android.service.wallpaper.WallpaperService;
import android.content.SharedPreferences;
import android.graphics.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.util.Base64;
import org.json.*;
import java.io.*;
import java.util.*;

public final class KinWallpaperService extends WallpaperService {
    @Override public Engine onCreateEngine() { return new KinEngine(); }
    private final class KinEngine extends Engine {
        final Handler handler = new Handler(Looper.getMainLooper());
        final Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
        // Clamp near-black levels only in AMOLED mode. Whites and contrast stay intact.
        final ColorMatrixColorFilter amoled=new ColorMatrixColorFilter(new float[]{
            1.0324f,0,0,0,-8, 0,1.0324f,0,0,-8, 0,0,1.0324f,0,-8, 0,0,0,1,0
        });
        Bitmap reusable;
        double frameAvgMs;
        int slowStreak,fastStreak;
        boolean degraded;
        int lastQuality=-1;
        final SharedPreferences prefs = getSharedPreferences("kin", MODE_PRIVATE);
        final ArrayDeque<JSONArray> touches = new ArrayDeque<>();
        final Runnable frame = this::drawFrame;
        WebView web;
        boolean active, surface, ready, inflight, ended;
        int badFrames;
        int width, height, generation;
        long previous;
        String scene() {
            String s=prefs.getString("scene","koi");
            return ("eye".equals(s)||"dragon".equals(s)||"space".equals(s))?s:"koi";
        }
        @Override public void onCreate(SurfaceHolder h) {
            super.onCreate(h); setTouchEventsEnabled(true);
        }
        /** The wallpaper renderer is strictly bundled and never fetches remote assets. */
        void createRenderer() {
            if(web!=null||ended)return;
            ready=false;inflight=false;badFrames=0;final int id=++generation;
            web=new WebView(KinWallpaperService.this);
            WebSettings s=web.getSettings();
            s.setJavaScriptEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
            s.setDomStorageEnabled(false);s.setBlockNetworkLoads(true);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            s.setSupportMultipleWindows(false);s.setJavaScriptCanOpenWindowsAutomatically(false);
            web.setBackgroundColor(Color.BLACK);
            web.setDownloadListener((url,ua,disposition,mime,length)->{});
            web.setWebViewClient(new WebViewClient(){
                boolean local(String address){
                    android.net.Uri u=android.net.Uri.parse(address);
                    return "https".equals(u.getScheme())&&"kin.local".equals(u.getHost())&&u.getPort()==-1&&u.getUserInfo()==null;
                }
                @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
                @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
                @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                    String path=r.getUrl().getPath();
                    if(local(r.getUrl().toString())&&"GET".equals(r.getMethod())){
                        String name=path==null?"":path.substring(1),mime=null;
                        if("renderer.html".equals(name))mime="text/html";
                        else if("eye-v8.js".equals(name)||"dragon-landscape-v10.js".equals(name)||"dragon-mobile-v10.js".equals(name)||"dragon-responsive-v10.js".equals(name)||"space-scene.js".equals(name))mime="application/javascript";
                        else if("dragon-reference-v4.webp".equals(name)||"dragon-mobile-v10.webp".equals(name))mime="image/webp";
                        if(mime!=null)try{
                            Map<String,String> headers=new HashMap<>();
                            headers.put("Content-Security-Policy","default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'");
                            return new WebResourceResponse(mime,mime.startsWith("image/")?null:"UTF-8",200,"OK",headers,getAssets().open(name));
                        }catch(IOException ignored){}
                    }
                    return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
                }
                @Override public void onPageFinished(WebView v,String u){
                    if(web==v&&generation==id&&local(u)){ready=true;previous=0;schedule(0);}
                }
                @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){
                    if(web==v){destroyRenderer();if(active&&surface)createRenderer();}return true;
                }
            });
            web.loadUrl("https://kin.local/renderer.html?theme="+scene());
        }
        void destroyRenderer() {
            ++generation; ready=false; inflight=false;releaseBitmap();
            if(web!=null){ web.stopLoading(); web.destroy(); web=null; }
        }
        @Override public void onSurfaceCreated(SurfaceHolder h) {
            super.onSurfaceCreated(h); surface=true;
            if(active) createRenderer();
        }
        @Override public void onSurfaceChanged(SurfaceHolder h,int format,int w,int hgt) {
            super.onSurfaceChanged(h,format,w,hgt); width=w;height=hgt;
            surface=true; if(active) {createRenderer();schedule(0);}
        }
        @Override public void onVisibilityChanged(boolean visible) {
            active=visible; previous=0; handler.removeCallbacks(frame);
            if(visible&&surface){createRenderer();if(web!=null)web.onResume();schedule(0);}
            else {touches.clear();releaseBitmap();if(web!=null)web.onPause();}
        }
        @Override public void onSurfaceDestroyed(SurfaceHolder h) {
            surface=false; previous=0; handler.removeCallbacks(frame); destroyRenderer();
            super.onSurfaceDestroyed(h);
        }
        @Override public void onDestroy() {
            ended=true;active=false;surface=false;handler.removeCallbacksAndMessages(null);
            destroyRenderer();touches.clear(); super.onDestroy();
        }
        @Override public void onTouchEvent(MotionEvent e) {
            if(active&&surface&&width>0&&height>0) {
                int a=e.getActionMasked();
                if(a==MotionEvent.ACTION_DOWN||a==MotionEvent.ACTION_MOVE){
                    if(touches.size()>=16)touches.removeFirst();
                    JSONArray t=new JSONArray();
                    try {t.put((double)Math.max(0,Math.min(1,e.getX()/width)));
                         t.put((double)Math.max(0,Math.min(1,e.getY()/height)));
                         t.put(a==MotionEvent.ACTION_DOWN?1:0); touches.add(t);}
                    catch(JSONException ignored){}
                }
            }
            super.onTouchEvent(e);
        }
        void schedule(long delay) {
            handler.removeCallbacks(frame);
            if(active&&surface&&!ended)handler.postDelayed(frame,delay);
        }
        void releaseBitmap(){if(reusable!=null){reusable.recycle();reusable=null;}}
        Bitmap decodeFrame(byte[] bytes,int expectedWidth,int expectedHeight){
            BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;
            BitmapFactory.decodeByteArray(bytes,0,bytes.length,bounds);
            if(bounds.outWidth!=expectedWidth||bounds.outHeight!=expectedHeight)return null;
            if(reusable!=null&&(reusable.isRecycled()||reusable.getWidth()!=expectedWidth||reusable.getHeight()!=expectedHeight))releaseBitmap();
            BitmapFactory.Options opts=new BitmapFactory.Options();
            opts.inMutable=true;opts.inPreferredConfig=Bitmap.Config.ARGB_8888;opts.inBitmap=reusable;
            Bitmap decoded;
            try{decoded=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opts);}
            catch(IllegalArgumentException incompatible){
                releaseBitmap();opts.inBitmap=null;decoded=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opts);
            }
            if(decoded==null)return null;
            if(reusable!=null&&reusable!=decoded)releaseBitmap();
            reusable=decoded;return reusable;
        }
        void drawFrame() {
            if(!active||!surface||ended||inflight||width<=0||height<=0)return;
            if(web==null){createRenderer();return;}
            if(!ready){schedule(200);return;}
            int quality=QualitySettings.read(prefs);
            if(lastQuality!=quality){frameAvgMs=0;slowStreak=0;fastStreak=0;degraded=false;lastQuality=quality;releaseBitmap();}
            PowerManager pm=(PowerManager)getSystemService(POWER_SERVICE);
            boolean batterySaver=pm!=null&&pm.isPowerSaveMode();
            final RenderProfile profile=RenderProfile.choose(width,height,quality,batterySaver,degraded,frameAvgMs);
            final int fps=profile.fps,w=profile.width,h=profile.height;
            paint.setColorFilter(profile.highQuality?amoled:null);
            long now=SystemClock.uptimeMillis();
            double dt=previous==0?0:Math.min(.20,(now-previous)/1000d); previous=now;
            JSONArray points=new JSONArray();while(!touches.isEmpty())points.put(touches.removeFirst());
            boolean clock=prefs.getBoolean("clock",true);
            String fn="kinNativeFrame";
            String js="typeof window."+fn+"==='function'?window."+fn+"("+w+","+h+","+JSONObject.quote(scene())+","+clock+","+dt+","+points.toString()+","+(profile.highQuality?".97":quality==2?".92":".85")+"):null";
            final int id=generation;
            inflight=true;
            web.evaluateJavascript(js,result->{
                if(generation!=id||ended)return;
                inflight=false;
                if(!active||!surface)return;
                Bitmap bitmap=null;
                try{
                    Object data=new JSONTokener(result==null?"null":result).nextValue();
                    if(data instanceof String && ((String)data).length()<(profile.highQuality?10_000_000:4_000_000)){
                        byte[] bytes=Base64.decode((String)data,Base64.DEFAULT);
                        bitmap=decodeFrame(bytes,w,h);
                    }
                    if(bitmap!=null){
                        badFrames=0;
                        SurfaceHolder sh=getSurfaceHolder(); Canvas c=null;
                        try{ c=sh.lockCanvas();if(c!=null){
                             c.drawColor(Color.BLACK);
                             c.drawBitmap(bitmap,null,new Rect(0,0,c.getWidth(),c.getHeight()),paint);
                        }} finally {if(c!=null)sh.unlockCanvasAndPost(c);}
                    }
                }catch(RuntimeException|JSONException ignored){}
                long cost=SystemClock.uptimeMillis()-now;
                if(quality==RenderProfile.AUTO&&bitmap!=null){
                    frameAvgMs=frameAvgMs==0?cost:frameAvgMs*.8+cost*.2;
                    if(frameAvgMs>185){slowStreak++;fastStreak=0;}else if(frameAvgMs<95){fastStreak++;slowStreak=0;}else{slowStreak=0;fastStreak=0;}
                    if(!degraded&&slowStreak>=6){degraded=true;slowStreak=0;}
                    else if(degraded&&fastStreak>=18){degraded=false;fastStreak=0;}
                }
                if(bitmap==null&&++badFrames>=3){destroyRenderer();if(active&&surface)createRenderer();return;}
                schedule(Math.max(10,1000/fps-(SystemClock.uptimeMillis()-now)));
            });
        }
    }
}
