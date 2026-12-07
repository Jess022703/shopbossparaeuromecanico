from pathlib import Path
import json
import math
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "graficas"
OUT.mkdir(exist_ok=True)
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11})
BG = "#0b1118"
PANEL = "#131d27"
TEXT = "#edf2f6"
MUTED = "#9fadb9"
RED = "#e2001a"
COLORS = ["#8ea3b3", "#e2001a", "#ff7657", "#d7b56d"]

variants = [
    {"nombre": "Boxster 2.7", "codigo": "MA1.22", "cc_oficial": 2706, "diametro": 89, "carrera": 72.5, "cv": 265, "nm": 280},
    {"nombre": "Boxster S 3.4", "codigo": "MA1.23", "cc_oficial": 3436, "diametro": 97, "carrera": 77.5, "cv": 315, "nm": 360},
    {"nombre": "Boxster GTS 3.4", "codigo": "MA1.23", "cc_oficial": 3436, "diametro": 97, "carrera": 77.5, "cv": 330, "nm": 370},
    {"nombre": "Boxster Spyder 3.8", "codigo": "MDB.XA", "cc_oficial": 3800, "diametro": 102, "carrera": 77.5, "cv": 375, "nm": 420},
]

def displacement(bore, stroke):
    return math.pi / 4 * bore**2 * stroke * 6 / 1000

calc = []
for item in variants:
    value = displacement(item["diametro"], item["carrera"])
    calc.append({**item, "cc_calculada": round(value, 3), "diferencia_cc": round(value - item["cc_oficial"], 3)})
wrong_99 = displacement(99, 77.5)
(ROOT / "verificacion_cilindradas.json").write_text(json.dumps({
    "formula": "pi/4 * diametro_mm^2 * carrera_mm * 6 / 1000 = cm3",
    "variantes": calc,
    "comprobacion_errata_3_4": {
        "diametro_incorrecto_mm": 99,
        "carrera_mm": 77.5,
        "cilindrada_resultante_cm3": round(wrong_99, 3),
        "cilindrada_oficial_cm3": 3436,
        "conclusion": "99 mm es incompatible con la cilindrada declarada; usar 97 mm"
    }
}, ensure_ascii=False, indent=2), encoding="utf-8")

fig, axes = plt.subplots(1, 2, figsize=(15, 7), facecolor=BG)
fig.subplots_adjust(left=0.18, right=0.96, top=0.78, bottom=0.17, wspace=0.34)
fig.suptitle("Porsche Boxster 981 · comparativa de motores", color=TEXT, fontsize=24, fontweight="bold", x=0.06, ha="left", y=0.94)
fig.text(0.06, 0.875, "Potencia y par oficiales · CV métricos y Nm", color=MUTED, fontsize=13)
names = [v["nombre"].replace("Boxster ", "") for v in variants]
y = list(range(len(variants)))
for ax, key, label, xmax in [(axes[0], "cv", "Potencia (CV)", 410), (axes[1], "nm", "Par máximo (Nm)", 460)]:
    ax.set_facecolor(PANEL)
    values = [v[key] for v in variants]
    bars = ax.barh(y, values, color=COLORS, height=0.52)
    ax.set_yticks(y, names, color=TEXT, fontsize=12)
    ax.invert_yaxis()
    ax.set_xlim(0, xmax)
    ax.set_title(label, color=TEXT, fontsize=15, loc="left", pad=16, fontweight="bold")
    ax.tick_params(axis="x", colors=MUTED)
    ax.grid(axis="x", color="#2a3743", linewidth=0.8, alpha=0.7)
    ax.set_axisbelow(True)
    for spine in ax.spines.values():
        spine.set_visible(False)
    for bar, value in zip(bars, values):
        ax.text(value + 7, bar.get_y() + bar.get_height()/2, str(value), va="center", color=TEXT, fontsize=13, fontweight="bold")
fig.text(0.06, 0.065, "Fuentes: fichas técnicas Porsche 2013, GTS 2015 y Spyder 2016. No mezclar la geometría del 3.8 con el MA1.23.", color=MUTED, fontsize=10)
fig.savefig(OUT / "comparativa_motores.png", dpi=180, facecolor=BG)
plt.close(fig)

story = json.loads((ROOT / "secuencia_scroll.json").read_text(encoding="utf-8"))
fig, ax = plt.subplots(figsize=(16, 11), facecolor=BG)
ax.set_facecolor(BG)
ax.set_xlim(0, 3)
ax.set_ylim(0, 4.45)
ax.axis("off")
fig.subplots_adjust(left=0.045, right=0.955, top=0.84, bottom=0.07)
fig.suptitle("MA1.23 · storyboard de desmontaje por scroll", color=TEXT, fontsize=24, fontweight="bold", x=0.05, ha="left", y=0.96)
fig.text(0.05, 0.905, "Doce etapas persistentes · traducción escalonada · cámara interpolada · sin recargar el modelo", color=MUTED, fontsize=12)
for index, stage in enumerate(story["etapas"]):
    row = 3 - index // 3
    col = index % 3
    x = col + 0.06
    y0 = row + 0.12
    card = FancyBboxPatch((x, y0), 0.88, 0.76, boxstyle="round,pad=0.02,rounding_size=0.04", linewidth=1, edgecolor="#2d3b47", facecolor=PANEL)
    ax.add_patch(card)
    ax.text(x + 0.055, y0 + 0.60, f"{index:02d}", color=RED, fontsize=18, fontweight="bold", va="center")
    ax.text(x + 0.18, y0 + 0.60, stage["titulo"], color=TEXT, fontsize=12, fontweight="bold", va="center")
    ax.text(x + 0.055, y0 + 0.36, f"SCROLL {stage['inicio']:.2f} — {stage['fin']:.2f}", color=MUTED, fontsize=9.5, va="center")
    note = stage["nota"]
    words = note.split()
    lines, current = [], ""
    for word in words:
        if len(current) + len(word) + 1 > 48:
            lines.append(current)
            current = word
        else:
            current = f"{current} {word}".strip()
    if current:
        lines.append(current)
    ax.text(x + 0.055, y0 + 0.19, "\n".join(lines[:2]), color=MUTED, fontsize=8.5, va="center", linespacing=1.4)
fig.text(0.05, 0.025, "Convención visual, no procedimiento de taller. Los offsets se ajustan con las cajas envolventes del modelo terminado.", color=MUTED, fontsize=10)
fig.savefig(OUT / "storyboard_scroll.png", dpi=180, facecolor=BG)
plt.close(fig)

for item in calc:
    print(item["codigo"], item["nombre"], item["cc_calculada"], "cm3")
print("99 x 77,5 mm:", round(wrong_99, 3), "cm3")
