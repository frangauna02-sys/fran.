"""Genera el kit visual de Norte Estudio como páginas HTML (una por pieza).
Luego render.js las convierte en PNG al tamaño exacto."""
import re, os, json, sys

MARCA = '/home/user/fran./norte-estudio/marca'
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

def inner(path):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'^.*?<svg[^>]*>', '', s, flags=re.S)
    s = re.sub(r'</svg>\s*$', '', s)
    s = re.sub(r'<title>.*?</title>', '', s)
    return s

LOGO = inner(f'{MARCA}/logo.svg')            # tinta + celeste-texto
LOGO_NEG = inner(f'{MARCA}/logo-negativo.svg')  # blanco + celeste
ISO = inner(f'{MARCA}/isotipo.svg')

TINTA, TINTA900, TINTA700 = '#0B1F3A', '#07162B', '#16345E'
CEL, CEL_CLARO, CEL_TXT, CEL_SUAVE = '#6CC4F5', '#B9E2FA', '#1670AD', '#E6F4FD'
BLANCO, GRIS, GRIS_T = '#F4F7FB', '#56677F', '#A7B7CC'

def iso(color_line='#FFFFFF', color_dots=CEL, needle_l='#FFFFFF', needle_r=CEL, needle_b='#FFFFFF', nb_op='.35'):
    """Isotipo parametrizable (viewBox 0 0 40 40)."""
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="1.4" fill="{color_dots}"/>' for x, y in
                   [(26.51,4.29),(32.02,7.98),(35.71,13.49),(37.00,20.00),(35.71,26.51),(32.02,32.02),(26.51,35.71)])
    return (f'<path d="M20 3A17 17 0 0 0 20 37" fill="none" stroke="{color_line}" stroke-width="2.4"/>{dots}'
            f'<path d="M20 5.5 14.6 21.5H20Z" fill="{needle_l}"/><path d="M20 5.5 25.4 21.5H20Z" fill="{needle_r}"/>'
            f'<path d="M14.6 21.5 20 31.5 25.4 21.5Z" fill="{needle_b}" fill-opacity="{nb_op}"/>')

