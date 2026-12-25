package com.kin.wallpaper.next;

/** Physical-pixel render policy; never creates more pixels than the target surface. */
final class RenderProfile {
    static final int SAVER=0,BALANCED=1,DETAIL=2,AUTO=3,FORCE=4;
    final int width,height,fps; final boolean highQuality;
    RenderProfile(int w,int h,int fps,boolean highQuality){this.width=w;this.height=h;this.fps=fps;this.highQuality=highQuality;}
    static RenderProfile choose(int width,int height,int quality,boolean batterySaver,boolean degraded,double frameAvgMs){
        width=Math.max(1,width);height=Math.max(1,height);
        quality=Math.max(0,Math.min(4,quality));
        if(quality<=DETAIL){
            int max=quality==SAVER?720:quality==BALANCED?960:1280;
            int fps=quality==SAVER?8:quality==BALANCED?12:18;
            double scale=Math.min(1d,(double)max/Math.max(width,height));
            return new RenderProfile(Math.max(1,(int)Math.floor(width*scale)),Math.max(1,(int)Math.floor(height*scale)),fps,false);
        }
        boolean landscape=width>height;
        int shortCap=quality==AUTO&&(batterySaver||degraded)?1080:1440;
        int longCap=quality==AUTO&&(batterySaver||degraded)?1920:2560;
        int wc=landscape?longCap:shortCap,hc=landscape?shortCap:longCap;
        double scale=Math.min(1d,Math.min((double)wc/width,(double)hc/height));
        // AUTO slows the cadence before temporarily lowering resolution.
        int fps=batterySaver?8:frameAvgMs>155?6:frameAvgMs>105?8:10;
        return new RenderProfile(Math.max(1,(int)Math.floor(width*scale)),Math.max(1,(int)Math.floor(height*scale)),fps,true);
    }
}
