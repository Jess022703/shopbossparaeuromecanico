from pathlib import Path
import csv
import re
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / ".deps"))
import fitz
from pypdf import PdfReader

SRC = ROOT / "fuentes" / "porsche_pet_981_2012_2016.pdf"
OUT = ROOT / "referencias_pet"
OUT.mkdir(exist_ok=True)
reader = PdfReader(str(SRC))
records = []
for index in range(24, 132):
    text = reader.pages[index].extract_text() or ""
    flat = " ".join(text.split())
    match = re.search(r"Illustration:\s*([0-9-]+)", flat)
    illustration = match.group(1) if match else ""
    records.append({"pdf_page": index + 1, "illustration": illustration, "text": flat[:320]})

with (ROOT / "extraido" / "pet_981_mapa_paginas.csv").open("w", newline="", encoding="utf-8-sig") as handle:
    writer = csv.DictWriter(handle, fieldnames=records[0].keys())
    writer.writeheader()
    writer.writerows(records)

for record in records:
    print(f"{record['pdf_page']:>3} {record['illustration']:<9} {record['text'][:170]}")

pages = {
    29: "00_motor_completo",
    42: "01_carter_bloque",
    44: "02_transmision_correa_accesorios",
    46: "03_ciguenal_bielas",
    49: "04_pistones_anillos",
    51: "05_culatas_tapas_juntas",
    53: "06_valvulas_muelles_taques",
    56: "07_arboles_levas_variocam",
    59: "08_cadenas_distribucion",
    61: "09_bomba_aceite",
    63: "10_carter_aceite",
    65: "11_lubricacion",
    68: "12_ventilacion_carter",
    70: "13_refrigeracion_bomba_agua",
    87: "14_filtros_aire",
    89: "15_combustible_alta_presion",
    92: "16_admision_mariposa",
    94: "17_sistema_vacio",
    96: "18_soportes_motor",
    104: "19_escape",
    110: "20_escape_deportivo",
    112: "21_control_escape_deportivo",
}
doc = fitz.open(str(SRC))
for page_number, name in pages.items():
    if page_number > len(doc):
        continue
    page = doc[page_number - 1]
    pix = page.get_pixmap(matrix=fitz.Matrix(2.2, 2.2), alpha=False)
    target = OUT / f"{name}_p{page_number}.png"
    pix.save(str(target))
    print(f"Rendered {target.name}: {pix.width}x{pix.height}")
