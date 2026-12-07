from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
parts = []

def add(id, es, en, qty, group, parent, axis, page, illustration, oem=None, confidence="alta_PET", note="", offset=None):
    parts.append({
        "id": id,
        "nombre_es": es,
        "nombre_pet_en": en,
        "cantidad": qty,
        "grupo": group,
        "padre": parent,
        "eje_extraccion": axis,
        "offset_explosion_bbox": offset or [0, 0, 0],
        "pagina_pet_pdf": page,
        "ilustracion_pet": illustration,
        "referencia_oem": oem,
        "variante": "MA1.23 / A123 salvo nota",
        "confianza": confidence,
        "nota": note,
    })

# Estructura principal y tren de potencia.
add("crankcase", "Cárter-bloque del cigüeñal", "Crankcase housing", 1, "bloque", "engine", "fijo", 42, "101-005", {"A123": "9A1 101 934 07", "A122": "9A1 101 927 01"}, note="Mantener como pieza de referencia; no inventar una división no documentada. Alusil/camisas integradas pertenece a información de familia 9A1.")
add("crankshaft", "Cigüeñal", "Crankshaft", 1, "ciguenal", "crankcase", "+Z", 46, "102-000", {"A123": "9A1 102 077 20", "A122": "9A1 102 072 00"}, note="Carrera 77,5 mm en A123; 72,5 mm en A122.", offset=[0, 0, 0.55])
add("connecting_rods", "Bielas", "Connecting rods", 6, "pistones_bielas", "crankshaft", "±Y según bancada", 46, "102-000", {"conjunto": "9A1 103 914 02"}, note="Instancias numeradas por cilindro.", offset=[0, 0.36, 0.12])
add("rod_bushes", "Casquillos de pie de biela", "Bush - connecting rod", 6, "pistones_bielas", "connecting_rods", "+Z local", 46, "102-000", {"todas": "9A1 103 122 02"}, note="Diámetro indicado D=22 en PET.")
add("rod_bolts", "Tornillos de biela", "Bolt - connecting rod", 12, "pistones_bielas", "connecting_rods", "eje del tornillo", 46, "102-000", {"todas": "9A1 103 115 02"}, note="M10 x 1,25 x 51; dos por biela.")
add("rod_bearings", "Casquetes de cojinete de biela", "Connecting rod bearing shell", 12, "pistones_bielas", "connecting_rods", "normal a la superficie", 46, "102-000", {"rojo": "9A1 103 053 00", "amarillo": "9A1 103 053 01", "azul": "9A1 103 053 02"}, note="Las referencias son clases de tolerancia, no tres juegos simultáneos.")
add("main_bearings_std", "Casquetes principales estándar", "Crankshaft bearing", 8, "ciguenal", "crankcase", "±Z según alojamiento", 46, "102-000", {"rojo": "9A1 101 064 00", "amarillo": "9A1 101 064 01", "azul": "9A1 101 064 02"}, note="Seleccionar una clase de tolerancia por posición.")
add("main_bearings_groove", "Casquetes principales con ranura parcial", "Crankshaft bearing with partial-groove", 6, "ciguenal", "crankcase", "±Z según alojamiento", 46, "102-000", {"rojo": "9A1 101 063 00", "amarillo": "9A1 101 063 01", "azul": "9A1 101 063 02"})
add("main_bearings_end", "Casquetes principales, tercer tipo", "Crankshaft bearing", 2, "ciguenal", "crankcase", "±Z según alojamiento", 46, "102-000", {"rojo": "9A1 101 052 00", "amarillo": "9A1 101 052 01", "azul": "9A1 101 052 02"}, note="Denominación funcional provisional para distinguir la posición 12 del PET.")
add("thrust_washers", "Arandelas de empuje del cigüeñal", "Thrust washer", 2, "ciguenal", "crankshaft", "±X", 46, "102-000", {"todas": "996 101 132 00"}, note="D=63 en PET.")
add("crank_pulley", "Polea del cigüeñal con amortiguador", "Pulley with vibration damper", 1, "accesorios", "crankshaft", "−X", 46, "102-000", {"todas": "9A1 102 146 02"}, offset=[-0.32, 0, 0])
add("flywheel", "Volante bimasa", "Dual-mass flywheel", 1, "ciguenal", "crankshaft", "+X", 46, "102-000", {"PR480": "981 114 012 10", "PR250": "981 114 020 00"}, note="Solo configuración manual; no incluir en PDK.", offset=[0.30, 0, 0])
add("pistons", "Pistones", "Piston", 6, "pistones_bielas", "connecting_rods", "±Y según bancada", 49, "102-005", {"A123_PR145_neg": "9A1 103 934 00", "A123_PR145": "9A1 103 933 00"}, note="Existen clases de tolerancia; conservar coronas, faldas y alojamientos de aros.", offset=[0, 0.52, 0.10])
add("piston_rings", "Juegos de aros de pistón", "1 set: piston rings", 6, "pistones_bielas", "pistons", "radial local", 49, "102-005", {"A123": "9A1 103 065 02", "A122": "9A1 103 050 02"}, note="Un juego por pistón; separar aros solo en vista de detalle.")
add("piston_circlips", "Anillos de retención del bulón", "Securing ring", 12, "pistones_bielas", "pistons", "±Y local", 49, "102-005", {"todas": "9A1 103 141 01"})

