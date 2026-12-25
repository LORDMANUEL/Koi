package com.kin.wallpaper.next;

import android.app.*;
import android.content.*;
import android.os.Bundle;
import android.view.*;
import android.widget.*;

public final class SettingsActivity extends Activity{
    static final int GOLD=0xffe8c583, FG=0xffeee8df, MUTED=0xffb8b2a6, BG=0xff090c11, CARD=0xff171c24;
    android.content.SharedPreferences prefs;
    int dp(float x){return Math.round(x*getResources().getDisplayMetrics().density);}
    TextView label(String t,int size,int color){TextView v=new TextView(this);v.setText(t);v.setTextSize(size);v.setTextColor(color);v.setPadding(0,dp(6),0,dp(6));return v;}
    Button button(String t){Button b=new Button(this);b.setText(t);b.setAllCaps(false);b.setTextColor(GOLD);b.setBackgroundTintList(android.content.res.ColorStateList.valueOf(CARD));b.setMinHeight(dp(58));return b;}
    @Override public void onCreate(Bundle b){
        super.onCreate(b); prefs=getSharedPreferences("kin",MODE_PRIVATE);
        getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(BG);
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(24),dp(44),dp(24),dp(35));scroll.addView(box);
        box.addView(label("K I N   /   N E X T  /  6 . 3",15,GOLD));box.addView(label("Estanque de Luz",32,FG));
        box.addView(label("Cuatro mundos animados sin conexión. KIN Next es una aplicación nueva: podés conservar tu KIN anterior y aplicar este fondo cuando querás.",16,MUTED));
        RadioGroup scenes=new RadioGroup(this);scenes.setOrientation(RadioGroup.VERTICAL);
        String[] ids={"koi","eye","dragon","space"}, names={"Golden Koi · Serenidad","Crimson Eye · Tres toques","Long & Steel · Dragón","Cosmo Launch · Despegar"};
        for(int i=0;i<ids.length;i++){RadioButton r=new RadioButton(this);r.setId(100+i);r.setText(names[i]);
            r.setTextColor(FG);r.setTextSize(17);r.setMinimumHeight(dp(54));r.setButtonTintList(android.content.res.ColorStateList.valueOf(GOLD));r.setPadding(dp(8),dp(12),dp(8),dp(12));scenes.addView(r);
            if(ids[i].equals(prefs.getString("scene","koi")))scenes.check(r.getId());}
        scenes.setOnCheckedChangeListener((g,id)->{if(id>=100&&id<104)prefs.edit().putString("scene",ids[id-100]).apply();});
        box.addView(scenes);
        Switch clock=new Switch(this);clock.setText("Mostrar reloj");clock.setTextColor(FG);clock.setChecked(prefs.getBoolean("clock",true));clock.setPadding(0,dp(14),0,dp(14));
        clock.setOnCheckedChangeListener((v,on)->prefs.edit().putBoolean("clock",on).apply());box.addView(clock);
        box.addView(label("Fluidez y batería",18,GOLD));
        Spinner quality=new Spinner(this);
        final int[] choices={RenderProfile.AUTO,RenderProfile.SAVER,RenderProfile.BALANCED,RenderProfile.DETAIL,RenderProfile.FORCE};
        ArrayAdapter<String>a=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,new String[]{"Automático · 2K AMOLED","Ahorro · 8 FPS","Equilibrado · 12 FPS","Detallado · 18 FPS","2K AMOLED fijo"});quality.setAdapter(a);
        int current=QualitySettings.read(prefs);int selected=0;for(int i=0;i<choices.length;i++)if(choices[i]==current)selected=i;
        quality.setSelection(selected);
        quality.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onNothingSelected(AdapterView<?> p){}public void onItemSelected(AdapterView<?>p,View v,int pos,long id){prefs.edit().putInt("quality",choices[pos]).putInt("quality_schema",2).apply();}});
        box.addView(label("Automático empieza en resolución física hasta 2K, con imagen de alta calidad. Ajusta la fluidez y batería sin que tengás que cambiar nada.",13,MUTED));
        box.addView(quality,new LinearLayout.LayoutParams(-1,dp(56)));
        Button apply=button("Previsualizar y aplicar fondo");apply.setTextSize(18);apply.setOnClickListener(v->{
            try {Intent i=new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER);
                 i.putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,new ComponentName(this,KinWallpaperService.class));startActivity(i);}
            catch(ActivityNotFoundException e){try{startActivity(new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER));}catch(ActivityNotFoundException ignored){Toast.makeText(this,"Tu dispositivo no ofrece fondos animados.",Toast.LENGTH_LONG).show();}}
        });box.addView(apply);
        box.addView(label("El fondo se pausa al ocultarse. La interacción táctil depende del lanzador de Android.",14,MUTED));
        box.addView(label("Actualizaciones",18,GOLD));
        box.addView(label("Consulta GitHub Releases al abrir KIN Next. Las escenas incluidas nunca requieren Internet.",14,MUTED));
        LinearLayout updates=new LinearLayout(this);updates.setOrientation(LinearLayout.VERTICAL);box.addView(updates);
        setContentView(scroll);UpdateChecker.show(this,updates);
    }
}
