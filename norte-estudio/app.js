/* Norte Estudio · página comercial
   Interacciones sin dependencias: cada sección responde al cursor y al toque,
   selector de servicio, ejemplo ilustrativo en tres vistas y formulario con borrador. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const wrap = a => ((a % 360) + 540) % 360 - 180;
  document.documentElement.classList.add('js');

  const SERVICIOS = {
    diagnostico: 'Diagnóstico y estrategia',
    campanas: 'Campañas y convocatoria',
    360: 'Event Business 360°',
    'no-se': 'Todavía no lo sé'
  };
  const IMPULSAR = { marca: 'Una marca o negocio', evento: 'Un evento' };

  /* ---------- 1. Secciones que responden al cursor y al toque ---------- */
  function onda(sec, cx, cy) {
    if (reduce.matches) return;
    const r = sec.getBoundingClientRect();
    const d = document.createElement('span');
    d.className = 'onda';
    d.style.left = (cx - r.left) + 'px';
    d.style.top = (cy - r.top) + 'px';
    sec.appendChild(d);
    d.addEventListener('animationend', () => d.remove());
  }

  function reaccion(sec, alCuadro) {
    const st = { tx: 0, ty: 0, x: 0, y: 0, tmx: 50, tmy: 30, mx: 50, my: 30, cx: null, cy: null, raf: 0, timer: 0 };
    const apuntar = (cx, cy) => {
      const r = sec.getBoundingClientRect();
      st.tmx = (cx - r.left) / r.width * 100;
      st.tmy = (cy - r.top) / r.height * 100;
      st.tx = Math.max(-1, Math.min(1, st.tmx / 50 - 1));
      st.ty = Math.max(-1, Math.min(1, (cy - r.top) / Math.min(r.height, innerHeight) * 2 - 1));
      st.cx = cx; st.cy = cy;
      sec.classList.add('is-active');
      mover();
    };
    const soltar = () => {
      st.tx = 0; st.ty = 0; st.cx = null; st.cy = null;
      sec.classList.remove('is-active');
      mover();
    };
    sec.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') apuntar(e.clientX, e.clientY); });
    sec.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') soltar(); });
    sec.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      apuntar(e.clientX, e.clientY);
      onda(sec, e.clientX, e.clientY);
      clearTimeout(st.timer);
      st.timer = setTimeout(soltar, 1600);
    }, { passive: true });

    function mover() { if (!st.raf) st.raf = requestAnimationFrame(cuadro); }
    function cuadro() {
      st.raf = 0;
      const k = reduce.matches ? 1 : 0.085;
      st.x += (st.tx - st.x) * k;
      st.y += (st.ty - st.y) * k;
      st.mx += (st.tmx - st.mx) * 0.2;
      st.my += (st.tmy - st.my) * 0.2;
      sec.style.setProperty('--px', st.x.toFixed(4));
      sec.style.setProperty('--py', st.y.toFixed(4));
      sec.style.setProperty('--mx', st.mx.toFixed(2) + '%');
      sec.style.setProperty('--my', st.my.toFixed(2) + '%');
      const quieto = alCuadro ? alCuadro(st, k) : true;
      const falta = Math.abs(st.tx - st.x) > 0.0015 || Math.abs(st.ty - st.y) > 0.0015 ||
        Math.abs(st.tmx - st.mx) > 0.05 || Math.abs(st.tmy - st.my) > 0.05;
      if (falta || !quieto) mover();
    }
    return { mover };
  }

  /* Brújula del hero: el rumbo sigue al cursor o al toque y enciende los canales que apunta */
  const brujula = $('.brujula');
  let alCuadroHero = null;
  let nodosB = [];
  let fijado = null; // canal elegido: el rumbo queda apuntándolo
  if (brujula) {
    let marcas = '';
    for (let i = 0; i < 72; i++) {
      const a = i * 5 * Math.PI / 180, larga = i % 9 === 0, r1 = larga ? 314 : 324, r2 = 336;
      marcas += `<line x1="${(r1 * Math.sin(a)).toFixed(1)}" y1="${(-r1 * Math.cos(a)).toFixed(1)}" x2="${(r2 * Math.sin(a)).toFixed(1)}" y2="${(-r2 * Math.cos(a)).toFixed(1)}"${larga ? ' class="larga"' : ''}/>`;
    }
    $('.b-marcas', brujula).innerHTML = marcas;
    const rumbo = $('.b-rumbo', brujula);
    const capas = $$('[data-svg-depth]', brujula).map(g => ({ g, d: +g.dataset.svgDepth }));
    nodosB = $$('.b-nodo', brujula).map(el => ({ el, id: el.dataset.canal, a: +el.dataset.angulo }));
    const nodos = nodosB;
    let ang = 0;
    alCuadroHero = (st, k) => {
      let meta = fijado ? fijado.a : 0;
      if (!fijado && st.cx != null) {
        const r = brujula.getBoundingClientRect();
        const dx = st.cx - (r.left + r.width / 2), dy = st.cy - (r.top + r.height / 2);
        meta = Math.hypot(dx, dy) > 10 ? Math.atan2(dx, -dy) * 180 / Math.PI : ang;
      }
      const dif = wrap(meta - ang);
      ang = wrap(ang + dif * (reduce.matches ? 1 : 0.1));
      rumbo.setAttribute('transform', `rotate(${ang.toFixed(2)})`);
      if (!reduce.matches) capas.forEach(({ g, d }) => g.setAttribute('transform', `translate(${(st.x * d).toFixed(2)} ${(st.y * d).toFixed(2)})`));
      nodos.forEach(n => n.el.classList.toggle('on', Math.abs(wrap(n.a - ang)) < 24));
      return Math.abs(dif) < 0.1;
    };
  }

  let heroReact = null;
  $$('[data-react]').forEach(sec => {
    const esHero = sec.classList.contains('hero');
    const r = reaccion(sec, esHero ? alCuadroHero : null);
    if (esHero) heroReact = r;
  });

  /* Canales de la brújula: al elegir uno aparece el servicio y qué buscamos lograr */
  const CANALES_INFO = {
    email: { forma: 'digital', titulo: 'Email marketing',
      logro: 'Que quienes ya te conocen vuelvan a responder: consultas, compras o inscripciones desde tu propia base.',
      hace: 'Envíos segmentados por interés: invitaciones, novedades y recordatorios en el momento justo.',
      mide: 'Aperturas, clics y resultados que llegan desde cada envío.', serv: ['campanas', '360'] },
    anuncios: { forma: 'digital', titulo: 'Anuncios pagos',
      logro: 'Llegar a público nuevo que todavía no te conoce y convertirlo en consultas, ventas o inscripciones.',
      hace: 'Campañas segmentadas por intereses, cargo, rubro o localidad. Redistribuimos el presupuesto según la respuesta.',
      mide: 'Costo por resultado y conversiones de cada anuncio.', serv: ['campanas', '360'] },
    redes: { forma: 'digital', titulo: 'Redes sociales',
      logro: 'Que tu marca o tu evento esté presente y genere confianza antes de que alguien decida.',
      hace: 'Calendario de publicaciones e historias con mensajes pensados para cada etapa de la campaña.',
      mide: 'Alcance en tu público, interacciones y visitas a tu página.', serv: ['campanas', '360'] },
    activaciones: { forma: 'presencial', titulo: 'Activaciones',
      logro: 'Que te conozcan en persona y sumar contactos para seguir la conversación.',
      hace: 'Acciones en lugares donde circula tu público, que invitan a participar y a dejar un contacto.',
      mide: 'Personas que participaron, contactos registrados y consultas con el código de la acción.', serv: ['campanas'] },
    experiencias: { forma: 'presencial', titulo: 'Experiencias de marca y stands',
      logro: 'Que tu marca o tu evento quede asociado a una buena experiencia y se recomiende.',
      hace: 'Experiencias y stands pensados para que el público pruebe, participe y recuerde lo que vivió.',
      mide: 'Participantes, contactos registrados y consultas posteriores.', serv: ['campanas'] },
    contacto: { forma: 'presencial', titulo: 'Contacto directo',
      logro: 'Asegurar la respuesta de quienes más importan: clientes, empresas o instituciones clave.',
      hace: 'Invitaciones personales y seguimiento uno a uno a una lista de cuentas prioritarias.',
      mide: 'Respuestas y confirmaciones sobre el total de invitados.', serv: ['campanas', '360'] }
  };
  const FORMAS_NOMBRE = { digital: 'Digital y pauta', presencial: 'Presencial y activaciones' };
  const panelCanal = $('#canal-panel');
  const panelIdle = $('.canal-idle', panelCanal);
  const panelDet = $('.canal-det', panelCanal);
  let canalSel = null;

  function seleccionarCanal(id, enfocar) {
    if (id === canalSel) { cerrarCanal(true); return; }
    const c = CANALES_INFO[id];
    if (!c) return;
    canalSel = id;
    fijado = nodosB.find(n => n.id === id) || null;
    nodosB.forEach(n => {
      n.el.classList.toggle('sel', n === fijado);
      n.el.setAttribute('aria-pressed', String(n === fijado));
    });
    const servs = c.serv.map(sv => `<a href="#srv-${sv}" data-ver-servicio="${sv}">${SERVICIOS[sv]}</a>`).join(', ');
    panelDet.innerHTML =
      `<div class="cd-top"><span class="cd-forma" data-forma="${c.forma}">${FORMAS_NOMBRE[c.forma]}</span>` +
      `<button type="button" class="cd-cerrar" aria-label="Cerrar y volver a la brújula"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div>` +
      `<h2 tabindex="-1">${c.titulo}</h2>` +
      `<p class="cd-logro"><span class="cd-etq">Qué buscamos lograr</span>${c.logro}</p>` +
      `<div class="cd-grid"><p><span class="cd-etq">Qué hacemos</span>${c.hace}</p><p><span class="cd-etq">Cómo lo medimos</span>${c.mide}</p></div>` +
      `<div class="cd-pie"><p class="cd-serv"><span class="cd-etq">Servicio</span>${servs}</p>` +
      `<a class="btn btn-primary btn-s" href="#propuesta" data-forma-interes="${FORMAS_NOMBRE[c.forma]}" data-interes="${c.titulo}">Consultar por este canal</a></div>`;
    panelIdle.hidden = true;
    panelDet.hidden = false;
    if (heroReact) heroReact.mover();
    if (enfocar) $('h2', panelDet).focus({ preventScroll: true });
    const r = panelDet.getBoundingClientRect();
    if (r.bottom > innerHeight) panelDet.scrollIntoView({ behavior: comportamiento(), block: 'nearest' });
  }
  function cerrarCanal(volverFoco) {
    const previo = nodosB.find(n => n.id === canalSel);
    canalSel = null;
    fijado = null;
    nodosB.forEach(n => { n.el.classList.remove('sel'); n.el.setAttribute('aria-pressed', 'false'); });
    panelDet.hidden = true;
    panelIdle.hidden = false;
    if (heroReact) heroReact.mover();
    if (volverFoco && previo) previo.el.focus({ preventScroll: true });
  }
  nodosB.forEach(n => {
    n.el.addEventListener('click', () => seleccionarCanal(n.id, false));
    n.el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarCanal(n.id, false); }
    });
  });
  $$('.canal-chips button', panelCanal).forEach(b => b.addEventListener('click', () => seleccionarCanal(b.dataset.canal, true)));
  panelDet.addEventListener('click', e => {
    if (e.target.closest('.cd-cerrar')) { cerrarCanal(true); return; }
    const v = e.target.closest('[data-ver-servicio]');
    if (v) {
      e.preventDefault();
      elegir(v.dataset.verServicio, false);
      document.getElementById('srv-' + v.dataset.verServicio).scrollIntoView({ behavior: comportamiento(), block: 'start' });
    }
  });
  $('.hero').addEventListener('keydown', e => { if (e.key === 'Escape' && canalSel) cerrarCanal(true); });

  /* Tarjetas que se inclinan apenas hacia el cursor o el dedo */
  $$('[data-tilt]').forEach(el => {
    let timer;
    const poner = (cx, cy) => {
      if (reduce.matches) return;
      const r = el.getBoundingClientRect();
      const x = (cx - r.left) / r.width - 0.5, y = (cy - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', (x * 2).toFixed(3));
      el.style.setProperty('--ry', (y * 2).toFixed(3));
      el.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      el.classList.add('is-tilt');
    };
    const quitar = () => {
      el.style.setProperty('--rx', 0);
      el.style.setProperty('--ry', 0);
      el.classList.remove('is-tilt');
    };
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') poner(e.clientX, e.clientY); });
    el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') quitar(); });
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      poner(e.clientX, e.clientY);
      clearTimeout(timer);
      timer = setTimeout(quitar, 800);
    }, { passive: true });
  });

  /* Botones magnéticos (solo con mouse) */
  if (finePointer.matches && !reduce.matches) {
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => {
        b.style.setProperty('--bx', '0px');
        b.style.setProperty('--by', '0px');
      });
    });
  }

  const comportamiento = () => (reduce.matches ? 'auto' : 'smooth');

  /* ---------- 2. Formas: digital y presencial ---------- */
  const formas = $$('.forma');
  const activarForma = f => formas.forEach(x => x.classList.toggle('on', x === f));
  formas.forEach(f => {
    f.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') activarForma(f); });
    f.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') activarForma(null); });
    f.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') activarForma(f.classList.contains('on') ? null : f); }, { passive: true });
    f.addEventListener('focus', () => activarForma(f));
    f.addEventListener('blur', () => activarForma(null));
  });

  /* ---------- 3. ¿Qué servicio necesitás? ---------- */
  const etapas = $$('.etapa');
  const gridSrv = $('.servicios-grid');
  const tarjetas = $$('.servicio');
  const guia = $('.guia');
  function elegir(id, desplazar) {
    etapas.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.servicio === id)));
    tarjetas.forEach(c => c.classList.toggle('is-rec', c.dataset.servicio === id));
    if (id) gridSrv.dataset.sel = id; else delete gridSrv.dataset.sel;
    guia.textContent = id ? `Te recomendamos empezar por ${SERVICIOS[id]}.` : '';
    if (desplazar && id) {
      const t = tarjetas.find(c => c.dataset.servicio === id);
      const r = t.getBoundingClientRect();
      if (r.top > innerHeight * 0.75 || r.bottom < 80) t.scrollIntoView({ behavior: comportamiento(), block: 'start' });
    }
  }
  etapas.forEach(b => b.addEventListener('click', () => elegir(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.servicio, true)));
  $('.ver-todos').addEventListener('click', () => elegir(null));

  /* ---------- 4. Ejemplos ilustrativos ---------- */
  // Dos casos tipo: uno de evento y otro de marca. Los nombres y las cifras son de ejemplo.
  const EJEMPLOS = {
    jornada: {
      ficha: [['Evento', 'Jornada empresarial de un día'], ['Lugar', 'Neuquén capital'], ['Público', 'Dueños y gerentes de pymes'], ['Cupos', '250, con inscripción previa'], ['Convocatoria', '6 semanas']],
      calTitulo: 'Calendario de convocatoria',
      calTexto: 'Seis semanas por canal, con lo que hacemos y lo que medimos en cada etapa. Elegí una acción para ver el detalle.',
      semanas: ['Sem. −6', 'Sem. −5', 'Sem. −4', 'Sem. −3', 'Sem. −2', 'Sem. −1', 'Jornada', 'Después'],
      destacada: 6,
      etapas: [{ n: 'Lanzamiento', s: 0, l: 2 }, { n: 'Contenido y pauta', s: 2, l: 2 }, { n: 'Últimos cupos', s: 4, l: 2 }, { n: 'Jornada', s: 6, l: 1 }, { n: 'Cierre', s: 7, l: 1 }],
      canales: [
        { n: 'Email a base propia', items: [
          { s: 0, l: 1, t: 'Invitación', que: 'Enviamos la invitación a la base de contactos de la organización, segmentada por rubro, y abrimos la inscripción.', mide: 'Aperturas, clics e inscripciones que llegan desde el email.' },
          { s: 3, l: 1, t: 'Agenda y oradores', que: 'Segundo envío con la agenda confirmada y los temas de cada bloque, a quienes todavía no se inscribieron.', mide: 'Inscripciones de quienes no respondieron el primer envío.' },
          { s: 5, l: 1, t: 'Recordatorio', que: 'Recordatorio a inscriptos con horario, lugar y modo de acreditación.', mide: 'Confirmaciones de asistencia.' },
          { s: 7, l: 1, t: 'Encuesta', que: 'Encuesta breve de satisfacción a quienes asistieron.', mide: 'Cantidad de respuestas y valoración general.' }
        ] },
        { n: 'LinkedIn', items: [
          { s: 1, l: 4, t: 'Serie de contenidos sobre la agenda', que: 'Publicaciones semanales que presentan los temas, el formato y para quién es la jornada.', mide: 'Interacciones de cargos de decisión y visitas a la página de inscripción.' }
        ] },
        { n: 'Instagram', items: [
          { s: 2, l: 4, t: 'Piezas y cuenta regresiva', que: 'Publicaciones e historias con fecha, cupos disponibles y cuenta regresiva.', mide: 'Visitas al enlace de inscripción.' }
        ] },
        { n: 'Anuncios', items: [
          { s: 2, l: 3, t: 'Campaña de inscripción', que: 'Anuncios segmentados por cargo, rubro y localidad en Neuquén y el Alto Valle. Cada semana redistribuimos el presupuesto según la respuesta de cada canal.', mide: 'Costo por inscripción y conversión de la página de inscripción.' }
        ] },
        { n: 'Presencial y contacto directo', items: [
          { s: 3, l: 1, t: 'Activación en un encuentro del sector', que: 'Presencia con un stand breve en un encuentro empresarial de la región para invitar en persona y registrar interesados.', mide: 'Contactos registrados e inscripciones con el código de la acción.' },
          { s: 4, l: 2, t: 'Cuentas clave', que: 'Seguimiento personalizado a las empresas prioritarias que todavía no se inscribieron.', mide: 'Inscripciones de cuentas clave sobre el total invitado.' }
        ] },
        { n: 'Medición', items: [
          { s: 0, l: 6, t: 'Tablero semanal de inscripciones por canal', que: 'Cada semana revisamos inscripciones por canal contra el objetivo y decidimos ajustes.', mide: 'Avance sobre los 250 cupos y respuesta de cada canal.' },
          { s: 6, l: 1, t: 'Acreditación', que: 'Control de acreditación en el ingreso para medir la asistencia real.', mide: 'Asistencia sobre inscriptos.' },
          { s: 7, l: 1, t: 'Informe', que: 'Informe final con resultados por canal, comparación con los objetivos y aprendizajes.', mide: 'Cumplimiento de los indicadores acordados.' }
        ] }
      ],
      accionInicial: '3-0',
      pieza: {
        texto: 'Un anuncio de inscripción y las decisiones detrás de cada parte. Pasá el cursor o tocá cada punto para verlo en la pieza.',
        publico: 'Para dueños y gerentes de pymes del Alto Valle',
        titulo: 'Un día para hacer negocios con quienes deciden en la región',
        datos: ['Jueves 15 de abril, Neuquén', '250 cupos con inscripción previa'],
        cta: 'Inscribite',
        pie: 'Jornada Empresarial · Pieza de ejemplo',
        notas: {
          publico: 'Dueños y gerentes de pymes de Neuquén y el Alto Valle. Los anuncios se segmentan por cargo, rubro y localidad.',
          mensaje: 'Un beneficio concreto en una frase: hacer negocios con quienes deciden. Sin jerga.',
          datos: 'Fecha, lugar y cupos a la vista, para decidir sin buscar más información.',
          accion: 'Un solo verbo que lleva a la página de inscripción. Medimos clics e inscripciones de cada pieza.'
        }
      },
      kpis: [['Inscripciones', '231', '92% de los 250 cupos'], ['Asistencia', '184', '80% de los inscriptos'], ['Con pauta activa', '129', '56% de las inscripciones'], ['Satisfacción', '4,5<small> / 5</small>', 'Encuesta posterior, 96 respuestas']],
      graf: {
        titulo: 'Las inscripciones se aceleraron mientras corrió la pauta',
        sub: 'Inscripciones acumuladas por semana, sobre 250 cupos',
        etq: ['Sem. −6', 'Sem. −5', 'Sem. −4', 'Sem. −3', 'Sem. −2', 'Sem. −1', 'Jornada'],
        acum: [18, 40, 78, 125, 169, 203, 231],
        meta: 250, metaTxt: 'Cupos: 250', banda: [1, 4], bandaTxt: 'Pauta activa',
        unidad: 'inscriptos', pctTxt: 'de los cupos'
      },
      canTitulo: 'El email a la base propia aportó más de un tercio de las inscripciones',
      canales_inf: [['Email a base propia', 82], ['Anuncios', 64], ['LinkedIn', 41], ['Presencial y contacto directo', 30], ['Instagram', 14]],
      aprTitulo: 'Para la próxima edición',
      aprendizajes: [
        'Abrir con la base propia: aportó 82 inscripciones.',
        'Sostener la pauta hasta la semana previa: al terminar, las inscripciones semanales bajaron de 44 a 34.',
        'Repetir el recordatorio con datos logísticos: asistió el 80% de los inscriptos.'
      ],
      cierre: { titulo: '¿Tenés una jornada en agenda?', texto: 'Este recorrido corresponde a Event Business 360°: planificación, campaña e informe.', consultar: '360', impulsar: 'evento', proyecto: 'Jornada empresarial' },
      otro: { texto: '¿Tu proyecto es una marca o un negocio?', boton: 'Ver el ejemplo de una apertura', ir: 'apertura' }
    },

    apertura: {
      ficha: [['Proyecto', 'Apertura de una tienda de indumentaria'], ['Lugar', 'Centro de Cipolletti'], ['Público', 'Personas de 18 a 40 años de la zona'], ['Objetivo', '240 ventas con cupón en el primer mes'], ['Campaña', '3 semanas antes y 3 después de abrir']],
      calTitulo: 'Calendario de campaña',
      calTexto: 'Expectativa, apertura y primer mes, combinando acciones digitales y presenciales. Elegí una acción para ver el detalle.',
      semanas: ['Sem. −3', 'Sem. −2', 'Sem. −1', 'Apertura', 'Sem. +1', 'Sem. +2', 'Sem. +3', 'Después'],
      destacada: 3,
      etapas: [{ n: 'Expectativa', s: 0, l: 3 }, { n: 'Apertura', s: 3, l: 1 }, { n: 'Primer mes', s: 4, l: 3 }, { n: 'Cierre', s: 7, l: 1 }],
      canales: [
        { n: 'Redes sociales', items: [
          { s: 0, l: 3, t: 'Expectativa y cuenta regresiva', que: 'Publicaciones e historias que muestran el local en preparación, el equipo y la fecha de apertura.', mide: 'Seguidores de la zona y mensajes recibidos.' },
          { s: 3, l: 1, t: 'Cobertura de la apertura', que: 'Historias en vivo durante el día de apertura, con el beneficio vigente.', mide: 'Visualizaciones y visitas durante el día.' },
          { s: 4, l: 3, t: 'Producto y clientes', que: 'Contenido con productos, novedades y clientes que ya visitaron el local.', mide: 'Interacciones y consultas por mensaje.' }
        ] },
        { n: 'Anuncios', items: [
          { s: 1, l: 2, t: 'Expectativa por zona', que: 'Anuncios a menos de 5 km del local con la fecha de apertura y un beneficio para los primeros días.', mide: 'Alcance en la zona y beneficios guardados.' },
          { s: 3, l: 2, t: 'Campaña de apertura', que: 'Anuncios con un código de descuento propio, para saber cuántas ventas trae cada pieza.', mide: 'Ventas con código y costo por venta.' }
        ] },
        { n: 'Activaciones', items: [
          { s: 2, l: 1, t: 'Activación en la calle', que: 'Un equipo entrega cupones y muestras en zonas de mucha circulación cerca del local.', mide: 'Cupones entregados y canjeados.' },
          { s: 3, l: 1, t: 'Evento de apertura', que: 'Música, un sorteo y un beneficio para los primeros clientes del día.', mide: 'Personas que asistieron y ventas del día.' }
        ] },
        { n: 'Email a clientes', items: [
          { s: 3, l: 4, t: 'Registro de clientes y novedades', que: 'Invitamos a quienes compran a dejar su contacto para recibir novedades y beneficios por email.', mide: 'Contactos sumados y recompras.' }
        ] },
        { n: 'Medición', items: [
          { s: 0, l: 7, t: 'Tablero semanal de cupones y ventas por canal', que: 'Cada semana cruzamos cupones canjeados, visitas y ventas con código para decidir ajustes.', mide: 'Avance hacia las 240 ventas con cupón.' },
          { s: 7, l: 1, t: 'Informe', que: 'Informe final con ventas por canal, comparación con el objetivo y próximos pasos.', mide: 'Cumplimiento de los indicadores acordados.' }
        ] }
      ],
      accionInicial: '2-0',
      pieza: {
        texto: 'Un anuncio de apertura y las decisiones detrás de cada parte. Pasá el cursor o tocá cada punto para verlo en la pieza.',
        publico: 'Para quienes viven o trabajan en Cipolletti',
        titulo: 'Nueva tienda, nuevo estilo',
        datos: ['Sábado 6 de marzo, de 10 a 20 h', '20% en tu primera compra con este anuncio'],
        cta: 'Guardá tu beneficio',
        pie: 'Tienda de indumentaria · Pieza de ejemplo',
        notas: {
          publico: 'Personas de 18 a 40 años a menos de 5 km del local. Los anuncios se segmentan por zona e intereses.',
          mensaje: 'Una frase corta que presenta la tienda y su propuesta. El motivo para ir llega en los datos.',
          datos: 'Día, horario y un beneficio concreto, para que la visita tenga un motivo y una fecha.',
          accion: 'Cada anuncio tiene su propio código de descuento: así sabemos cuántas ventas trajo.'
        }
      },
      kpis: [['Ventas con cupón', '264', '110% del objetivo de 240'], ['Asistencia a la apertura', '380', 'Conteo en la puerta'], ['Cupones de la activación', '81', '27% de los 300 entregados'], ['Contactos sumados', '310', 'Para novedades y recompras']],
      graf: {
        titulo: 'Las ventas con cupón superaron el objetivo en la tercera semana',
        sub: 'Ventas con cupón acumuladas desde la apertura, sobre un objetivo de 240',
        etq: ['Antes de abrir', 'Apertura', 'Sem. +1', 'Sem. +2', 'Sem. +3'],
        etqCorta: ['', 'Apertura', '+1', '+2', '+3'],
        acum: [0, 96, 158, 214, 264],
        meta: 240, metaTxt: 'Objetivo: 240', banda: [0, 2], bandaTxt: 'Campaña de apertura', bandaCorta: 'Campaña',
        unidad: 'ventas', pctTxt: 'del objetivo'
      },
      canTitulo: 'Anuncios y activaciones trajeron casi dos de cada tres ventas',
      canales_inf: [['Anuncios', 92], ['Activaciones y apertura', 81], ['Redes sociales', 54], ['Email a clientes', 37]],
      aprTitulo: 'Para el próximo lanzamiento',
      aprendizajes: [
        'Combinar calle y pantalla: anuncios y activaciones trajeron 173 de las 264 ventas.',
        'Reforzar la pauta en la semana de apertura: concentró más de un tercio de las ventas del mes.',
        'Usar los 310 contactos sumados para la próxima promoción.'
      ],
      cierre: { titulo: '¿Tenés una apertura o un lanzamiento en agenda?', texto: 'Este recorrido corresponde a Campañas y convocatoria, combinando digital y presencial.', consultar: 'campanas', impulsar: 'marca', proyecto: 'Apertura de un local' },
      otro: { texto: '¿Tenés un evento?', boton: 'Ver el ejemplo de una jornada empresarial', ir: 'jornada' }
    }
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const secEj = $('#ejemplo');
  const ponTexto = (clave, valor) => $$(`[data-ej="${clave}"]`, secEj).forEach(el => { el.textContent = valor; });
  let ej = EJEMPLOS.jornada;

  // Calendario
  const calGrid = $('.cal-grid');
  const calLista = $('.cal-lista');
  const calDet = $('.cal-detalle');
  const rango = it => it.l > 1 ? `${ej.semanas[it.s]} a ${ej.semanas[it.s + it.l - 1]}` : ej.semanas[it.s];
  function mostrarAccion(id) {
    const [ri, ii] = id.split('-').map(Number);
    const c = ej.canales[ri], it = c.items[ii];
    $$('.cal-barra', secEj).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    calDet.innerHTML = `<p class="cal-det-meta">${esc(c.n)} · ${esc(rango(it))}</p><h4>${esc(it.t)}</h4><p>${esc(it.que)}</p><p class="mide"><strong>Qué medimos:</strong> ${esc(it.mide)}</p>`;
  }
  function dibujarCalendario() {
    const S = ej.semanas, D = ej.destacada, filas = ej.canales.length + 2;
    calGrid.style.setProperty('--semanas', S.length);
    let h = S.map((s, i) => `<div class="cal-col${i === D ? ' es-jornada' : ''}" style="grid-column:${i + 2};grid-row:1 / span ${filas}"></div>`).join('');
    h += S.map((s, i) => `<div class="cal-h${i === D ? ' es-jornada' : ''}" style="grid-column:${i + 2};grid-row:1">${s}</div>`).join('');
    h += `<div class="cal-label" style="grid-column:1;grid-row:2">Etapa</div>`;
    h += ej.etapas.map(e => `<div class="cal-etapa" style="grid-row:2;grid-column:${e.s + 2} / span ${e.l}">${e.n}</div>`).join('');
    ej.canales.forEach((c, ri) => {
      h += `<div class="cal-label" style="grid-column:1;grid-row:${ri + 3}">${c.n}</div>`;
      c.items.forEach((it, ii) => {
        h += `<button type="button" class="cal-barra" data-id="${ri}-${ii}" aria-pressed="false" style="grid-row:${ri + 3};grid-column:${it.s + 2} / span ${it.l}">${it.t}</button>`;
      });
    });
    calGrid.innerHTML = h;
    calLista.innerHTML = S.map((s, i) => {
      const etapa = ej.etapas.find(e => i >= e.s && i < e.s + e.l);
      const chips = [];
      ej.canales.forEach((c, ri) => c.items.forEach((it, ii) => {
        // En el celular cada acción aparece una sola vez, en la semana en que empieza, con su duración
        if (i === it.s) chips.push(`<button type="button" class="cal-barra" data-id="${ri}-${ii}" aria-pressed="false"><small>${c.n}${it.l > 1 ? ` · hasta ${S[it.s + it.l - 1]}` : ''}</small>${it.t}</button>`);
      }));
      return `<div class="cal-semana${i === D ? ' es-jornada' : ''}"><p class="cal-sem-t">${s}<span>${etapa ? etapa.n : ''}</span></p><div class="cal-chips">${chips.join('')}</div></div>`;
    }).join('');
    mostrarAccion(ej.accionInicial);
  }
  $('#vista-cal').addEventListener('click', e => {
    const b = e.target.closest('.cal-barra');
    if (b) mostrarAccion(b.dataset.id);
  });

  // Pieza de campaña: formato y anotaciones
  const pieza = $('.pieza');
  const notas = $$('.nota');
  const enfocar = zona => {
    if (zona) pieza.dataset.foco = zona; else delete pieza.dataset.foco;
    notas.forEach(n => n.setAttribute('aria-pressed', String(n.dataset.zona === zona)));
  };
  let fijada = null;
  notas.forEach(n => {
    n.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') enfocar(n.dataset.zona); });
    n.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') enfocar(fijada); });
    n.addEventListener('focus', () => enfocar(n.dataset.zona));
    n.addEventListener('blur', () => enfocar(fijada));
    n.addEventListener('click', () => {
      fijada = fijada === n.dataset.zona ? null : n.dataset.zona;
      enfocar(fijada);
    });
  });
  $$('.pz-zona', pieza).forEach(z => z.addEventListener('click', () => {
    fijada = fijada === z.dataset.zona ? null : z.dataset.zona;
    enfocar(fijada);
  }));
  $$('.formato-btn').forEach(b => b.addEventListener('click', () => {
    $$('.formato-btn').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pieza.dataset.formato = b.dataset.formato;
  }));
  function cargarPieza() {
    const p = ej.pieza;
    ponTexto('piezaTexto', p.texto);
    ponTexto('pzPublico', p.publico);
    ponTexto('pzTitulo', p.titulo);
    ponTexto('pzDato1', p.datos[0]);
    ponTexto('pzDato2', p.datos[1]);
    ponTexto('pzCta', p.cta);
    ponTexto('pzPie', p.pie);
    notas.forEach(n => { $('span', n).textContent = p.notas[n.dataset.zona]; });
    fijada = null;
    enfocar(null);
  }

  // Informe: curva acumulada contra el objetivo
  const graf = $('.graf');
  const svg = $('svg', graf);
  const tip = $('.graf-tip', graf);
  let geo = null;
  function dibujar() {
    const G = ej.graf;
    const W = graf.clientWidth, H = graf.clientHeight;
    if (!W || !H) return;
    const angosto = W < 520;
    const tope = Math.max(G.meta, ...G.acum);
    const m = { l: 38, r: angosto ? 34 : 44, t: 30, b: 30 };
    const n = G.acum.length;
    const x = i => m.l + i * (W - m.l - m.r) / (n - 1);
    const y = v => m.t + (1 - v / tope) * (H - m.t - m.b);
    const paso = angosto ? 100 : 50;
    const ticks = [];
    for (let t = 0; t <= tope - paso * 0.4; t += paso) ticks.push(t);
    let s = '';
    s += `<rect x="${x(G.banda[0])}" y="${m.t}" width="${x(G.banda[1]) - x(G.banda[0])}" height="${H - m.t - m.b}" fill="#6CC4F5" fill-opacity=".1"/>`;
    s += `<text class="g-pauta-txt" x="${(x(G.banda[0]) + x(G.banda[1])) / 2}" y="${H - m.b - 10}" text-anchor="middle">${angosto && G.bandaCorta ? G.bandaCorta : G.bandaTxt}</text>`;
    s += ticks.map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="#E6ECF4"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('');
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(G.meta)}" y2="${y(G.meta)}" stroke="#0B1F3A" stroke-dasharray="4 5"/>`;
    s += `<text x="${m.l}" y="${y(G.meta) - 9}">${G.metaTxt}</text>`;
    const pts = G.acum.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    s += `<path d="M${x(0)},${y(0)} L${pts.join(' L')} L${x(n - 1)},${y(0)} Z" fill="#6CC4F5" fill-opacity=".16"/>`;
    s += `<path d="M${pts.join(' L')}" fill="none" stroke="#1670AD" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += G.acum.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 5 : 3.5}" fill="#1670AD" stroke="#fff" stroke-width="2"/>`).join('');
    s += `<text class="g-valor" x="${x(n - 1) + 9}" y="${y(G.acum[n - 1]) + 5}">${G.acum[n - 1]}</text>`;
    const etiqueta = (e, i) => !angosto ? e : G.etqCorta ? G.etqCorta[i] : (i !== n - 1 ? e.replace('Sem. ', '') : e);
    s += G.etq.map((e, i) => (angosto && n > 5 && i % 2 && i !== n - 1) ? '' : `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${etiqueta(e, i)}</text>`).join('');
    s += `<line class="g-guia" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" stroke="#0B1F3A" stroke-opacity=".35" visibility="hidden"/>`;
    s += `<rect class="g-captura" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    svg.innerHTML = s;
    geo = { x, y, W };
  }
  const roGraf = new ResizeObserver(dibujar);
  roGraf.observe(graf);
  function mostrarPunto(cx) {
    if (!geo) return;
    const G = ej.graf;
    const r = graf.getBoundingClientRect();
    const px = cx - r.left;
    let i = 0, mejor = Infinity;
    G.acum.forEach((v, j) => { const d = Math.abs(geo.x(j) - px); if (d < mejor) { mejor = d; i = j; } });
    const sem = i === 0 ? G.acum[0] : G.acum[i] - G.acum[i - 1];
    const pct = Math.round(G.acum[i] / G.meta * 100);
    tip.innerHTML = `<strong>${G.etq[i]}: ${G.acum[i]} ${G.unidad}</strong><br>+${sem} en la semana · ${pct}% ${G.pctTxt}`;
    tip.hidden = false;
    const ancho = tip.offsetWidth;
    tip.style.left = Math.max(ancho / 2, Math.min(geo.W - ancho / 2, geo.x(i))) + 'px';
    tip.style.top = Math.max(0, geo.y(G.acum[i]) - 62) + 'px';
    const g = $('.g-guia', svg);
    g.setAttribute('x1', geo.x(i)); g.setAttribute('x2', geo.x(i)); g.setAttribute('visibility', 'visible');
  }
  function ocultarPunto() {
    tip.hidden = true;
    const g = $('.g-guia', svg);
    if (g) g.setAttribute('visibility', 'hidden');
  }
  graf.addEventListener('pointermove', e => mostrarPunto(e.clientX));
  graf.addEventListener('pointerdown', e => mostrarPunto(e.clientX));
  graf.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') ocultarPunto(); });

  function cargarInforme() {
    $('.kpis', secEj).innerHTML = ej.kpis.map(([t, v, d]) => `<div class="kpi"><span class="kpi-t">${t}</span><strong>${v}</strong><span>${d}</span></div>`).join('');
    ponTexto('grafTitulo', ej.graf.titulo);
    ponTexto('grafSub', ej.graf.sub);
    svg.setAttribute('aria-label', `${ej.graf.sub}: ${ej.graf.acum.join(', ')}.`);
    ocultarPunto();
    dibujar();
    ponTexto('canTitulo', ej.canTitulo);
    const total = ej.canales_inf.reduce((a, [, v]) => a + v, 0);
    const max = Math.max(...ej.canales_inf.map(([, v]) => v));
    $('.canales', secEj).innerHTML = ej.canales_inf.map(([n, v]) => `<div class="can-fila"><span>${n}</span><span class="can-pista"><span class="can-barra" style="width:${(v / max * 100).toFixed(1)}%"></span></span><span class="can-valor">${v} <small>${Math.round(v / total * 100)}%</small></span></div>`).join('');
    ponTexto('aprTitulo', ej.aprTitulo);
    $('.aprendizajes', secEj).innerHTML = ej.aprendizajes.map(a => `<li>${a}</li>`).join('');
  }

  // Elegir ejemplo
  const opcionesEj = $$('.ej-opcion');
  const ctaEj = $('.ej-cierre .btn');
  function cargarEjemplo(id) {
    ej = EJEMPLOS[id];
    opcionesEj.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ejemplo === id)));
    $('.ficha', secEj).innerHTML = ej.ficha.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('');
    ponTexto('calTitulo', ej.calTitulo);
    ponTexto('calTexto', ej.calTexto);
    dibujarCalendario();
    cargarPieza();
    cargarInforme();
    ponTexto('cierreTitulo', ej.cierre.titulo);
    ponTexto('cierreTexto', ej.cierre.texto);
    ctaEj.dataset.consultar = ej.cierre.consultar;
    ctaEj.dataset.impulsar = ej.cierre.impulsar;
    ctaEj.dataset.evento = ej.cierre.proyecto;
    ponTexto('otroTexto', ej.otro.texto);
    const otroBtn = $('.ej-cambiar', secEj);
    otroBtn.textContent = ej.otro.boton;
    otroBtn.dataset.ir = ej.otro.ir;
  }
  opcionesEj.forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    cargarEjemplo(b.dataset.ejemplo);
    const v = $('.vista:not([hidden])', secEj);
    if (v) { v.style.animation = 'none'; void v.offsetWidth; v.style.animation = ''; }
  }));
  $('.ej-cambiar', secEj).addEventListener('click', e => {
    cargarEjemplo(e.currentTarget.dataset.ir);
    $('.ej-cab', secEj).scrollIntoView({ behavior: comportamiento(), block: 'start' });
  });
  cargarEjemplo('jornada');

  // Pestañas: clic, teclado y deslizamiento en el celular
  const tabs = $$('.vista-tab');
  const vistas = $$('.vista');
  let actual = 0;
  function mostrarVista(i, foco) {
    i = (i + tabs.length) % tabs.length;
    actual = i;
    tabs.forEach((t, j) => {
      const on = j === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      vistas[j].hidden = !on;
    });
    if (foco) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => mostrarVista(i));
    t.addEventListener('keydown', e => {
      const mapa = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (e.key in mapa) { e.preventDefault(); mostrarVista(mapa[e.key], true); }
    });
  });
  const contVistas = $('.vistas');
  let sx = null, sy = null;
  contVistas.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || e.target.closest('.graf')) return;
    sx = e.clientX; sy = e.clientY;
  }, { passive: true });
  contVistas.addEventListener('pointerup', e => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrarVista(actual + (dx < 0 ? 1 : -1));
  });
  contVistas.addEventListener('pointercancel', () => { sx = null; });

  /* ---------- 5. Cómo trabajamos ---------- */
  const pasos = $('.pasos');
  const itemsPaso = $$('.paso');
  const marcarPaso = i => {
    pasos.style.setProperty('--paso', i < 0 ? 0 : i + 1);
    itemsPaso.forEach((p, j) => p.classList.toggle('on', j === i));
  };
  itemsPaso.forEach((p, i) => {
    p.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') marcarPaso(i); });
    p.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') marcarPaso(i); }, { passive: true });
    p.addEventListener('focus', () => marcarPaso(i));
  });
  pasos.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') marcarPaso(-1); });

  /* ---------- 6. Solicitar una propuesta ---------- */
  const form = $('#form-propuesta');
  const canal = (form.dataset.canal || '').trim();
  const emailNorte = (form.dataset.email || '').trim();
  const resMail = $('#res-mail');
  const btnEnviar = $('#f-enviar');
  const estadoTxt = $('#f-estado-txt');
  const res = $('#resultado');
  const resSello = $('#res-sello'), resTitulo = $('#res-titulo'), resTexto = $('#res-texto');
  const resBorrador = $('#res-borrador'), resAviso = $('#res-aviso');
  const CLAVE = 'norte-estudio-propuesta-v2';
  let modoBorrador = false;
  let guardado = false;

  if (canal) {
    $('#aviso-canal').hidden = true;
    btnEnviar.textContent = 'Solicitar una propuesta';
    estadoTxt.textContent = 'Te respondemos al email que indiques.';
  } else if (emailNorte) {
    // Sin envío automático, pero con Gmail: el borrador se manda por email
    $('#aviso-canal p').textContent = `Por ahora este formulario no envía solicitudes por sí solo. Al completarlo, prepara un borrador que podés mandar por email a ${emailNorte} con un toque.`;
    estadoTxt.textContent = `No se envía solo: después lo mandás por email a ${emailNorte}.`;
  }
  if (emailNorte) {
    // Con Gmail configurado, «Enviar por email» pasa a ser la acción principal del borrador
    const copiar = $('#res-copiar');
    resMail.className = 'btn btn-dark btn-s';
    copiar.className = 'btn btn-line btn-s';
    copiar.parentNode.insertBefore(resMail, copiar);
  }

  const leer = () => {
    const fd = new FormData(form);
    const d = Object.fromEntries(fd);
    return {
      impulsar: IMPULSAR[d.impulsar] || '', servicio: SERVICIOS[d.servicio] || '',
      proyecto: (d.proyecto || '').trim(), formas: fd.getAll('formas').join(', '),
      fecha: (d.fecha || '').trim(), localidad: d.localidad || '',
      objetivo: d.objetivo || '', delegar: (d.delegar || '').trim(),
      nombre: (d.nombre || '').trim(), organizacion: (d.organizacion || '').trim(), tipo: d.tipo || '',
      email: (d.email || '').trim(), telefono: (d.telefono || '').trim()
    };
  };
  const componer = (d, enviada) => {
    const v = x => x || 'Sin completar';
    const hoy = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    return [
      'Solicitud de propuesta para Norte Estudio',
      enviada ? `Enviada desde la web el ${hoy}.` : `Borrador preparado el ${hoy}. Todavía no se envió.`,
      '',
      'PROYECTO',
      `Qué quiere impulsar: ${v(d.impulsar)}`,
      `Servicio de interés: ${v(d.servicio)}`,
      `En una línea: ${v(d.proyecto)}`,
      `Formas que le interesan: ${v(d.formas)}`,
      `Fecha o plazo: ${v(d.fecha)}`,
      `Localidad: ${v(d.localidad)}`,
      `Objetivo principal: ${v(d.objetivo)}`,
      `Qué le gustaría delegar: ${v(d.delegar)}`,
      '',
      'CONTACTO',
      `Nombre: ${v(d.nombre)}`,
      `Organización: ${v(d.organizacion)}`,
      `Tipo de organización: ${v(d.tipo)}`,
      `Email: ${v(d.email)}`,
      `Teléfono: ${v(d.telefono)}`
    ].join('\n');
  };

  // Guardar lo escrito en este navegador (comodidad: si falla, la página sigue funcionando)
  const guardar = () => {
    try {
      const d = {};
      for (const [k, val] of new FormData(form)) {
        if (k === 'sitio_web') continue;
        if (k === 'formas') (d[k] = d[k] || []).push(val); else d[k] = val;
      }
      localStorage.setItem(CLAVE, JSON.stringify(d));
      guardado = true;
    } catch (e) { guardado = false; }
  };
  try {
    const previo = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (previo) Object.entries(previo).forEach(([k, val]) => {
      const el = form.elements[k];
      if (!el) return;
      if (el instanceof RadioNodeList) [...el].forEach(r => { r.checked = Array.isArray(val) ? val.includes(r.value) : r.value === val; });
      else el.value = val;
    });
  } catch (e) { /* sin almacenamiento disponible */ }
  // Si ya hay detalles opcionales cargados, se muestran abiertos
  const masDetalles = $('#f-mas');
  const abrirMas = () => { if (masDetalles) masDetalles.open = true; };
  if (masDetalles && $$('input, select, textarea', masDetalles).some(el => (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value.trim())) abrirMas();

  const MENSAJES = { requerido: 'Completá este dato.', email: 'Revisá el email: debería verse como nombre@empresa.com.' };
  function marcarError(el, msj) {
    const campo = el.closest('.campo');
    let err = campo.querySelector('.error');
    if (msj) {
      if (!err) {
        err = document.createElement('p');
        err.className = 'error';
        err.id = el.id + '-error';
        campo.appendChild(err);
      }
      err.textContent = msj;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', err.id);
    } else if (err) {
      err.remove();
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    }
  }
  function validar() {
    let primero = null;
    $$('[required]', form).forEach(el => {
      let msj = '';
      if (!el.value.trim()) msj = MENSAJES.requerido;
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())) msj = MENSAJES.email;
      marcarError(el, msj);
      if (msj && !primero) primero = el;
    });
    if (primero) {
      primero.scrollIntoView({ behavior: comportamiento(), block: 'center' });
      primero.focus({ preventScroll: true });
    }
    return !primero;
  }

  function mostrarResultado(tipo, texto) {
    res.hidden = false;
    res.classList.toggle('es-enviado', tipo === 'enviado');
    resAviso.textContent = '';
    const borrador = tipo !== 'enviado';
    modoBorrador = borrador;
    $('.res-label', res).hidden = !borrador;
    resBorrador.hidden = !borrador;
    $('.res-acciones', res).hidden = !borrador;
    resMail.hidden = !(borrador && emailNorte);
    if (tipo === 'pendiente') {
      resSello.textContent = 'Borrador · No enviado';
      resTitulo.textContent = 'Tu solicitud quedó como borrador';
      resTexto.textContent = (emailNorte
        ? `Todavía no habilitamos el envío automático, así que esta solicitud no se envió. Mandala con «Enviar por email» a ${emailNorte}, o copiá el texto para no perderlo.`
        : 'Todavía no habilitamos el canal de recepción, así que esta solicitud no se envió a Norte Estudio. Copiá el texto o descargalo para no perderlo.') +
        (guardado ? ' También queda guardado en este navegador.' : '');
    } else if (tipo === 'error') {
      resSello.textContent = 'Borrador · No enviado';
      resTitulo.textContent = 'No pudimos enviar tu solicitud';
      resTexto.textContent = 'Falló la conexión con el canal de recepción, así que la solicitud no llegó. Preparamos un borrador con tus datos para que no se pierdan.' +
        (emailNorte ? ` También podés mandarlo con «Enviar por email» a ${emailNorte}.` : '');
    } else {
      resSello.textContent = 'Enviada';
      resTitulo.textContent = 'Recibimos tu solicitud';
      resTexto.textContent = 'Te vamos a responder al email que indicaste.';
    }
    if (borrador) ponerBorrador(texto);
    res.scrollIntoView({ behavior: comportamiento(), block: 'nearest' });
  }

  // El borrador y el enlace «Enviar por email» se actualizan juntos
  function ponerBorrador(texto) {
    resBorrador.value = texto;
    if (emailNorte) {
      const asunto = 'Solicitud de propuesta: ' + (leer().proyecto || 'nuevo proyecto');
      // El email lleva el texto como solicitud enviada, no como borrador
      resMail.href = `mailto:${emailNorte}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(componer(leer(), true))}`;
    }
  }

  form.addEventListener('input', e => {
    guardar();
    if (e.target.matches('[aria-invalid="true"]') && e.target.value.trim()) marcarError(e.target, '');
    if (modoBorrador && !res.hidden) ponerBorrador(componer(leer()));
  });
  form.addEventListener('change', guardar);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validar()) return;
    guardar();
    const datos = leer();
    const texto = componer(datos);
    if (!canal) { mostrarResultado('pendiente', texto); return; }
    const original = btnEnviar.textContent;
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando…';
    try {
      const cuerpo = JSON.stringify({ ...datos, texto: componer(datos, true), sitio_web: form.elements.sitio_web.value });
      // Google Apps Script no acepta la consulta previa de CORS: se envía como texto plano.
      const esAppsScript = /script\.google\.com/.test(canal);
      const r = await fetch(canal, esAppsScript
        ? { method: 'POST', body: cuerpo }
        : { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: cuerpo });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const respuesta = await r.json().catch(() => ({}));
      if (respuesta.ok === false) throw new Error(respuesta.error || 'Rechazada');
      mostrarResultado('enviado');
      try { localStorage.removeItem(CLAVE); } catch (err) { /* nada */ }
    } catch (err) {
      mostrarResultado('error', texto);
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = original;
    }
  });

  $('#res-copiar').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(resBorrador.value);
      resAviso.textContent = 'Texto copiado.';
    } catch (err) {
      resBorrador.focus();
      resBorrador.select();
      resAviso.textContent = 'No se pudo copiar solo: el texto quedó seleccionado para que lo copies.';
    }
  });
  $('#res-descargar').addEventListener('click', () => {
    try {
      const url = URL.createObjectURL(new Blob([resBorrador.value], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'solicitud-propuesta-borrador.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resAviso.textContent = 'Descarga iniciada. Si no aparece, usá Copiar texto.';
    } catch (err) {
      resAviso.textContent = 'No se pudo descargar: usá Copiar texto.';
    }
  });

  /* Botones "Consultar por este servicio": completan el formulario */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-consultar], [data-impulsar], [data-interes]');
    if (!a) return;
    e.preventDefault();
    const sel = form.elements.servicio;
    const imp = form.elements.impulsar;
    const pro = form.elements.proyecto;
    if (a.dataset.consultar) { sel.value = a.dataset.consultar; marcarError(sel, ''); }
    if (a.dataset.impulsar) { imp.value = a.dataset.impulsar; marcarError(imp, ''); }
    if (a.dataset.evento && !pro.value.trim()) { pro.value = a.dataset.evento; marcarError(pro, ''); }
    if (a.dataset.formaInteres) { [...form.elements.formas].forEach(cb => { if (cb.value === a.dataset.formaInteres) cb.checked = true; }); abrirMas(); }
    const del = form.elements.delegar;
    if (a.dataset.interes && !del.value.trim()) { del.value = `Me interesa: ${a.dataset.interes}.`; abrirMas(); }
    const destino = a.dataset.consultar ? sel : imp;
    guardar();
    if (modoBorrador && !res.hidden) ponerBorrador(componer(leer()));
    $('#propuesta').scrollIntoView({ behavior: comportamiento(), block: 'start' });
    const campo = destino.closest('.campo');
    campo.classList.remove('destello');
    void campo.offsetWidth;
    campo.classList.add('destello');
    setTimeout(() => destino.focus({ preventScroll: true }), reduce.matches ? 0 : 600);
    history.replaceState(null, '', '#propuesta');
  });
}
