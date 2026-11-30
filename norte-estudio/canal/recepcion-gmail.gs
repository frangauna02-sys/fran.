/**
 * Norte Estudio · Recepción de solicitudes de propuesta
 *
 * Recibe las solicitudes del formulario de la página, las manda por email a esta
 * cuenta de Gmail y las guarda en una planilla de Google Sheets.
 *
 * Cómo instalarlo (una sola vez, con la cuenta de Gmail que va a recibir las solicitudes):
 *   1. Entrá a https://script.google.com y tocá «Nuevo proyecto».
 *   2. Borrá lo que aparece y pegá todo este archivo. Guardá (Ctrl + S).
 *   3. «Implementar» → «Nueva implementación» → tipo «Aplicación web».
 *      - Ejecutar como: «Yo».
 *      - Quién tiene acceso: «Cualquier usuario».
 *   4. Autorizá los permisos que pide Google (enviar emails y crear la planilla).
 *   5. Copiá la «URL de la aplicación web» (termina en /exec) y ponela en
 *      data-canal="" del formulario, en index.html.
 *
 * Si después cambiás este código, hacé «Implementar» → «Gestionar implementaciones»
 * → editar → «Nueva versión», para que la misma URL use el código nuevo.
 */

// Opcional: otra dirección que reciba las solicitudes. Si queda vacía, llegan a esta cuenta.
const DESTINO = '';
const TITULO_PLANILLA = 'Norte Estudio · Solicitudes de propuesta';
const COLUMNAS = [
  ['recibida', 'Recibida'], ['impulsar', 'Qué quiere impulsar'], ['servicio', 'Servicio'],
  ['proyecto', 'Proyecto'], ['formas', 'Formas'], ['fecha', 'Fecha o plazo'],
  ['localidad', 'Localidad'], ['objetivo', 'Objetivo'], ['delegar', 'Qué quiere delegar'],
  ['nombre', 'Nombre'], ['organizacion', 'Organización'], ['tipo', 'Tipo de organización'],
  ['email', 'Email'], ['telefono', 'Teléfono']
];

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // Trampa para bots: el campo «sitio_web» está oculto y una persona nunca lo completa.
    if (d.sitio_web) return responder({ ok: true });
    const limpio = (v, max) => String(v || '').trim().slice(0, max || 500);
    const email = limpio(d.email, 200);
    if (!limpio(d.nombre) || !limpio(d.proyecto) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return responder({ ok: false, error: 'Faltan datos obligatorios.' });
    }
    d.recibida = new Date();
    guardarEnPlanilla(d, limpio);
    MailApp.sendEmail({
      to: DESTINO || Session.getEffectiveUser().getEmail(),
      replyTo: email,
      name: 'Web de Norte Estudio',
      subject: 'Solicitud de propuesta: ' + limpio(d.proyecto, 80) + ' (' + limpio(d.nombre, 60) + ')',
      body: limpio(d.texto, 5000) + '\n\nRespondé este email para contestarle directamente a ' + email + '.'
    });
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  }
}

// Al abrir la URL en el navegador se ve si el canal está activo.
function doGet() {
  return responder({ ok: true, mensaje: 'Canal de solicitudes de Norte Estudio activo.' });
}

function guardarEnPlanilla(d, limpio) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PLANILLA_ID');
  let hoja;
  if (id) {
    hoja = SpreadsheetApp.openById(id).getSheets()[0];
  } else {
    const libro = SpreadsheetApp.create(TITULO_PLANILLA);
    props.setProperty('PLANILLA_ID', libro.getId());
    hoja = libro.getSheets()[0];
    hoja.setName('Solicitudes');
    hoja.appendRow(COLUMNAS.map(c => c[1]));
    hoja.setFrozenRows(1);
  }
  // Un texto que empieza con = + - @ se guarda como texto, no como fórmula.
  const seguro = v => (/^[=+\-@]/.test(v) ? "'" + v : v);
  hoja.appendRow(COLUMNAS.map(c => (c[0] === 'recibida' ? d.recibida : seguro(limpio(d[c[0]], 1000)))));
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
