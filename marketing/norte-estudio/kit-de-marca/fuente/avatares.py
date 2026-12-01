import sys, os, json
sys.argv = [sys.argv[0], sys.argv[1]]
OUT = sys.argv[1]
# Reutiliza las funciones y colores del generador del kit
src = open(os.path.join(os.path.dirname(__file__), 'gen.py'), encoding='utf-8').read()
cut = src.index('# ---------------------------------------------------------------- 1. LOGOS')
exec(src[:cut])

def avatar(name, bg, iso_svg, label, extra=''):
    piece(name, 1080, 1080, f'''{extra}
<div class="abs" style="inset:0;display:grid;place-items:center">{svg("0 0 40 40", iso_svg, 620)}</div>''',
          bg=bg, group='avatar', label=label)

ring = lambda c: f'<div class="abs" style="left:50%;top:50%;width:960px;height:960px;margin:-480px 0 0 -480px;border-radius:50%;border:10px solid {c}"></div>'

avatar('avatar-a-azul', TINTA, ISO_NEG, 'A · Azul tinta (la del kit)')
avatar('avatar-b-celeste', CEL, iso(TINTA, TINTA, TINTA, '#FFFFFF', TINTA, '.35'), 'B · Celeste')
avatar('avatar-c-blanco', '#FFFFFF', ISO_POS, 'C · Blanco')
avatar('avatar-d-aro', TINTA, ISO_NEG, 'D · Azul tinta con aro celeste', extra=ring(CEL))

# Vista previa: las cuatro recortadas en círculo, como en Instagram
cells = ''.join(f'''<div style="display:grid;justify-items:center;gap:18px">
  <div style="width:300px;height:300px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 1px #DCE4EF"><img src="{p['name']}.png" width="300" height="300"></div>
  <div style="display:flex;align-items:center;gap:12px"><div style="width:56px;height:56px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 1px #DCE4EF"><img src="{p['name']}.png" width="56" height="56"></div>
  <div style="font-size:22px;color:{TINTA};font-weight:600">{p['label']}</div></div></div>''' for p in pieces)
piece('avatar-vista-previa', 1600, 640, f'''
<div class="abs d" style="left:72px;top:56px;font-size:44px;color:{TINTA}">Foto de perfil: así se ve en el círculo</div>
<div class="abs" style="left:72px;top:118px;font-size:22px;color:{GRIS}">Grande (perfil) y chica (como aparece en los comentarios y mensajes).</div>
<div class="abs" style="left:72px;right:72px;top:190px;display:flex;justify-content:space-between">{cells}</div>''',
      bg=BLANCO, fg=TINTA, group='avatar', label='Vista previa')
json.dump(pieces, open(f'{OUT}/pieces.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(pieces))
