$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$csc=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if(!(Test-Path $csc)){throw "No hay compilador .NET Framework x64"}
& $csc /nologo /target:winexe /platform:x64 /optimize+ '/out:KIN Wallpaper.exe' /reference:System.dll /reference:System.Core.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll /reference:System.Web.Extensions.dll /reference:Microsoft.Web.WebView2.Core.dll /reference:Microsoft.Web.WebView2.WinForms.dll KIN.cs KinUpdates.cs
if($LASTEXITCODE -ne 0){throw "Fallo compilando KIN"}
$files=@('KIN Wallpaper.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','assets','MANUAL.md')
Compress-Archive -Path $files -DestinationPath payload.zip -Force
& $csc /nologo /target:winexe /platform:x64 /optimize+ /out:KIN_Wallpaper_V62_Update_Candidate_Setup.exe /reference:System.dll /reference:System.Windows.Forms.dll /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll /resource:payload.zip,payload.zip Setup.cs
if($LASTEXITCODE -ne 0){throw "Fallo compilando Setup"}
Get-FileHash KIN_Wallpaper_V62_Update_Candidate_Setup.exe
