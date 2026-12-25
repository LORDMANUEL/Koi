using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
internal static class KinUpdates {
 public const int Current=62;
 const string Origin="https://kin-golden-koi-luis.lordshadows.chatgpt.site";
 const string Endpoint=Origin+"/updates.json";
 const int Cap=16384;
 internal sealed class Update { public int Code; public string Name; public string Url; public string Sha; public long Size; public bool CanDownload {get{return Sha!=null&&Size>0;}} }
 internal static Update Parse(string input) {
   try {
     if(input==null||Encoding.UTF8.GetByteCount(input)>Cap)return null;
     var parser=new JavaScriptSerializer { MaxJsonLength=Cap,RecursionLimit=12 };
     var root=parser.DeserializeObject(input) as IDictionary<string,object>;
     object node;if(root==null||!root.TryGetValue("windows",out node))return null;
     var fields=node as IDictionary<string,object>;
     object code,name,link;
     if(fields==null||!fields.TryGetValue("versionCode",out code)||!(code is int)||!fields.TryGetValue("versionName",out name)||!(name is string)||!fields.TryGetValue("downloadUrl",out link)||!(link is string))return null;
     int n=(int)code;string version=(string)name;
     if(n<=0||version.Length<1||version.Length>40)return null;
     foreach(char c in version)if(!(Char.IsLetterOrDigit(c)||c=='.'||c=='-'||c=='_'))return null;
     Uri uri;
     if(!Uri.TryCreate((string)link,UriKind.Absolute,out uri)||uri.Scheme!="https"||!uri.IsDefaultPort||uri.Host!=new Uri(Origin).Host||!String.IsNullOrEmpty(uri.UserInfo)||!String.IsNullOrEmpty(uri.Query)||!String.IsNullOrEmpty(uri.Fragment)||!uri.AbsolutePath.StartsWith("/downloads/",StringComparison.Ordinal)||!uri.AbsolutePath.EndsWith(".exe",StringComparison.OrdinalIgnoreCase))return null;
     var result=new Update{Code=n,Name=version,Url=uri.AbsoluteUri};
     object sha,size;
     if(fields.TryGetValue("sha256",out sha)&&sha is string&&fields.TryGetValue("sizeBytes",out size)&&size is int){
       string hash=(string)sha;int len=(int)size;bool hex=hash.Length==64;foreach(char c in hash)hex=hex&&Uri.IsHexDigit(c);
       if(hex&&len>0&&len<=25*1024*1024){result.Sha=hash.ToUpperInvariant();result.Size=len;}
     }
     return result;
   }catch{return null;}
 }
 internal static Update Fetch() {
   try{
     var request=(HttpWebRequest)WebRequest.Create(Endpoint);
     request.Method="GET";request.AllowAutoRedirect=false;request.Timeout=5000;request.ReadWriteTimeout=3000;
     request.UseDefaultCredentials=false;request.Credentials=null;request.PreAuthenticate=false;request.Accept="application/json";request.UserAgent="KIN-Wallpaper";request.CachePolicy=new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore);
     using(var limit=new Timer(_=>{try{request.Abort();}catch{}},null,5500,Timeout.Infinite))
     using(var response=(HttpWebResponse)request.GetResponse()){
       if(response.StatusCode!=HttpStatusCode.OK||response.ResponseUri.AbsoluteUri!=Endpoint||response.ContentLength>Cap)return null;
       using(var read=response.GetResponseStream())using(var buffer=new MemoryStream()){
         byte[] bytes=new byte[2048];int n;while((n=read.Read(bytes,0,bytes.Length))>0){if(buffer.Length+n>Cap)return null;buffer.Write(bytes,0,n);}
         return Parse(new UTF8Encoding(false,true).GetString(buffer.ToArray()));
       }
     }
   }catch{return null;}
 }
 internal static string DownloadVerified(Update u) {
   if(u==null||u.Code<=Current||!u.CanDownload)throw new InvalidDataException("Metadatos de descarga incompletos.");
   Uri uri=new Uri(u.Url);
   if(uri.Scheme!="https"||!uri.IsDefaultPort||uri.Host!=new Uri(Origin).Host||!uri.AbsolutePath.StartsWith("/downloads/",StringComparison.Ordinal)||!uri.AbsolutePath.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)||!String.IsNullOrEmpty(uri.UserInfo)||!String.IsNullOrEmpty(uri.Query)||!String.IsNullOrEmpty(uri.Fragment))throw new InvalidDataException("Origen de descarga no permitido");
   string folder=Path.Combine(Path.GetTempPath(),"KIN-Update-"+Guid.NewGuid().ToString("N"));
   Directory.CreateDirectory(folder);
   string path=Path.Combine(folder,"KIN-Update.exe");
   try {
     var request=(HttpWebRequest)WebRequest.Create(uri);request.Method="GET";request.AllowAutoRedirect=false;request.Timeout=10000;request.ReadWriteTimeout=8000;request.UseDefaultCredentials=false;request.Credentials=null;request.PreAuthenticate=false;request.UserAgent="KIN-Wallpaper";request.CachePolicy=new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore);
     using(var limit=new Timer(_=>{try{request.Abort();}catch{}},null,90000,Timeout.Infinite))
     using(var response=(HttpWebResponse)request.GetResponse()){
       if(response.StatusCode!=HttpStatusCode.OK||response.ResponseUri.AbsoluteUri!=u.Url||(response.ContentLength>=0&&response.ContentLength!=u.Size))throw new InvalidDataException("Descarga no coincide con el manifiesto.");
       using(var input=response.GetResponseStream())using(var output=File.Create(path)){
         byte[] bytes=new byte[16384];int n;long total=0;while((n=input.Read(bytes,0,bytes.Length))>0){total+=n;if(total>u.Size||total>25*1024*1024)throw new InvalidDataException("Descarga excede limite.");output.Write(bytes,0,n);}
         if(total!=u.Size)throw new InvalidDataException("Descarga incompleta.");
       }
     }
     using(var file=File.OpenRead(path))using(var sha=System.Security.Cryptography.SHA256.Create()){
       if(!CheckPE(file))throw new InvalidDataException("Archivo no es ejecutable Windows PE.");
       file.Position=0;string actual=BitConverter.ToString(sha.ComputeHash(file)).Replace("-","");
       if(!String.Equals(actual,u.Sha,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("SHA-256 no coincide.");
     }
     return path;
   }catch{Cleanup(path);throw;}
 }
 internal static void Cleanup(string path){try{if(File.Exists(path))File.Delete(path);string folder=Path.GetDirectoryName(path);if(Directory.Exists(folder))Directory.Delete(folder,false);}catch{}}
 static bool CheckPE(Stream file){
   if(!file.CanSeek||file.Length<68)return false;
   using(var b=new BinaryReader(file,Encoding.UTF8,true)){
     file.Position=0;if(b.ReadUInt16()!=0x5a4d)return false;file.Position=0x3c;int offset=b.ReadInt32();
     if(offset<64||offset>file.Length-4)return false;file.Position=offset;return b.ReadUInt32()==0x00004550;
   }
 }
 static string Manifest(int code,string url){return "{\"windows\":{\"versionCode\":"+code+",\"versionName\":\"6.3\",\"downloadUrl\":\""+url+"\",\"notes\":\"new\"}}";}
 internal static bool SelfTest(){
   var v=Parse(Manifest(63,Origin+"/downloads/KIN.exe"));
   var equal=Parse(Manifest(62,Origin+"/downloads/KIN.exe"));
   var older=Parse(Manifest(61,Origin+"/downloads/KIN.exe"));
   var pe=new byte[72];pe[0]=0x4d;pe[1]=0x5a;pe[0x3c]=64;pe[64]=0x50;pe[65]=0x45;
   bool validPe=CheckPE(new MemoryStream(pe));pe[64]=0;bool invalidPe=!CheckPE(new MemoryStream(pe));
   var good=Parse(Manifest(63,Origin+"/downloads/KIN.exe").Replace("\"notes\":\"new\"","\"notes\":\"new\",\"sha256\":\""+new string('a',64)+"\",\"sizeBytes\":72"));
   return validPe&&invalidPe&&good!=null&&good.CanDownload&&v!=null&&!v.CanDownload&&v.Code>Current&&equal!=null&&equal.Code==Current&&older!=null&&older.Code<Current
    &&Parse(Manifest(63,"http://kin-golden-koi-luis.lordshadows.chatgpt.site/downloads/KIN.exe"))==null
    &&Parse(Manifest(63,"https://example.invalid/downloads/KIN.exe"))==null
    &&Parse(Manifest(63,Origin+"/files/KIN.exe"))==null
    &&Parse(Manifest(63,Origin+"/downloads/KIN.zip"))==null
    &&Parse(Manifest(63,Origin+"/downloads/KIN.exe?tracker=1"))==null
    &&Parse("{bad JSON")==null&&Parse(new string('a',Cap+1))==null&&Parse("{}")==null;
 }
}
