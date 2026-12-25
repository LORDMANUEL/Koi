# Firmas y publicación segura

- La clave de la edición KIN V6–V6.2 no se encontró tras reiniciar el entorno; sus APK existentes siguen teniendo su firma original y son compatibles entre sí. No generar un nuevo certificado usando ese mismo identificador.
- KIN Next usa `com.kin.wallpaper.next`. Mantener el KIN anterior instalado durante la migración: Android no transfiere automáticamente sus preferencias entre paquetes.
- Crear una nueva clave solo en un almacenamiento seguro bajo control del propietario. Cifrar, respaldar y verificar la recuperación antes del primer release. Nunca subir la clave ni su contraseña a GitHub, ni incluirlas en el APK.
- El APK firmado debe tener exactamente el identificador, versión y certificado de la edición que recibe actualizaciones. Para comunicar una nueva versión, publicar `updates.json` junto a la APK final, con su hash SHA-256 y tamaño real. El instalador Android requiere confirmación.
- El portal Sites es galería y conserva descargas antiguas. GitHub Releases será el origen nativo de actualizaciones de Next. No publicar una APK unsigned como instalador.