ISO_NEG = iso()
ISO_POS = iso(TINTA, CEL_TXT, TINTA, CEL_TXT, TINTA, '.3')
ISO_MONO_W = iso('#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '.45')
ISO_MONO_T = iso(TINTA, TINTA, TINTA, TINTA, TINTA, '.35')

def logo_mono(color):
    s = re.sub(r'fill="#[0-9A-Fa-f]{6}"', f'fill="{color}"', LOGO)
    return re.sub(r'stroke="#[0-9A-Fa-f]{6}"', f'stroke="{color}"', s)

def svg(view, body, w=None, h=None, style=''):
    wh = (f' width="{w}"' if w else '') + (f' height="{h}"' if h else '')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"{wh} style="{style}">{body}</svg>'

LOGO_V = '0 0 195.1 40'

def arc_dots(cx, cy, r, n, color, rad, start=-90, end=90, op=1):
    """Semicírculo de puntos (la mitad digital)."""
    import math
    out = []
    for i in range(n):
        a = math.radians(start + (end - start) * i / (n - 1))
        out.append(f'<circle cx="{cx + r*math.cos(a):.1f}" cy="{cy + r*math.sin(a):.1f}" r="{rad}" fill="{color}" opacity="{op}"/>')
    return ''.join(out)

HEAD = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:%(w)dpx;height:%(h)dpx;overflow:hidden}
body{font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;background:%(bg)s;color:%(fg)s;position:relative}
.d{font-family:"Inter Tight",Inter,sans-serif;font-weight:600;letter-spacing:-.035em;line-height:1.02}
.abs{position:absolute}
%(css)s
</style></head><body>%(body)s</body></html>"""

pieces = []
def piece(name, w, h, body, bg=TINTA, fg='#fff', css='', group='banners', label=''):
    html = HEAD % dict(w=w, h=h, bg=bg, fg=fg, css=css, body=body)
    open(f'{OUT}/{name}.html', 'w', encoding='utf-8').write(html)
    pieces.append(dict(name=name, w=w, h=h, group=group, label=label))

# ---------------------------------------------------------------- 1. LOGOS
piece('logo-01-principal', 1600, 800,
      f'<div class="abs" style="inset:0;display:grid;place-items:center">{svg(LOGO_V, LOGO, 1100)}</div>',
      bg=BLANCO, fg=TINTA, group='logos', label='Logo principal, sobre claro')
piece('logo-02-negativo', 1600, 800,
      f'<div class="abs" style="inset:0;display:grid;place-items:center">{svg(LOGO_V, LOGO_NEG, 1100)}</div>',
      group='logos', label='Logo negativo, sobre azul tinta')
piece('logo-03-isotipo', 1200, 1200,
      f'<div class="abs" style="inset:0;display:grid;place-items:center">{svg("0 0 40 40", ISO_NEG, 760)}</div>',
      group='logos', label='Isotipo (brújula)')
piece('logo-04-avatar', 1080, 1080,
      f'<div class="abs" style="inset:0;display:grid;place-items:center">{svg("0 0 40 40", ISO_NEG, 600)}</div>',
      group='logos', label='Foto de perfil para Instagram, Facebook y LinkedIn (círculo seguro)')
piece('logo-05-celeste', 1600, 800,
      f'<div class="abs" style="inset:0;display:grid;place-items:center">{svg(LOGO_V, logo_mono(TINTA), 1100)}</div>',
      bg=CEL, fg=TINTA, group='logos', label='Logo en un color sobre celeste')
piece('logo-06-vertical', 1200, 1200,
      f'''<div class="abs" style="inset:0;display:grid;place-items:center;align-content:center;gap:56px">
      {svg("0 0 40 40", ISO_NEG, 420)}
      <div class="d" style="font-size:150px;text-align:center;letter-spacing:-.04em">Norte <span style="font-weight:500;color:{CEL_CLARO}">Estudio</span></div></div>''',
      group='logos', label='Versión vertical (para cuadrados y portadas)')

# ---------------------------------------------------------------- 2. BANNERS
SLOGAN = 'Marketing con rumbo.'
LINEA = 'Un mismo norte, dos formas de llegar.'
WEB = 'norteestudiomkt.com'

grid_dots = f'''<svg class="abs" style="inset:0" width="100%" height="100%"><defs><pattern id="pd" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="1.6" fill="{CEL}" opacity=".18"/></pattern></defs><rect width="100%" height="100%" fill="url(#pd)"/></svg>'''

# IG post 1: eslogan
piece('banner-01-instagram-eslogan', 1080, 1350, f'''
{grid_dots}
<div class="abs" style="right:-260px;top:120px">{svg("0 0 40 40", iso(TINTA700, '#24497A', TINTA700, TINTA700, TINTA700, '.5'), 900)}</div>
<div class="abs" style="left:88px;top:96px">{svg(LOGO_V, LOGO_NEG, 390)}</div>
<div class="abs d" style="left:88px;bottom:250px;font-size:150px;width:820px">Marketing<br>con <span style="color:{CEL}">rumbo.</span></div>
<div class="abs" style="left:92px;bottom:150px;font-size:34px;color:{GRIS_T};width:820px">Digital y presencial, para marcas y eventos.</div>
<div class="abs" style="left:92px;bottom:88px;font-size:28px;color:{CEL_CLARO};font-weight:500">{WEB}</div>
''', label='Instagram, posteo 4:5 (1080×1350): el eslogan')

# IG post 2: concepto digital/presencial
piece('banner-02-instagram-concepto', 1080, 1350, f'''
<div class="abs" style="left:0;top:0;width:540px;height:100%;background:{TINTA}"></div>
<div class="abs" style="right:0;top:0;width:540px;height:100%;background:{BLANCO}"></div>
<svg class="abs" style="left:0;top:180px" width="1080" height="760" viewBox="0 0 1080 760">
  <path d="M540 40A340 340 0 0 0 540 720" fill="none" stroke="#fff" stroke-width="20"/>
  {arc_dots(540, 380, 340, 9, CEL_TXT, 13, -76, 76)}
  <path d="M540 110 480 380H540Z" fill="#fff"/><path d="M540 110 600 380H540Z" fill="{CEL_TXT}"/>
  <path d="M480 380 540 560 600 380Z" fill="#8FA0B6"/>
</svg>
<div class="abs d" style="left:72px;top:72px;font-size:56px;color:#fff">Presencial</div>
<div class="abs d" style="right:72px;top:72px;font-size:56px;color:{TINTA};text-align:right">Digital</div>
<div class="abs" style="left:72px;top:150px;font-size:26px;color:{GRIS_T};width:400px">Activaciones, stands, experiencias.</div>
<div class="abs" style="right:72px;top:150px;font-size:26px;color:{GRIS};width:400px;text-align:right">Redes, anuncios, email.</div>
<div class="abs d" style="left:72px;bottom:150px;font-size:60px;color:#fff;width:440px">Un mismo<br>norte,</div>
<div class="abs d" style="right:72px;bottom:150px;font-size:60px;color:{TINTA};width:440px;text-align:right">dos formas<br>de llegar.</div>
<div class="abs" style="left:72px;bottom:60px">{svg(LOGO_V, LOGO_NEG, 230)}</div>
<div class="abs" style="right:72px;bottom:66px;font-size:24px;color:{CEL_TXT};font-weight:500">{WEB}</div>
''', label='Instagram, posteo 4:5 (1080×1350): el concepto de la marca')

# IG story
piece('banner-03-instagram-historia', 1080, 1920, f'''
{grid_dots}
<div class="abs" style="left:50%;top:150px;transform:translateX(-50%)">{svg(LOGO_V, LOGO_NEG, 360)}</div>
<div class="abs" style="left:50%;top:400px;transform:translateX(-50%)">{svg("0 0 40 40", ISO_NEG, 520)}</div>
<div class="abs d" style="left:0;right:0;top:1000px;text-align:center;font-size:132px">Marketing<br>con <span style="color:{CEL}">rumbo.</span></div>
<div class="abs" style="left:120px;right:120px;top:1300px;text-align:center;font-size:38px;color:{GRIS_T};line-height:1.4">Estrategia y campañas para marcas, negocios y eventos, en el Alto Valle.</div>
<div class="abs" style="left:50%;bottom:260px;transform:translateX(-50%);background:{CEL};color:{TINTA};font-weight:600;font-size:38px;padding:30px 56px;border-radius:999px;white-space:nowrap">Solicitá una propuesta</div>
<div class="abs" style="left:0;right:0;bottom:180px;text-align:center;font-size:30px;color:{CEL_CLARO}">{WEB}</div>
''', label='Instagram, historia 9:16 (1080×1920)')

# LinkedIn
piece('banner-04-linkedin', 1584, 396, f'''
{grid_dots}
<div class="abs" style="right:-90px;top:-170px">{svg("0 0 40 40", iso(TINTA700, '#24497A', TINTA700, TINTA700, TINTA700, '.5'), 720)}</div>
<div class="abs d" style="left:560px;top:110px;font-size:84px">Marketing con <span style="color:{CEL}">rumbo.</span></div>
<div class="abs" style="left:564px;top:220px;font-size:28px;color:{GRIS_T}">Estrategia y campañas, digital y presencial · Alto Valle</div>
<div class="abs" style="left:564px;top:290px;font-size:24px;color:{CEL_CLARO};font-weight:500">{WEB}</div>
''', label='Portada de LinkedIn (1584×396). La foto de perfil tapa la esquina izquierda: por eso el texto arranca al centro.')

# Facebook
piece('banner-05-facebook', 1640, 624, f'''
{grid_dots}
<div class="abs" style="right:80px;top:50%;transform:translateY(-50%)">{svg("0 0 40 40", ISO_NEG, 400)}</div>
<div class="abs d" style="left:120px;top:150px;font-size:104px">Marketing con<br><span style="color:{CEL}">rumbo.</span></div>
<div class="abs" style="left:124px;top:400px;font-size:30px;color:{GRIS_T}">{LINEA}</div>
''', label='Portada de Facebook (1640×624). Lo importante queda dentro de la zona segura del celular.')

# Email signature
piece('banner-06-firma-email', 1200, 300, f'''
<div class="abs" style="left:48px;top:50%;transform:translateY(-50%)">{svg("0 0 40 40", ISO_POS, 170)}</div>
<div class="abs" style="left:262px;top:56px;width:2px;height:188px;background:{CEL_SUAVE}"></div>
<div class="abs d" style="left:300px;top:60px;font-size:52px;color:{TINTA}">Fran</div>
<div class="abs" style="left:302px;top:124px;font-size:28px;color:{GRIS}">Norte Estudio · Estrategia y campañas</div>
<div class="abs" style="left:302px;top:176px;font-size:26px;color:{CEL_TXT};font-weight:500">norteestudiomkt.com · norteestudiomkt@gmail.com</div>
''', bg='#FFFFFF', fg=TINTA, label='Firma de email (para Gmail)')

# ---------------------------------------------------------------- 3. INDUMENTARIA (mockups planos)
def tee(color, stroke, chest='', back=False, back_art=''):
    body = (f'<path d="M168 40 L248 18 Q300 62 352 18 L432 40 L560 130 L506 228 L440 196 L440 610 Q300 626 160 610 '
            f'L160 196 L94 228 L40 130 Z" fill="{color}" stroke="{stroke}" stroke-width="3" stroke-linejoin="round"/>')
    neck = (f'<path d="M248 18 Q300 62 352 18" fill="none" stroke="{stroke}" stroke-width="10" stroke-linecap="round" opacity=".55"/>'
            if not back else f'<path d="M248 18 Q300 34 352 18" fill="none" stroke="{stroke}" stroke-width="8" stroke-linecap="round" opacity=".45"/>')
    return f'<svg viewBox="0 0 600 640" width="520">{body}{neck}{chest}{back_art}</svg>'

def hoodie(color, stroke, art):
    return (f'<svg viewBox="0 0 600 680" width="540">'
            f'<path d="M190 70 Q300 -10 410 70 L470 92 L570 190 L540 520 Q520 560 480 548 L452 300 L452 640 Q300 660 148 640 L148 300 L120 548 Q80 560 60 520 L30 190 L130 92 Z" fill="{color}" stroke="{stroke}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M210 76 Q300 150 390 76" fill="none" stroke="{stroke}" stroke-width="4" opacity=".6"/>'
            f'<path d="M270 120 L262 220 M330 120 L338 220" stroke="{stroke}" stroke-width="3" opacity=".7"/>'
            f'<path d="M206 470 H394 L414 600 H186 Z" fill="none" stroke="{stroke}" stroke-width="3" opacity=".55"/>'
            f'{art}</svg>')

def cap(color, visor, art):
    return (f'<svg viewBox="0 0 600 420" width="520">'
            f'<path d="M110 300 Q100 90 300 70 Q500 90 490 300 Z" fill="{color}" stroke="{visor}" stroke-width="3"/>'
            f'<path d="M300 70 V300" stroke="{visor}" stroke-width="2" opacity=".35"/>'
            f'<circle cx="300" cy="76" r="9" fill="{visor}" opacity=".6"/>'
            f'<path d="M90 300 Q300 270 510 300 Q560 330 520 360 Q300 330 80 360 Q40 330 90 300 Z" fill="{visor}"/>'
            f'{art}</svg>')

def tote(color, stroke, art):
    return (f'<svg viewBox="0 0 600 680" width="460">'
            f'<path d="M210 210 V120 Q210 40 300 40 Q390 40 390 120 V210" fill="none" stroke="{stroke}" stroke-width="22" stroke-linecap="round"/>'
            f'<rect x="90" y="200" width="420" height="460" rx="10" fill="{color}" stroke="{stroke}" stroke-width="3"/>'
            f'{art}</svg>')

def credential(art_top, name, role):
    return (f'<svg viewBox="0 0 600 900" width="380">'
            f'<path d="M230 0 L270 260 M370 0 L330 260" stroke="{CEL}" stroke-width="34"/>'
            f'<rect x="260" y="230" width="80" height="60" rx="10" fill="#9AA8BA"/>'
            f'<rect x="90" y="270" width="420" height="600" rx="30" fill="#FFFFFF" stroke="{TINTA}" stroke-width="3"/>'
            f'<rect x="90" y="270" width="420" height="240" rx="30" fill="{TINTA}"/><rect x="90" y="470" width="420" height="40" fill="{TINTA}"/>'
            f'{art_top}'
            f'<text x="300" y="640" text-anchor="middle" font-family="Inter Tight" font-weight="600" font-size="62" fill="{TINTA}" letter-spacing="-1.5">{name}</text>'
            f'<text x="300" y="700" text-anchor="middle" font-family="Inter" font-size="30" fill="{GRIS}">{role}</text>'
            f'<rect x="170" y="760" width="260" height="60" rx="30" fill="{CEL}"/>'
            f'<text x="300" y="800" text-anchor="middle" font-family="Inter" font-weight="600" font-size="28" fill="{TINTA}">STAFF</text>'
            f'</svg>')

def g(content, x, y, s):
    return f'<g transform="translate({x} {y}) scale({s})">{content}</g>'

# remera frente y espalda
chest = g(ISO_NEG, 352, 150, 1.6)
back_art = (g(ISO_NEG, 236, 130, 3.2) +
            f'<text x="300" y="350" text-anchor="middle" font-family="Inter Tight" font-weight="600" font-size="40" fill="#fff" letter-spacing="-1.2">Marketing con</text>'
            f'<text x="300" y="396" text-anchor="middle" font-family="Inter Tight" font-weight="600" font-size="40" fill="{CEL}" letter-spacing="-1.2">rumbo.</text>')

def board(name, title, sub, items, label, bg=BLANCO):
    cells = ''.join(f'<figure style="display:grid;justify-items:center;gap:22px">{it[0]}<figcaption style="font-size:24px;color:{GRIS};text-align:center;max-width:460px;line-height:1.35"><b style="color:{TINTA};font-weight:600">{it[1]}</b><br>{it[2]}</figcaption></figure>' for it in items)
    piece(name, 1920, 1080, f'''
<div class="abs" style="left:96px;top:76px;right:96px;display:flex;justify-content:space-between;align-items:flex-end">
  <div><div class="d" style="font-size:60px;color:{TINTA}">{title}</div><div style="font-size:26px;color:{GRIS};margin-top:12px">{sub}</div></div>
  {svg(LOGO_V, LOGO, 260)}
</div>
<div class="abs" style="left:96px;right:96px;top:250px;bottom:60px;display:flex;justify-content:space-around;align-items:center">{cells}</div>
''', bg=bg, fg=TINTA, group='indumentaria', label=label)

board('indumentaria-01-remeras', 'Remera del equipo', 'Algodón azul tinta. Isotipo bordado o estampado en el pecho, eslogan en la espalda.', [
    (tee(TINTA, TINTA900, chest), 'Frente', 'Isotipo de 9 cm en el pecho izquierdo'),
    (tee(TINTA, TINTA900, back=True, back_art=back_art), 'Espalda', 'Isotipo + eslogan, 28 cm de ancho'),
    (tee('#FFFFFF', '#C9D4E2', g(ISO_POS, 352, 150, 1.6)), 'Versión blanca', 'Para verano y eventos de día'),
], 'Remeras: frente, espalda y versión blanca')

board('indumentaria-02-buzo-gorra', 'Buzo y gorra', 'Para el día a día del estudio y para regalar a clientes.', [
    (hoodie(CEL, '#4BA6DA', g(ISO_MONO_T, 240, 300, 3.0)), 'Buzo celeste', 'Isotipo grande en un color, al centro'),
    (hoodie(TINTA, TINTA900, g(LOGO_NEG, 190, 330, 1.12)), 'Buzo azul tinta', 'Logo completo en el pecho'),
    (cap(TINTA, TINTA700, g(ISO_NEG, 250, 120, 2.5)), 'Gorra', 'Isotipo bordado al frente'),
], 'Buzos y gorra')

board('indumentaria-03-eventos', 'Kit para eventos', 'Lo que el equipo lleva en activaciones, stands y ferias.', [
    (credential(g(ISO_NEG, 230, 300, 3.5), 'Fran', 'Norte Estudio'), 'Credencial', 'Con cinta celeste y rol (STAFF)'),
    (tote('#EFE7DA', '#BBAE98', g(ISO_POS, 236, 300, 3.2) + f'<text x="300" y="520" text-anchor="middle" font-family="Inter Tight" font-weight="600" font-size="34" fill="{TINTA}" letter-spacing="-1">Marketing con rumbo.</text>'), 'Bolsa de tela', 'Para entregar en stands y ferias'),
    (f'''<svg viewBox="0 0 600 600" width="440">
       <circle cx="190" cy="190" r="150" fill="{TINTA}"/>{g(ISO_NEG, 110, 110, 4)}
       <circle cx="430" cy="210" r="120" fill="{CEL}"/>{g(ISO_MONO_T, 366, 146, 3.2)}
       <rect x="80" y="380" width="460" height="150" rx="75" fill="#fff" stroke="{TINTA}" stroke-width="3"/>{g(LOGO, 120, 420, 1.95)}
     </svg>''', 'Stickers', 'Para laptops, cajas y vasos'),
], 'Credencial, bolsa de tela y stickers para eventos')

# ---------------------------------------------------------------- 4. LAMINA DE MARCA
swatch = lambda c, n, t, dark: f'<div style="background:{c};border-radius:18px;height:150px;padding:20px;display:flex;flex-direction:column;justify-content:flex-end;color:{"#fff" if dark else TINTA};{"border:1px solid #DCE4EF;" if not dark else ""}"><b style="font-weight:600;font-size:24px">{n}</b><span style="font-size:20px;opacity:.8">{t}</span></div>'
piece('marca-00-lamina', 1920, 1080, f'''
<div class="abs" style="left:0;top:0;width:760px;height:100%;background:{TINTA}">
  {grid_dots}
  <div class="abs" style="left:96px;top:96px">{svg(LOGO_V, LOGO_NEG, 360)}</div>
  <div class="abs" style="left:160px;top:250px">{svg("0 0 40 40", ISO_NEG, 440)}</div>
  <div class="abs d" style="left:96px;bottom:150px;font-size:76px;color:#fff">Marketing con<br><span style="color:{CEL}">rumbo.</span></div>
  <div class="abs" style="left:98px;bottom:96px;font-size:24px;color:{GRIS_T}">{LINEA}</div>
</div>
<div class="abs" style="left:856px;top:96px;right:96px;color:{TINTA}">
  <div style="font-size:20px;font-weight:600;color:{CEL_TXT};letter-spacing:.04em">PALETA</div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px">
    {swatch(TINTA,'Azul tinta','#0B1F3A',True)}{swatch(CEL,'Celeste','#6CC4F5',False)}{swatch(CEL_TXT,'Celeste profundo','#1670AD',True)}{swatch(BLANCO,'Niebla','#F4F7FB',False)}
  </div>
  <div style="font-size:20px;font-weight:600;color:{CEL_TXT};letter-spacing:.04em;margin-top:52px">TIPOGRAFÍA</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:16px">
    <div><div class="d" style="font-size:76px">Aa</div><div style="font-size:22px;color:{GRIS};margin-top:8px"><b style="color:{TINTA}">Inter Tight</b> · títulos</div></div>
    <div><div style="font-size:76px;font-weight:400;letter-spacing:-.02em">Aa</div><div style="font-size:22px;color:{GRIS};margin-top:8px"><b style="color:{TINTA}">Inter</b> · textos</div></div>
  </div>
  <div style="font-size:20px;font-weight:600;color:{CEL_TXT};letter-spacing:.04em;margin-top:52px">EL CONCEPTO</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:20px;font-size:21px;color:{GRIS};line-height:1.4">
    <div>{svg("0 0 20 40", f'<path d="M20 3A17 17 0 0 0 20 37" fill="none" stroke="{TINTA}" stroke-width="2.4"/>', 28)}<br><b style="color:{TINTA}">Línea continua</b><br>Presencial: lo que se toca.</div>
    <div>{svg("18 0 22 40", ''.join(f'<circle cx="{x}" cy="{y}" r="1.4" fill="{CEL_TXT}"/>' for x,y in [(26.51,4.29),(32.02,7.98),(35.71,13.49),(37,20),(35.71,26.51),(32.02,32.02),(26.51,35.71)]), 30)}<br><b style="color:{TINTA}">Puntos</b><br>Digital: cada punto se mide.</div>
    <div>{svg("12 4 16 30", f'<path d="M20 5.5 14.6 21.5H20Z" fill="{TINTA}"/><path d="M20 5.5 25.4 21.5H20Z" fill="{CEL_TXT}"/><path d="M14.6 21.5 20 31.5 25.4 21.5Z" fill="{TINTA}" fill-opacity=".3"/>', 26)}<br><b style="color:{TINTA}">La aguja</b><br>Un mismo norte: el objetivo.</div>
  </div>
  <div style="font-size:20px;font-weight:600;color:{CEL_TXT};letter-spacing:.04em;margin-top:52px">VERSIONES DEL LOGO</div>
  <div style="display:grid;grid-template-columns:1.4fr 1.4fr .8fr;gap:16px;margin-top:16px">
    <div style="background:{BLANCO};border:1px solid #DCE4EF;border-radius:18px;height:130px;display:grid;place-items:center">{svg(LOGO_V, LOGO, 300)}</div>
    <div style="background:{TINTA};border-radius:18px;height:130px;display:grid;place-items:center">{svg(LOGO_V, LOGO_NEG, 300)}</div>
    <div style="background:{CEL};border-radius:18px;height:130px;display:grid;place-items:center">{svg("0 0 40 40", ISO_MONO_T, 84)}</div>
  </div>
</div>
''', bg='#FFFFFF', fg=TINTA, group='marca', label='Lámina de marca: logo, eslogan, paleta, tipografía y concepto')

json.dump(pieces, open(f'{OUT}/pieces.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(pieces), 'piezas')
