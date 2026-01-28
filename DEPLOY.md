# Cómo Publicar tu Juego en Internet

Dado que tu juego es "estático" (solo usa HTML, CSS y Javascript sin base de datos), publicarlo es muy fácil y gratuito. Aquí tienes la forma más sencilla:

## Opción 1: Netlify Drop (La más rápida y fácil)

Esta opción no requiere instalar nada ni usar la terminal.

1.  Abre tu navegador y ve a: [https://app.netlify.com/drop](https://app.netlify.com/drop)
2.  Si no tienes cuenta, te pedirá registrarte (puedes usar tu email o GitHub).
3.  Una vez dentro, verás un área que dice **"Drag and drop your site folder here"**.
4.  Toma la carpeta completa de tu juego (`Rana`) desde tu Escritorio y arrástrala dentro de ese recuadro en el navegador.
5.  Espera unos segundos a que se suba.
6.  ¡Listo! Netlify te dará una URL (algo como `silly-name-1234.netlify.app`). Puedes compartir ese enlace con quien quieras.

*(Nota: En la configuración del sitio en Netlify puedes cambiar ese nombre aleatorio por uno que te guste más, como `mi-juego-rana.netlify.app`)*.

## Opción 2: GitHub Pages (Ideal si usas Git)

Si quieres guardar tu código en GitHub y tener historial de cambios:

1.  Crea un nuevo repositorio público en [GitHub](https://github.com).
2.  Sube los archivos (`index.html`, `style.css`, `main.js`, etc.) al repositorio (puedes hacerlo desde la web de GitHub usando "Upload files" si no quieres usar comandos).
3.  Ve a la pestaña **Settings** del repositorio.
4.  En el menú de la izquierda, busca y haz clic en **Pages**.
5.  En "Source", selecciona `Deploy from a branch`.
6.  En "Branch", selecciona `main` (o `master`) y la carpeta `/ (root)`.
7.  Haz clic en **Save**.
8.  En unos minutos, GitHub te dará el enlace de tu juego.

## Opción 3: Vercel

Similar a Netlify:

1.  Ve a [vercel.com](https://vercel.com) y regístrate.
2.  Instala la herramienta de escritorio o conecta tu cuenta de GitHub.
3.  Importa el proyecto y sigue los pasos en pantalla.
