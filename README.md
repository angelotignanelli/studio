# Bisagra · sitio del estudio

Sitio estático (HTML, CSS y JS sin dependencias). Se publica en Vercel sin configuración: framework "Other", sin comando de build y con la raíz del repo como carpeta de salida.

- `index.html`: la home completa.
- `styles.css`: estilos y animaciones.
- `main.js`: las portadas del hero que se dispersan al pasar el mouse.
- `assets/`: portadas de los casos (1600 × 1200).

## Pendiente antes de publicar

- Número de WhatsApp, email y dominio definitivos.
- Confirmar las respuestas de Preguntas sobre facturación al exterior y sobre de quién son los diseños y el código.
- Nombre del estudio (Bisagra es provisorio).

## Casos de estudio
Se generan después de la home: `node ../canvas/build-site.js <project> .` y luego `node ../canvas/cases.js .`. El contenido (ES y EN) vive en `cases.js`; las imágenes salen de `../portadas/casos.py` a `assets/casos/`.
