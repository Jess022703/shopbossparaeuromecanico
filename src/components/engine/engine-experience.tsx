"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Download, Expand, Minimize2, Pause, Play, RotateCcw } from "lucide-react";
import sequence from "../../../research_981/secuencia_scroll.json";
import { createEngineModel, type EngineModel } from "./engine-model";

const stageDescriptions = [
  "Silueta completa del flat-six: admisión central, culatas opuestas y periféricos.",
  "El plenum, los seis runners, las cajas de filtro y la mariposa se elevan como un sistema.",
  "Bobinas, bujías, rampas, inyectores y bomba de alta presión descubren la gestión DFI.",
  "Los seis tubos y los dos catalizadores salen hacia el exterior de cada bancada.",
  "Correa, alternador, compresor, bomba de agua y soportes liberan el extremo de accesorios.",
  "El cárter inferior abre la lectura de la bomba, el chupador, el filtro y el intercambiador.",
  "Tapas, cuatro árboles VarioCam Plus y 24 válvulas revelan la distribución superior.",
  "Dos cadenas, piñones, guías y tensores se separan en el extremo de distribución.",
  "Las culatas y sus juntas se retiran por el eje de cada bancada, sin cruzar el escape.",
  "Seis pistones y seis bielas salen escalonados para mostrar aros, bulones y casquetes.",
  "El cigüeñal asciende con sus muñequeras y contrapesos; el volante se separa en +X.",
  "El cárter-bloque queda como referencia estructural mientras el despiece rodea el conjunto.",
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function EngineExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const playingRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const [activeStage, setActiveStage] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [stats, setStats] = useState({ parts: 0, triangles: 0 });

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  const seek = useCallback((progress: number, smoothScroll = false) => {
    const section = sectionRef.current;
    if (!section) return;
    const next = clamp01(progress);
    const rect = section.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const distance = Math.max(1, rect.height - window.innerHeight);
    targetProgress.current = next;
    if (reducedMotionRef.current) currentProgress.current = next;
    window.scrollTo({ top: sectionTop + next * distance, behavior: smoothScroll && !reducedMotionRef.current ? "smooth" : "auto" });
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const panel = stickyRef.current;
    if (!panel) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await panel.requestFullscreen();
    } catch {
      setError("El navegador no permitió abrir la pantalla completa.");
    }
  }, []);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      setError("No se pudo iniciar WebGL. La gestión del taller sigue disponible debajo de esta sección.");
      return;
    }

    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-label", "Motor Porsche MA1.23 desmontable en 12 etapas. Arrastra para orbitar.");
    renderer.domElement.setAttribute("role", "img");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#08090b");
    scene.fog = new THREE.FogExp2("#08090b", 0.17);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 20);
    camera.position.set(0.85, 0.55, 0.9);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environmentTarget = pmrem.fromScene(room, 0.04);
    scene.environment = environmentTarget.texture;
    scene.environmentIntensity = 1.05;
    room.dispose();
    pmrem.dispose();

    const model: EngineModel = createEngineModel();
    scene.add(model.root);
    setStats({ parts: model.stats.parts, triangles: model.stats.triangles });

    const groundMaterial = new THREE.ShadowMaterial({ color: "#000000", opacity: 0.34 });
    groundMaterial.name = "Estudio · Sombra de contacto";
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.56;
    ground.receiveShadow = true;
    scene.add(ground);

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: "#24282c",
      roughness: 0.72,
      metalness: 0.45,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    ringMaterial.name = "Estudio · Anillo técnico";
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.64, 0.648, 96), ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.552;
    scene.add(ring);

    const grid = new THREE.GridHelper(2.4, 32, "#3b2224", "#202328");
    grid.position.y = -0.554;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((material) => {
      material.transparent = true;
      material.opacity = 0.17;
      material.depthWrite = false;
    });
    scene.add(grid);

    const key = new THREE.DirectionalLight("#fff0dc", 3.4);
    key.position.set(1.2, 1.8, 1.1);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -1.25;
    key.shadow.camera.right = 1.25;
    key.shadow.camera.top = 1.25;
    key.shadow.camera.bottom = -1.25;
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 5;
    key.shadow.normalBias = 0.006;
    key.shadow.bias = -0.00015;
    scene.add(key);

    const fill = new THREE.DirectionalLight("#a9c9ef", 1.25);
    fill.position.set(-1.2, 0.65, -1.1);
    scene.add(fill);
    const rim = new THREE.SpotLight("#e8edf5", 12, 5, Math.PI / 5, 0.65, 1.2);
    rim.position.set(-0.6, 1.4, -1.4);
    rim.target.position.set(0, 0, 0);
    scene.add(rim, rim.target);
    const ambient = new THREE.HemisphereLight("#d7e2ed", "#181012", 0.65);
    scene.add(ambient);

    let inView = true;
    let pageVisible = !document.hidden;
    let frame = 0;
    let lastTime = performance.now();
    let lastUiUpdate = 0;
    let lastStage = -1;
    let yawOffset = 0;
    let pitchOffset = 0;
    let dragging = false;
    let pointerX = 0;
    let pointerY = 0;

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const updateFromScroll = () => {
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      targetProgress.current = clamp01(-rect.top / distance);
    };
    updateFromScroll();
    currentProgress.current = targetProgress.current;
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) updateFromScroll();
    });
    intersectionObserver.observe(section);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const canvas = renderer.domElement;
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging = true;
      pointerX = event.clientX;
      pointerY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("is-dragging");
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      yawOffset += (event.clientX - pointerX) * 0.005;
      pitchOffset = THREE.MathUtils.clamp(pitchOffset + (event.clientY - pointerY) * 0.003, -0.45, 0.45);
      pointerX = event.clientX;
      pointerY = event.clientY;
    };
    const onPointerUp = (event: PointerEvent) => {
      dragging = false;
      canvas.classList.remove("is-dragging");
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    };
    const onDoubleClick = () => {
      yawOffset = 0;
      pitchOffset = 0;
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("dblclick", onDoubleClick);

    const target = new THREE.Vector3();
    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(80, now - lastTime);
      lastTime = now;
      if (!inView || !pageVisible) return;

      if (playingRef.current) {
        const next = clamp01(currentProgress.current + delta / 28000);
        const rect = section.getBoundingClientRect();
        const sectionTop = window.scrollY + rect.top;
        const distance = Math.max(1, rect.height - window.innerHeight);
        targetProgress.current = next;
        window.scrollTo({ top: sectionTop + next * distance, behavior: "auto" });
        if (next >= 1) {
          playingRef.current = false;
          setPlaying(false);
        }
      }

      const easing = reducedMotionRef.current ? 1 : 1 - Math.pow(0.001, delta / 1000);
      currentProgress.current = lerp(currentProgress.current, targetProgress.current, easing);
      if (Math.abs(currentProgress.current - targetProgress.current) < 0.00005) {
        currentProgress.current = targetProgress.current;
      }
      const progress = currentProgress.current;

      for (const part of model.parts) {
        const stage = sequence.etapas[part.stage];
        if (!stage || part.stage === 0 || part.stage === 11) continue;
        const duration = stage.fin - stage.inicio;
        const start = stage.inicio + duration * part.delay;
        const end = Math.min(stage.fin, start + duration * 0.72);
        const local = smooth((progress - start) / Math.max(0.0001, end - start));
        part.object.position.copy(part.home).addScaledVector(part.explode, local);
        part.object.rotation.set(part.rotation.x * local, part.rotation.y * local, part.rotation.z * local);
      }

      let stageIndex = 0;
      for (let index = 1; index < sequence.etapas.length; index += 1) {
        if (progress >= sequence.etapas[index].inicio) stageIndex = index;
        else break;
      }
      const stage = sequence.etapas[stageIndex];
      const previous = sequence.etapas[Math.max(0, stageIndex - 1)];
      const cameraBlend = stageIndex === 0 ? 1 : smooth((progress - stage.inicio) / Math.max(0.0001, (stage.fin - stage.inicio) * 0.65));
      const azimuth = THREE.MathUtils.degToRad(lerp(previous.camara.azimut_grados, stage.camara.azimut_grados, cameraBlend)) + yawOffset;
      const elevation = THREE.MathUtils.degToRad(lerp(previous.camara.elevacion_grados, stage.camara.elevacion_grados, cameraBlend)) + pitchOffset;
      const zoom = lerp(previous.camara.zoom_relativo, stage.camara.zoom_relativo, cameraBlend);
      const mobileFactor = camera.aspect < 1 ? 1.55 : camera.aspect < 1.35 ? 1.25 : 1;
      const explosionFraming = 1 + smooth((progress - 0.68) / 0.18) * 0.22;
      const radius = 1.18 * zoom * (1 + progress * 0.16) * mobileFactor * explosionFraming;
      const horizontal = Math.cos(elevation) * radius;
      target.set(0, -0.015 + progress * 0.035, 0);
      camera.position.set(
        target.x + Math.sin(azimuth) * horizontal,
        target.y + Math.sin(elevation) * radius,
        target.z + Math.cos(azimuth) * horizontal,
      );
      camera.lookAt(target);
      renderer.render(scene, camera);

      if (stageIndex !== lastStage) {
        lastStage = stageIndex;
        setActiveStage(stageIndex);
      }
      if (now - lastUiUpdate > 90) {
        lastUiUpdate = now;
        setDisplayProgress(progress);
      }
    };

    renderer.render(scene, camera);
    setReady(true);
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("dblclick", onDoubleClick);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      model.dispose();
      ground.geometry.dispose();
      groundMaterial.dispose();
      ring.geometry.dispose();
      ringMaterial.dispose();
      grid.geometry.dispose();
      gridMaterials.forEach((material) => material.dispose());
      environmentTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === host) host.removeChild(canvas);
    };
  }, []);

  const progressPercent = Math.round(displayProgress * 100);
  const stage = sequence.etapas[activeStage];

  return (
    <section className="engine-scroll-section" ref={sectionRef} aria-label="Despiece interactivo del motor Porsche MA1.23">
      <div className={`engine-sticky${fullscreen ? " is-fullscreen" : ""}`} ref={stickyRef}>
        <div className="engine-canvas-host" ref={canvasHostRef} />
        <div className="engine-vignette" />

        <header className="engine-topline">
          <div>
            <span className="engine-kicker">Euromecanico Corp · Engineering series</span>
            <strong>PORSCHE <span>MA1.23</span></strong>
          </div>
          <div className="engine-specs" aria-label="Especificaciones principales">
            <span><b>3.436</b> cm³</span>
            <span><b>6</b> cilindros</span>
            <span><b>DFI</b> inyección directa</span>
          </div>
        </header>

        <div className="engine-copy">
          <span className="engine-kicker">Boxster 981 S / GTS · 3.4</span>
          <h2>Ingeniería<br />que se revela.</h2>
          <p>Desplázate para explorar el flat-six por sistemas. Cada conjunto conserva su posición y su eje de extracción.</p>
          <div className="engine-model-meta">
            <span>{stats.parts || "—"} conjuntos móviles</span>
            <span>{stats.triangles ? `${Math.round(stats.triangles / 1000)}K triángulos` : "Cargando geometría"}</span>
          </div>
        </div>

        <div className="engine-stage-card" aria-live="polite">
          <span>{String(activeStage).padStart(2, "0")} / 11</span>
          <div>
            <strong>{stage.titulo}</strong>
            <p>{stageDescriptions[activeStage]}</p>
          </div>
        </div>

        <nav className="engine-stage-nav" aria-label="Saltar a una etapa del despiece">
          {sequence.etapas.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={index === activeStage ? "active" : ""}
              onClick={() => {
                setPlaying(false);
                seek(item.inicio + (index === 0 ? 0 : 0.002), true);
              }}
              aria-label={`Etapa ${index}: ${item.titulo}`}
              aria-current={index === activeStage ? "step" : undefined}
              title={item.titulo}
            >
              <span>{String(index).padStart(2, "0")}</span>
              <i />
            </button>
          ))}
        </nav>

        <div className="engine-bottom">
          <div className="engine-controls">
            <button type="button" className="engine-control secondary" onClick={() => { setPlaying(false); seek(0, true); }} title="Volver al motor montado">
              <RotateCcw size={15} /> <span>Montado</span>
            </button>
            <button
              type="button"
              className="engine-control primary"
              disabled={!ready || Boolean(error)}
              onClick={() => {
                if (!playing && currentProgress.current >= 0.999) seek(0);
                setPlaying((value) => !value);
              }}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
              <span>{playing ? "Pausar" : "Reproducir"}</span>
            </button>
            <button type="button" className="engine-control secondary" onClick={() => { setPlaying(false); seek(0.995, true); }}>
              <span>Ver despiece</span>
            </button>
            <a className="engine-control icon" href="/models/porsche-ma1-23.glb" download title="Descargar modelo GLB estático" aria-label="Descargar modelo GLB estático">
              <Download size={16} />
            </a>
            <button type="button" className="engine-control icon" onClick={toggleFullscreen} title="Pantalla completa" aria-label="Cambiar pantalla completa">
              {fullscreen ? <Minimize2 size={16} /> : <Expand size={16} />}
            </button>
          </div>

          <div className="engine-scrubber">
            <label htmlFor="engine-progress">Recorrido del despiece <span>{progressPercent}%</span></label>
            <input
              id="engine-progress"
              type="range"
              min="0"
              max="1000"
              value={Math.round(displayProgress * 1000)}
              onChange={(event) => {
                setPlaying(false);
                seek(Number(event.target.value) / 1000);
              }}
              style={{ "--engine-progress": `${displayProgress * 100}%` } as React.CSSProperties}
            />
          </div>
        </div>

        <div className="engine-gesture">Arrastra para orbitar · Doble clic para centrar</div>
        <a className="engine-skip" href="#dashboard-resumen">Saltar animación ↓</a>

        {!ready && !error && (
          <div className="engine-loading" role="status">
            <span />
            <strong>Construyendo el MA1.23</strong>
            <p>Preparando geometría, materiales y distribución…</p>
          </div>
        )}
        {error && <div className="engine-error" role="alert">{error}</div>}
      </div>
    </section>
  );
}
