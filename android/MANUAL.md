# KIN Next · Estanque de Luz 6.3 | Candidato SIN FIRMA

**Importante:** KIN-Next-V6.3-UNSIGNED.apk es un paquete de compilación para firmar; Android no permite instalarlo sin una firma válida. No se creó ni incluyó ninguna clave. No publicar el APK sin firmar.

**Paquete nuevo:** com.kin.wallpaper.next · versionCode 63 · versionName 6.3. APK unsigned alineado: 3,793,489 bytes.
SHA-256 unsigned: 6762e4b8a9191ee0a05c3bcda34c3e98ba73dc3f69ee28b0a803d0e5aa67b0d3

## Migración paralela

KIN Next utiliza un identificador diferente a KIN V6–6.2. La clave anterior no está disponible; conservar la aplicación anterior y firmar KIN Next con una nueva clave explícita respaldada de forma segura. Cuando ese APK firmado esté disponible, instalalo como aplicación separada, elegí KIN Next en el selector de fondos y confirmá. Tus preferencias anteriores no se importan porque Android separa los paquetes; no borraremos ni desinstalaremos KIN existente. La próxima actualización de KIN Next deberá conservar exactamente su nuevo certificado.

## Uso

Las cuatro escenas Golden Koi, Crimson Eye, Long & Steel y Cosmo Launch son locales: no requieren conexión, no consultan Sites y no descargan código. La nueva escena y los fondos de orientación vertical y horizontal se incorporan como recursos locales. El selector y los textos se simplificaron; los controles táctiles tienen texto más grande y contraste legible. Abrí KIN Next, elegí escena, reloj y previsualizá/aplicá el fondo usando el selector nativo de Android. El modo automático 2K AMOLED usa resolución física hasta 1440×2560, sin aumentar artificialmente dimensiones; adapta FPS y calidad a batería y demora. JPEG alta calidad 97%, negro corregido al pintar y buffer reutilizable. Ahorro, Equilibrado, Detallado y 2K fijo siguen disponibles. El wallpaper no abre sitios ni hace solicitudes externas.

## Actualizaciones desde GitHub Releases

Solo cuando abrís los ajustes, la aplicación consulta el manifiesto de actualización público HTTPS:
https://github.com/LORDMANUEL/Koi/releases/latest/download/updates.json

El repositorio Koi existe; su primera release Next firmada todavía no está publicada. Si no responde, falla en silencio sin impedir usar el fondo local.

El aviso aparece si versionCode es estrictamente mayor que 63. "Ver versión en GitHub" abre la página del release; "Descargar e instalar" aparece únicamente si hay URL exacta de release del mismo repositorio, SHA-256 hex minúsculo y sizeBytes válido (size opcional, si existe debe coincidir). Tamaño máximo 25 MiB. El descargador no autoriza otros hosts: solo permite redirecciones HTTPS al mismo repositorio, y a rutas específicas de almacenamiento oficial release-assets.githubusercontent.com / objects.githubusercontent.com con enlaces firmados. Máximo cuatro redirecciones. No sigue HTTP, rutas de otro repo, traversal, userinfo ni puertos arbitrarios. TLS con confianza normal del sistema.

Al pulsar el botón, KIN Next descarga a cache temporal privada, verifica el tamaño, SHA-256, package com.kin.wallpaper.next, versionCode superior exacto y el certificado de firma completo frente al paquete ya instalado. Rechaza cualquier discrepancia. Luego abre el instalador Android con acceso temporal de lectura al APK; Android exige confirmación humana. No hay instalaciones silenciosas. Android 8+ puede exigir permiso explícito para instalar aplicaciones desconocidas desde KIN Next, revocable luego. No se solicita dato personal ni credencial de GitHub.

## Compilación y firma deliberada

Linux con Java, Android SDK platform 35, Build Tools 35.0.0 y ECJ 3.39.0. Configurar SDK_PLATFORM, BUILD_TOOLS, ECJ_JAR. Ejecutar bash build.sh --unsigned para producir out/KIN-Next-V6.3-UNSIGNED.apk, alineado. Bash build.sh sin argumento se detiene. Para firmar, configurar explícitamente una clave EXISTENTE mediante KIN_KEYSTORE, KIN_KEY_ALIAS, KIN_STORE_PASS y KIN_KEY_PASS, y ejecutar bash build.sh --sign. El script nunca crea claves. Mantener las credenciales fuera del ZIP y Git. Verificar el nuevo certificado y guardar respaldo seguro antes de distribuir. El manifiesto publicado debe reflejar hash y tamaño del APK FINAL FIRMADO, no del unsigned. El ejemplo incluido contiene placeholders deliberadamente no instalables.

## Verificación

Código recuperado desde fuente V6.2 Library, SHA 806ef33beac43693d45beb14d4e6141e085db92f55e29fa5ad8cb5f3b0bea423. Herramientas Android descargadas de Google y checksum del índice oficial verificado. Compilación SDK 35 y D8, zipalign y aapt2 correctos. Apksigner falla como se espera porque el APK NO ESTÁ FIRMADO. 45 comprobaciones Java de manifiesto y redirects (incluidos ataques), 24 de resolución/migración y verificación de los ocho assets, ausencia de Site y bloqueo de red del wallpaper, todas correctas.

El usuario confirmó V6 en Android MIUI anteriormente. V6.3 es compilación nueva, todavía no instalada ni firmada, sin pruebas de dispositivo o de GitHub real. El motor integra las composiciones V10 y Cosmo Launch. Las pruebas anteriores V6.2 no sustituyen una nueva prueba física. El flujo de actualización, firma final y aplicación real de fondo requieren una prueba posterior con APK firmado y release público autorizado. No se publicó ningún archivo a GitHub.
