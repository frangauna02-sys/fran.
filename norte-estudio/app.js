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
  if (brujula) {
    let marcas = '';
    for (let i = 0; i < 72; i++) {
      const a = i * 5 * Math.PI / 180, larga = i % 9 === 0, r1 = larga ? 314 : 324, r2 = 336;
      marcas += `<line x1="${(r1 * Math.sin(a)).toFixed(1)}" y1="${(-r1 * Math.cos(a)).toFixed(1)}" x2="${(r2 * Math.sin(a)).toFixed(1)}" y2="${(-r2 * Math.cos(a)).toFixed(1)}"${larga ? ' class="larga"' : ''}/>`;
    }
    $('.b-marcas', brujula).innerHTML = marcas;
    const rumbo = $('.b-rumbo', brujula);
    const capas = $$('[data-svg-depth]', brujula).map(g => ({ g, d: +g.dataset.svgDepth }));
    const nodos = $$('.b-nodo', brujula).map(el => ({ el, a: +el.dataset.angulo, t: el.getAttribute('transform') }));
    let ang = 0;
    alCuadroHero = (st, k) => {
      let meta = 0;
      if (st.cx != null) {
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

  $$('[data-react]').forEach(sec => reaccion(sec, sec.classList.contains('hero') ? alCuadroHero : null));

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

  /* ---------- 4. Ejemplo ilustrativo ---------- */
  // Calendario de convocatoria (datos ficticios)
  const SEMANAS = ['Sem. −6', 'Sem. −5', 'Sem. −4', 'Sem. −3', 'Sem. −2', 'Sem. −1', 'Jornada', 'Después'];
  const ETAPAS_CAL = [
    { n: 'Lanzamiento', s: 0, l: 2 }, { n: 'Contenido y pauta', s: 2, l: 2 },
    { n: 'Últimos cupos', s: 4, l: 2 }, { n: 'Jornada', s: 6, l: 1 }, { n: 'Cierre', s: 7, l: 1 }
  ];
  const CANALES = [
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
  ];
  const JORNADA = 6;
  const rango = it => it.l > 1 ? `${SEMANAS[it.s]} a ${SEMANAS[it.s + it.l - 1]}` : SEMANAS[it.s];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const calGrid = $('.cal-grid');
  const calLista = $('.cal-lista');
  const calDet = $('.cal-detalle');
  if (calGrid) {
    const filas = CANALES.length + 2;
    let h = SEMANAS.map((s, i) => `<div class="cal-col${i === JORNADA ? ' es-jornada' : ''}" style="grid-column:${i + 2};grid-row:1 / span ${filas}"></div>`).join('');
    h += SEMANAS.map((s, i) => `<div class="cal-h${i === JORNADA ? ' es-jornada' : ''}" style="grid-column:${i + 2};grid-row:1">${s}</div>`).join('');
    h += `<div class="cal-label" style="grid-column:1;grid-row:2">Etapa</div>`;
    h += ETAPAS_CAL.map(e => `<div class="cal-etapa" style="grid-row:2;grid-column:${e.s + 2} / span ${e.l}">${e.n}</div>`).join('');
    CANALES.forEach((c, ri) => {
      h += `<div class="cal-label" style="grid-column:1;grid-row:${ri + 3}">${c.n}</div>`;
      c.items.forEach((it, ii) => {
        h += `<button type="button" class="cal-barra" data-id="${ri}-${ii}" aria-pressed="false" style="grid-row:${ri + 3};grid-column:${it.s + 2} / span ${it.l}">${it.t}</button>`;
      });
    });
    calGrid.innerHTML = h;

    calLista.innerHTML = SEMANAS.map((s, i) => {
      const etapa = ETAPAS_CAL.find(e => i >= e.s && i < e.s + e.l);
      const chips = [];
      CANALES.forEach((c, ri) => c.items.forEach((it, ii) => {
        // En el celular cada acción aparece una sola vez, en la semana en que empieza, con su duración
        if (i === it.s) chips.push(`<button type="button" class="cal-barra" data-id="${ri}-${ii}" aria-pressed="false"><small>${c.n}${it.l > 1 ? ` · hasta ${SEMANAS[it.s + it.l - 1]}` : ''}</small>${it.t}</button>`);
      }));
      return `<div class="cal-semana${i === JORNADA ? ' es-jornada' : ''}"><p class="cal-sem-t">${s}<span>${etapa ? etapa.n : ''}</span></p><div class="cal-chips">${chips.join('')}</div></div>`;
    }).join('');

    const mostrarAccion = id => {
      const [ri, ii] = id.split('-').map(Number);
      const c = CANALES[ri], it = c.items[ii];
      $$('.cal-barra').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      calDet.innerHTML = `<p class="cal-det-meta">${esc(c.n)} · ${esc(rango(it))}</p><h4>${esc(it.t)}</h4><p>${esc(it.que)}</p><p class="mide"><strong>Qué medimos:</strong> ${esc(it.mide)}</p>`;
    };
    $('#vista-cal').addEventListener('click', e => {
      const b = e.target.closest('.cal-barra');
      if (b) mostrarAccion(b.dataset.id);
    });
    mostrarAccion('3-0');
  }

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

  // Informe: inscripciones acumuladas (datos ficticios)
  const ACUM = [18, 40, 78, 125, 169, 203, 231];
  const ETQ = ['Sem. −6', 'Sem. −5', 'Sem. −4', 'Sem. −3', 'Sem. −2', 'Sem. −1', 'Jornada'];
  const CUPOS = 250;
  const PAUTA = [1, 4]; // la pauta corrió entre los cortes de la sem. −5 y la sem. −2
  const graf = $('.graf');
  const svg = $('svg', graf);
  const tip = $('.graf-tip', graf);
  let geo = null;
  function dibujar() {
    const W = graf.clientWidth, H = graf.clientHeight;
    if (!W || !H) return;
    const angosto = W < 520;
    const m = { l: 38, r: angosto ? 34 : 44, t: 30, b: 30 };
    const x = i => m.l + i * (W - m.l - m.r) / (ACUM.length - 1);
    const y = v => m.t + (1 - v / CUPOS) * (H - m.t - m.b);
    const ticks = angosto ? [0, 100, 200] : [0, 50, 100, 150, 200];
    let s = '';
    s += `<rect x="${x(PAUTA[0])}" y="${m.t}" width="${x(PAUTA[1]) - x(PAUTA[0])}" height="${H - m.t - m.b}" fill="#6CC4F5" fill-opacity=".1"/>`;
    s += `<text class="g-pauta-txt" x="${(x(PAUTA[0]) + x(PAUTA[1])) / 2}" y="${m.t + 18}" text-anchor="middle">Pauta activa</text>`;
    s += ticks.map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="#E6ECF4"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('');
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(CUPOS)}" y2="${y(CUPOS)}" stroke="#0B1F3A" stroke-dasharray="4 5"/>`;
    s += `<text x="${m.l}" y="${y(CUPOS) - 9}">Cupos: ${CUPOS}</text>`;
    const pts = ACUM.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    s += `<path d="M${x(0)},${y(0)} L${pts.join(' L')} L${x(ACUM.length - 1)},${y(0)} Z" fill="#6CC4F5" fill-opacity=".16"/>`;
    s += `<path d="M${pts.join(' L')}" fill="none" stroke="#1670AD" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += ACUM.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === ACUM.length - 1 ? 5 : 3.5}" fill="#1670AD" stroke="#fff" stroke-width="2"/>`).join('');
    s += `<text class="g-valor" x="${x(ACUM.length - 1) + 9}" y="${y(ACUM[ACUM.length - 1]) + 5}">${ACUM[ACUM.length - 1]}</text>`;
    s += ETQ.map((e, i) => (angosto && i % 2 && i !== ETQ.length - 1) ? '' : `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === ETQ.length - 1 ? 'end' : 'middle'}">${angosto && i !== ETQ.length - 1 ? e.replace('Sem. ', '') : e}</text>`).join('');
    s += `<line class="g-guia" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" stroke="#0B1F3A" stroke-opacity=".35" visibility="hidden"/>`;
    s += `<rect class="g-captura" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    svg.innerHTML = s;
    geo = { x, y, W };
  }
  const roGraf = new ResizeObserver(dibujar);
  roGraf.observe(graf);
  function mostrarPunto(cx) {
    if (!geo) return;
    const r = graf.getBoundingClientRect();
    const px = cx - r.left;
    let i = 0, mejor = Infinity;
    ACUM.forEach((v, j) => { const d = Math.abs(geo.x(j) - px); if (d < mejor) { mejor = d; i = j; } });
    const sem = i === 0 ? ACUM[0] : ACUM[i] - ACUM[i - 1];
    const pct = Math.round(ACUM[i] / CUPOS * 100);
    tip.innerHTML = `<strong>${ETQ[i]}: ${ACUM[i]} inscriptos</strong><br>+${sem} en la semana · ${pct}% de los cupos`;
    tip.hidden = false;
    const ancho = tip.offsetWidth;
    tip.style.left = Math.max(ancho / 2, Math.min(geo.W - ancho / 2, geo.x(i))) + 'px';
    tip.style.top = Math.max(0, geo.y(ACUM[i]) - 62) + 'px';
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

  const CAN_INF = [['Email a base propia', 82], ['Anuncios', 64], ['LinkedIn', 41], ['Presencial y contacto directo', 30], ['Instagram', 14]];
  const totalInf = CAN_INF.reduce((a, [, v]) => a + v, 0);
  const maxInf = Math.max(...CAN_INF.map(([, v]) => v));
  $('.canales').innerHTML = CAN_INF.map(([n, v]) => `<div class="can-fila"><span>${n}</span><span class="can-pista"><span class="can-barra" style="width:${(v / maxInf * 100).toFixed(1)}%"></span></span><span class="can-valor">${v} <small>${Math.round(v / totalInf * 100)}%</small></span></div>`).join('');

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
  const componer = d => {
    const v = x => x || 'Sin completar';
    const hoy = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    return [
      'Solicitud de propuesta para Norte Estudio',
      `Borrador preparado el ${hoy}. Todavía no se envió.`,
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
    if (tipo === 'pendiente') {
      resSello.textContent = 'Borrador · No enviado';
      resTitulo.textContent = 'Tu solicitud quedó como borrador';
      resTexto.textContent = 'Todavía no habilitamos el canal de recepción, así que esta solicitud no se envió a Norte Estudio. Copiá el texto o descargalo para no perderlo.' + (guardado ? ' También queda guardado en este navegador.' : '');
    } else if (tipo === 'error') {
      resSello.textContent = 'Borrador · No enviado';
      resTitulo.textContent = 'No pudimos enviar tu solicitud';
      resTexto.textContent = 'Falló la conexión con el canal de recepción, así que la solicitud no llegó. Preparamos un borrador con tus datos para que no se pierdan.';
    } else {
      resSello.textContent = 'Enviada';
      resTitulo.textContent = 'Recibimos tu solicitud';
      resTexto.textContent = 'Te vamos a responder al email que indicaste. — Event Intelligence';
    }
    if (borrador) resBorrador.value = texto;
    res.scrollIntoView({ behavior: comportamiento(), block: 'nearest' });
  }

  form.addEventListener('input', e => {
    guardar();
    if (e.target.matches('[aria-invalid="true"]') && e.target.value.trim()) marcarError(e.target, '');
    if (modoBorrador && !res.hidden) resBorrador.value = componer(leer());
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
      const r = await fetch(canal, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...datos, texto }) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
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
  $$('[data-consultar], [data-impulsar]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const sel = form.elements.servicio;
    const imp = form.elements.impulsar;
    const pro = form.elements.proyecto;
    if (a.dataset.consultar) { sel.value = a.dataset.consultar; marcarError(sel, ''); }
    if (a.dataset.impulsar) { imp.value = a.dataset.impulsar; marcarError(imp, ''); }
    if (a.dataset.evento && !pro.value.trim()) { pro.value = a.dataset.evento; marcarError(pro, ''); }
    const destino = a.dataset.consultar ? sel : imp;
    guardar();
    if (modoBorrador && !res.hidden) resBorrador.value = componer(leer());
    $('#propuesta').scrollIntoView({ behavior: comportamiento(), block: 'start' });
    const campo = destino.closest('.campo');
    campo.classList.remove('destello');
    void campo.offsetWidth;
    campo.classList.add('destello');
    setTimeout(() => destino.focus({ preventScroll: true }), reduce.matches ? 0 : 600);
    history.replaceState(null, '', '#propuesta');
  }));
}
