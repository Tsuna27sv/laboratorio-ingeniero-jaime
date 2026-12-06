# TecnoFix - Laboratorio 3

Aplicación académica para organizar reparaciones de computadoras, impresoras y equipos de red. Incluye registro e inicio de sesión, creación y edición de órdenes, filtros por estado y persistencia local.

## Requisitos

- Node.js 20 o posterior
- npm

## Ejecutar en navegador

```bash
npm install
npm run web
```

Abre la dirección local que muestra Vite (normalmente `http://localhost:5173`). Para generar los archivos que se publican en un hosting estático, ejecuta `npm run build`; el contenido listo queda en `dist/`.

## Ejecutar en Electron

```bash
npm install
npm start
```

El comando genera primero la versión web y abre el escritorio con Electron. Para crear un instalador de Windows:

```bash
npm run desktop:dist
```

El instalador se genera en `release/`.

## Publicar la versión web

Sube el contenido de `dist/` a un hosting estático como GitHub Pages, Netlify o Cloudflare Pages. En GitHub Pages, configura la carpeta `dist` como artefacto de publicación mediante GitHub Actions. El repositorio debe incluir el código fuente, este README y el archivo de configuración del workflow si se usa.

## Demostración sugerida

1. Registra una cuenta con nombre y correo ficticios.
2. Cierra sesión e inicia sesión con esa cuenta.
3. Crea una orden, por ejemplo una laptop con falla de encendido.
4. Cambia el estado a “En reparación” y agrega una nota técnica.
5. Cierra y vuelve a abrir la orden para mostrar que los cambios siguen guardados.
6. Repite el flujo en el navegador y en la aplicación Electron.

## Alcance de almacenamiento

Esta versión es una demostración académica sin servidor. Las cuentas y órdenes se guardan en el almacenamiento local del navegador o de Electron y cada entorno tiene su propio almacenamiento; no se sincronizan entre dispositivos. La contraseña se guarda como hash con sal, pero el almacenamiento local no sustituye un sistema de autenticación de producción. Usa datos ficticios y no uses contraseñas reales.

## Si PowerShell muestra ENOENT con C:\msys64\ucrt64\bin

Revisa el valor con `npm config get script-shell`. Si aparece esa carpeta, ejecuta
`npm config delete script-shell` para volver al shell predeterminado. Si la
configuración viene de una variable de la sesión, revisa `$env:npm_config_script_shell`
y quítala con `Remove-Item Env:npm_config_script_shell` antes de ejecutar `npm start`.

## GitHub Pages

En el repositorio, abre **Settings → Pages** y selecciona **GitHub Actions**
como origen. Ejecuta el flujo **Publicar versión web en GitHub Pages** desde
**Actions**, o sube un cambio a la rama `main`. Abre la URL que muestra la
implementación y prueba el registro de una cuenta ficticia.

## Guion breve para el video

- **Introducción.** «TecnoFix es una aplicación para registrar reparaciones de
  computadoras, impresoras y equipos de red. Cada orden lleva el equipo, la falla
  reportada, el estado y las notas del taller».
- **Navegador.** Muestra la URL publicada. Registra un usuario ficticio, cierra
  sesión e inicia sesión de nuevo. Crea una orden para una laptop Dell Inspiron
  15 que no enciende. Edítala, cambia el estado a En reparación y añade
  la nota «Se revisó el cargador». Guarda, recarga y vuelve a abrir la orden.
- **Escritorio.** Muestra la terminal ejecutando `npm start`. Abre la ventana
  de Electron y repite el registro, el inicio de sesión, la creación y la
  edición. Cierra y vuelve a abrir la aplicación, y muestra el cambio guardado.
- **Cierre.** «Ambas versiones usan la misma interfaz. Cada entorno conserva
  sus cuentas y órdenes en su propio almacenamiento local».

## Íconos

La interfaz usa Material Symbols Rounded de Google mediante
`@material-symbols/svg-400` (Apache 2.0). Vite incluye solo los íconos
importados en `src/icons.js`, así que están disponibles en Electron sin conexión.
