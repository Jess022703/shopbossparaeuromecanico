from pathlib import Path
import json
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "fuentes"
OUT = ROOT / "extraido"
OUT.mkdir(exist_ok=True)

terms = [
    "crankcase housing", "crankshaft", "piston", "cylinder head",
    "camshaft", "timing chain", "valve control", "oil pump", "oil pan",
    "lubrication", "intake manifold", "air cleaner", "throttle body",
    "exhaust manifold", "catalytic converter", "engine suspension",
    "replacement engine", "belt tensioner", "cooling", "fuel system",
]

catalog_path = SRC / "porsche_pet_981_2012_2016.pdf"
reader = PdfReader(str(catalog_path))
all_text = []
hits = {term: [] for term in terms}
for index, page in enumerate(reader.pages):
    try:
        text = page.extract_text() or ""
    except Exception as exc:
        text = f"[EXTRACTION ERROR: {exc}]"
    page_number = index + 1
    all_text.append(f"\n\n===== PDF PAGE {page_number} =====\n{text}")
    lower = text.lower()
    for term in terms:
        if term in lower:
            snippet = " ".join(text.split())[:900]
            hits[term].append({"page": page_number, "snippet": snippet})

(OUT / "pet_981_texto.txt").write_text("".join(all_text), encoding="utf-8")
(OUT / "pet_981_indice.json").write_text(json.dumps(hits, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"PET pages: {len(reader.pages)}")
for term, pages in hits.items():
    print(f"{term}: {[item['page'] for item in pages][:35]}")

for pdf_path in sorted(SRC.glob("*.pdf")):
    if pdf_path == catalog_path:
        continue
    try:
        doc = PdfReader(str(pdf_path))
        text = []
        for i, page in enumerate(doc.pages):
            text.append(f"\n\n===== PDF PAGE {i+1} =====\n{page.extract_text() or ''}")
        target = OUT / f"{pdf_path.stem}_texto.txt"
        target.write_text("".join(text), encoding="utf-8")
        print(f"Extracted {pdf_path.name}: {len(doc.pages)} pages")
    except Exception as exc:
        print(f"ERROR extracting {pdf_path.name}: {exc}")

try:
    import fitz
    print("PyMuPDF available", fitz.VersionBind)
except Exception as exc:
    print("PyMuPDF unavailable", exc)
