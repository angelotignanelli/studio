# Bisagra · sitio del estudio

Sitio estático publicado en https://bisagra.studio (Vercel, sin build: cada push a `main` se publica).

## Cómo se genera

Desde los archivos del canvas (carpeta `project` con `Main.dc.html` y `Cierre.dc.html`):

```
node ../canvas/build-site.js <project> .   # home ES y EN
node ../canvas/cases.js .                    # casos
node ../canvas/plans.js .                    # planes
python3 ../seo/assets.py .                   # imágenes OG, íconos y variantes WebP
node ../seo/seo.js .                         # head, JSON-LD, srcset, sitemap, robots y 404
```

`seo.js` tiene los títulos y descripciones de cada página: si se suma una página, agregarla ahí.
