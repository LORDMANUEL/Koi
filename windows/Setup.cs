using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("KIN Wallpaper Setup")]
[assembly: AssemblyVersion("6.2.0.0")]
class Setup {
 const string appName="KIN Wallpaper V6.2", regPath=@"Software\Microsoft\Windows\CurrentVersion\Uninstall\KINWallpaperV62";
 static string target=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"KIN Wallpaper V6.2");
 static string installedExe=Path.Combine(target,"KIN Wallpaper.exe");
 static string programFolder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs),"KIN Wallpaper V6.2");
 static void Extract(string dest) {
   Directory.CreateDirectory(dest);
   using(var st=Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip"))
   using(var zip=new ZipArchive(st,ZipArchiveMode.Read)) {
     string root=Path.GetFullPath(dest).TrimEnd(Path.DirectorySeparatorChar)+Path.DirectorySeparatorChar;
     foreach(var e in zip.Entries) {
       string file=Path.GetFullPath(Path.Combine(root,e.FullName.Replace('/',Path.DirectorySeparatorChar)));
       if(!file.StartsWith(root,StringComparison.OrdinalIgnoreCase))throw new IOException("Ruta de archivo no valida");
       if(String.IsNullOrEmpty(e.Name)){Directory.CreateDirectory(file);continue;}
       Directory.CreateDirectory(Path.GetDirectoryName(file)); using(var src=e.Open())using(var dst=File.Create(file))src.CopyTo(dst);
     }
   }
 }
 static void Link(string name,string path,string args) {
   object shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
   object l=shell.GetType().InvokeMember("CreateShortcut",BindingFlags.InvokeMethod,null,shell,new object[]{Path.Combine(programFolder,name+".lnk")});
   l.GetType().InvokeMember("TargetPath",BindingFlags.SetProperty,null,l,new object[]{path});
   l.GetType().InvokeMember("Arguments",BindingFlags.SetProperty,null,l,new object[]{args});
   l.GetType().InvokeMember("WorkingDirectory",BindingFlags.SetProperty,null,l,new object[]{target});
   l.GetType().InvokeMember("Save",BindingFlags.InvokeMethod,null,l,null);
 }
 static void Install() {
   if(MessageBox.Show("Instalar KIN Wallpaper V6.2 para tu usuario?\n\nIncluye tres escenas, funciona sin Internet y no necesita privilegios de administrador. Requiere Edge WebView2 Runtime.\n\nDestino: "+target,appName,MessageBoxButtons.OKCancel,MessageBoxIcon.Information)!=DialogResult.OK)return;
   if(Process.GetProcessesByName("KIN Wallpaper").Length>0){MessageBox.Show("Cierra KIN desde la bandeja antes de continuar.",appName);return;}
   Extract(target);
   string uninstaller=Path.Combine(target,"Uninstall.exe");
   File.Copy(Application.ExecutablePath,uninstaller,true);
   Directory.CreateDirectory(programFolder);
   Link("KIN Wallpaper",installedExe,"");
   Link("Vista previa de escenas",installedExe,"--preview");
   Link("Pausar o reanudar",installedExe,"--toggle-pause");
   Link("Desinstalar KIN",uninstaller,"--uninstall");
   using(var key=Registry.CurrentUser.CreateSubKey(regPath)) {
      key.SetValue("DisplayName",appName); key.SetValue("DisplayVersion","6.2.0");key.SetValue("Publisher","Luis Rivera + Amix");
      key.SetValue("InstallLocation",target); key.SetValue("DisplayIcon",installedExe); key.SetValue("NoModify",1);key.SetValue("NoRepair",1);
      key.SetValue("UninstallString","\""+uninstaller+"\" --uninstall");
   }
   if(MessageBox.Show("Instalacion terminada. Abrir KIN como fondo animado ahora?",appName,MessageBoxButtons.YesNo,MessageBoxIcon.Information)==DialogResult.Yes)Process.Start(installedExe);
 }
 static void Uninstall() {
   if(MessageBox.Show("Desinstalar KIN Wallpaper V6.2 y sus datos locales?\n\nNo se borraran archivos ajenos a su carpeta de instalacion.",appName,MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes)return;
   foreach(var p in Process.GetProcessesByName("KIN Wallpaper")){
      try{if(String.Equals(p.MainModule.FileName,installedExe,StringComparison.OrdinalIgnoreCase)){p.CloseMainWindow();if(!p.WaitForExit(2500)){MessageBox.Show("Cierra KIN desde la bandeja y vuelve a desinstalar.",appName);return;}}}catch{MessageBox.Show("Cierra KIN antes de desinstalar.",appName);return;}
   }
   Registry.CurrentUser.DeleteSubKeyTree(regPath,false);
   if(Directory.Exists(programFolder))Directory.Delete(programFolder,true);
   // The running uninstaller cannot remove itself: a short-lived helper deletes only the dedicated folder.
   string cmd=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System),"cmd.exe");
   Process.Start(new ProcessStartInfo(cmd,"/d /c ping 127.0.0.1 -n 3 >nul & rmdir /s /q \""+target+"\""){CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden,UseShellExecute=false});
 }
 [STAThread] static int Main(string[] args) {
   try{
     if(args.Length==2&&args[0]=="--test-extract"){Extract(args[1]);return 0;}
     Application.EnableVisualStyles();
     if(args.Length==1&&args[0]=="--uninstall")Uninstall();else Install();return 0;
   }catch(Exception e){MessageBox.Show(e.Message,appName,MessageBoxButtons.OK,MessageBoxIcon.Error);return 1;}
 }
}
