# Porsche Boxster 981: guía técnica para modelar y desmontar el motor en 3D

**Activo recomendado:** Porsche MA1.23 de 3,4 L del Boxster S, con la variante GTS como opción de acabado.  
**Finalidad:** modelo 3D detallado y animación *exploded-view* controlada por scroll para una experiencia web.  
**Alcance:** investigación, inventario de producción y dirección de animación. No incluye todavía el modelo 3D ni cambios en la web.

## Resumen ejecutivo

El Boxster 981 utiliza motores bóxer de seis cilindros, atmosféricos, centrales longitudinales y refrigerados por agua. Para esta escena recomiendo construir el **MA1.23 3.4**: comparte la arquitectura básica entre Boxster S y GTS, tiene documentación PET suficiente para organizar el despiece y existen fotografías reales del conjunto con accesorios. El 2.7 MA1.22 y el 3.8 MDB.XA quedan documentados como variantes, pero no deben mezclarse con la geometría principal. [F01] [F02] [F03] [F04] [F05]

La base de producción combina tres clases de información:

1. **Datos oficiales:** especificaciones Porsche, manual de formación AfterSales y catálogo PET 981.
2. **Referencias visuales reales:** diez fotografías del MA1.23, además de 22 láminas PET extraídas a 1310 × 1853 px.
3. **Decisiones de producción:** jerarquía de 63 registros, 12 etapas de scroll, materiales PBR, LOD y ejes de separación. Estas decisiones están identificadas como tales; no son especificaciones Porsche.

El PET es la fuente más útil para relaciones, nombres, referencias y cantidades, pero **no es CAD**. No proporciona todas las cotas, superficies ocultas ni tolerancias necesarias para una réplica metrológica. No se ha localizado un CAD público completo y suficientemente fiable del MA1.23. Para precisión dimensional real harán falta mediciones de piezas, escaneo o fotogrametría con escala.

---

## Matriz documental y trazabilidad

Los ID de esta tabla se usan en todo el documento. Las páginas citadas son páginas del PDF, no la numeración impresa interna.

