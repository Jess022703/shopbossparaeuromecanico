from urllib.request import Request, urlopen
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parent
URLS = {
    "carparts4you": "https://carparts4you.lv/products/ma123d-engine-complete-porsche-cayman-gts-981-3-4-325hp",
}

for key, url in URLS.items():
    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        html = urlopen(request, timeout=45).read()
    except Exception as error:
        print(f"\n== {key}: ERROR {error} ==")
        continue
    (ROOT / "extraido" / f"{key}.html").write_bytes(html)
    soup = BeautifulSoup(html, "html.parser")
    print(f"\n== {key}: {len(html)} bytes ==")
    for img in soup.find_all("img"):
        attrs = {name: img.get(name) for name in ("src", "data-src", "srcset", "alt", "width", "height") if img.get(name)}
        if attrs:
            print("IMG", attrs)
    for anchor in soup.find_all("a", href=True):
        href = urljoin(url, anchor["href"])
        text = anchor.get_text(" ", strip=True)
        if "ma1" in href.lower() or "ma1" in text.lower() or "moteur" in href.lower():
            print("LINK", href, text[:100])
