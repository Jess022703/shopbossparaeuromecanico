from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image
import json

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "referencias_fotos"
OUT.mkdir(exist_ok=True)
SOURCE = "https://carparts4you.lv/products/ma123d-engine-complete-porsche-cayman-gts-981-3-4-325hp"
ids = [4775932588, 4775933507, 4775933512, 4775933517, 4775932385, 4775932390, 4775932395, 4775933025, 4775933522]
records = []
for index, image_id in enumerate(ids, 1):
    url = f"https://d2j6dbq0eux0bg.cloudfront.net/images/93454257/{image_id}.webp"
    target = OUT / f"ma1_23_vista_{index:02d}.webp"
    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urlopen(request, timeout=45).read()
    target.write_bytes(data)
    with Image.open(target) as image:
        size = list(image.size)
    records.append({
        "archivo": target.name,
        "url_imagen": url,
        "pagina_origen": SOURCE,
        "sitio": "CarParts4You",
        "descripcion_fuente": "MA123D engine complete Porsche Cayman GTS 981 3.4 325HP",
        "vista_indice": index,
        "dimensiones": size,
        "bytes": len(data),
        "nota": "Motor usado MA1.23 de Cayman GTS 981; referencia de arquitectura 3.4, no referencia única de todos los acabados Boxster."
    })

url = "https://www.fastcarshop.com/wp-content/uploads/2019/09/Moteur-MA1.01-final.jpg"
target = OUT / "ma1_23_fastcar_01.jpg"
data = urlopen(Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=45).read()
target.write_bytes(data)
with Image.open(target) as image:
    size = list(image.size)
records.append({
    "archivo": target.name,
    "url_imagen": url,
    "pagina_origen": "https://www.fastcarshop.com/en/product-category/porsche-cayman-en/porsche-cayman-981-en/engine-981-c/complete-engine-981-c/",
    "sitio": "Fast Car Shop",
    "descripcion_fuente": "Imagen identificada por el catálogo como Moteur MA1.23 3,4L",
    "vista_indice": 1,
    "dimensiones": size,
    "bytes": len(data),
    "nota": "Referencia complementaria del conjunto completo."
})

(OUT / "origen.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
for record in records:
    print(record["archivo"], record["dimensiones"], record["bytes"])
