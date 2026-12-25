package com.kin.wallpaper.next;
public class RenderProfileTest {
 static int count;
 static void test(boolean v,String text){count++;if(!v)throw new AssertionError(text);}
 static void size(RenderProfile p,int w,int h){test(p.width==w&&p.height==h,"Expected "+w+"x"+h+", got "+p.width+"x"+p.height);}
 public static void main(String[] args){
   RenderProfile p=RenderProfile.choose(1440,2560,3,false,false,0);size(p,1440,2560);
   test(p.highQuality&&p.fps==10,"Auto high resolution and high quality");
   size(RenderProfile.choose(1080,2400,3,false,false,0),1080,2400);
   size(RenderProfile.choose(1440,3200,3,false,false,0),1152,2560);
   p=RenderProfile.choose(1220,2712,3,false,false,0);
   test(p.width<=1220&&p.height==2560&&Math.abs(p.width/(double)p.height-1220d/2712)<.001,"Phone aspect ratio");
   size(RenderProfile.choose(3200,1440,3,false,false,0),2560,1152);
   size(RenderProfile.choose(480,960,3,false,false,0),480,960);
   size(RenderProfile.choose(3840,2160,3,false,false,0),2560,1440);
   size(RenderProfile.choose(1440,2560,3,true,false,0),1080,1920);
   size(RenderProfile.choose(1440,2560,3,false,true,200),1080,1920);
   p=RenderProfile.choose(1440,2560,4,true,true,200);size(p,1440,2560);
   test(p.fps==8,"Forced quality battery pace");
   test(RenderProfile.choose(1440,2560,3,false,false,200).fps==6,"Slow capture lowers cadence");
   test(RenderProfile.choose(1440,2560,3,false,false,120).fps==8,"Moderate capture pace");
   for(int mode=0;mode<=2;mode++){p=RenderProfile.choose(1440,2560,mode,false,false,0);
      test(p.fps==new int[]{8,12,18}[mode]&&!p.highQuality,"Legacy mode unchanged");
      test(p.height==new int[]{720,960,1280}[mode],"Legacy render max unchanged");}
   test(QualitySettings.migrateValue(1)==3,"Previous default migrates AUTO");
   test(QualitySettings.migrateValue(0)==0,"Explicit saver preserved");
   test(QualitySettings.migrateValue(2)==2,"Explicit detail preserved");
   test(QualitySettings.migrateValue(-1)==3,"Missing or invalid AUTO");
   System.out.println("PASS "+count+" render profile and migration checks");
 }
}
