# Dr. Daniel Medina — sitio web bilingüe

Sitio estático en español e inglés para el Dr. Daniel Medina. No requiere framework ni dependencias externas. Incluye SEO técnico, datos estructurados para búsqueda y una base GEO legible por asistentes de IA.

## Desarrollo local

Desde la raíz del proyecto:

```bash
python3 -m http.server 4173 -d dist
```

Abre `http://localhost:4173`.

## Publicación 15 12 2026

El contenido desplegable está dentro de `dist/`. Puede publicarse directamente en GitHub Pages, Vercel, Netlify o cualquier hosting estático.

En Vercel usa:

- Framework preset: `Other`
- Build command: vacío
- Output directory: `dist`

GitHub Pages se publica automáticamente desde `dist/` mediante `.github/workflows/deploy-pages.yml`. Cada cambio de la página que llegue a `main` actualiza la rama `gh-pages` y el preview público.

## Reseñas y actualización automática

Las reseñas visibles y sus datos estructurados se generan desde `dist/data/reviews.json`:

```bash
node scripts/build-content.mjs
```

El flujo Google reviews está desactivado por defecto. Al activarlo consulta cada día a las 06:17 de Bogotá hasta las 50 reseñas más recientes por modificación y sustituye la selección por las que tienen texto y puntuación. El promedio corresponde a las mostradas. Conserva el original y prioriza las traducciones manuales de scripts/review-translations.json. Reutiliza las automáticas mientras el comentario siga en el conjunto y no cambie. Ante un error de API conserva la última publicación.

Cuando se obtenga acceso al perfil deben configurarse estos secretos del repositorio:

- `GBP_CLIENT_ID`
- `GBP_CLIENT_SECRET`
- `GBP_REFRESH_TOKEN`
- `GBP_ACCOUNT_ID`
- `GBP_LOCATION_ID`
- `TRANSLATION_API_KEY` restringida a Cloud Translation API Basic v2. Requiere habilitar facturación y puede generar cargos.

Usar OAuth con permiso business.manage y acceso a la ubicación. Solo se manda el comentario a Cloud Translation para detectar y traducir. Revisar el tratamiento de datos antes de activar. En GitHub → Settings → Secrets and variables → Actions, configurar los secretos y crear la variable REVIEWS_SYNC_ENABLED con valor true. Ejecutar Google reviews desde Actions en main y confirmar que Vercel acepta el commit del bot. Para pausar, retirar la variable.

Nunca se deben guardar credenciales en archivos del repositorio.

## SEO y GEO incluidos

- Metadatos canónicos, Open Graph y Twitter Cards.
- Datos estructurados `Physician`, `WebSite`, `Review` y `FAQPage`.
- `robots.txt` y `sitemap.xml`.
- `llms.txt` con identidad, servicios, credenciales y fuentes canónicas.
- Reseñas renderizadas en el HTML para que buscadores y asistentes no dependan únicamente de JavaScript.
- Subpáginas estáticas e indexables para Liposucción HD, Remodelación Costal y Mommy Makeover, generadas desde el contenido aprobado del repositorio.

## Mantenimiento semanal independiente

GitHub Actions ejecuta `.github/workflows/weekly-seo-geo.yml` todos los lunes a las 8:00 a. m. de Bogotá. El flujo no depende de ChatGPT ni de un computador encendido:

- regenera el contenido estructurado aprobado desde los datos del repositorio;
- audita metadatos, URL canónica, Open Graph, Twitter Cards, encabezados, JSON-LD, recursos, `robots.txt`, `sitemap.xml` y `llms.txt`;
- guarda el reporte como artefacto de GitHub durante 90 días;
- crea un commit únicamente cuando el generador produce un cambio real.

También se puede ejecutar manualmente en **GitHub → Actions → Weekly SEO and GEO maintenance → Run workflow**.

Antes de conectar el dominio definitivo, se deben reemplazar las URLs del preview en `index.html`, `robots.txt`, `sitemap.xml`, `llms.txt` y `scripts/build-content.mjs`.

## Contenido pendiente antes del lanzamiento

- Sustituir las imágenes provisionales de las galerías por fotografías clínicas autorizadas.
- Validar las reseñas transcritas y activar la sincronización oficial de Google Business Profile.
- Agregar políticas de privacidad y tratamiento de datos aprobadas.

## Contacto configurado

- WhatsApp: +57 317 139 8481
- Correo: dmnplasticsurgery@gmail.com
- Instagram: @dr.danielmedinan

