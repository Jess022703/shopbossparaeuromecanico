# MA1.23 — escena de despiece para Euromecanico

## Concepto

Un flat-six Porsche suspendido en un estudio oscuro: aluminio mecanizado, polímeros negros y acero se separan por sistemas mientras el scroll revela la arquitectura interna sin perder la lectura del conjunto.

## Requisitos y criterios

- Sustituir el vídeo del dashboard por WebGL interactivo, sin alterar las funciones del taller.
- Representar el Boxster 981 S/GTS MA1.23 3.4; no mezclar geometría de otras variantes.
- Mantener 12 etapas continuas de 0 a 1 según `research_981/secuencia_scroll.json`.
- Mostrar bloque, seis pistones, seis bielas, cigüeñal, culatas, cuatro árboles, 24 válvulas, cadenas, admisión, lubricación, refrigeración, encendido, combustible, accesorios y escape.
- Dar controles de reproducción, slider, salto de etapa, montaje, despiece, rotación y pantalla completa.
- Responder al scroll real de la página; ofrecer alternativa accesible y respetar movimiento reducido.
- Conservar piezas y geometría persistentes durante todo el recorrido, sin recargar el modelo.
- Materiales PBR diferenciados, reflejos de estudio, sombras y detalle geométrico en primer plano.
- Entregar modelo GLB estático y la experiencia integrada. La animación vive en la web, no en el GLB.
- La pieza es una interpretación visual basada en PET y fotografías; no se presenta como CAD dimensional ni procedimiento de taller.

## Referencia visible → decisión de producción

| Referencia MA1.23 | Aplicación |
| --- | --- |
| Seis bancadas horizontales, tres por lado | Cilindros, pistones y bielas se distribuyen sobre el eje X con extracción ±Z de escena |
| Admisión negra central con seis curvas | Plenum oscuro, seis runners tubulares y mariposa frontal dominan la silueta superior |
| Cárter y culatas de aluminio fundido | Nervaduras, orejetas, tapas, tornillería y cambios de rugosidad; no cubos lisos |
| Mazo y manguitos negros muy visibles | Tubos curvos, abrazaderas y conectores separados por sistema |
| Cigüeñal y tren inferior densos | Muñequeras desfasadas, contrapesos, aros, casquetes y bielas legibles al abrir |
| Distribución por cadenas en el extremo | Piñones, guías, tensores y eslabones en dos trayectorias cerradas |
| Escape tubular bajo las culatas | Seis tubos curvos, dos catalizadores y salidas hacia el exterior |

Referencias visuales revisadas: `research_981/referencias_fotos/ma1_23_fastcar_01.jpg`, `ma1_23_vista_01.webp`, `ma1_23_vista_04.webp` y `ma1_23_vista_07.webp`, además de las láminas PET de la investigación. No se incorporan fotografías a la escena ni se redistribuyen como texturas.

## Escala y coordenadas

- Unidades de escena: metros. El helper de construcción convierte unidades de diseño con `U = 0.15`.
- Motor ensamblado aproximado: 0,75 m de largo sin escape, 0,65 m de ancho y 0,50 m de alto; envolvente artística, no cota certificada.
- X: eje del cigüeñal; Y: vertical; Z: bancadas opuestas.
- Origen: centro del cigüeñal. Cada conjunto conserva posición y cuaternión de montaje.
- Extracciones: admisión +Y, culatas/pistones ±Z, cárter −Y, distribución +X, accesorios −X y cigüeñal +Y.

## Materiales

| Material | Color | Rugosidad | Metalness |
| --- | --- | --- | --- |
| Aluminio fundido | #7F878D | 0,48 | 0,78 |
| Aluminio mecanizado | #C4CBD0 | 0,24 | 0,92 |
| Acero pulido | #D8DEE2 | 0,17 | 1,00 |
| Acero oscuro | #30363C | 0,34 | 0,88 |
| Polímero de admisión | #171B20 | 0,48 | 0,05 |
| Goma y manguitos | #121416 | 0,84 | 0,00 |
| Juntas | #3B4145 | 0,72 | 0,18 |
| Acentos Euromecanico | #B5121B | 0,32 | 0,48 |
| Bronce/cojinetes | #B8894E | 0,30 | 0,86 |

La variación visual procede de geometría, rugosidad y familias de material; no se usan texturas externas ni mapas inventados de desgaste.

## Luz y composición

- Fondo #08090B, suelo de sombra discreto y plataforma circular técnica muy tenue.
- Entorno `RoomEnvironment` para reflejos metálicos; ACES Filmic, exposición aproximada 1,15.
- Luz principal direccional cálida con sombra 2048, relleno frío y luz de contorno.
- Vista inicial tres cuartos a 38°/24°, equivalente a las referencias superiores del motor.
- Vistas de control: montado, admisión, inferior, distribución, pistones y bloque final.

## Interfaz

- Panel superior: denominación MA1.23 3.4, cilindrada 3.436 cm³, 6 cilindros y DFI.
- Panel de etapa: número, título, descripción y progreso.
- Controles: Montado, Reproducir/Pausar, Explorar despiece, slider y pantalla completa.
- Navegación de 12 etapas mediante botones numerados con nombre accesible.
- Arrastre sobre el modelo para orbitar; el scroll conserva el control de la secuencia.
- Enlace para saltar la animación y llegar al resumen operativo.
- Texto visible en español y controles utilizables por teclado.

## Producción y edición

- Se mantiene el proyecto Next.js existente; no se migra la aplicación a otro contenedor.
- Blender 5.2.2 está instalado y arranca. La geometría se enruta a Three.js porque es mecánica, procedural y necesita docenas de conjuntos con transforms independientes y repetición paramétrica en tiempo real.
- Three.js también gestiona cámara, luces, interacción y scrubbing absoluto. No se requieren formas orgánicas, escultura ni modificadores de Blender.
- Los detalles internos se fusionan por material dentro de cada pieza para reducir draw calls; las piezas animables permanecen separadas.
- El GLB se exporta desde la misma fábrica de geometría para evitar divergencias.

## Presupuesto

- Objetivo: menos de 220 draw calls en la vista principal y menos de 700.000 triángulos.
- Una sola luz con sombras, sin postproceso ni superficies transparentes complejas.
- Geometrías y materiales compartidos; detalle estático consolidado por pieza y material.
- Pixel ratio máximo 1,75 en escritorio y 1,5 en móvil.
- Render pausado cuando la escena está fuera de pantalla o la pestaña está oculta.