| ID | Documento / enlace | Uso en el proyecto |
|---|---|---|
| **F01** | [PET Porsche Boxster 981, 2012–2016](https://www.porscheknowledge.com/wp-content/uploads/2023/03/Boxster-981-2012-2016-.pdf) — copia `fuentes/porsche_pet_981_2012_2016.pdf` | Láminas, relaciones padre-hijo, cantidades y referencias OEM. Documento de 794 páginas. |
| **F02** | [Porsche 2013 Boxster: especificaciones técnicas](https://newsroom.porsche.com/dam/jcr:4d1913a9-97f9-4ade-8bc4-fc2cc32caeb9/2013_Boxster_Technical_Specifications.pdf) | Variantes 2.7 y 3.4 S, potencia, par y capacidades. Contiene la errata de diámetro analizada abajo. |
| **F03** | [Porsche 2015 Boxster GTS / Cayman GTS: especificaciones](https://newsroom.porsche.com/dam/jcr:edba1e37-315e-4dc2-bf1c-84fac14ab621/2015_Boxster_GTS_and_Cayman_GTS_Technical_Specifications.pdf) | Datos del GTS y corroboración de 97 × 77,5 mm. |
| **F04** | [Porsche 2016 Boxster Spyder: especificaciones](https://newsroom.porsche.com/dam/jcr%3A4ff9d202-b4b3-4b36-ac7b-a17bd555f92a/2016_Porsche_Boxster_Spyder_Technical_Specifications.pdf.PDF) | Datos del 3.8, código MDB.XA, potencia y par. |
| **F05** | [Porsche Boxster Spyder 2016: nota de prensa](https://newsroom.porsche.com/dam/jcr%3Ac40c7826-0ad8-4b27-8518-89c69b09a62d/PM_Boxster_Spyder_US-EN4.pdf) | Procedencia del motor 3.8 y configuración manual. |
| **F06** | [Porsche AfterSales: Sports Cars](http://delaraspelle.com/porsche/P001%20Sports%20Cars.pdf) — copia `fuentes/porsche_aftersales_sports_cars.pdf` | Arquitectura, elevaciones de válvulas, pesos, VarioCam Plus, lubricación, DFI, encendido y refrigeración. |
| **F07** | [Porsche Newsroom: 25 años del Boxster](https://newsroom.porsche.com/en_US/2021/products/porsche-boxster-25-years-premiere-23382.html) | Contexto histórico de la generación. |
| **F08** | [LN Engineering: familia 9A1](https://lnengineering.com/products/watercooled-porsche-cylinders-sleeves-and-pistons/9a1-2009-boxster-cayman-911.html?limit=5&mode=list&p=2) | Información técnica de familia sobre bloque/cilindros y aplicaciones MA1.22/MA1.23. |
| **F09** | [The Popular Mechanic: artículos técnicos](http://www.thepopularmechanic.com/technical-articles.html) | Información secundaria sobre arquitectura 9A1 y ausencia del eje IMS de generaciones anteriores. |
| **F10** | [Planet-9: “Naked photos: 981 engine”](https://www.planet-9.com/threads/naked-photos-981-engine.92884/) | El autor identifica el motor como 3.4 con PDK; adjuntos 44676–44680. Referencia secundaria, no fuente de cotas. |
| **F11** | [CarParts4You: motor MA123D completo](https://carparts4you.lv/products/ma123d-engine-complete-porsche-cayman-gts-981-3-4-325hp) | Nueve vistas reales de un MA1.23 3.4 usado, descargadas con procedencia en `referencias_fotos/origen.json`. |
| **F12** | [Fast Car Shop: motores completos 981](https://www.fastcarshop.com/en/product-category/porsche-cayman-en/porsche-cayman-981-en/engine-981-c/complete-engine-981-c/) | Fotografía complementaria identificada por el catálogo como MA1.23 3.4. |
| **F13** | [UltimateSpecs: Boxster 981 3.4 S](https://www.ultimatespecs.com/car-specs/Porsche/60510/Porsche-Boxster-(981)-34-S.html) | Corroboración secundaria de 97 mm; no sustituye a Porsche. |
| **F14** | [Design911: diagramas Porsche](https://www.design911.com/diagrams/d/44729/0) | Índice auxiliar para navegar el despiece; se prioriza siempre el PET. |

---

## 1. Qué motor construir y qué variantes existen

| Variante | Código de motor | Cilindrada | Diámetro × carrera | Potencia | Par máximo | Relación / límite |
|---|---|---:|---:|---:|---:|---|
| Boxster 2.7 | **MA1.22**, PET A122 | 2.706 cm³ | 89 × 72,5 mm | 265 CV / 195 kW a 6.700 rpm | 280 Nm; formación: 4.500–6.500 rpm | 12,5:1; 7.800 rpm |
| Boxster S 3.4 | **MA1.23**, PET A123 | 3.436 cm³ | **97 × 77,5 mm** | 315 CV / 232 kW a 6.700 rpm | 360 Nm; formación: 4.400–5.800 rpm | 12,5:1; 7.800 rpm |
| Boxster GTS 3.4 | **MA1.23** | 3.436 cm³ | **97 × 77,5 mm** | 330 CV / 243 kW a 6.700 rpm | 370 Nm a 4.500–5.800 rpm | Misma arquitectura básica del S |
| Boxster Spyder 3.8 | **MDB.XA**; MA1.24 aparece como observación/clasificación en documentación de piezas | 3.800 cm³ | 102 × 77,5 mm | 375 CV / 276 kW a 6.700 rpm | 420 Nm a 4.750–6.000 rpm | Manual; derivado del 911 Carrera S |

Fuentes: F02, F03, F04, F05 y F06, pág. PDF 31. La potencia se expresa aquí como CV métricos para evitar la ambigüedad de “hp” en las fichas norteamericanas.

![Comparativa de potencia y par de los motores del Boxster 981](graficas/comparativa_motores.png)

### Errata crítica: 99 mm no es el diámetro correcto del 3.4

La tabla oficial norteamericana de 2013 imprime **99 mm** para el 3.4, pero el manual Porsche AfterSales y la ficha oficial GTS indican **97 mm**. Además, la geometría lo confirma:

\[
V = \frac{\pi}{4} \times d^2 \times carrera \times 6
\]

- 89 × 72,5 mm → **2.706,195 cm³**.
- **97 × 77,5 mm → 3.436,262 cm³**.
- 102 × 77,5 mm → **3.799,646 cm³**.
- 99 × 77,5 mm → **3.579,425 cm³**, incompatible con los 3.436 cm³ declarados.

Por tanto, el modelo MA1.23 debe usar **97 mm de diámetro y 77,5 mm de carrera**. Los cálculos están guardados en `verificacion_cilindradas.json`. [F02] [F03] [F06] [F13]

---

## 2. Arquitectura verificada del MA1.23

| Sistema | Especificación relevante para el modelo |
|---|---|
| Configuración | Seis cilindros opuestos horizontalmente, tres por bancada; motor central longitudinal, atmosférico y refrigerado por agua. |
| Bloque y culatas | Aluminio. Para la familia 9A1, LN Engineering documenta tecnología Alusil y cilindros sin camisas separadas; es información de familia, no una cota del PET. [F06] [F08] |
| Distribución | Cuatro árboles de levas, 24 válvulas, VarioCam Plus en admisión y taqués hidráulicos. |
| Árboles de levas | Ensamblados: las levas se fabrican por separado y se fijan permanentemente al cuerpo del árbol. [F06], pág. PDF 33. |
| Regulación | VarioCam Plus con rango de **50° de cigüeñal** y carcasa de aluminio del regulador. [F06], pág. PDF 33. |
| Elevaciones 3.4 | Admisión pequeña/grande: **3,6 / 10,5 mm**; escape: **10,35 mm**. [F06], pág. PDF 31. |
| Inyección | Directa DFI, gestión Continental EMS SDI 9, inyectores de seis orificios, mariposa electrónica y sensor de presión en admisión. [F06], págs. PDF 38–42. |
| Admisión 3.4 | Mariposa de sintonía conmutable adicional respecto al 2.7 para optimizar potencia y par. [F06], pág. PDF 40. |
| Encendido | Bobinas individuales con controlador integrado y dos sensores de detonación. [F06], pág. PDF 42. |
| Lubricación | Bomba de aceite variable y cárter seco integrado; llenado aproximado 10 L y cambio 7,5 L. La ficha 2013 indica 10,1 L según su campo de capacidad. [F02] [F06] |
| Sensor de aceite | Ultrasonidos, electrónica integrada y medición de temperatura. [F06], pág. PDF 34. |
| Refrigeración | Bomba, termostato, tubos y gestión térmica. Capacidad total del vehículo: **23–25 L según equipamiento**, no solo del motor. [F06], pág. PDF 36. |
| Suspensión del motor | Cuatro apoyos en el 981; no son cuatro copias idénticas de un soporte. [F06], pág. PDF 32. |
| Accesorios | Sin bomba de dirección asistida convencional: la dirección es electromecánica. Algunas descripciones comerciales incluyen erróneamente esa bomba; prevalece la documentación Porsche. [F06], pág. PDF 32. |
| Peso publicado | 3.4: **199 kg manual / 196 kg PDK**. 2.7: 196 kg manual / 193 kg PDK. No usar estos pesos para deducir dimensiones. [F06], pág. PDF 31. |
| IMS | La documentación técnica de familia 9A1 señala que no utiliza el eje intermedio IMS de los M96/M97 anteriores. No modelar un IMS heredado de un Boxster 987.1. [F09] |

### Vistas reales del conjunto

Las fotografías muestran la relación entre admisión, mariposa, manguitos, mazo de cables, accesorios y campana de transmisión. Son referencias de forma y recorrido, no plantillas ortográficas ni prueba de que todos los acabados sean idénticos. [F11] [F12]

![MA1.23 real: tres cuartos con admisión, manguitos y cara de transmisión](referencias_fotos/ma1_23_vista_01.webp)

![MA1.23 real: lado de accesorios, alternador y correa](referencias_fotos/ma1_23_vista_03.webp)

![MA1.23 real: vista frontal de la cara de transmisión](referencias_fotos/ma1_23_vista_05.webp)

![MA1.23: referencia complementaria del conjunto completo](referencias_fotos/ma1_23_fastcar_01.jpg)

![Vista general PET del motor y distintos niveles de conjunto](referencias_pet/00_motor_completo_p29.png)

---

## 3. Despiece jerárquico para producción

El archivo `piezas_ma1_23.json` contiene **63 registros** con ID estable, nombre español/inglés, cantidad, grupo, padre, eje de extracción, página PET, referencia OEM cuando está verificada, variante y nivel de confianza. Un registro puede representar varias instancias; por ejemplo, `pistons` agrupa seis nodos numerados.

### 3.1 Estructura principal

| Grupo PET | Piezas y cantidades clave | Página PDF / lámina | Dirección visual |
|---|---|---|---|
| Motor completo | Conjunto, motor base y *short block*; definir qué periféricos incluye el activo. | 29 / 101-000 | Estado ensamblado |
| Cárter-bloque | 1 cárter-bloque A123 `9A1 101 934 07`, tapas, espárragos y sellado. | 42–43 / 101-005 | Fijo |
| Cigüeñal y bielas | 1 cigüeñal A123 `9A1 102 077 20`; 6 bielas; 12 tornillos; 12 casquetes de biela. | 46–48 / 102-000 | Cigüeñal +Z; bielas ±Y |
| Cojinetes principales | **8 casquetes estándar + 6 con ranura parcial + 2 del tercer tipo = 16**, más 2 arandelas de empuje. | 47–48 / 102-000 | ±Z según alojamiento |
| Pistones | 6 pistones, 6 juegos de aros y 12 anillos de retención; clases de tolerancia por PR. | 49–50 / 102-005 | ±Y por bancada |
| Volante / polea | Volante bimasa solo manual; polea con amortiguador y sensor de régimen. | 46–48 / 102-000 | Volante +X; polea −X |

![Cigüeñal, bielas, cojinetes, volante y polea](referencias_pet/03_ciguenal_bielas_p46.png)

![Pistones y elementos asociados](referencias_pet/04_pistones_anillos_p49.png)

### 3.2 Culatas, válvulas y distribución

| Grupo PET | Piezas y cantidades clave | Página PDF / lámina | Dirección visual |
|---|---|---|---|
| Culatas | 2 culatas, 2 juntas de culata, 2 tapas y juntas perimetrales; tornillería por posición. | 51–52 / 103-000 | Culatas ±Y; tapas +Z/±Y |
| Válvulas | 12 admisión, 12 escape y 24 retenes de vástago; muelles y accesorios por válvula. | 53–55 / 103-005 | Eje de cada vástago |
| Árboles | 4 árboles, 2 reguladores VarioCam Plus y 24 taqués hidráulicos. | 56–58 / 103-010 | +Z/±Y antes de culatas |
| Distribución | **2 cadenas principales**, tensores, guías y patines. | 59–60 / 103-015 | +X lado distribución |
| Bomba de aceite | **1 cadena de accionamiento** separada de las dos cadenas principales. | 59–60 / 103-015 | +X |

![Culata, junta, tapa y tornillería](referencias_pet/05_culatas_tapas_juntas_p51.png)

![Árboles de levas, reguladores y taqués](referencias_pet/07_arboles_levas_variocam_p56.png)

![Cadenas principales, guías, tensores y cadena de bomba](referencias_pet/08_cadenas_distribucion_p59.png)

### 3.3 Lubricación, refrigeración y ventilación

- **Bomba de aceite:** cuerpo `9A1 107 050 12`, chupador, elementos de aspiración/presión y fijaciones. PET págs. 61–62, lámina 104-000.
- **Cárter:** mitades superior e inferior, junta, deflectores/desespumado, sensor y tornillería. El PET lista 44 tornillos Torx M6 × 25 para el cárter inferior. PET págs. 63–64, lámina 104-002.
- **Circuito de aceite:** filtro, intercambiador, separador, tubos, válvulas, sensores y boca de llenado. PET págs. 65–67, lámina 104-005.
- **Ventilación del cárter:** dos tapas de ventilación, separador y bomba de vacío. PET págs. 68–69, lámina 104-010.
- **Refrigeración del motor:** bomba, polea, termostato, alojamientos, tubos y juntas. PET págs. 70–72, lámina 105-000. Radiadores, ventiladores y depósito son contexto del vehículo, no partes del *long block*.

![Bomba de aceite](referencias_pet/09_bomba_aceite_p61.png)

![Cárter de aceite y componentes](referencias_pet/10_carter_aceite_p63.png)

![Bomba de agua, termostato y tubos](referencias_pet/13_refrigeracion_bomba_agua_p70.png)

### 3.4 Admisión, combustible, accesorios y escape

| Sistema | Contenido mínimo del modelo | PET |
|---|---|---|
| Aire | Dos cajas/filtros, conductos, distribuidor de admisión en dos secciones, seis juntas y mariposa. | Págs. 87–95; 106-000, 107-010 y 107-015 |
| Combustible | Bomba de alta presión `9A1 110 315 06`, dos rampas, seis inyectores, líneas, sensores y espaciadores. | Págs. 89–91; 107-005 |
| Encendido | Seis bobinas, seis bujías, mazo por ramas, conectores y sensores visibles. Completar OEM con catálogo eléctrico antes de la versión final. | F06 págs. 41–42; fotos F11/F12 |
| Correa y accesorios | Correa, tensor, poleas, alternador, compresor de A/C, polea de cigüeñal y motor de arranque si se incluye la periferia completa. | Págs. 44–45; 101-010 |
| Soportes | Consolas, soportes, topes y fijaciones de la suspensión de cuatro apoyos. | Págs. 96–97; 109-000 |
| Escape | Dos colectores con catalizador, silenciadores, cola, juntas y escudos. Elegir configuración estándar o deportiva PR:XLF. | Págs. 104–113; 202-000/005/015 |

![Distribuidor de admisión y mariposa](referencias_pet/16_admision_mariposa_p92.png)

![Rampas, inyectores y bomba de alta presión](referencias_pet/15_combustible_alta_presion_p89.png)

![Escape y catalizadores](referencias_pet/19_escape_p104.png)

---

## 4. Convención de coordenadas y jerarquía de nodos

**Unidad de modelado:** milímetros.  
**Origen:** centro del cigüeñal.  
**X:** eje del cigüeñal; +X hacia volante/transmisión y −X hacia correa de accesorios.  
**Y:** dirección de las bancadas; +Y/−Y son etiquetas de escena, no una afirmación sobre izquierda/derecha del vehículo.  
**Z:** arriba.

```text
ENGINE_MA1_23
├── BLOCK
│   ├── CRANKCASE
│   ├── MAIN_BEARINGS
│   └── MOUNTS
├── ROTATING_ASSEMBLY
│   ├── CRANKSHAFT
│   ├── RODS_01…06
│   ├── PISTONS_01…06
│   └── FLYWHEEL_OR_PDK_INTERFACE
├── BANK_POS_Y
│   ├── HEAD / GASKET / COVER
│   ├── CAM_INTAKE / CAM_EXHAUST
│   ├── VALVES / TAPPETS
│   └── INTAKE / FUEL / EXHAUST
├── BANK_NEG_Y
│   └── misma estructura, sin invertir normales ni textos
├── TIMING
├── OIL_SYSTEM
├── COOLING_ENGINE
├── ACCESSORIES
└── HARNESS_AND_SENSORS
```

Cada malla debe conservar su **matriz de reposo** y un objetivo de explosión. Los desplazamientos del JSON están expresados como fracción de la diagonal de la caja envolvente ensamblada; son valores iniciales artísticos que se ajustan después de medir las cajas reales. No son distancias de taller.

---

## 5. Storyboard de scroll

La escena usa 12 etapas continuas de 0 a 1. En cada etapa, el movimiento termina al 72 % del segmento y el 28 % restante actúa como pausa de lectura. La cámara interpola posición, objetivo y zoom; no se recargan modelos entre etapas.

![Storyboard de las doce etapas de desmontaje](graficas/storyboard_scroll.png)

| Scroll | Etapa | Lectura visual y eje dominante |
|---|---|---|
| 0,00–0,06 | Motor completo | Tres cuartos de presentación; silueta y admisión reconocibles. |
| 0,06–0,14 | Admisión | Distribuidor +Z; filtros +Z/±Y; mariposa +X. |
| 0,14–0,22 | Encendido y combustible | Bobinas, rampas, bomba e inyectores escalonados por bancada. |
| 0,22–0,30 | Escape | Colectores ±Y/−Z; liberar el espacio que después ocuparán las culatas. |
| 0,30–0,38 | Accesorios y refrigeración | Cámara hacia el lado de correa; extracción dominante −X. |
| 0,38–0,46 | Cárter y lubricación | Cámara baja; cárter −Z y bomba +X. |
| 0,46–0,56 | Tapas, árboles y válvulas | Tapas +Z/±Y; cuatro árboles visibles antes de separar culatas. |
| 0,56–0,64 | Distribución | Cadenas, guías y tensores +X con pequeño desfase temporal. |
| 0,64–0,73 | Culatas y juntas | Culatas ±Y; juntas en planos separados y legibles. |
| 0,73–0,83 | Pistones y bielas | Seis conjuntos ±Y, escalonados; aros solo en detalle. |
| 0,83–0,92 | Cigüeñal y cojinetes | Cigüeñal +Z; casquetes cerca de sus alojamientos. |
| 0,92–1,00 | Bloque desnudo | Plano final; corte técnico opcional y etiquetado como tal. |

El archivo `secuencia_scroll.json` incluye cámara, acimut, elevación, zoom, grupos activos, *hold*, *stagger* y reglas de colisión. **Es una coreografía visual, no un procedimiento real de desmontaje.** La salida +Z del cigüeñal, por ejemplo, es una convención para mostrarlo sin atravesar visualmente otras piezas.

---

## 6. Nivel de detalle, materiales y optimización web

Los valores de esta sección son **recomendaciones de producción**, no especificaciones Porsche.

### 6.1 Prioridad de modelado

1. **Silueta y ensamblaje:** bloque, culatas, admisión, cárter, campana, accesorios y escape. Deben encajar sin intersecciones en reposo.
2. **Formas secundarias:** nervaduras, torres de cojinetes, conductos, bridas, alojamientos, poleas, reguladores y conectores.
3. **Detalle legible en cámara:** tornillería, ranuras de aros, levas, cadenas, juntas, retenes, muelles, sensores, soldaduras y manguitos.
4. **Microdetalle en textura:** fundición, mecanizado, marcas discretas, rugosidad y variación de metal. No modelar ruido que solo se verá a menos de un píxel.

### 6.2 Materiales PBR iniciales

| Material | Metalness | Rugosidad inicial | Tratamiento |
|---|---:|---:|---|
| Aluminio fundido | 1,0 | 0,55–0,75 | Textura de fundición sutil y rugosidad variable; no cromado. |
| Aluminio mecanizado | 1,0 | 0,25–0,40 | Planos más limpios y brillos direccionales discretos. |
| Acero de cigüeñal/bielas | 1,0 | 0,25–0,45 | Distinguir muñones pulidos de superficies forjadas. |
| Escape de acero | 1,0 | 0,35–0,60 | Oxidación/coloración muy leve según referencia; evitar arcoíris exagerado. |
| Polímero de admisión | 0,0 | 0,45–0,70 | Negro no absoluto, con textura fina y cantos que capten luz. |
| Goma/manguitos | 0,0 | 0,75–0,95 | Reflejo amplio y oscuro; fuelles geométricos solo en primer plano. |
| Juntas/retenes | 0,0 | 0,65–0,90 | Separar materiales de goma, fibra y metal multicapa cuando proceda. |

Añadir bisel pequeño y coherente con la escala en todos los bordes visibles. El bisel es una decisión visual; no imita automáticamente el radio de fabricación real.

### 6.3 Presupuesto recomendado

- **LOD0 escritorio:** aproximadamente 600.000–900.000 triángulos visibles en el conjunto completo; reservar densidad para bloque, culatas, cigüeñal y admisión.
- **LOD0 móvil:** 250.000–450.000 triángulos visibles, con cadenas y tornillería simplificadas.
- **LOD1:** 250.000–400.000; **LOD2:** 80.000–150.000 para estados alejados.
- Tornillos, aros, taqués, válvulas y eslabones repetidos: **instancias**, no mallas independientes duplicadas.
- Texturas 4K solo para héroes; 2K para la mayoría; KTX2/Basis para GPU y normales bien horneadas.
- GLB único con compresión Meshopt o Draco, nodos con los mismos ID del inventario y precarga completa antes de activar el scrubbing.
- Objetivo inicial: menos de 150 *draw calls* en escritorio y menos de 100 en móvil; medir en dispositivos reales antes de fijar el presupuesto definitivo.

### 6.4 Flujo de producción

1. *Blockout* con diámetro/carrera correctos y envolvente provisional.
2. Ajuste multiángulo con F01, F11 y F12; marcar superficies desconocidas.
3. Modelado primario y ensamblaje en reposo.
4. Detalle secundario, tornillería instanciada y materiales.
5. UV, horneado de normales/AO y texturizado PBR.
6. Exportación GLB con jerarquía y pivotes conservados.
7. Animación por matrices de reposo/objetivo y prueba de colisiones.
8. Integración con scroll, cámara interpolada, etiquetas accesibles y alternativa para `prefers-reduced-motion`.

---

## 7. Límites de precisión y trabajo pendiente de medición

- **No hay cotas globales verificadas** de longitud, anchura y altura del motor completo con todos los accesorios.
- **No se debe inventar la distancia entre cilindros**, espesores de pared, diámetros de muñones ni posiciones exactas de todos los soportes.
- El PET muestra relaciones y siluetas, pero muchas caras ocultas requieren más fotografías o una pieza física.
- Las fotos de venta muestran un motor usado con manguitos y periféricos concretos; no garantizan el acabado de todos los años, transmisiones o códigos PR.
- El GTS comparte el MA1.23, pero potencia, admisión/calibración, escape y detalles de equipamiento deben congelarse en una ficha de configuración antes del modelado final.
- El 3.8 MDB.XA/MA1.24 no es un simple MA1.23 con pistones mayores: mantenerlo fuera de este activo salvo encargo específico.
- Las clases de color rojo/amarillo/azul en cojinetes y las tolerancias de pistones son alternativas de selección, no piezas adicionales simultáneas.
- Algunas cantidades de guías, manguitos y elementos eléctricos quedan deliberadamente como `null` en el JSON hasta cerrar sus tablas PET específicas; es preferible eso a una falsa exactitud.

## 8. Criterios de aceptación para la escena

- [ ] El motor seleccionado se identifica como MA1.23 3.4 y usa 97 × 77,5 mm.
- [ ] Existen seis pistones, seis bielas, cuatro árboles, 24 válvulas, 24 taqués y dos cadenas principales.
- [ ] Los cojinetes se organizan como 12 de biela y 16 principales (8 + 6 + 2), sin duplicar clases de tolerancia.
- [ ] No aparece una bomba de dirección asistida convencional ni un IMS heredado.
- [ ] Cada pieza activa termina su movimiento antes de la pausa de lectura y no atraviesa otra malla visible.
- [ ] Las seis instancias de pistón/biela mantienen orden y orientación por bancada.
- [ ] El usuario puede invertir el scroll y la escena vuelve exactamente al mismo estado.
- [ ] No hay saltos de cámara, recargas entre etapas, parpadeo de normales ni texturas sin cargar.
- [ ] El rendimiento se verifica en escritorio y móvil; existe una versión reducida para movimiento reducido.
- [ ] Las etiquetas describen la escena como visualización, no como instrucción de taller.
