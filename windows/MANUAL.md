# KIN Wallpaper V6.2 (candidato con avisos) · Windows 10/11 x64

## Instalar
1. Cerrar cualquier versión de KIN desde la bandeja de Windows.
2. Abrir KIN_Wallpaper_V62_Update_Candidate_Setup.exe. Confirmar la instalación por usuario (no requiere administrador).
3. Requiere Microsoft Edge WebView2 Runtime x64 previamente instalado. Si falta, instalar el runtime oficial de Microsoft; no se descarga automáticamente.
4. Al terminar, escoger «Sí» para activar el fondo, o abrir «KIN Wallpaper» desde Inicio.

## Uso
- Desde el icono de la bandeja: elegir Golden Koi, Crimson Eye o Long & Steel. También hay vista previa de la galería, control de velocidad, reloj y pausa.
- En el escritorio: los clics interactúan con la escena. La animación se pausa automáticamente mientras otra aplicación está en primer plano; el reloj continúa.
- La opción «Galería online (navegador)» abre el sitio en el navegador predeterminado: allí estarán las nuevas escenas en línea, sin acceso al host o a datos locales. Puede exigir iniciar sesión. Las tres escenas incluidas no requieren Internet.
- Para volver al fondo local, cerrar el navegador; elegir la escena desde la bandeja.

## Desinstalar
Cerrar KIN desde la bandeja y abrir «Desinstalar KIN» en Inicio o en Configuración > Aplicaciones instaladas. Se eliminan sus accesos directos y datos locales. La edición portable antigua no se elimina.

## Alcance
Fondo para la pantalla primaria. La colocación del fondo depende de Explorer (WorkerW); si no está disponible, usar la vista previa. No se instala servicio, controlador, tarea programada ni inicio automático. No hay cámara.

## Fondo online (Sites)
- Selecciona «Fondo online (Sites)» en la bandeja. Solo se carga el origen exacto HTTPS del sitio KIN, sin objetos nativos, mensajería web, descargas ni permisos del navegador.
- Usá «Siguiente escena online» para recorrer escenas publicadas. «Volver a escenas locales» recupera las incluidas.
- Si no hay red, el sitio no corresponde o pide autenticación externa, se vuelve al fondo offline. Las sesiones de login no se solicitan en el fondo. Para acceder al sitio protegido, usá la opción del navegador.
- El sitio debe ser público y compatible con modo wallpaper (parámetro ?wallpaper=1).

## Avisos de nuevas versiones
- KIN consulta una sola vez al iniciar la aplicacion el manifiesto publico HTTPS; no envia nombre, cuenta, identificador ni datos personales. La consulta web implica la IP habitual de la conexion.
- Tambien podes usar «Buscar actualizaciones» desde la bandeja. Si versionCode es mayor que 62, aparece un aviso. El enlace abre exclusivamente la seccion Descargas del sitio en el navegador.
- No descarga ni instala actualizaciones automaticamente. Si el manifiesto incluye SHA-256 y tamano, el menu «Descargar e instalar...» se activa; exige confirmacion antes de descargar y otra antes de abrir el instalador. Solo acepta HTTPS del mismo origen, maximo 25 MiB, sin redirecciones, y verifica tamano, SHA-256 y formato ejecutable PE. El hash no sustituye Authenticode. No se desactivan las protecciones de Windows. Si no hay red, no molesta al usuario; las escenas locales siguen funcionando.
- El lienzo local limita la resolucion interna a un maximo de 2560 × 1440 (o vertical equivalente), conserva los FPS objetivo y los fondos de escena usan negro AMOLED.

### Compilación desde el repositorio
Esta carpeta conserva el código Windows V6.2. El SDK WebView2 oficial de Microsoft no se incluye como binario en Git. Descargá el paquete NuGet Microsoft.Web.WebView2 y ubicá `Microsoft.Web.WebView2.Core.dll`, `Microsoft.Web.WebView2.WinForms.dll` y `WebView2Loader.dll` x64 junto al script antes de ejecutar `build.ps1`. Las DLL deben provenir de la versión del SDK compatible con la aplicación. No se declara probado el canal GitHub en Windows. 
