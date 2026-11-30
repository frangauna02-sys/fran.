# Norte Estudio · página comercial (prototipo)

Página comercial de Norte Estudio: estrategia y campañas para marcas, negocios y eventos, en digital y en presencial, en Cipolletti, Neuquén y el Alto Valle. Los eventos siguen siendo la especialidad (Event Business 360°).

Es un sitio estático de tres archivos (`index.html`, `estilos.css`, `app.js`), sin dependencias ni paso de compilación.

## Verla en tu computadora

```bash
cd norte-estudio && python3 -m http.server 8000
```

Después abrí <http://localhost:8000>.

## Recorrido

1. **Hero**: «Estrategia y campañas para marcas y eventos», botón «Solicitar una propuesta» y ubicación. La brújula tiene una mitad presencial y otra digital. Su rumbo sigue al cursor (o al dedo) y enciende los canales hacia los que apunta. Al tocar un canal (Email, Anuncios, Redes sociales, Activaciones, Experiencias o Contacto directo), el rumbo se fija en él y debajo aparece el servicio: qué buscamos lograr, qué hacemos, cómo lo medimos, en qué servicio está incluido y un botón «Consultar por esto» que completa el formulario. Los textos de cada canal están en `CANALES_INFO`, dentro de `app.js`.
2. **Marketing de distintas formas**: «Digital y pauta» y «Presencial y activaciones», cada una con ilustración, qué incluye y qué se mide. El panel que se señala se agranda.
3. **¿Qué servicio necesitás?**: tres etapas del proyecto recomiendan uno de los tres servicios. Diagnóstico y Campañas sirven para marcas, negocios y eventos; Event Business 360° es para eventos.
4. **Ejemplos ilustrativos**: dos proyectos ficticios para elegir, cada uno en tres vistas (calendario, pieza de campaña e informe de medición).
   - **Evento: jornada empresarial** en Neuquén. Termina en Event Business 360°.
   - **Marca: apertura de una tienda de indumentaria** en Cipolletti, con anuncios, redes, activaciones en la calle y email. Termina en Campañas y convocatoria.

   El botón «Consultar por este servicio» completa el formulario según el ejemplo elegido. Todos los datos están en `EJEMPLOS`, dentro de `app.js`.
5. **Cómo trabajamos**: los cuatro pasos.
6. **Solicitá una propuesta**: formulario y pie.

Cada sección responde al cursor con un movimiento sutil y al toque en el celular. Con «reducir movimiento» activado en el sistema, los movimientos se desactivan.

## Marca

El logo es una brújula: **un mismo norte, dos formas de llegar**.

- **Mitad continua (izquierda): presencial.** Una línea sólida, como lo que se toca: activaciones, stands, experiencias.
- **Mitad en puntos (derecha): digital.** Píxeles y datos: redes, anuncios, email. Cada punto se mide.
- **La aguja: el objetivo.** Sus dos mitades, presencial y digital, apuntan al mismo norte.

La mitad presencial queda a la izquierda y la digital a la derecha, igual que en la brújula del hero.

Archivos en `marca/`:

| Archivo | Uso |
| --- | --- |
| `logo.svg` | Logo completo sobre fondos claros |
| `logo-negativo.svg` | Logo completo sobre azul tinta |
| `isotipo.svg` / `isotipo-negativo.svg` | Solo la brújula (avatar de redes, sellos) |
| `favicon.svg` | Ícono de la pestaña del navegador |
| `presentacion.png` | Lámina que explica el concepto |
| `compartir.jpg` | Imagen que aparece al compartir el enlace en WhatsApp o redes (1200 × 630) |

Los textos del logo están convertidos a curvas (Inter Tight 600 para «Norte» y 400 para «Estudio»), así que se ven igual sin tener la fuente instalada.

## Canal de recepción (pendiente)

El formulario **no envía nada** mientras el atributo `data-canal` del `<form id="form-propuesta">` (en `index.html`) esté vacío. En ese caso:

- un aviso en el formulario indica que el canal está pendiente;
- el botón dice «Preparar borrador de solicitud»;
- al confirmar, se muestra «Borrador · No enviado» con el texto para copiar o descargar.

Cuando el canal esté listo, poné en `data-canal` la URL que recibe las solicitudes (POST con JSON). Por ejemplo, un formulario de Formspree o un webhook de tu CRM. El botón pasa a decir «Solicitar una propuesta». Si el envío falla, el formulario vuelve a preparar un borrador y lo informa.

## Textos a confirmar

- **Formas de trabajo**: «Digital y pauta» lista redes sociales, anuncios pagos, email y páginas de inscripción y venta. «Presencial y activaciones» lista activaciones, experiencias de marca, stands y acciones en la calle. Sacá lo que no ofrezcan.
- **Servicios**: Diagnóstico y estrategia y Campañas y convocatoria ahora hablan de marcas, negocios y eventos. Las definiciones originales eran solo para eventos.
- **Tu tiempo** (en cada servicio): describe reuniones y validaciones, sin duraciones. Agregá horas o días si querés comprometerlos.
- **Ejemplos ilustrativos**: los dos proyectos (la jornada del jueves 15 de abril y la apertura del sábado 6 de marzo), sus cifras y sus aprendizajes son ficticios y están marcados así en la página.
- **Imagen para compartir**: en `index.html`, la etiqueta `og:image` usa una ruta relativa. Cuando haya dominio, cambiala por la dirección completa (por ejemplo `https://norteestudio.com.ar/marca/compartir.jpg`), que es lo que piden WhatsApp y las redes.
