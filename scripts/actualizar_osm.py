"""Descarga de OpenStreetMap lugares reales para mascotas en Chile y los guarda livianos para el mapa.

Uso:  python scripts/actualizar_osm.py

Genera en mvp/data/:
  osm-caniles.json      plazas y parques para perros (leisure=dog_park)
  osm-refugios.json     refugios y albergues de animales (amenity=animal_shelter)
  osm-tiendas.json      tiendas de mascotas (shop=pet)
  osm-veterinarias.json veterinarias (amenity=veterinary)
  regiones.json         las 16 regiones con su centro, para el selector del mapa
  comunas.json          [nombre, región, lat, lng] de cada comuna (para publicar y ubicar a los cuidadores)

Formato compacto (para gastar pocos datos): cada lugar es una lista
  [lat, lng, nombre, región, comuna, teléfono, sitio web, horario]
con "" cuando OSM no tiene el dato.

Datos © colaboradores de OpenStreetMap, bajo licencia ODbL (https://www.openstreetmap.org/copyright).
Hay que mencionarlo donde se muestren.
"""
import json
import time
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / 'mvp' / 'data'
OVERPASS = 'https://overpass-api.de/api/interpreter'
UA = {'User-Agent': 'mvp-datos-abiertos/1.0 (descarga ocasional)'}

CONSULTA = """
[out:json][timeout:300];
area["ISO3166-1"="CL"][admin_level=2]->.cl;
rel(area.cl)["boundary"="administrative"]["admin_level"="4"]["ISO3166-2"~"^CL-"];
foreach->.r(
  .r out tags;
  .r map_to_area->.a;
  (
    nwr(area.a)["leisure"="dog_park"];
    nwr(area.a)["amenity"="animal_shelter"];
    nwr(area.a)["shop"="pet"];
    nwr(area.a)["amenity"="veterinary"];
  );
  out center tags;
  rel(area.a)["boundary"="administrative"]["admin_level"="8"];
  out center tags;
);
"""

CAPAS = {
    'caniles': lambda t: t.get('leisure') == 'dog_park',
    'refugios': lambda t: t.get('amenity') == 'animal_shelter',
    'tiendas': lambda t: t.get('shop') == 'pet',
    'veterinarias': lambda t: t.get('amenity') == 'veterinary',
}
# En OSM hay corrales y gallineros etiquetados como refugio de animales: no son refugios de mascotas
NO_REFUGIO = ('enclouser', 'enclosure', 'corral', 'gallinero', 'cabras', 'criadero', 'sheep')

NOMBRE_POR_DEFECTO = {'caniles': 'Canil / parque para perros', 'refugios': 'Refugio de animales',
                      'tiendas': 'Tienda de mascotas', 'veterinarias': 'Veterinaria'}


CORTOS = {"O'Higgins": "O'Higgins", 'Aysén': 'Aysén', 'Magallanes': 'Magallanes', 'Metropolitana': 'Metropolitana'}


def region_corta(nombre):
    """'Región de Los Lagos' -> 'Los Lagos'; 'Región Metropolitana de Santiago' -> 'Metropolitana'."""
    for clave, corto in CORTOS.items():
        if clave in nombre:
            return corto
    n = nombre.replace('Región', '').strip()
    for prefijo in ('del ', 'de '):
        if n.startswith(prefijo):
            n = n[len(prefijo):]
    n = n.strip()
    return n[:1].upper() + n[1:]


def main():
    print('Consultando Overpass (puede tardar 1 a 3 minutos)…')
    cuerpo = urllib.parse.urlencode({'data': CONSULTA}).encode()
    pedido = urllib.request.Request(OVERPASS, data=cuerpo, headers=UA)
    for intento in range(3):
        try:
            with urllib.request.urlopen(pedido, timeout=400) as r:
                datos = json.load(r)
            break
        except Exception as e:  # Overpass a veces está saturado
            print('  reintento por:', e)
            time.sleep(30)
    else:
        raise SystemExit('Overpass no respondió')

    capas = {c: {} for c in CAPAS}
    comunas = {}
    regiones = {}
    region = None
    for el in datos['elements']:
        t = el.get('tags', {})
        if el['type'] == 'relation' and t.get('admin_level') == '4':
            region = region_corta(t.get('name', ''))
            regiones.setdefault(region, [])
            continue
        if el['type'] == 'relation' and t.get('admin_level') == '8':
            c = el.get('center')
            if c and t.get('name'):
                comunas[t['name']] = [t['name'], region, round(c['lat'], 4), round(c['lon'], 4)]
            continue
        lat = el.get('lat') or el.get('center', {}).get('lat')
        lng = el.get('lon') or el.get('center', {}).get('lon')
        if lat is None:
            continue
        for capa, es in CAPAS.items():
            if es(t) and not (capa == 'refugios' and any(p in (t.get('name') or '').lower() for p in NO_REFUGIO)):
                lugar = [round(lat, 5), round(lng, 5),
                         t.get('name') or NOMBRE_POR_DEFECTO[capa],
                         region,
                         t.get('addr:city') or t.get('addr:suburb') or '',
                         t.get('phone') or t.get('contact:phone') or '',
                         t.get('website') or t.get('contact:website') or '',
                         t.get('opening_hours') or '']
                capas[capa][f"{el['type']}{el['id']}"] = lugar  # sin duplicados si cae en dos regiones
                regiones[region].append((lat, lng))

    DESTINO.mkdir(parents=True, exist_ok=True)
    hoy = date.today().isoformat()
    for capa, lugares in capas.items():
        lista = sorted(lugares.values(), key=lambda l: (l[3] or '', l[2]))
        salida = {'fuente': '© colaboradores de OpenStreetMap (ODbL)', 'fecha': hoy, 'lugares': lista}
        (DESTINO / f'osm-{capa}.json').write_text(json.dumps(salida, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        print(f'{capa:13} {len(lista):5} lugares  ({(DESTINO / f"osm-{capa}.json").stat().st_size // 1024} KB)')

    lista = sorted(comunas.values(), key=lambda c: c[0])
    (DESTINO / 'comunas.json').write_text(json.dumps(lista, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'comunas       {len(lista):5}')

    # Centro de cada región: promedio de sus lugares (suficiente para centrar el mapa)
    centros = {}
    for r, puntos in regiones.items():
        if puntos:
            centros[r] = [round(sum(p[0] for p in puntos) / len(puntos), 4), round(sum(p[1] for p in puntos) / len(puntos), 4)]
    (DESTINO / 'regiones.json').write_text(json.dumps(centros, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('regiones:', ', '.join(sorted(centros)))


if __name__ == '__main__':
    main()
