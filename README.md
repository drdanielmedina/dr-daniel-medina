# Dr. Daniel Medina — sitio web bilingüe

Sitio estático en español e inglés para el Dr. Daniel Medina. No requiere framework ni dependencias externas. Incluye SEO técnico, datos estructurados para búsqueda y una base GEO legible por asistentes de IA.

## Desarrollo local

Desde la raíz del proyecto:

```bash
python3 -m http.server 4173 -d dist
```

Abre `http://localhost:4173`.

## Publicación 17 12 2026

El contenido desplegable está dentro de `dist/`. Puede publicarse directamente en GitHub Pages, Vercel, Netlify o cualquier hosting estático.

En Vercel usa:

- Framework preset: `Other`
- Build command: vacío
- Output directory: `dist`

GitHub Pages se publica automáticamente desde `dist/` mediante `.github/workflows/deploy-pages.yml`. Cada cambio de la página que llegue a `main` actualiza la rama `gh-pages` y el preview público.

## Reseñas de Google

La portada consulta `/api/google-reviews` en Vercel. La función lee hasta ocho reseñas recientes y devuelve los textos y las estrellas junto con el promedio y el total informados por Google. La portada distingue la traducción que trae Google cuando la respuesta incluye el original seguido de «Translated by Google». Si una reseña llega en un solo idioma, conserva el texto original. Si falla la consulta, sigue visible la selección existente de `dist/data/reviews.json`.

En **Vercel → dr-daniel-medina → Environment Variables**, configura estas variables para **Production**:

| Variable | Valor |
| --- | --- |
| `GBP_CLIENT_ID` | ID de cliente OAuth de Google |
| `GBP_CLIENT_SECRET` | Secreto de cliente OAuth, de tipo Secret |
| `GBP_REFRESH_TOKEN` | Token de actualización, de tipo Secret |
| `GBP_ACCOUNT_ID` | ID de la cuenta de Perfil de Empresa |
| `GBP_LOCATION_ID` | ID del consultorio |

El permiso OAuth es `https://www.googleapis.com/auth/business.manage`. Las variables de Vercel se aplican en el siguiente despliegue. Con las cinco guardadas, despliega y comprueba la portada en español e inglés. El endpoint devuelve `503` si falta configuración y `502` si Google no responde correctamente. Las reseñas se consultan en tiempo de ejecución, con `Cache-Control: no-store`. Las credenciales se usan en el servidor. La selección estática se regenera manualmente con `node scripts/build-content.mjs`.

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

