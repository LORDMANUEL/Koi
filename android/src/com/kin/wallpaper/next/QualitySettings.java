package com.kin.wallpaper.next;

import android.content.SharedPreferences;

/** V6.2 new default AUTO; older non-default profile choice remains intact. */
final class QualitySettings {
    static int migrateValue(int old){return old==RenderProfile.SAVER||old==RenderProfile.DETAIL?old:RenderProfile.AUTO;}
    static int read(SharedPreferences p){
        if(p.getInt("quality_schema",0)<2){
            int q=migrateValue(p.getInt("quality",RenderProfile.BALANCED));
            p.edit().putInt("quality",q).putInt("quality_schema",2).apply();
            return q;
        }
        return Math.max(0,Math.min(4,p.getInt("quality",RenderProfile.AUTO)));
    }
}