# Culatas y distribución.
add("cylinder_heads", "Culatas", "Cylinder head", 2, "culatas", "crankcase", "±Y", 51, "103-000", {"A123_cil_1_3": "9A1 104 913 15"}, note="Una por bancada; confirmar la referencia de la segunda bancada en la tabla 52 antes de grabar metadatos OEM.", offset=[0, 0.46, 0.10])
add("head_gaskets", "Juntas de culata", "Cylinder head gasket", 2, "culatas", "cylinder_heads", "±Y", 51, "103-000", {"A123_ejemplo": "9A1 104 143 04"}, note="Verificar referencia por bancada/PR; geometría de tres cámaras por junta.")
add("valve_covers", "Tapas de válvulas", "Valve cover", 2, "tapas_arboles", "cylinder_heads", "+Z y ±Y", 51, "103-000", note="Separar primero para descubrir los cuatro árboles.", offset=[0, 0.25, 0.36])
add("valve_cover_gaskets", "Juntas de tapa de válvulas", "Valve cover gasket", 2, "tapas_arboles", "valve_covers", "+Z", 51, "103-000", confidence="alta_geometria_media_referencia", note="La lámina muestra la junta perimetral; revisar nomenclatura exacta de tabla para cada lado.")
add("intake_valves", "Válvulas de admisión", "Intake valve", 12, "valvulas", "cylinder_heads", "eje de vástago", 53, "103-005")
add("exhaust_valves", "Válvulas de escape", "Exhaust valve", 12, "valvulas", "cylinder_heads", "eje de vástago", 53, "103-005")
add("valve_stem_seals", "Retenes de vástago de válvula", "Valve stem seal", 24, "valvulas", "cylinder_heads", "eje de vástago", 53, "103-005")
add("camshafts", "Árboles de levas", "Camshaft", 4, "tapas_arboles", "cylinder_heads", "+Z y ±Y", 56, "103-010", {"A123_adm_cil_1_3": "9A1 105 283 01"}, note="Dos por culata; árboles ensamblados según formación Porsche.", offset=[0, 0.32, 0.48])
add("cam_adjusters", "Reguladores VarioCam Plus", "Camshaft adjuster unit", 2, "tapas_arboles", "camshafts", "eje del árbol", 56, "103-010", note="En admisión; rango de regulación de 50° de cigüeñal según formación.")
add("hydraulic_tappets", "Taqués hidráulicos", "Hydraulic tappet", 24, "tapas_arboles", "cylinder_heads", "+Z local", 56, "103-010")
add("timing_chains", "Cadenas principales de distribución", "Timing chain", 2, "distribucion", "crankcase", "+X", 59, "103-015", {"todas": "9A1 105 142 02"}, note="Una por bancada; trayectoria cerrada alrededor de piñones.", offset=[0.28, 0, 0.10])
add("chain_tensioners", "Tensores de cadena", "Chain tensioner", 2, "distribucion", "timing_chains", "eje de montaje", 59, "103-015")
add("chain_guides", "Guías y patines de cadena", "Tensioning blade / slide rail", None, "distribucion", "timing_chains", "+X", 59, "103-015", confidence="media_revisar_conteo", note="Separar cada guía visible; completar cantidades con posiciones 5–9 de la tabla 60.")
add("oil_pump_chain", "Cadena de accionamiento de bomba de aceite", "Oil pump drive chain", 1, "distribucion", "oil_pump", "+X", 59, "103-015", confidence="alta_lamina_media_nombre", note="Posición 10 de la lámina; confirmar denominación literal en tabla 60.")

