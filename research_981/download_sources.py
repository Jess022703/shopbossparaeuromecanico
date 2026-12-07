from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "fuentes"
OUT.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "porsche_pet_981_2012_2016.pdf": "https://www.porscheknowledge.com/wp-content/uploads/2023/03/Boxster-981-2012-2016-.pdf",
    "porsche_2013_boxster_specs.pdf": "https://newsroom.porsche.com/dam/jcr:4d1913a9-97f9-4ade-8bc4-fc2cc32caeb9/2013_Boxster_Technical_Specifications.pdf",
    "porsche_2015_boxster_gts_specs.pdf": "https://newsroom.porsche.com/dam/jcr:edba1e37-315e-4dc2-bf1c-84fac14ab621/2015_Boxster_GTS_and_Cayman_GTS_Technical_Specifications.pdf",
    "porsche_2016_boxster_spyder_specs.pdf": "https://newsroom.porsche.com/dam/jcr%3A4ff9d202-b4b3-4b36-ac7b-a17bd555f92a/2016_Porsche_Boxster_Spyder_Technical_Specifications.pdf.PDF",
    "porsche_2016_boxster_spyder_press.pdf": "https://newsroom.porsche.com/dam/jcr%3Ac40c7826-0ad8-4b27-8518-89c69b09a62d/PM_Boxster_Spyder_US-EN4.pdf",
    "porsche_2014_boxster_brochure.pdf": "https://autocatalogarchive.com/wp-content/uploads/2019/08/Porsche-Boxster-2014-INT.pdf",
    "porsche_aftersales_sports_cars.pdf": "http://delaraspelle.com/porsche/P001%20Sports%20Cars.pdf",
}

for name, url in SOURCES.items():
    target = OUT / name
    if target.exists() and target.stat().st_size > 1000:
        print(f"OK existing {name}: {target.stat().st_size} bytes")
        continue
    try:
        request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urlopen(request, timeout=60) as response:
            data = response.read()
        if not data.startswith(b"%PDF"):
            raise ValueError(f"Response is not PDF: {data[:80]!r}")
        target.write_bytes(data)
        print(f"OK downloaded {name}: {len(data)} bytes")
    except Exception as exc:
        print(f"ERROR {name}: {exc}")
