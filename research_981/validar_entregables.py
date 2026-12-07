from pathlib import Path
from PIL import Image
import json
import re

ROOT = Path(__file__).resolve().parent
errors = []
checks = []

def check(condition, message):
    if condition:
        checks.append(message)
    else:
        errors.append(message)

manifest = json.loads((ROOT / "piezas_ma1_23.json").read_text(encoding="utf-8"))
sequence = json.loads((ROOT / "secuencia_scroll.json").read_text(encoding="utf-8"))
calculations = json.loads((ROOT / "verificacion_cilindradas.json").read_text(encoding="utf-8"))
origins = json.loads((ROOT / "referencias_fotos" / "origen.json").read_text(encoding="utf-8"))
report = (ROOT / "guia_motor_boxster_981.md").read_text(encoding="utf-8")
parts = manifest["piezas"]
ids = [part["id"] for part in parts]
id_set = set(ids)
check(len(ids) == len(id_set), "IDs de piezas únicos")
check(len(parts) == 63, "Inventario con 63 registros")
parents = {part["padre"] for part in parts}
check(all(parent == "engine" or parent in id_set for parent in parents), "Todos los padres existen o son la raíz engine")

groups = {part["grupo"] for part in parts}
for stage in sequence["etapas"]:
    check(set(stage["grupos_activos"]).issubset(groups), f"Grupos válidos en etapa {stage['id']}")
check(sequence["etapas"][0]["inicio"] == 0 and sequence["etapas"][-1]["fin"] == 1, "Scroll empieza en 0 y termina en 1")
for previous, current in zip(sequence["etapas"], sequence["etapas"][1:]):
    check(previous["fin"] == current["inicio"], f"Continuidad {previous['id']} → {current['id']}")

by_id = {part["id"]: part for part in parts}
expected_quantities = {
    "pistons": 6,
    "connecting_rods": 6,
    "rod_bearings": 12,
    "main_bearings_std": 8,
    "main_bearings_groove": 6,
    "main_bearings_end": 2,
    "thrust_washers": 2,
    "camshafts": 4,
    "intake_valves": 12,
    "exhaust_valves": 12,
    "hydraulic_tappets": 24,
    "timing_chains": 2,
    "oil_pump_chain": 1,
}
for part_id, quantity in expected_quantities.items():
    check(by_id[part_id]["cantidad"] == quantity, f"Cantidad {part_id} = {quantity}")
check(sum(by_id[key]["cantidad"] for key in ("main_bearings_std", "main_bearings_groove", "main_bearings_end")) == 16, "16 casquetes principales")
check(abs(calculations["variantes"][1]["cc_calculada"] - 3436.262) < 0.001, "Cilindrada 3.4 calculada correctamente")
check(calculations["comprobacion_errata_3_4"]["diametro_incorrecto_mm"] == 99, "Errata de 99 mm documentada")

image_links = re.findall(r"!\[[^\]]*\]\(([^)]+)\)", report)
check(len(image_links) >= 15, "La guía contiene al menos 15 imágenes")
for link in image_links:
    target = ROOT / link
    check(target.is_file() and target.stat().st_size > 0, f"Imagen enlazada existe: {link}")

for record in origins:
    target = ROOT / "referencias_fotos" / record["archivo"]
    check(target.is_file(), f"Fotografía con procedencia: {record['archivo']}")
    with Image.open(target) as image:
        check(list(image.size) == record["dimensiones"], f"Dimensiones registradas: {record['archivo']}")

pet_pages = list((ROOT / "referencias_pet").glob("*.png"))
check(len(pet_pages) == 22, "22 láminas PET disponibles")
for page in pet_pages:
    with Image.open(page) as image:
        check(image.size == (1310, 1853), f"Lámina completa 1310×1853: {page.name}")
check(not (ROOT / "referencias_pet" / "00_motor_completo_p30.png").exists(), "Lámina errónea p30 retirada")
check(not (ROOT / "referencias_pet" / "13_refrigeracion_bomba_agua_p72.png").exists(), "Tabla errónea p72 retirada")
check(not (ROOT / "referencias_pet" / "16_escape_catalizadores_p108.png").exists(), "Tabla errónea p108 retirada")

for source_id in range(1, 15):
    check(f"**F{source_id:02d}**" in report, f"Fuente F{source_id:02d} en matriz documental")
check("97 × 77,5 mm" in report and "3.579,425 cm³" in report, "Corrección dimensional incluida en guía")
check("no un procedimiento" in report.lower() or "no es un procedimiento" in report.lower() or "no un procedimiento real" in report.lower(), "Advertencia de no usar como procedimiento de taller")

result = {
    "estado": "ok" if not errors else "errores",
    "comprobaciones_superadas": len(checks),
    "errores": errors,
    "archivos": {
        "piezas": len(parts),
        "etapas": len(sequence["etapas"]),
        "imagenes_markdown": len(image_links),
        "fotografias": len(origins),
        "laminas_pet": len(pet_pages),
    }
}
(ROOT / "validacion_entregables.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(result, ensure_ascii=False, indent=2))
if errors:
    raise SystemExit(1)
