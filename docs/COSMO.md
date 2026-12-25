# KIN · Cosmo Launch
Escena original de un alienígena azul astronauta, cohete retro, cielo negro AMOLED y una plataforma lunar. El personaje es un diseño propio de arte procedural, no una imagen oficial de Stitch. No usa recursos externos, fuentes remotas, audio ni dependencias.

## Probar
Abrí `index.html` localmente. Tocá/clic en la escena o en Despegar. El cohete enciende el motor, sube progresivamente al cielo, vuelve suavemente a la plataforma y se puede lanzar otra vez; cambia la paleta en cada viaje. El movimiento de los ojos responde al puntero.
 
## Integrar en KIN
Copia `space-scene.js` junto a las otras escenas, carga su script y registra el módulo:
```js
const space = window.KinSpace.create(ctx); // CanvasRenderingContext2D
space.resize(logicalWidth, logicalHeight); 
space.render(phaseTime); // segundos, no tiene su propia RAF
space.point(pointerX, pointerY); // coordenadas CSS de la escena
space.interact(pointerX, pointerY, phaseTime);
```
El engine anfitrión controla RAF, velocidad, pausa y DPR; el constructor no hace I/O. Preferir DPR con máximo 2560 × 1440 o vertical equivalente. Respeta preferencia de movimiento reducido. El demo aplica 45 FPS y toma en cuenta window.__kinHostPaused. Integración Android: incluir el script en assets offline del APK y registrarlo en el motor exactamente igual.

La imagen del personaje, cohete, planeta, humo y estrellas son dibujados en Canvas, con formas y gradientes originales. El módulo puede usarse sin licencia de recurso externo. 

## Verificación
Sintaxis JavaScript, renderer Canvas real con @napi-rs/canvas, imágenes PNG a 390×844 y 1366×768, cambio de paleta al tocar y animación; modo de movimiento reducido ejecutado. El navegador Chromium no estaba disponible en la computadora de pruebas (binario faltante), por lo que las imágenes incluidas son renders directos del mismo Canvas y no capturas de un navegador. No se han probado en APK físico aún.
