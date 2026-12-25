<div align="center">

# K I N · Estanque de Luz

**Arte interactivo, fondos animados y un pequeño universo que vive en tu pantalla.**

[![Galería](https://img.shields.io/badge/Galería-Interactiva-BA8A48?style=for-the-badge)](https://kin-golden-koi-luis.lordshadows.chatgpt.site)
[![Android](https://img.shields.io/badge/Android-Local--first-31AA79?style=for-the-badge)](#android)
[![Windows](https://img.shields.io/badge/Windows-WebView2-448BD2?style=for-the-badge)](#windows)

</div>

## Cuatro escenas

| Escena | Interacción |
|---|---|
| **Golden Koi** | Peces de luz ASCII, reloj y ondas al tocar |
| **Crimson Eye** | Parpadeo, seguimiento del puntero, tres toques para enfado y vuelta a la calma |
| **Long & Steel** | Ilustración animada, dragones, humo, espada y capa; adaptación vertical |
| **Cosmo Launch** | Astronauta alienígena original, cohete, despegue, regreso y cambio de colores |

<p align="center"><img alt="Cosmo Launch: render vertical en reposo" src="docs/previews/portrait-idle.png" width="260"> <img alt="Cosmo Launch: render del despegue" src="docs/previews/portrait-launch.png" width="260"></p>

<p align="center"><img alt="Cosmo Launch: render horizontal del despegue" src="docs/previews/landscape-launch.png" width="680"></p>

### Cuatro escenas del motor local

<p align="center"><img alt="Koi" src="docs/previews/android-render/preview-koi-480x960.jpg" width="170"> <img alt="Ojo" src="docs/previews/android-render/preview-eye-480x960.jpg" width="170"> <img alt="Dragón" src="docs/previews/android-render/preview-dragon-480x960.jpg" width="170"> <img alt="Cosmo" src="docs/previews/android-render/preview-space-480x960.jpg" width="170"></p>

> Capturas del motor local en Chromium, no son pruebas de instalación física. Las capturas horizontales se encuentran en `docs/previews/android-render/`.

## Descargar

- [Galería pública y versiones anteriores](https://kin-golden-koi-luis.lordshadows.chatgpt.site/#descargas)
- [GitHub Releases](https://github.com/LORDMANUEL/Koi/releases) — canal de actualización en preparación.
- V6 Android está comprobada en un teléfono del autor. V6.2 es un candidato firmado que conserva la firma original. KIN Next V6.3 está compilado como candidato **sin firma**; todavía no se ofrece como instalador.

## Android

Fondo de pantalla nativo con `WallpaperService`; render offline, calidad automática hasta 2K y modo ahorro. KIN Next usa un identificador nuevo para poder instalarse junto a KIN anterior sin borrarlo. Las futuras versiones deben estar firmadas con la misma clave de KIN Next. El actualizador comprueba el manifiesto de GitHub, HTTPS, tamaño, SHA-256, paquete, versión y certificado; Android pide confirmación. Nunca instala silenciosamente.

## Windows

Instalador x64 con WebView2. Las versiones previas se conservan en Sites. La actualización nativa desde GitHub se incorporará y se verificará por separado.

## Estructura

- `web/`: galería y animaciones Canvas.
- `android/`: fuente de WallpaperService y actualizador.
- `windows/`: fuente histórica de V6.2 y sus recursos locales.
- `docs/`: manual, resultados, renders y guía de compilación.
- Las claves privadas de firma, contraseñas y datos de telemetría no forman parte del repositorio.

## Estado de pruebas

| Componente | Estado |
|---|---|
| Cosmo Launch vertical y horizontal | Render Canvas y prueba interactiva web |
| Android Next | Compilación sin firma y pruebas locales: 45 de actualización, 24 de perfiles |
| Instalación real y actualización GitHub | Pendientes de firma segura y publicación |
| Windows | Paquetes V6–V6.2 previos; canal GitHub pendiente |

## Créditos

Proyecto personal de **Luis Manuel Fajardo Rivera (LORDMANUEL)**, desarrollado con asistencia de Hianata Zusumiya (Amix). Cosmo Launch es un personaje de diseño propio, no una imagen oficial ni una afiliación con franquicias. El código y los recursos propios se conservan con sus avisos de autoría; las dependencias de terceros conservan sus licencias originales.

