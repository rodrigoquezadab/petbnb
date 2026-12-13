"""Optimiza las imágenes del carrusel del banner, pensando primero en celulares.

Uso:  python scripts/optimizar_banner.py [carpeta_originales]
      (por defecto: Imagenes/banner, que no se publica)

Por cada original (.jpg/.jpeg/.png) genera en mvp/img/banner/, según la altura en pantalla:
  <nombre>-360.webp   hasta 640x360   (celulares y modo ahorro de datos)
  <nombre>-560.webp   hasta 800x560   (celulares de alta densidad y escritorio)
  <nombre>-1120.webp  hasta 1600x1120 (escritorio de alta densidad)
  <nombre>-blur.webp  32 px           (fondo desenfocado del slide, menos de 1 KB)
Si un tamaño saldría igual al anterior (la imagen original es chica), no se genera.
Nunca agranda una imagen y no copia metadatos (EXIF, ubicación, etc.).
Al final imprime la línea para ANUNCIOS en mvp/js/app.js.
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'Imagenes' / 'banner'
DESTINO = RAIZ / 'mvp' / 'img' / 'banner'
NIVELES = [(360, 640, 70), (560, 800, 74), (1120, 1600, 76)]  # (alto, ancho máx., calidad)


def ajustar(im, ancho, alto):
    """Copia reducida para caber en ancho x alto, sin agrandar."""
    copia = im.copy()
    copia.thumbnail((ancho, alto), Image.LANCZOS)
    return copia


def main():
    DESTINO.mkdir(parents=True, exist_ok=True)
    originales = sorted(p for p in ORIGEN.iterdir() if p.suffix.lower() in ('.jpg', '.jpeg', '.png'))
    if not originales:
        sys.exit(f'No hay imágenes en {ORIGEN}')

    for viejo in DESTINO.glob('*.webp'):  # limpia versiones anteriores
        viejo.unlink()

    total_orig = total_movil = 0
    for p in originales:
        im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        ajustar(im, 32, 32).save(DESTINO / f'{p.stem}-blur.webp', 'WEBP', quality=50, method=6)

        niveles, previo = [], None
        for alto, ancho, calidad in NIVELES:
            img = ajustar(im, ancho, alto)
            if previo and img.size == previo:
                break  # el original no da para un tamaño mayor
            img.save(DESTINO / f'{p.stem}-{alto}.webp', 'WEBP', quality=calidad, method=6)
            niveles.append((alto, img.width))
            previo = img.size

        movil = (DESTINO / f'{p.stem}-360.webp').stat().st_size
        total_orig += p.stat().st_size
        total_movil += movil
        anchos = ', '.join(f'{a}: {w}' for a, w in niveles)
        print(f"  {{ img: '{p.stem}', w: {{ {anchos} }}, alt: '' }},   // original {p.stat().st_size // 1024} KB -> móvil {movil // 1024} KB")

    print(f'\nTotal originales {total_orig // 1024} KB -> versión móvil {total_movil // 1024} KB')


if __name__ == '__main__':
    main()
