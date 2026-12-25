using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("KIN Wallpaper")]
[assembly: AssemblyDescription("Estanque de luz ASCII")]
[assembly: AssemblyVersion("6.2.0.0")]
class Kin : Form {
 [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern IntPtr FindWindow(string c,string n);
 [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern IntPtr FindWindowEx(IntPtr p,IntPtr a,string c,string n);
 delegate bool EnumProc(IntPtr h,IntPtr l);
 [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f,IntPtr l);
 [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr h,uint m,IntPtr w,IntPtr l,uint flags,uint timeout,out IntPtr r);
 [DllImport("user32.dll",SetLastError=true)] static extern IntPtr SetParent(IntPtr h,IntPtr p);
 [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr h);
 [DllImport("user32.dll",EntryPoint="GetWindowLongPtrW")] static extern IntPtr GetLong(IntPtr h,int n);
 [DllImport("user32.dll",EntryPoint="SetWindowLongPtrW")] static extern IntPtr SetLong(IntPtr h,int n,IntPtr v);
 [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr after,int x,int y,int w,int height,uint f);
 [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h,uint f);
 [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
 [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
 [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr h,ref Point p);
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,System.Text.StringBuilder b,int n);
 [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h,out RECT r);
 [StructLayout(LayoutKind.Sequential)] struct RECT {public int Left,Top,Right,Bottom;}
 static string Kind(IntPtr h){var b=new System.Text.StringBuilder(128);GetClassName(h,b,b.Capacity);return b.ToString();}
 static string BaseDir=AppDomain.CurrentDomain.BaseDirectory;
 static string LogPath=Path.Combine(Path.GetTempPath(),"KIN-Wallpaper.log");
 static void Log(string s){try{File.AppendAllText(LogPath,DateTime.Now.ToString("s")+" "+s+Environment.NewLine);}catch{}}
 readonly bool preview,testing; static bool onlineTest,onlineFallbackTest; bool online, fallbackPending; System.Windows.Forms.Timer navTimer; const string OnlineOrigin="https://kin-golden-koi-luis.lordshadows.chatgpt.site"; static EventWaitHandle ToggleEvent; ToolStripMenuItem manualMenu,updateMenu,downloadMenu; bool autoChecked, checkingUpdates,updateAvailable,downloading; KinUpdates.Update latestUpdate;
 WebView2 web; NotifyIcon tray; System.Windows.Forms.Timer ticker;
 IntPtr host; bool ready,manual,autoPause=true,previousDown,prevPause; int ticks; bool closing; Rectangle lastBounds;
 protected override bool ShowWithoutActivation {get{return !preview;}}
 protected override CreateParams CreateParams {get{var p=base.CreateParams;if(!preview)p.ExStyle|=0x08000000|0x80;return p;}}
 Kin(bool p,bool t,bool startPaused){
  preview=p;testing=t;manual=startPaused;Text="KIN Wallpaper";
  StartPosition=FormStartPosition.CenterScreen;
  BackColor=Color.Black; Size=new Size(t?680:1000,t?420:680);
  if(!preview){FormBorderStyle=FormBorderStyle.None;ShowInTaskbar=false;Bounds=Screen.PrimaryScreen.Bounds;}
  web=new WebView2();web.Dock=DockStyle.Fill;web.DefaultBackgroundColor=BackColor;Controls.Add(web);
  if(!testing){
   tray=new NotifyIcon();tray.Icon=SystemIcons.Information;tray.Text="KIN | Tres mundos ASCII";tray.Visible=true;
   var m=new ContextMenuStrip();
   m.Items.Add("Fondo online (Sites)",null,(s,e)=>SwitchOnline());
   m.Items.Add("Siguiente escena online",null,(s,e)=>{if(online)Js("document.getElementById('theme')?.click()");});
   m.Items.Add("Volver a escenas locales",null,(s,e)=>SwitchOffline(null));
   m.Items.Add("Golden Koi",null,(s,e)=>Scene("koi"));
   m.Items.Add("Crimson Eye",null,(s,e)=>Scene("eye"));
   m.Items.Add("Long & Steel",null,(s,e)=>Scene("dragon"));
   m.Items.Add("Galeria online (navegador)",null,(s,e)=>System.Diagnostics.Process.Start("https://kin-golden-koi-luis.lordshadows.chatgpt.site/"));
   m.Items.Add("Abrir galeria (vista previa)",null,(s,e)=>System.Diagnostics.Process.Start(Application.ExecutablePath,"--preview"));
   m.Items.Add("Cambiar colores y ondas",null,(s,e)=>Pulse(.5,.68));
   m.Items.Add("Velocidad",null,(s,e)=>Js("document.getElementById('speed').click()"));
   m.Items.Add("Mostrar / ocultar reloj",null,(s,e)=>Js("document.getElementById('clock').click()"));
   manualMenu=new ToolStripMenuItem(manual?"Reanudar":"Pausar") {CheckOnClick=true,Checked=manual};manualMenu.CheckedChanged+=(s,e)=>{manual=manualMenu.Checked;manualMenu.Text=manual?"Reanudar":"Pausar";RefreshPause();};m.Items.Add(manualMenu);
   var ap=new ToolStripMenuItem("Pausa automatica al usar otra app"){CheckOnClick=true,Checked=true};ap.CheckedChanged+=(s,e)=>{autoPause=ap.Checked;RefreshPause();};m.Items.Add(ap);
   m.Items.Add("Buscar actualizaciones",null,(s,e)=>CheckUpdates(true));
   updateMenu=new ToolStripMenuItem("Descargas y nuevas versiones",null,(s,e)=>OpenDownloads());m.Items.Add(updateMenu);
   downloadMenu=new ToolStripMenuItem("Descargar e instalar...",null,(s,e)=>DownloadUpdate());downloadMenu.Enabled=false;m.Items.Add(downloadMenu);
   tray.BalloonTipClicked+=(s,e)=>{if(updateAvailable)OpenDownloads();};
   m.Items.Add("Salir de KIN",null,(s,e)=>Close());tray.ContextMenuStrip=m;
  }
  Shown+=async (s,e)=>{try{
   if(!preview){if(!AttachDesktop())throw new Exception("No se pudo localizar el fondo de Explorer. Usa Vista previa o reinicia la aplicacion.");}
   string data=Path.Combine(BaseDir,"data");
   var env=await CoreWebView2Environment.CreateAsync(null,data);
   await web.EnsureCoreWebView2Async(env);
   var c=web.CoreWebView2;
   c.Settings.AreDevToolsEnabled=false;c.Settings.AreDefaultContextMenusEnabled=false;c.Settings.AreBrowserAcceleratorKeysEnabled=false;
   c.Settings.IsStatusBarEnabled=false;c.Settings.IsZoomControlEnabled=false;
   c.NewWindowRequested+=(a,b)=>{b.Handled=true;};
   c.SetVirtualHostNameToFolderMapping("kin.local",Path.Combine(BaseDir,"assets"),CoreWebView2HostResourceAccessKind.DenyCors);
   c.Settings.AreHostObjectsAllowed=false;c.Settings.IsWebMessageEnabled=false;
   c.Settings.IsPasswordAutosaveEnabled=false;c.Settings.IsGeneralAutofillEnabled=false;
   c.PermissionRequested+=(a,b)=>{b.State=CoreWebView2PermissionState.Deny;};
   c.DownloadStarting+=(a,b)=>{b.Cancel=true;b.Handled=true;};
   c.FrameNavigationStarting+=(a,b)=>{if(!Allowed(b.Uri,online))b.Cancel=true;};
   c.NavigationStarting+=(a,b)=>{
     if(!Allowed(b.Uri,online)){
       b.Cancel=true;if(online)QueueFallback("Origen ajeno o inicio de sesion bloqueado");
     }
   };
   c.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All,CoreWebView2WebResourceRequestSourceKinds.All);
   c.WebResourceRequested+=(a,b)=>{if(!Allowed(b.Request.Uri,online))b.Response=env.CreateWebResourceResponse(null,403,"Origen bloqueado","");};
   c.NavigationCompleted+=async (a,b)=>{
    if(navTimer!=null)navTimer.Stop();
    if(!b.IsSuccess){Log("Navigation failed: "+b.WebErrorStatus);if(online)QueueFallback("No se pudo abrir Sites");return;}
    if(online){
      string accepted=await c.ExecuteScriptAsync("Boolean(document.getElementById('pond')&&document.getElementById('theme')&&document.querySelector('canvas'))");
      if(accepted!="true"){QueueFallback("El sitio no expone la galeria o requiere iniciar sesion");return;}
      await c.ExecuteScriptAsync("if(typeof galleryOpen!=='undefined'){galleryOpen=false;gallery.hidden=true;}if(typeof setTheme==='function'&&typeof theme!=='undefined')setTheme(theme);document.getElementById('hud')?.style.setProperty('display','none');document.getElementById('info')?.style.setProperty('display','none');");
      Log("ONLINE SITE READY "+c.Source);
      if(onlineTest){string valid=await c.ExecuteScriptAsync("Boolean(document.getElementById('pond').width>0)"); string before=await c.ExecuteScriptAsync("document.getElementById('theme').textContent");await c.ExecuteScriptAsync("document.getElementById('theme').click()");string after=await c.ExecuteScriptAsync("document.getElementById('theme').textContent");Log("ONLINE SELFTEST canvas="+valid+" themeChanged="+(before!=after));if(onlineFallbackTest){c.Navigate("https://example.invalid/");return;}Close();return;}
    }
    ready=true;prevPause=!(manual||(!preview&&autoPause&&Covered()));RefreshPause();Log("RENDER READY "+(preview?"preview":"desktop")+" "+env.BrowserVersionString);
    if(!online&&!preview)await c.ExecuteScriptAsync("galleryOpen=false;gallery.hidden=true;setTheme(localStorage.getItem('kin-theme')||theme);document.getElementById('hud').style.display='none';document.getElementById('info').style.display='none'");
    if(!testing&&!autoChecked){autoChecked=true;CheckUpdates(false);}
    if(ticker==null){ticker=new System.Windows.Forms.Timer();ticker.Interval=80;ticker.Tick+=(x,y)=>Tick();ticker.Start();}
    if(onlineTest&&!online){Log("ONLINE FALLBACK SELFTEST PASS");Close();return;}
    if(testing&&!online){
      await System.Threading.Tasks.Task.Delay(1500);
      string result=await c.ExecuteScriptAsync("JSON.stringify({canvas:canvas.width>0&&canvas.height>0,themes:themeOrder.length,clock:showClock,theme:theme})");
      await c.ExecuteScriptAsync("galleryOpen=false;gallery.hidden=true;setTheme('eye');canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:150,clientY:100,bubbles:true}));setTheme('dragon');canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:150,clientY:100,bubbles:true}));setTheme('koi')");
      string result2=await c.ExecuteScriptAsync("JSON.stringify({theme:theme,eye:!!eye,dragon:!!dragon})");
      Log("SELFTEST "+result+" AFTER CLICK "+result2);
      if(preview){var frozen=await c.ExecuteScriptAsync("window.__kinHostPaused=true;paused=false;phaseTime"); await System.Threading.Tasks.Task.Delay(1400);var still=await c.ExecuteScriptAsync("phaseTime"); await c.ExecuteScriptAsync("window.__kinHostPaused=false");await System.Threading.Tasks.Task.Delay(800);var moving=await c.ExecuteScriptAsync("phaseTime");Log("PAUSE TEST frozen="+frozen+" still="+still+" resumed="+moving);if(frozen!=still||frozen==moving)Log("PAUSE TEST FAIL");else Log("PAUSE TEST PASS");}
      Close();
    }
   };
   await c.AddScriptToExecuteOnDocumentCreatedAsync("window.__kinDesktop="+(!preview?"true":"false")+";window.__kinHostPaused=false;");
   if(onlineTest)SwitchOnline();else c.Navigate("https://kin.local/index.html");

  }catch(Exception ex){Log("ERROR "+ex);if(!testing)MessageBox.Show("KIN no pudo iniciar: "+ex.Message+"\nSe necesita Microsoft Edge WebView2 Runtime.", "KIN Wallpaper");Close();}};
 }
 void OpenDownloads(){try{System.Diagnostics.Process.Start(OnlineOrigin+"/#descargas");}catch(Exception ex){Log("DOWNLOADS "+ex.GetType().Name);}}
 async void DownloadUpdate(){
   var selected=latestUpdate;if(downloading||closing||selected==null||!selected.CanDownload||selected.Code<=KinUpdates.Current)return;
   if(MessageBox.Show("Descargar la version "+selected.Name+" de KIN?\nSe verificara tamano, formato PE y SHA-256. Esta comprobacion no sustituye una firma digital Authenticode.","KIN Wallpaper",MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes)return;
   downloading=true;downloadMenu.Enabled=false;string path=null;
   try{
     path=await System.Threading.Tasks.Task.Run(()=>KinUpdates.DownloadVerified(selected));
     if(closing){KinUpdates.Cleanup(path);return;}
     if(MessageBox.Show("Descarga verificada. Abrir el instalador y cerrar KIN?\nWindows puede mostrar una advertencia por firma. No se desactivara ninguna proteccion.","KIN Wallpaper",MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes){KinUpdates.Cleanup(path);return;}
     System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(path){UseShellExecute=true});path=null;Close();
   }catch(Exception ex){if(path!=null)KinUpdates.Cleanup(path);if(!closing)MessageBox.Show("Actualizacion no instalada: "+ex.Message,"KIN Wallpaper",MessageBoxButtons.OK,MessageBoxIcon.Warning);}
   finally{downloading=false;if(!closing)downloadMenu.Enabled=latestUpdate!=null&&latestUpdate.CanDownload;}
 }
 async void CheckUpdates(bool manualCheck){
   if(checkingUpdates||closing)return;checkingUpdates=true;try{
     var result=await System.Threading.Tasks.Task.Run(()=>KinUpdates.Fetch());
     if(closing)return;
     if(result==null){if(manualCheck&&tray!=null)tray.ShowBalloonTip(4500,"KIN Wallpaper","No se pudo comprobar la version. Tus escenas locales siguen disponibles.",ToolTipIcon.Info);return;}
     updateAvailable=result.Code>KinUpdates.Current;latestUpdate=updateAvailable?result:null;downloadMenu.Enabled=updateAvailable&&result.CanDownload&&!downloading;
     if(updateAvailable&&tray!=null){updateMenu.Text="Actualizacion "+result.Name+" disponible - Descargas";tray.ShowBalloonTip(6000,"KIN Wallpaper","Nueva version "+result.Name+" disponible. Haz clic para consultar las descargas.",ToolTipIcon.Info);}
     else if(manualCheck&&tray!=null)tray.ShowBalloonTip(3500,"KIN Wallpaper","No hay una version mas reciente disponible.",ToolTipIcon.Info);
   }catch{if(manualCheck&&!closing&&tray!=null)tray.ShowBalloonTip(3500,"KIN Wallpaper","Sin conexion para comprobar actualizaciones.",ToolTipIcon.Info);}
   finally{checkingUpdates=false;}
 }
 static bool Allowed(string value,bool webMode){
   Uri uri;if(!Uri.TryCreate(value,UriKind.Absolute,out uri))return false;
   return uri.Scheme==Uri.UriSchemeHttps&&uri.IsDefaultPort&&String.IsNullOrEmpty(uri.UserInfo)&&String.Equals(uri.Host,webMode?new Uri(OnlineOrigin).Host:"kin.local",StringComparison.OrdinalIgnoreCase);
 }
 void SwitchOnline(){
   if(web.CoreWebView2==null)return;ready=false;online=true;fallbackPending=false;
   if(navTimer==null){navTimer=new System.Windows.Forms.Timer();navTimer.Interval=12000;navTimer.Tick+=(s,e)=>{navTimer.Stop();if(online)QueueFallback("Tiempo de espera de Sites agotado");};}
   navTimer.Start();
   web.CoreWebView2.Navigate(OnlineOrigin+"/?wallpaper=1&theme=koi");
 }
 void QueueFallback(string reason){
   if(fallbackPending||!online)return;fallbackPending=true;
   BeginInvoke(new Action(()=>SwitchOffline(reason)));
 }
 void SwitchOffline(string reason){
   if(web.CoreWebView2==null)return;ready=false;online=false;fallbackPending=false;
   if(navTimer!=null)navTimer.Stop();
   if(reason!=null){
     Log("ONLINE FALLBACK "+reason);
     if(tray!=null)tray.ShowBalloonTip(4500,"KIN Wallpaper","Volviendo a las escenas locales: "+reason,ToolTipIcon.Info);
   }
   web.CoreWebView2.Stop();
   web.CoreWebView2.Navigate("https://kin.local/index.html?theme=koi");
 }
 bool AttachDesktop(){
  var prog=FindWindow("Progman",null);if(prog==IntPtr.Zero)return false;
  IntPtr candidate=FindWallpaperHost(prog);
  if(candidate==IntPtr.Zero){
   if(testing){Log("No existing wallpaper host; desktop test will not modify Explorer.");return false;}
   IntPtr result;
   SendMessageTimeout(prog,0x052C,new IntPtr(0xD),new IntPtr(1),2,1000,out result);
   candidate=FindWallpaperHost(prog);
   if(candidate==IntPtr.Zero){SendMessageTimeout(prog,0x052C,IntPtr.Zero,IntPtr.Zero,2,1000,out result);candidate=FindWallpaperHost(prog);}
  }
  if(candidate==IntPtr.Zero)return false;host=candidate;
  long style=GetLong(Handle,-16).ToInt64();SetLong(Handle,-16,new IntPtr((style&~0x80000000L)|0x40000000L));
  SetParent(Handle,host);
  if(GetParent(Handle)!=host){host=IntPtr.Zero;return false;}
  Place();Log("DESKTOP ATTACHED "+host.ToString());return true;
 }
 static IntPtr FindWallpaperHost(IntPtr prog){
  IntPtr candidate=IntPtr.Zero;
  EnumWindows((h,l)=>{var view=FindWindowEx(h,IntPtr.Zero,"SHELLDLL_DefView",null);if(view!=IntPtr.Zero){
    var w=FindWindowEx(IntPtr.Zero,h,"WorkerW",null);
    if(w!=IntPtr.Zero&&IsWindowVisible(w)&&FindWindowEx(w,IntPtr.Zero,"SHELLDLL_DefView",null)==IntPtr.Zero)candidate=w;
    if(candidate!=IntPtr.Zero)return false;}return true;},IntPtr.Zero);
  if(candidate==IntPtr.Zero){IntPtr child=IntPtr.Zero;while((child=FindWindowEx(prog,child,"WorkerW",null))!=IntPtr.Zero){
      if(IsWindowVisible(child)&&FindWindowEx(child,IntPtr.Zero,"SHELLDLL_DefView",null)==IntPtr.Zero){candidate=child;break;}
  }}return candidate;
 }
 void Place(){var r=Screen.PrimaryScreen.Bounds;if(r==lastBounds)return;var p=r.Location;ScreenToClient(host,ref p);SetWindowPos(Handle,new IntPtr(1),p.X,p.Y,r.Width,r.Height,0x0010|0x0040|0x0020);lastBounds=r;Log("DESKTOP BOUNDS "+r);}
 bool DesktopActive(){var h=GetForegroundWindow();string n=Kind(h);return n=="Progman"||n=="WorkerW"||h==Handle||GetAncestor(h,2)==host;}
 bool Covered(){var fg=GetForegroundWindow();string kind=Kind(fg);if(fg==IntPtr.Zero||DesktopActive()||kind=="Shell_TrayWnd"||kind=="Shell_SecondaryTrayWnd")return false;return true;}
 void RefreshPause(){bool p=manual||(!preview&&autoPause&&Covered());if(p!=prevPause){prevPause=p;Js("window.__kinHostPaused="+(p?"true":"false"));Log(p?(manual?"PAUSE MANUAL":"PAUSE AUTO"):"RESUME");}}
 void Tick(){
  if(closing||!ready)return;if(!preview&&ToggleEvent!=null&&ToggleEvent.WaitOne(0)&&manualMenu!=null)manualMenu.Checked=!manualMenu.Checked;RefreshPause();if(preview)return;
  if(!IsWindow(host)||GetParent(Handle)!=host){Log("Desktop host lost. Exiting safely.");Close();return;}
  if(++ticks%25==0)Place();
  if(DesktopActive()&&!prevPause){var xy=Cursor.Position;var bounds=Screen.PrimaryScreen.Bounds;if(bounds.Contains(xy))PointAt((double)(xy.X-bounds.X)/bounds.Width,(double)(xy.Y-bounds.Y)/bounds.Height);} bool down=(GetAsyncKeyState(1)&0x8000)!=0;
  if(down&&!previousDown&&DesktopActive()&&!prevPause){
   var p=Cursor.Position;var b=Screen.PrimaryScreen.Bounds;
   if(b.Contains(p))Pulse((double)(p.X-b.X)/b.Width,(double)(p.Y-b.Y)/b.Height);
  }
  previousDown=down;
 }
 async void Js(string s){if(ready&&!closing){try{await web.CoreWebView2.ExecuteScriptAsync(s);}catch(Exception ex){Log("JS "+ex.Message);}}}
 void Scene(string t){if(online){SwitchOffline(null);return;}Js("galleryOpen=false;gallery.hidden=true;document.getElementById('hud').style.visibility='';document.getElementById('info').style.visibility='';setTheme('"+t+"');");}
 void PointAt(double x,double y){Js("window.dispatchEvent(new PointerEvent('pointermove',{clientX:innerWidth*"+x.ToString(System.Globalization.CultureInfo.InvariantCulture)+",clientY:innerHeight*"+y.ToString(System.Globalization.CultureInfo.InvariantCulture)+",bubbles:true}))");}
 void Pulse(double x,double y){Js("canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:innerWidth*"+x.ToString(System.Globalization.CultureInfo.InvariantCulture)+",clientY:innerHeight*"+y.ToString(System.Globalization.CultureInfo.InvariantCulture)+",bubbles:true}))");}
 protected override void OnFormClosed(FormClosedEventArgs e){closing=true;if(ticker!=null)ticker.Dispose();if(navTimer!=null)navTimer.Dispose();if(tray!=null){tray.Visible=false;tray.Dispose();}if(web!=null)web.Dispose();Log("EXIT");base.OnFormClosed(e);}
 [STAThread] static void Main(string[] args){
 if(Array.IndexOf(args,"--update-self-test")>=0){bool ok=KinUpdates.SelfTest();Log("UPDATE SELFTEST "+(ok?"PASS":"FAIL"));Environment.ExitCode=ok?0:1;return;}
 if(Array.IndexOf(args,"--update-live-test")>=0){var r=KinUpdates.Fetch();Log(r==null?"UPDATE LIVE unavailable":"UPDATE LIVE valid versionCode="+r.Code+" newer="+(r.Code>KinUpdates.Current));Environment.ExitCode=r==null?2:0;return;}
 bool startPaused=Array.IndexOf(args,"--paused")>=0;if(Array.IndexOf(args,"--toggle-pause")>=0){try{using(var ev=EventWaitHandle.OpenExisting("Local\\KINWallpaperPause"))ev.Set();}catch(WaitHandleCannotBeOpenedException){MessageBox.Show("Abre KIN Wallpaper primero.");}return;}onlineFallbackTest=Array.IndexOf(args,"--online-fallback-self-test")>=0;onlineTest=onlineFallbackTest||Array.IndexOf(args,"--online-self-test")>=0;bool desktopTest=Array.IndexOf(args,"--desktop-test")>=0;bool test=desktopTest||onlineTest||Array.IndexOf(args,"--self-test")>=0;bool pre=!desktopTest&&(test||Array.IndexOf(args,"--preview")>=0);bool first;
  using(var mutex=new Mutex(true,pre?"Local\\KINPreview":"Local\\KINWallpaper",out first)){
   if(!first){if(!test)MessageBox.Show("KIN ya esta abierto; busca su icono en la bandeja.");return;}
   SetProcessDPIAware();Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);if(!pre&&!test)ToggleEvent=new EventWaitHandle(false,EventResetMode.AutoReset,"Local\\KINWallpaperPause");Log("START v6.2");Application.Run(new Kin(pre,test,startPaused));if(ToggleEvent!=null)ToggleEvent.Dispose();
  }
 }
}