# Lubricación, refrigeración y periferia.
add("oil_pump", "Bomba de aceite variable", "Oil pump", 1, "lubricacion", "crankcase", "+X", 61, "104-000", {"actual": "9A1 107 050 12"}, note="Bomba variable; incluir chupador/filtro de aspiración como subconjunto.", offset=[0.26, 0, -0.10])
add("oil_sump_lower", "Cárter de aceite inferior", "Oil sump, lower part", 1, "carter_aceite", "crankcase", "−Z", 63, "104-002", {"actual": "9A1 107 032 76"}, offset=[0, 0, -0.36])
add("oil_sump_upper", "Cárter de aceite superior", "Oil sump, upper part", 1, "carter_aceite", "crankcase", "−Z", 63, "104-002", confidence="alta_PET_sin_oem", offset=[0, 0, -0.22])
add("oil_sump_gasket", "Junta de cárter", "Gasket for oil sump", 1, "carter_aceite", "oil_sump_lower", "−Z", 63, "104-002", {"todas": "9A1 107 325 02"})
add("sump_bolts", "Tornillos Torx del cárter", "Torx screw", 44, "carter_aceite", "oil_sump_lower", "eje del tornillo", 63, "104-002", {"todas": "9A1 107 313 00"}, note="M6 x 25; usar instancias, no mallas únicas repetidas.")
add("oil_filter", "Filtro de aceite", "Oil filter set", 1, "lubricacion", "crankcase", "eje del cartucho", 65, "104-005", {"conjunto": "9A1 107 024 00"})
add("oil_heat_exchanger", "Intercambiador aceite-agua", "Heat exchanger", 1, "lubricacion", "crankcase", "eje de montaje", 65, "104-005", confidence="alta_PET_sin_oem")
add("oil_separator", "Separador de aceite / desespumado", "Oil separator", 1, "lubricacion", "crankcase", "eje de montaje", 65, "104-005", confidence="alta_PET_sin_oem")
add("oil_level_sensor", "Sensor ultrasónico de nivel y temperatura", "Oil level sensor", 1, "carter_aceite", "oil_sump_lower", "−Z", 63, "104-002", confidence="alta_funcion_media_pagina", note="Función verificada en formación AfterSales, pág. PDF 34.")
add("crankcase_vent_covers", "Tapas de ventilación del cárter", "Cover, crankcase housing bleeding", 2, "ventilacion", "crankcase", "±Y", 68, "104-010", {"cil_4_6": "9A1 105 038 00", "cil_1_3": "9A1 105 039 00"})
add("vacuum_pump", "Bomba de vacío", "Vacuum pump", 1, "ventilacion", "crankcase", "eje de montaje", 68, "104-010", confidence="alta_PET_sin_oem")
add("water_pump", "Bomba de refrigerante", "Coolant pump housing", 1, "refrigeracion", "crankcase", "−X", 70, "105-000", {"actual": "9A1 106 039 01"}, note="Modelar polea, cuerpo, alojamiento y juntas por separado.", offset=[-0.34, 0, -0.06])
add("thermostat", "Termostato y alojamiento", "Thermostat housing", 1, "refrigeracion", "water_pump", "−X", 70, "105-000", confidence="alta_PET_sin_oem")
add("coolant_pipes", "Tubos y manguitos de refrigerante del motor", "Water pipe / water hose", None, "refrigeracion", "water_pump", "según recorrido", 70, "105-000", confidence="alta_grupo_media_cantidad", note="No incluir radiadores delanteros en el asset del motor salvo contexto del vehículo.")

