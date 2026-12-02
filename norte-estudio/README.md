# Norte Estudio · página comercial (prototipo)

Página comercial de Norte Estudio: estrategia y campañas para marcas, negocios y eventos, en digital y en presencial, en el Alto Valle de Río Negro y Neuquén (la marca se presenta sin ciudad). Los eventos siguen siendo la especialidad (Event Business 360°).

Es un sitio estático de tres archivos (`index.html`, `estilos.css`, `app.js`), sin dependencias ni paso de compilación.

## Verla en tu computadora

```bash
cd norte-estudio && python3 -m http.server 8000
```

Después abrí <http://localhost:8000>.

## Recorrido

1. **Hero**: «Estrategia y campañas para marcas y eventos», botón «Solicitar una propuesta» y ubicación. La brújula tiene una mitad presencial y otra digital. Su rumbo sigue al cursor (o al dedo) y enciende los canales hacia los que apunta. Al tocar un canal (Email, Anuncios, Redes sociales, Activaciones, Experiencias o Contacto directo), el rumbo se fija en él y debajo aparece el servicio: qué buscamos lograr, qué hacemos, cómo lo medimos, en qué servicio está incluido y un botón «Consultar por este canal» que completa el formulario. En pantallas táctiles o angostas, debajo de la brújula aparecen también los canales como botones. Los textos de cada canal están en `CANALES_INFO`, dentro de `app.js`.
2. **Marketing de distintas formas**: «Digital y pauta» y «Presencial y activaciones», cada una con ilustración, qué incluye y qué se mide. El panel que se señala se agranda.
3. **¿Qué servicio necesitás?**: tres etapas del proyecto recomiendan uno de los tres servicios. Diagnóstico y Campañas sirven para marcas, negocios y eventos; Event Business 360° es para eventos.
4. **Ejemplos ilustrativos**: dos casos tipo para elegir (nombres y cifras de ejemplo), cada uno en tres vistas (calendario, pieza de campaña e informe de medición).
   - **Evento: jornada empresarial** en Neuquén. Termina en Event Business 360°.
   - **Marca: apertura de una tienda de indumentaria** en Cipolletti, con anuncios, redes, activaciones en la calle y email. Termina en Campañas y convocatoria.

   El botón «Consultar por este servicio» completa el formulario según el ejemplo elegido. Todos los datos están en `EJEMPLOS`, dentro de `app.js`.
4b. **Trabajos que hicimos**: tres proyectos reales (Fanny Ferrere Eventos, RUTRAC y Samsara), cada uno con año, tipo, lugar, qué se hizo, canales y resultado. Los canales usan el lenguaje del logo: puntos para lo digital, línea para lo presencial y un círculo para estrategia e identidad. Está en `index.html`, sección `#trabajos`.
5. **Cómo trabajamos**: los cuatro pasos.
6. **Solicitá una propuesta**: formulario y pie. El formulario pide solo lo esencial (qué impulsar, servicio, una línea, nombre y email); el resto queda en «Sumar más detalles», que se abre solo si ya hay datos cargados o si se llegó desde un botón «Consultar por este canal».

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

## Publicación: norteestudiomkt.com

El dominio se registra en Cloudflare y la página se publica con Cloudflare Pages, directo desde la carpeta `norte-estudio/` de este repositorio. No hay paso de compilación.

**En línea:** <https://norte-estudio.pages.dev> (proyecto `norte-estudio` de Cloudflare Pages). Cada cambio que se sube a la rama de producción se publica solo en uno o dos minutos.

Configuración del proyecto en Cloudflare Pages:

| Opción | Valor |
| --- | --- |
| Repositorio | `frangauna02-sys/fran.` |
| Rama de producción | la rama donde está esta carpeta (hoy `claude/magical-goodall-90s9f3`; pasa a `main` cuando se una) |
| Framework | Ninguno |
| Comando de compilación | vacío (si lo exige, `exit 0`) |
| Directorio de salida | `norte-estudio` |
| Rutas que disparan publicación | `norte-estudio/*` |
| Despliegues de vista previa | Ninguno, para que las actualizaciones de noticias de `main` no gasten publicaciones |
| Dominios | `norteestudiomkt.com` y `www.norteestudiomkt.com` |

Archivos para esta publicación:

- `robots.txt` y `sitemap.xml`: para los buscadores.
- `404.html`: la página que aparece si alguien entra a una dirección que no existe.
- `_headers`: cabeceras de seguridad y caché de la carpeta `marca/`.
- En `index.html`, la dirección canónica, la imagen para compartir y los datos estructurados ya apuntan a `https://norteestudiomkt.com/`.

## Canal de recepción: Gmail

Las solicitudes llegan a un Gmail de Norte Estudio y quedan registradas en una planilla de Google Sheets. No hace falta pagar nada ni instalar otro servicio.

**Paso 1. Gmail: listo.** La cuenta es `norteestudiomkt@gmail.com`. Ya está en `data-email` del formulario, en el pie de la página y en los datos estructurados para buscadores.

**Paso 2. Recepción: activa.** El script de `canal/recepcion-gmail.gs` está publicado como aplicación web desde norteestudiomkt@gmail.com, y su dirección ya está en `data-canal` del formulario. Se probó el 30/11/2026 con dos solicitudes reales: una directa y otra desde el formulario en el navegador.

Cada solicitud llega como email con asunto «Solicitud de propuesta: proyecto (nombre)». Al responder ese email, la respuesta va directo a quien la envió. Además, se suma una fila en la planilla «Norte Estudio · Solicitudes de propuesta», en el Drive de esa cuenta.

**Si cambiás el script:** en Apps Script entrá a «Implementar» → «Gestionar implementaciones» → lápiz → «Nueva versión». Así se mantiene la misma dirección. Si creás una implementación nueva, la dirección cambia y hay que actualizar `data-canal`.

**Para revisar que el canal está activo:** abrí la dirección de `data-canal` en el navegador. Tiene que mostrar «Canal de solicitudes de Norte Estudio activo».

**Si `data-canal` queda vacío:** el formulario no envía nada. Muestra un aviso de canal pendiente y, al confirmar, «Borrador · No enviado». Si solo completás `data-email`, el borrador ofrece «Enviar por email», que abre el correo de la persona con todo cargado.

**Protección contra spam:** el formulario tiene un campo oculto que solo completan los bots, y esas solicitudes se descartan.

## Textos a confirmar

- **Formas de trabajo**: «Digital y pauta» lista redes sociales, anuncios pagos, email y páginas de inscripción y venta. «Presencial y activaciones» lista activaciones, experiencias de marca, stands y acciones en la calle. Sacá lo que no ofrezcan.
- **Servicios**: Diagnóstico y estrategia y Campañas y convocatoria ahora hablan de marcas, negocios y eventos. Las definiciones originales eran solo para eventos.
- **Tu tiempo** (en cada servicio): describe reuniones y validaciones, sin duraciones. Agregá horas o días si querés comprometerlos.
- **Ejemplos ilustrativos**: los dos proyectos (la jornada del jueves 15 de abril y la apertura del sábado 6 de marzo), sus cifras y sus aprendizajes son de ejemplo y la página lo aclara una vez, en la presentación de la sección.
