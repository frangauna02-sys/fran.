# Kit de marca · Norte Estudio

Todo está diseñado a mano en vectores a partir del logo original (`norte-estudio/marca/`), sin imágenes generadas con IA, como pide el perfil de marca.

## Eslogan

**Elegido: "Marketing con rumbo."** Es corto, se entiende solo y conecta con la brújula del logo. Entra en una remera, una gorra o un sticker.

Frase de apoyo (para textos más largos y la web): **"Un mismo norte, dos formas de llegar."**

Otras opciones que quedaron afuera:

| Opción | Por qué no la elegimos |
| --- | --- |
| "Llegamos donde está tu público." | Clara, pero no usa la idea del norte. |
| "Digital y presencial, con un mismo norte." | Explica bien, pero es larga para prendas y stickers. |
| "Tu marca, con norte." | Corta, pero suena genérica. |

## Piezas (carpeta `imagenes/`)

| Archivo | Para qué | Tamaño (px) |
| --- | --- | --- |
| `marca-00-lamina.png` | Lámina con logo, eslogan, paleta, tipografía y concepto | 1920 × 1080 |
| `logo-01-principal.png` | Logo sobre fondo claro | 1600 × 800 |
| `logo-02-negativo.png` | Logo sobre azul tinta | 1600 × 800 |
| `logo-03-isotipo.png` | Solo la brújula | 1200 × 1200 |
| `logo-04-avatar.png` | **Foto de perfil oficial** (Instagram, Facebook y LinkedIn). Es la versión A de `foto-de-perfil/` | 1080 × 1080 |
| `logo-05-celeste.png` | Logo en un color sobre celeste | 1600 × 800 |
| `logo-06-vertical.png` | Logo vertical para cuadrados y portadas | 1200 × 1200 |
| `banner-01-instagram-eslogan.png` | Posteo de Instagram con el eslogan | 1080 × 1350 |
| `banner-02-instagram-concepto.png` | Posteo de Instagram: presencial y digital | 1080 × 1350 |
| `banner-03-instagram-historia.png` | Historia de Instagram | 1080 × 1920 |
| `banner-04-linkedin.png` | Portada de LinkedIn (el texto evita la foto de perfil) | 1584 × 396 |
| `banner-05-facebook.png` | Portada de Facebook | 1640 × 624 |
| `banner-06-firma-email.png` | Firma de Gmail | 1200 × 300 |
| `indumentaria-01-remeras.png` | Remera: frente, espalda y versión blanca | 1920 × 1080 |
| `indumentaria-02-buzo-gorra.png` | Buzo celeste, buzo azul tinta y gorra | 1920 × 1080 |
| `indumentaria-03-eventos.png` | Credencial, bolsa de tela y stickers | 1920 × 1080 |

## Indumentaria: indicaciones para el taller

- **Remera azul tinta:** isotipo de 9 cm en el pecho izquierdo; en la espalda, isotipo + "Marketing con rumbo." de 28 cm de ancho. Blanco y celeste #6CC4F5.
- **Remera blanca:** isotipo a color de 9 cm en el pecho.
- **Buzo celeste:** isotipo en azul tinta, 22 cm, al centro del pecho.
- **Buzo azul tinta:** logo completo en blanco, 20 cm de ancho.
- **Gorra azul tinta:** isotipo bordado de 6 cm al frente.
- **Credencial:** cinta celeste, nombre y rol (STAFF).
- **Bolsa de tela cruda:** isotipo + eslogan en azul tinta.
- **Stickers:** circular azul, circular celeste y logo horizontal.

Para mandar a imprimir o bordar, pedile al taller el archivo vectorial: los logos están en `norte-estudio/marca/*.svg`.

## Volver a generar las piezas

```bash
python3 fuente/gen.py /ruta/html && node fuente/render.js /ruta/html /ruta/png
```

Requiere Python 3 y Playwright (Chromium).