# Admisión, combustible, encendido y escape.
add("air_filters", "Cajas y filtros de aire", "Air filter", 2, "admision", "intake_manifold", "+Z y ±Y", 87, "106-000", note="Izquierda y derecha; pertenecen al conjunto de admisión del vehículo.", offset=[0, 0.35, 0.30])
add("intake_manifold", "Distribuidor de admisión", "Intake air distributor", 2, "admision", "cylinder_heads", "+Z", 92, "107-010", {"A123": "9A1 110 115 02"}, note="Dos mitades/secciones según cantidad PET; el 3.4 incorpora mariposa de sintonía conmutable.", offset=[0, 0, 0.48])
add("intake_seals", "Juntas del distribuidor de admisión", "Seal", 6, "admision", "intake_manifold", "+Z", 92, "107-010", {"todas": "9A1 110 215 01"})
add("throttle_body", "Cuerpo de mariposa", "Throttle valve adapter", 1, "admision", "intake_manifold", "+X", 92, "107-010", offset=[0.28, 0, 0.40])
add("high_pressure_pump", "Bomba de combustible de alta presión", "High pressure pump", 1, "combustible", "cylinder_heads", "+Z y ±Y", 89, "107-005", {"actual": "9A1 110 315 06"}, offset=[0, 0.25, 0.35])
add("fuel_rails", "Rampas de combustible", "Fuel collection pipe", 2, "combustible", "cylinder_heads", "+Z y ±Y", 89, "107-005", confidence="alta_grupo_media_oem")
add("fuel_injectors", "Inyectores de seis orificios", "Injector", 6, "combustible", "fuel_rails", "eje del inyector", 89, "107-005", confidence="alta_funcion_media_conteo_PET", note="Seis orificios confirmados por formación; cantidad derivada de uno por cilindro.")
add("ignition_coils", "Bobinas de encendido individuales", "Ignition coil with integrated driver", 6, "encendido", "valve_covers", "+Z local", None, None, confidence="alta_formacion_sin_pagina_PET", note="Formación AfterSales, pág. PDF 42; seis por cilindro individual.")
add("spark_plugs", "Bujías", "Spark plug", 6, "encendido", "cylinder_heads", "eje de rosca", None, None, confidence="alta_general_media_PET", note="Completar referencia OEM con catálogo eléctrico antes de producción final.")
add("engine_harness", "Mazo de cables y sensores del motor", "Engine wiring harness / sensors", 1, "encendido", "engine", "rutas separadas", None, None, confidence="media_referencia_fotografica", note="Modelar por ramas y conectores visibles; no seguir un trazado no documentado.")
add("serpentine_belt", "Correa de accesorios", "V-belt", 1, "accesorios", "crankcase", "−X", 44, "101-010", {"todas": "9A1 102 218 00"}, offset=[-0.40, 0, 0])
add("belt_tensioner", "Tensor de correa", "Belt tensioner", 1, "accesorios", "crankcase", "−X", 44, "101-010", offset=[-0.34, 0, 0])
add("alternator", "Alternador", "Alternator", 1, "accesorios", "crankcase", "−X", 44, "101-010", confidence="alta_grupo_media_oem", offset=[-0.34, -0.15, 0])
add("ac_compressor", "Compresor de aire acondicionado", "Air conditioning compressor", 1, "accesorios", "crankcase", "−X", 44, "101-010", confidence="alta_grupo_media_oem", offset=[-0.34, 0.15, 0])
add("starter", "Motor de arranque", "Starter motor", 1, "accesorios", "crankcase", "+X/−Z", None, None, confidence="media_fotografia", note="Incluir solo si se modela el motor con periféricos; confirmar en PET eléctrico.")
add("engine_mounts", "Soportes y consolas del motor", "Engine suspension / engine brackets", None, "soportes", "crankcase", "±Y", 96, "109-000", {"consola": "9A1 375 124 02"}, note="Suspensión de cuatro apoyos; no equivale a cuatro copias de la misma pieza.")
add("exhaust_manifolds", "Colectores de escape con catalizador", "Exhaust manifold with catalytic converter", 2, "escape", "cylinder_heads", "±Y y −Z", 104, "202-000", confidence="alta_grupo_media_oem", offset=[0, 0.48, -0.18])
add("silencers", "Silenciadores izquierdo y derecho", "Silencer left / right", 2, "escape", "exhaust_manifolds", "±Y y +X", 104, "202-000", confidence="alta_grupo_media_oem")
add("tailpipe", "Cola de escape", "Tailpipe", 1, "escape", "silencers", "+X", 104, "202-000", {"A123_base": "981 111 361 00"}, note="La forma y el acabado dependen de PR y escape deportivo; elegir una configuración.")
add("sport_exhaust_control", "Control del escape deportivo", "Exhaust system sport control", 1, "escape", "silencers", "+Z", 112, "202-015", confidence="opcional_PR_XLF", note="Solo si se elige PR:XLF; incluir válvula de conmutación y soportes.")

