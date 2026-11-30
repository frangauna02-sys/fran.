# Norte Estudio · página comercial (prototipo)

Página comercial de Norte Estudio: estrategia y campañas para eventos en Cipolletti, Neuquén y el Alto Valle.
Es un sitio estático de tres archivos (`index.html`, `estilos.css`, `app.js`), sin dependencias ni paso de compilación.

## Verla en tu computadora

```bash
cd norte-estudio && python3 -m http.server 8000
```

Después abrí <http://localhost:8000>.

## Recorrido

1. **Hero**: titular, botón «Solicitar una propuesta» y ubicación. La brújula sigue al cursor (o al dedo) y enciende los canales hacia los que apunta.
2. **¿Qué servicio necesitás?**: tres etapas del evento recomiendan uno de los tres servicios. Cada servicio responde qué se delega, cuánto tiempo requiere y cómo se miden los resultados.
3. **Ejemplo ilustrativo**: una jornada empresarial ficticia en tres vistas (calendario de convocatoria, pieza de campaña e informe de medición). Termina con «Consultar por este servicio», que completa el formulario.
4. **Cómo trabajamos**: los cuatro pasos.
5. **Solicitá una propuesta**: formulario y pie.

Cada sección responde al cursor con un movimiento sutil y al toque en el celular. Con «reducir movimiento» activado en el sistema, los movimientos se desactivan.

## Canal de recepción (pendiente)

El formulario **no envía nada** mientras el atributo `data-canal` del `<form id="form-propuesta">` (en `index.html`) esté vacío. En ese caso:

- un aviso en el formulario indica que el canal está pendiente;
- el botón dice «Preparar borrador de solicitud»;
- al confirmar, se muestra «Borrador · No enviado» con el texto para copiar o descargar.

Cuando el canal esté listo, poné en `data-canal` la URL que recibe las solicitudes (POST con JSON). Por ejemplo, un formulario de Formspree o un webhook de tu CRM. El botón pasa a decir «Solicitar una propuesta». Si el envío falla, el formulario vuelve a preparar un borrador y lo informa.

## Textos a confirmar

- **Tu tiempo** (en cada servicio): describe reuniones y validaciones, sin duraciones. Agregá horas o días si querés comprometerlos.
- **Ejemplo ilustrativo**: el evento, la fecha (jueves 15 de abril), las cifras y los aprendizajes son ficticios y están marcados así en la página.
