# Matriz de verificación

| Comprobación | Resultado |
|---|---|
| Galería web cuatro escenas | Verificada en navegador de prueba; Cosmo Launch responde al toque y activa propulsión |
| Cosmo 390×844 y 1366×768 | Render Canvas real; cambio de paleta, seguimiento y movimiento reducido |
| Android Next | Compilación alineada sin firma, paquete independiente |
| Manifiesto y redirecciones | 45 pruebas Java aprobadas |
| Resolución y migración | 24 pruebas Java aprobadas |
| Wallpaper local | Verificación estática de assets y bloqueo de solicitudes externas |
| Instalación física Next | No certificada |
| Descarga de actualización real desde GitHub | Pendiente de release firmado |
| Windows V6.2 | Fuente histórica; no certifica Windows Next ni el canal GitHub |

## Verificación reproducible de recursos y render

Los recursos recuperados del respaldo se cotejaron con los SHA-256 esperados por el APK. Prueba independiente del SDK:

```bash
python android/tests/static_package_check.py --source-only
```

Con Python, Playwright, Pillow y Chromium instalado:

```bash
CHROMIUM_PATH=/ruta/al/chromium python android/renderer_smoke.py
```

Resultado de ejecución en Chromium: 96 fotogramas, 12 distintos para cada una de las cuatro escenas y cada orientación (480×960 y 960×480). Se comprobaron dimensiones, diversidad visual, llamadas táctiles, reloj visible/oculto y ausencia de peticiones a orígenes externos. Las ocho capturas se guardaron en `docs/previews/android-render/`. Esto verifica el motor web empaquetable, no una APK ejecutada físicamente. El candidato firmado y la publicación de Releases siguen pendientes.
