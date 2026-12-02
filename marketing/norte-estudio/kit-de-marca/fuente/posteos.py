import sys, os, json
OUT = sys.argv[1]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen.py'), encoding='utf-8').read()
cut = src.index('# ---------------------------------------------------------------- 1. LOGOS')
exec(src[:cut].replace("OUT = sys.argv[1]", "OUT = %r" % OUT))

DOTS = f'''<svg class="abs" style="inset:0" width="100%" height="100%"><defs><pattern id="pd" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="1.6" fill="{CEL}" opacity=".16"/></pattern></defs><rect width="100%" height="100%" fill="url(#pd)"/></svg>'''
W, H = 1080, 1350
CSS = '.t{font-family:"Inter Tight",Inter,sans-serif;font-weight:600;letter-spacing:-.035em;line-height:1.04;text-wrap:balance}.p{text-wrap:pretty}'

def marca(dark=True):
    return f'<div class="abs" style="left:88px;bottom:72px">{svg(LOGO_V, LOGO_NEG if dark else LOGO, 230)}</div>'

def contador(i, n, dark=True):
    c = CEL_CLARO if dark else CEL_TXT
    return f'<div class="abs" style="right:88px;bottom:80px;font-size:26px;font-weight:600;color:{c}">{i}/{n}</div>'

def arco(dark=True):
    # Brújula grande cortada a la derecha, como marca de agua
    return f'<div class="abs" style="right:-330px;top:150px;opacity:{.9 if dark else 1}">{svg("0 0 40 40", iso(TINTA700 if dark else "#DCE4EF", "#24497A" if dark else "#C9DDEE", TINTA700 if dark else "#DCE4EF", TINTA700 if dark else "#DCE4EF", TINTA700 if dark else "#DCE4EF", ".6"), 820)}</div>'

def portada(name, i, n, titulo, sub):
    piece(name, W, H, f'''{DOTS}{arco()}
<div class="abs" style="left:88px;top:96px">{svg(LOGO_V, LOGO_NEG, 300)}</div>
<div class="abs t" style="left:88px;right:120px;bottom:330px;font-size:104px">{titulo}</div>
<div class="abs p" style="left:92px;right:160px;bottom:220px;font-size:36px;color:{GRIS_T};line-height:1.35">{sub}</div>
{contador(i, n)}<div class="abs" style="left:92px;bottom:80px;font-size:26px;color:{CEL_CLARO}">Deslizá →</div>''', css=CSS, group='posteos')

def interior(name, i, n, num, titulo, texto):
    numero = f'<div class="t" style="font-size:190px;color:{CEL_TXT};letter-spacing:-.05em;margin-bottom:40px">{num}</div>' if num else ''
    piece(name, W, H, f'''{arco(False)}
<div class="abs" style="left:88px;right:130px;top:120px;bottom:200px;display:flex;flex-direction:column;justify-content:center">
  {numero}
  <div class="t" style="font-size:96px;color:{TINTA}">{titulo}</div>
  <div class="p" style="margin-top:56px;font-size:46px;color:#2E4A6B;line-height:1.4">{texto}</div>
</div>
{marca(False)}{contador(i, n, False)}''', bg=BLANCO, fg=TINTA, css=CSS, group='posteos')

def lista(name, i, n, titulo, items):
    li = ''.join(f'<div style="display:flex;gap:28px;align-items:center;padding:30px 0;border-top:2px solid #DCE4EF"><span style="width:22px;height:22px;border-radius:50%;background:{CEL_TXT};flex:none"></span><span style="font-size:48px;font-weight:500">{x}</span></div>' for x in items)
    piece(name, W, H, f'''{arco(False)}
<div class="abs" style="left:88px;right:130px;top:120px;bottom:200px;display:flex;flex-direction:column;justify-content:center;color:{TINTA}">
  <div class="t" style="font-size:96px;margin-bottom:60px">{titulo}</div>
  <div>{li}</div>
</div>
{marca(False)}{contador(i, n, False)}''', bg=BLANCO, fg=TINTA, css=CSS, group='posteos')

def cierre(name, i, n, titulo, sub):
    piece(name, W, H, f'''{DOTS}
<div class="abs" style="left:50%;top:170px;transform:translateX(-50%)">{svg("0 0 40 40", ISO_NEG, 380)}</div>
<div class="abs t" style="left:88px;right:88px;top:640px;font-size:84px;text-align:center">{titulo}</div>
<div class="abs p" style="left:120px;right:120px;top:{900}px;font-size:36px;color:{GRIS_T};text-align:center;line-height:1.4">{sub}</div>
<div class="abs" style="left:50%;bottom:190px;transform:translateX(-50%);background:{CEL};color:{TINTA};font-weight:600;font-size:36px;padding:26px 52px;border-radius:999px;white-space:nowrap">Pedí tu propuesta</div>
<div class="abs" style="left:0;right:0;bottom:120px;text-align:center;font-size:28px;color:{CEL_CLARO}">norteestudiomkt.com</div>
{contador(i, n)}''', css=CSS, group='posteos')

