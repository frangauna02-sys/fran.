import sys, os, json
OUT = sys.argv[1]
src = open(os.path.join(os.path.dirname(__file__), 'gen.py'), encoding='utf-8').read()
cut = src.index('# ---------------------------------------------------------------- 1. LOGOS')
exec(src[:cut].replace("OUT = sys.argv[1]", "OUT = %r" % OUT))
grid_dots = f'''<svg class="abs" style="inset:0" width="100%" height="100%"><defs><pattern id="pd" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="1.6" fill="{CEL}" opacity=".18"/></pattern></defs><rect width="100%" height="100%" fill="url(#pd)"/></svg>'''

# Portada de Google: 16:9. Google recorta distinto en celular y compu: todo lo importante va al centro.
piece('google-portada', 1920, 1080, f'''
{grid_dots}
<div class="abs" style="inset:0;display:grid;place-items:center;align-content:center;gap:56px">
  {svg("0 0 40 40", ISO_NEG, 360)}
  <div class="d" style="font-size:120px;text-align:center">Marketing con <span style="color:{CEL}">rumbo.</span></div>
  <div style="font-size:40px;color:{GRIS_T};text-align:center">Estrategia y campañas, digital y presencial · Alto Valle</div>
</div>''', group='google', label='Portada del perfil de Google (16:9)')

# Logo para Google: cuadrado, isotipo grande
piece('google-logo', 720, 720, f'''
<div class="abs" style="inset:0;display:grid;place-items:center">{svg("0 0 40 40", ISO_NEG, 440)}</div>''',
      group='google', label='Logo del perfil de Google (720×720)')
json.dump(pieces, open(f'{OUT}/pieces.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(pieces))