manifest = {
    "schema": "shopboss.engine.parts.v1",
    "asset": "Porsche Boxster 981 MA1.23 3.4",
    "unidad_modelado": "mm",
    "coordenadas": {
        "origen": "centro del cigüeñal",
        "X": "eje del cigüeñal; +X hacia volante/transmisión, −X hacia correa de accesorios",
        "Y": "dirección de bancadas; +Y y −Y son etiquetas de escena, no izquierda/derecha certificadas",
        "Z": "arriba",
        "offset_explosion_bbox": "desplazamiento relativo a la diagonal de la caja envolvente ensamblada; valores iniciales artísticos, no cotas Porsche"
    },
    "advertencia": "Inventario para visualización exploded-view, no procedimiento de taller. PET confirma relaciones y muchas cantidades, pero no sustituye CAD, mediciones ni escaneo.",
    "total_registros": len(parts),
    "piezas": parts,
}
(ROOT / "piezas_ma1_23.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

stages = [
    ("00_hero", 0.00, 0.06, "Motor completo", [], 38, 24, 1.00, "Hero three-quarter; reconocimiento de la silueta y admisión."),
    ("01_admision", 0.06, 0.14, "Admisión", ["admision"], 25, 34, 1.10, "Admisión sube por +Z; filtros se abren también en ±Y."),
    ("02_electrico_combustible", 0.14, 0.22, "Encendido y combustible", ["encendido", "combustible"], 55, 32, 1.13, "Rampas, bomba, inyectores y bobinas se escalonan para mostrar cada bancada."),
    ("03_escape", 0.22, 0.30, "Escape", ["escape"], 125, 18, 1.18, "Colectores salen hacia ±Y y −Z; no cruzar la trayectoria de las culatas."),
    ("04_accesorios_refrigeracion", 0.30, 0.38, "Accesorios y refrigeración", ["accesorios", "refrigeracion", "soportes"], -35, 20, 1.17, "Vista del lado de correa; extracción dominante −X."),
    ("05_carter_lubricacion", 0.38, 0.46, "Cárter y lubricación", ["carter_aceite", "lubricacion", "ventilacion"], 65, -18, 1.16, "Cámara baja; cárter baja en −Z y bomba sale en +X."),
    ("06_tapas_arboles", 0.46, 0.56, "Tapas, árboles y válvulas", ["tapas_arboles", "valvulas"], 35, 44, 1.22, "Tapas hacia +Z/±Y; cuatro árboles quedan visibles antes de abrir culatas."),
    ("07_distribucion", 0.56, 0.64, "Distribución", ["distribucion"], -5, 24, 1.15, "Vista frontal del lado de cadenas; tensores y guías se separan con pequeño stagger."),
    ("08_culatas", 0.64, 0.73, "Culatas y juntas", ["culatas"], 145, 28, 1.30, "Culatas salen a lo largo de ±Y; juntas conservan un plano de lectura separado."),
    ("09_pistones_bielas", 0.73, 0.83, "Pistones y bielas", ["pistones_bielas"], 150, 20, 1.38, "Seis conjuntos escalonados por bancada; no explotar todos los aros en la toma general."),
    ("10_ciguenal", 0.83, 0.92, "Cigüeñal y cojinetes", ["ciguenal"], 115, 30, 1.25, "Cigüeñal sube en +Z; casquetes se ordenan cerca de sus alojamientos."),
    ("11_bloque_final", 0.92, 1.00, "Bloque desnudo", ["bloque"], 40, 26, 1.00, "Plano final del cárter-bloque; opción de corte técnico claramente etiquetado."),
]
sequence = []
for order, (id, start, end, title, groups, azimuth, elevation, zoom, note) in enumerate(stages):
    sequence.append({
        "id": id,
        "orden": order,
        "inicio": start,
        "fin": end,
        "titulo": title,
        "grupos_activos": groups,
        "camara": {
            "azimut_grados": azimuth,
            "elevacion_grados": elevation,
            "zoom_relativo": zoom,
            "target": "centro visual de las piezas activas, no necesariamente origen",
            "interpolacion": "smoothstep"
        },
        "animacion": {
            "progreso_local": "clamp((scroll-inicio)/(fin-inicio),0,1)",
            "entrada": 0.0,
            "fin_movimiento": 0.72,
            "hold": 0.28,
            "stagger_por_pieza": 0.035,
            "rotacion_extra": "ninguna salvo piezas con eje de extracción ambiguo; priorizar traducción legible"
        },
        "nota": note,
    })

story = {
    "schema": "shopboss.engine.scroll.v1",
    "asset": "Porsche Boxster 981 MA1.23 3.4",
    "tipo": "visualización artística exploded-view; no instrucción de desmontaje",
    "scroll_normalizado": [0, 1],
    "recomendacion": "Usar scrubbing continuo, cámara interpolada y geometría persistente; no recargar GLB por etapa.",
    "etapas": sequence,
    "reglas_colision": [
        "Admisión y periféricos superiores despejados antes de mover árboles y culatas.",
        "Escape desplazado hacia ±Y/−Z antes de la salida de culatas por ±Y.",
        "Cárter inferior retirado antes de exponer bomba de aceite y tren del cigüeñal.",
        "Los desplazamientos del JSON son puntos de partida normalizados; ajustar con bounding boxes reales.",
        "No atravesar el bloque: la extracción final del cigüeñal en +Z es una convención visual, no una secuencia de taller."
    ]
}
(ROOT / "secuencia_scroll.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"{len(parts)} registros de piezas y {len(sequence)} etapas guardados")