# Posteo 3 · Digital y presencial
P = 'p3-digital-presencial'
portada(f'{P}-1', 1, 5, '¿Digital o presencial? No hay que elegir.', 'Cómo se potencian cuando van en un mismo plan.')
interior(f'{P}-2', 2, 5, '', 'Lo presencial genera confianza', 'Una activación, un stand o una experiencia: la gente te conoce en persona y te recuerda.')
interior(f'{P}-3', 3, 5, '', 'Lo digital multiplica y se puede medir', 'Redes, anuncios y email llevan ese momento a mucha más gente, y cada consulta se puede contar.')
interior(f'{P}-4', 4, 5, '', 'Juntos se alimentan', 'La activación da contenido para las redes. Los anuncios llenan la experiencia. Y sabés qué trajo cada uno.')
cierre(f'{P}-5', 5, 5, 'Un mismo norte, dos formas de llegar.', 'Si tu marca, tu negocio o tu evento necesita las dos, armamos un solo plan.')

# Posteo 4 · Antes de pagar publicidad
P = 'p4-antes-de-pagar-publicidad'
portada(f'{P}-1', 1, 7, 'Antes de pagar publicidad, respondé estas 5 preguntas', 'Guardalo para tu próxima campaña.')
interior(f'{P}-2', 2, 7, '1', '¿A quién le querés vender?', 'No "a todos". A una persona concreta: dónde vive, qué edad tiene, qué le preocupa.')
interior(f'{P}-3', 3, 7, '2', '¿Qué querés que haga?', 'Consultar, comprar, inscribirse o visitarte. Una sola acción por campaña.')
interior(f'{P}-4', 4, 7, '3', '¿A dónde llega cuando hace clic?', 'Si llega a un perfil sin horarios, sin dirección o sin forma de comprar, la plata se pierde ahí.')
interior(f'{P}-5', 5, 7, '4', '¿Cómo vas a contar los resultados?', 'Un código de descuento, un formulario o una pregunta simple: "¿cómo nos conociste?".')
interior(f'{P}-6', 6, 7, '5', '¿Cuánto podés sostener?', 'Mejor un monto chico durante un mes que uno grande durante tres días.')
cierre(f'{P}-7', 7, 7, '¿Lo pensamos juntos?', 'Antes de invertir, definimos a quién llegar, qué medir y dónde poner la plata.')

# Posteo 5 · Caso Fanny Ferrere Eventos
P = 'p5-caso-fanny-ferrere'
portada(f'{P}-1', 1, 5, 'Fanny Ferrere Eventos: marca, web y gestión en un solo lugar', 'Trabajo 2026 · Río Negro')
interior(f'{P}-2', 2, 5, '', 'El pedido', 'Desarrollar toda la presencia de la marca y sumar una herramienta para gestionar el depósito.')
lista(f'{P}-3', 3, 5, 'Lo que hicimos', ['Identidad visual', 'Sitio web', 'Contenidos para redes', 'Plataforma privada para el depósito'])
interior(f'{P}-4', 4, 5, '', 'El resultado', 'Una identidad coherente, presencia digital propia y una herramienta interna que ordenó el depósito.')
cierre(f'{P}-5', 5, 5, '¿Tu negocio necesita varias cosas a la vez?', 'Marca, web, redes y gestión, en un solo plan y con un solo equipo.')

# Posteo 6 · Cómo armamos una propuesta
P = 'p6-como-armamos-una-propuesta'
portada(f'{P}-1', 1, 6, 'Cómo armamos una propuesta', 'Antes del precio, cuatro cosas que tenés que saber.')
interior(f'{P}-2', 2, 6, '1', 'Nos contás tu proyecto', 'Fecha, público, objetivo y lo que ya tenés en marcha. Con el formulario de la web alcanza para empezar.')
interior(f'{P}-3', 3, 6, '2', 'Qué podés delegar', 'Te decimos qué hacemos nosotros y qué decisiones quedan en tus manos.')
interior(f'{P}-4', 4, 6, '3', 'Cuánto tiempo te va a llevar', 'Reuniones y aprobaciones, por escrito desde el inicio. Sin sorpresas.')
interior(f'{P}-5', 5, 6, '4', 'Cómo vamos a medir', 'Los indicadores se acuerdan antes de empezar: consultas, ventas, inscripciones o entradas.')
cierre(f'{P}-6', 6, 6, 'Pedí la tuya', 'Contanos tu proyecto y te respondemos al email que nos dejes.')

json.dump(pieces, open(f'{OUT}/pieces.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(pieces))
