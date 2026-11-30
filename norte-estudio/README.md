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

## Canal de recepción: Gmail

Las solicitudes llegan a un Gmail de Norte Estudio y quedan registradas en una planilla de Google Sheets. No hace falta pagar nada ni instalar otro servicio.

**Paso 1. Crear el Gmail.** Lo crea una persona en <https://accounts.google.com/signup>. Por ejemplo `norteestudio.propuestas@gmail.com` o `hola.norteestudio@gmail.com`, según cuál esté libre.

**Paso 2. Activar la recepción** (unos 5 minutos, con esa cuenta abierta):

1. Entrá a <https://script.google.com> y tocá «Nuevo proyecto».
2. Borrá lo que aparece y pegá todo el contenido de `canal/recepcion-gmail.gs`. Guardá.
3. «Implementar» → «Nueva implementación» → tipo «Aplicación web». Ejecutar como «Yo» y acceso «Cualquier usuario».
4. Autorizá los permisos que pide Google: enviar emails y crear la planilla.
5. Copiá la «URL de la aplicación web» (termina en `/exec`).

**Paso 3. Conectarlo a la página.** En `index.html`, en `<form id="form-propuesta">`:

- `data-canal="…/exec"`: la URL del paso anterior. El formulario pasa a enviar de verdad y el botón dice «Solicitar una propuesta».
- `data-email="…@gmail.com"`: el Gmail. Si un envío falla, el borrador ofrece «Enviar por email» con todo el texto listo.

Cada solicitud llega como email con asunto «Solicitud de propuesta: proyecto (nombre)». Al responder ese email, la respuesta va directo a quien la envió. Además, se suma una fila en la planilla «Norte Estudio · Solicitudes de propuesta», que se crea sola en tu Google Drive con la primera solicitud.

**Mientras no esté conectado:** el formulario no envía nada. Muestra un aviso de canal pendiente y, al confirmar, «Borrador · No enviado». Si solo completás `data-email`, el borrador ofrece «Enviar por email», que abre el correo de la persona con todo cargado.

**Protección contra spam:** el formulario tiene un campo oculto que solo completan los bots, y esas solicitudes se descartan.

## Textos a confirmar

- **Formas de trabajo**: «Digital y pauta» lista redes sociales, anuncios pagos, email y páginas de inscripción y venta. «Presencial y activaciones» lista activaciones, experiencias de marca, stands y acciones en la calle. Sacá lo que no ofrezcan.
- **Servicios**: Diagnóstico y estrategia y Campañas y convocatoria ahora hablan de marcas, negocios y eventos. Las definiciones originales eran solo para eventos.
- **Tu tiempo** (en cada servicio): describe reuniones y validaciones, sin duraciones. Agregá horas o días si querés comprometerlos.
- **Ejemplos ilustrativos**: los dos proyectos (la jornada del jueves 15 de abril y la apertura del sábado 6 de marzo), sus cifras y sus aprendizajes son ficticios y están marcados así en la página.
- **Imagen para compartir**: en `index.html`, la etiqueta `og:image` usa una ruta relativa. Cuando haya dominio, cambiala por la dirección completa (por ejemplo `https://norteestudio.com.ar/marca/compartir.jpg`), que es lo que piden WhatsApp y las redes.
