import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const U = 0.15;
const X_CYLINDERS = [-1.35, 0, 1.35];

export type EnginePart = {
  id: string;
  label: string;
  stage: number;
  delay: number;
  object: THREE.Group;
  home: THREE.Vector3;
  explode: THREE.Vector3;
  rotation: THREE.Vector3;
};

export type EngineModel = {
  root: THREE.Group;
  parts: EnginePart[];
  materials: THREE.MeshStandardMaterial[];
  stats: { meshes: number; triangles: number; parts: number };
  dispose: () => void;
};

type MaterialKey =
  | "cast"
  | "aluminum"
  | "steel"
  | "darkSteel"
  | "polymer"
  | "rubber"
  | "gasket"
  | "red"
  | "bronze"
  | "blue";

type Materials = Record<MaterialKey, THREE.MeshStandardMaterial>;
type Axis = "x" | "y" | "z";
type Vec3 = [number, number, number];

const v = (point: Vec3) => new THREE.Vector3(point[0] * U, point[1] * U, point[2] * U);

function createMaterials(): Materials {
  const make = (name: string, color: string, roughness: number, metalness: number) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    material.name = name;
    return material;
  };

  return {
    cast: make("Motor · Aluminio fundido", "#7f878d", 0.48, 0.78),
    aluminum: make("Motor · Aluminio mecanizado", "#c4cbd0", 0.24, 0.92),
    steel: make("Motor · Acero pulido", "#d8dee2", 0.17, 1),
    darkSteel: make("Motor · Acero oscuro", "#30363c", 0.34, 0.88),
    polymer: make("Motor · Polímero de admisión", "#171b20", 0.48, 0.05),
    rubber: make("Motor · Goma y manguitos", "#121416", 0.84, 0),
    gasket: make("Motor · Juntas", "#3b4145", 0.72, 0.18),
    red: make("Motor · Rojo Euromecanico", "#b5121b", 0.32, 0.48),
    bronze: make("Motor · Bronce de cojinetes", "#b8894e", 0.3, 0.86),
    blue: make("Motor · Conectores anodizados", "#315e72", 0.35, 0.55),
  };
}

function addMesh(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: Vec3 = [0, 0, 0],
  rotation: Vec3 = [0, 0, 0],
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(v(position));
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(
  parent: THREE.Group,
  size: Vec3,
  position: Vec3,
  material: THREE.Material,
  radius = 0.04,
  rotation: Vec3 = [0, 0, 0],
) {
  const safeRadius = Math.min(radius, Math.min(...size) * 0.42);
  return addMesh(
    parent,
    new RoundedBoxGeometry(size[0] * U, size[1] * U, size[2] * U, 3, safeRadius * U),
    material,
    position,
    rotation,
  );
}

function addCylinder(
  parent: THREE.Group,
  radius: number,
  length: number,
  axis: Axis,
  position: Vec3,
  material: THREE.Material,
  segments = 24,
  secondRadius = radius,
) {
  const geometry = new THREE.CylinderGeometry(radius * U, secondRadius * U, length * U, segments, 1, false);
  if (axis === "x") geometry.rotateZ(Math.PI / 2);
  if (axis === "z") geometry.rotateX(Math.PI / 2);
  return addMesh(parent, geometry, material, position);
}

function addTorus(
  parent: THREE.Group,
  radius: number,
  tube: number,
  normal: Axis,
  position: Vec3,
  material: THREE.Material,
  segments = 32,
) {
  const geometry = new THREE.TorusGeometry(radius * U, tube * U, 8, segments);
  if (normal === "x") geometry.rotateY(Math.PI / 2);
  if (normal === "y") geometry.rotateX(Math.PI / 2);
  return addMesh(parent, geometry, material, position);
}

function addTube(parent: THREE.Group, points: Vec3[], radius: number, material: THREE.Material, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map(v), closed, "centripetal");
  const geometry = new THREE.TubeGeometry(curve, Math.max(24, points.length * 10), radius * U, 8, closed);
  addMesh(parent, geometry, material);
  return curve;
}

function addBolt(parent: THREE.Group, position: Vec3, axis: Axis, materials: Materials, scale = 1) {
  addCylinder(parent, 0.055 * scale, 0.045 * scale, axis, position, materials.darkSteel, 6);
  addTorus(parent, 0.06 * scale, 0.012 * scale, axis, position, materials.aluminum, 16);
}

function consolidate(part: THREE.Group) {
  part.updateMatrixWorld(true);
  const inverse = part.matrixWorld.clone().invert();
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();

  part.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || Array.isArray(child.material)) return;
    const geometry = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    const matrix = new THREE.Matrix4().multiplyMatrices(inverse, child.matrixWorld);
    geometry.applyMatrix4(matrix);
    const list = buckets.get(child.material) ?? [];
    list.push(geometry);
    buckets.set(child.material, list);
  });

  part.clear();
  for (const [material, geometries] of buckets) {
    const geometry = geometries.length === 1 ? geometries[0] : mergeGeometries(geometries, false);
    if (!geometry) throw new Error(`No se pudo consolidar ${part.name}`);
    if (geometries.length > 1) geometries.forEach((item) => item.dispose());
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    part.add(mesh);
  }
}

export function createEngineModel(): EngineModel {
  const materials = createMaterials();
  const root = new THREE.Group();
  root.name = "Porsche Boxster 981 · MA1.23 3.4";
  root.userData = {
    engine: "MA1.23",
    displacement: "3436 cm³",
    layout: "Flat-six DFI",
    purpose: "Visualización artística exploded-view; no CAD dimensional ni instrucción de taller",
  };
  const parts: EnginePart[] = [];

  function part(
    id: string,
    label: string,
    stage: number,
    position: Vec3,
    explode: Vec3,
    build: (group: THREE.Group) => void,
    delay = 0,
    rotation: Vec3 = [0, 0, 0],
  ) {
    const group = new THREE.Group();
    group.name = label;
    group.position.copy(v(position));
    group.userData = { id, label, stage };
    root.add(group);
    build(group);
    consolidate(group);
    parts.push({ id, label, stage, delay, object: group, home: v(position), explode: v(explode), rotation: new THREE.Vector3(...rotation) });
    return group;
  }

  part("crankcase", "Cárter-bloque del cigüeñal", 11, [0, 0, 0], [0, 0, 0], (group) => {
    addBox(group, [4.15, 1.2, 1.42], [0, 0, 0], materials.cast, 0.14);
    addBox(group, [3.8, 0.48, 1.25], [0, -0.72, 0], materials.cast, 0.1);
    addBox(group, [4.05, 0.18, 0.42], [0, 0.55, -0.7], materials.aluminum, 0.035);
    addBox(group, [4.05, 0.18, 0.42], [0, 0.55, 0.7], materials.aluminum, 0.035);

    for (const side of [-1, 1]) {
      for (const x of X_CYLINDERS) {
        addCylinder(group, 0.48, 0.9, "z", [x, 0.17, side * 0.9], materials.cast, 32);
        addCylinder(group, 0.345, 0.94, "z", [x, 0.17, side * 0.91], materials.darkSteel, 32);
        addTorus(group, 0.39, 0.05, "z", [x, 0.17, side * 1.36], materials.aluminum);
        for (const z of [0.58, 0.82, 1.06]) {
          addTorus(group, 0.49, 0.025, "z", [x, 0.17, side * z], materials.aluminum, 24);
        }
      }
      for (let index = 0; index < 12; index += 1) {
        const x = -1.9 + index * 0.345;
        addBox(group, [0.055, 0.82, 0.075], [x, -0.13, side * 0.735], materials.aluminum, 0.012);
      }
      for (const x of [-1.9, -0.95, 0, 0.95, 1.9]) {
        addBolt(group, [x, 0.61, side * 0.82], "y", materials, 1.15);
        addBolt(group, [x, -0.58, side * 0.68], "z", materials);
      }
    }

    for (const x of [-1.95, -1.3, -0.65, 0, 0.65, 1.3, 1.95]) {
      addTorus(group, 0.23, 0.055, "x", [x, -0.1, 0], materials.bronze, 24);
    }
    addCylinder(group, 0.68, 0.18, "x", [-2.12, 0, 0], materials.cast, 40);
    addTorus(group, 0.54, 0.055, "x", [-2.23, 0, 0], materials.aluminum, 40);
    addCylinder(group, 0.74, 0.12, "x", [2.12, 0, 0], materials.aluminum, 40);
    for (let index = 0; index < 10; index += 1) {
      const angle = (index / 10) * Math.PI * 2;
      addBolt(group, [-2.24, Math.cos(angle) * 0.52, Math.sin(angle) * 0.52], "x", materials);
    }
  });

  part("crankshaft", "Cigüeñal forjado", 10, [0, -0.08, 0], [0, 2.0, 0], (group) => {
    addCylinder(group, 0.13, 4.55, "x", [0, 0, 0], materials.steel, 32);
    for (const x of [-1.98, -1.32, -0.66, 0, 0.66, 1.32, 1.98]) {
      addCylinder(group, 0.2, 0.25, "x", [x, 0, 0], materials.steel, 32);
      addTorus(group, 0.205, 0.018, "x", [x, 0, 0], materials.bronze, 24);
    }
    X_CYLINDERS.forEach((x, index) => {
      const direction = index % 2 === 0 ? 1 : -1;
      for (const offset of [-0.24, 0.24]) {
        addCylinder(group, 0.43, 0.11, "x", [x + offset, 0, 0], materials.darkSteel, 24);
        addBox(group, [0.12, 0.82, 0.45], [x + offset, direction * 0.11, 0], materials.darkSteel, 0.09);
      }
      addCylinder(group, 0.17, 0.56, "x", [x, direction * 0.28, 0], materials.steel, 28);
    });
    addCylinder(group, 0.11, 0.5, "x", [-2.35, 0, 0], materials.steel, 24);
    addCylinder(group, 0.36, 0.12, "x", [2.3, 0, 0], materials.steel, 32);
  });

  for (const side of [-1, 1]) {
    X_CYLINDERS.forEach((x, index) => {
      const cylinderNumber = side < 0 ? index + 1 : index + 4;
      const delay = index * 0.055 + (side > 0 ? 0.025 : 0);
      part(
        `piston_${cylinderNumber}`,
        `Pistón ${cylinderNumber} · corona y aros`,
        9,
        [x, 0.2, side * 1.0],
        [0, 0.55 + index * 0.18, side * (3.45 + index * 0.18)],
        (group) => {
          addCylinder(group, 0.4, 0.55, "z", [0, 0, 0], materials.aluminum, 36);
          addCylinder(group, 0.42, 0.12, "z", [0, 0, side * 0.29], materials.steel, 36);
          addCylinder(group, 0.31, 0.025, "z", [0, 0, side * 0.36], materials.darkSteel, 32);
          for (const ring of [0.16, 0.23, 0.3]) {
            addTorus(group, 0.405, 0.018, "z", [0, 0, side * ring], materials.darkSteel, 36);
          }
          addCylinder(group, 0.105, 0.74, "x", [0, -0.04, 0], materials.steel, 24);
          for (const pinSide of [-1, 1]) {
            addTorus(group, 0.108, 0.018, "x", [pinSide * 0.38, -0.04, 0], materials.darkSteel, 20);
          }
          addBox(group, [0.48, 0.08, 0.3], [0, -0.3, 0], materials.cast, 0.025);
        },
        delay,
      );

      part(
        `rod_${cylinderNumber}`,
        `Biela ${cylinderNumber} · casquetes y tornillos`,
        9,
        [x, -0.03, side * 0.43],
        [0, 0.12 + index * 0.08, side * (1.5 + index * 0.12)],
        (group) => {
          addBox(group, [0.16, 0.18, 0.78], [0, 0.06, 0], materials.steel, 0.045);
          addBox(group, [0.28, 0.08, 0.58], [0, 0.06, 0], materials.darkSteel, 0.025);
          addTorus(group, 0.21, 0.07, "x", [0, -0.03, -side * 0.39], materials.steel, 28);
          addTorus(group, 0.155, 0.025, "x", [0, -0.03, -side * 0.39], materials.bronze, 24);
          addTorus(group, 0.13, 0.05, "x", [0, 0.16, side * 0.4], materials.steel, 24);
          addTorus(group, 0.092, 0.018, "x", [0, 0.16, side * 0.4], materials.bronze, 20);
          for (const boltSide of [-1, 1]) {
            addBolt(group, [boltSide * 0.19, -0.19, -side * 0.39], "y", materials, 0.8);
          }
        },
        delay + 0.018,
      );
    });
  }

  for (const side of [-1, 1]) {
    const bank = side < 0 ? "1–3" : "4–6";
    part(`head_${bank}`, `Culata cilindros ${bank}`, 8, [0, 0.34, side * 1.58], [0, 0.2, side * 2.0], (group) => {
      addBox(group, [4.15, 0.65, 0.62], [0, 0, 0], materials.cast, 0.11);
      addBox(group, [3.95, 0.16, 0.68], [0, 0.34, 0], materials.aluminum, 0.045);
      for (const x of X_CYLINDERS) {
        addCylinder(group, 0.19, 0.2, "z", [x, -0.12, side * 0.36], materials.darkSteel, 24);
        addTorus(group, 0.205, 0.035, "z", [x, -0.12, side * 0.47], materials.aluminum, 24);
        addCylinder(group, 0.14, 0.18, "y", [x, 0.4, -side * 0.14], materials.darkSteel, 24);
        for (const offset of [-0.2, 0.2]) {
          addBolt(group, [x + offset, 0.39, side * 0.23], "y", materials);
        }
      }
      for (let index = 0; index < 9; index += 1) {
        addBox(group, [0.055, 0.43, 0.055], [-1.85 + index * 0.46, 0, side * 0.335], materials.aluminum, 0.012);
      }
    });

    part(`head_gasket_${bank}`, `Junta de culata ${bank}`, 8, [0, 0.34, side * 1.285], [0, 0.16, side * 1.62], (group) => {
      addBox(group, [4.1, 0.055, 0.04], [0, 0.48, 0], materials.gasket, 0.012);
      addBox(group, [4.1, 0.055, 0.04], [0, -0.48, 0], materials.gasket, 0.012);
      for (const x of X_CYLINDERS) {
        addTorus(group, 0.43, 0.035, "z", [x, 0, 0], materials.gasket, 36);
        addTorus(group, 0.46, 0.012, "z", [x, 0, 0], materials.aluminum, 36);
      }
    }, 0.04);

    part(`valve_cover_${bank}`, `Tapa de válvulas ${bank}`, 6, [0, 0.96, side * 1.5], [0, 1.3, side * 0.65], (group) => {
      addBox(group, [4.15, 0.31, 0.78], [0, 0, 0], materials.polymer, 0.12);
      addBox(group, [3.35, 0.045, 0.16], [0, 0.17, 0], materials.red, 0.025);
      for (let index = 0; index < 11; index += 1) {
        addBox(group, [0.045, 0.09, 0.62], [-1.85 + index * 0.37, 0.16, 0], materials.darkSteel, 0.015);
      }
      for (const x of [-1.85, -0.9, 0, 0.9, 1.85]) {
        addBolt(group, [x, 0.19, side * 0.29], "y", materials, 0.85);
      }
    });

    for (let row = 0; row < 2; row += 1) {
      part(`camshaft_${bank}_${row}`, `Árbol de levas ${bank} · ${row === 0 ? "admisión" : "escape"}`, 6, [0, 0.72, side * (1.37 + row * 0.28)], [0, 1.05 + row * 0.18, side * (0.85 + row * 0.22)], (group) => {
        addCylinder(group, 0.07, 4.05, "x", [0, 0, 0], materials.steel, 24);
        for (const x of X_CYLINDERS) {
          for (let lobe = 0; lobe < 4; lobe += 1) {
            const angle = (lobe / 4) * Math.PI * 2 + row * 0.4;
            addCylinder(group, 0.13, 0.085, "x", [x - 0.16 + lobe * 0.105, Math.cos(angle) * 0.045, Math.sin(angle) * 0.045], materials.steel, 16, 0.09);
          }
        }
        addCylinder(group, 0.23, 0.18, "x", [-2.03, 0, 0], materials.darkSteel, 32);
        addTorus(group, 0.19, 0.025, "x", [-2.14, 0, 0], materials.bronze, 24);
        addCylinder(group, 0.14, 0.12, "x", [2.02, 0, 0], materials.steel, 24);
      }, row * 0.04 + (side > 0 ? 0.025 : 0));
    }

    part(`valves_${bank}`, `Válvulas, muelles y taqués ${bank}`, 6, [0, 0.4, side * 1.5], [0, 1.0, side * 0.45], (group) => {
      for (const x of X_CYLINDERS) {
        for (let valve = 0; valve < 4; valve += 1) {
          const px = x + (valve % 2 === 0 ? -0.15 : 0.15);
          const pz = (valve < 2 ? -0.14 : 0.14) * side;
          addCylinder(group, 0.025, 0.4, "y", [px, 0, pz], materials.steel, 12);
          addCylinder(group, 0.075, 0.025, "y", [px, -0.21, pz], materials.steel, 20);
          addCylinder(group, 0.065, 0.1, "y", [px, 0.18, pz], materials.darkSteel, 16);
          for (const spring of [-0.04, 0.015, 0.07]) {
            addTorus(group, 0.055, 0.012, "y", [px, spring, pz], materials.darkSteel, 16);
          }
        }
      }
    }, 0.09);

    part(`timing_${bank}`, `Cadena de distribución ${bank}`, 7, [2.15, 0.12, side * 0.85], [1.45, 0.15, side * 0.25], (group) => {
      addCylinder(group, 0.27, 0.12, "x", [0, -0.42, 0], materials.darkSteel, 32);
      addCylinder(group, 0.34, 0.12, "x", [0, 0.45, 0], materials.aluminum, 32);
      addCylinder(group, 0.1, 0.18, "x", [0, 0.45, 0], materials.steel, 24);
      const curve = addTube(group, [[0, -0.67, 0], [0, -0.35, -0.34], [0, 0.52, -0.42], [0, 0.77, 0], [0, 0.45, 0.4], [0, -0.4, 0.32]], 0.035, materials.darkSteel, true);
      for (let link = 0; link < 34; link += 1) {
        const point = curve.getPoint(link / 34);
        addCylinder(group, 0.035, 0.1, "x", [point.x / U, point.y / U, point.z / U], materials.steel, 10);
      }
      addBox(group, [0.11, 0.85, 0.08], [0.02, 0.02, side * 0.34], materials.gasket, 0.025, [0.15, 0, 0]);
      addCylinder(group, 0.09, 0.24, "x", [0, -0.05, -side * 0.38], materials.bronze, 20);
    });

    part(`fuel_rail_${bank}`, `Rampa e inyectores ${bank}`, 2, [0, 1.02, side * 1.12], [0, 1.0, side * 0.35], (group) => {
      addCylinder(group, 0.065, 3.65, "x", [0, 0, 0], materials.aluminum, 20);
      for (const x of X_CYLINDERS) {
        addCylinder(group, 0.055, 0.38, "y", [x, -0.22, 0], materials.darkSteel, 16);
        addCylinder(group, 0.075, 0.11, "y", [x, -0.02, 0], materials.blue, 16);
        addBox(group, [0.16, 0.1, 0.13], [x, 0.04, 0.09], materials.polymer, 0.025);
      }
      addCylinder(group, 0.1, 0.18, "x", [-1.88, 0, 0], materials.steel, 20);
    }, side > 0 ? 0.035 : 0);

    part(`coils_${bank}`, `Bobinas y bujías ${bank}`, 2, [0, 1.24, side * 1.5], [0, 1.5, side * 0.5], (group) => {
      for (const x of X_CYLINDERS) {
        addBox(group, [0.29, 0.28, 0.25], [x, 0, 0], materials.polymer, 0.05);
        addCylinder(group, 0.055, 0.35, "y", [x, -0.27, 0], materials.rubber, 16);
        addCylinder(group, 0.025, 0.22, "y", [x, -0.52, 0], materials.steel, 12);
        addBox(group, [0.14, 0.1, 0.16], [x + 0.18, 0.04, 0], materials.red, 0.025);
      }
    }, side > 0 ? 0.05 : 0.015);

    part(`exhaust_${bank}`, `Colector y catalizador ${bank}`, 3, [0, -0.35, side * 1.85], [0, -0.45, side * 1.5], (group) => {
      for (const x of X_CYLINDERS) {
        addTube(group, [[x, 0.45, -side * 0.15], [x, 0.22, side * 0.2], [x * 0.72, -0.12, side * 0.4], [0, -0.32, side * 0.58]], 0.085, materials.steel);
        addTorus(group, 0.14, 0.025, "z", [x, 0.45, -side * 0.17], materials.darkSteel, 20);
      }
      addCylinder(group, 0.3, 0.72, "z", [0, -0.32, side * 0.76], materials.darkSteel, 32);
      addBox(group, [0.72, 0.12, 0.68], [0, -0.05, side * 0.76], materials.aluminum, 0.06);
      for (let rib = 0; rib < 5; rib += 1) {
        addTorus(group, 0.31, 0.025, "z", [0, -0.32, side * (0.5 + rib * 0.13)], materials.aluminum, 24);
      }
      addTube(group, [[0, -0.32, side * 1.1], [0.2, -0.35, side * 1.45], [0.65, -0.35, side * 1.65]], 0.11, materials.steel);
    });

    part(`air_filter_${bank}`, `Caja de filtro de aire ${bank}`, 1, [0.3, 1.38, side * 1.45], [0, 1.2, side * 0.9], (group) => {
      addBox(group, [2.0, 0.42, 0.58], [0, 0, 0], materials.polymer, 0.11);
      addBox(group, [1.8, 0.05, 0.48], [0, 0.23, 0], materials.darkSteel, 0.025);
      for (let rib = 0; rib < 7; rib += 1) {
        addBox(group, [0.045, 0.08, 0.45], [-0.75 + rib * 0.25, 0.25, 0], materials.rubber, 0.012);
      }
      addTube(group, [[-1.0, 0, 0], [-1.3, -0.1, -side * 0.2], [-1.45, -0.25, -side * 0.6]], 0.16, materials.rubber);
    }, side > 0 ? 0.04 : 0);
  }

  part("intake", "Distribuidor de admisión · seis runners", 1, [0, 1.58, 0], [0, 1.55, 0], (group) => {
    addBox(group, [3.5, 0.34, 0.52], [0, 0.12, 0], materials.polymer, 0.12);
    addBox(group, [2.8, 0.04, 0.13], [0, 0.32, 0], materials.aluminum, 0.025);
    for (const side of [-1, 1]) {
      for (const x of X_CYLINDERS) {
        addTube(group, [[x, 0.08, side * 0.12], [x, 0.35, side * 0.42], [x, 0.1, side * 0.88], [x, -0.45, side * 1.18]], 0.17, materials.polymer);
        addTorus(group, 0.19, 0.025, "z", [x, -0.45, side * 1.2], materials.gasket, 24);
      }
    }
    addCylinder(group, 0.25, 0.32, "x", [1.82, 0.12, 0], materials.darkSteel, 28);
  });

  part("throttle", "Cuerpo de mariposa", 1, [-2.0, 1.62, 0], [-0.55, 1.25, 0], (group) => {
    addCylinder(group, 0.38, 0.46, "x", [0, 0, 0], materials.aluminum, 36);
    addCylinder(group, 0.29, 0.48, "x", [0, 0, 0], materials.darkSteel, 32);
    addTorus(group, 0.36, 0.045, "x", [-0.25, 0, 0], materials.steel, 32);
    addBox(group, [0.28, 0.24, 0.26], [0, 0.35, 0], materials.polymer, 0.05);
  }, 0.05);

  part("high_pressure_pump", "Bomba de combustible de alta presión", 2, [1.65, 1.0, -1.1], [0.35, 1.1, -0.4], (group) => {
    addCylinder(group, 0.18, 0.45, "y", [0, 0, 0], materials.aluminum, 24);
    addCylinder(group, 0.09, 0.3, "x", [-0.25, 0.1, 0], materials.steel, 20);
    addBox(group, [0.32, 0.16, 0.3], [0, 0.26, 0], materials.darkSteel, 0.04);
    addBolt(group, [0.17, 0.2, 0.14], "y", materials);
  });

  part("harness", "Mazo de cables, sensores y conectores", 2, [0, 1.18, 0], [0, 1.25, 0], (group) => {
    for (const side of [-1, 1]) {
      addTube(group, [[-1.9, 0.15, 0], [-1.1, 0.35, side * 0.7], [0, 0.25, side * 1.0], [1.65, 0.1, side * 1.35]], 0.045, materials.rubber);
      for (const x of X_CYLINDERS) {
        addTube(group, [[x, 0.24, side * 0.8], [x, 0.35, side * 1.15], [x, 0.1, side * 1.48]], 0.025, materials.rubber);
        addBox(group, [0.16, 0.12, 0.18], [x, 0.12, side * 1.48], materials.blue, 0.025);
      }
    }
  }, 0.08);

  part("sump_upper", "Cárter de aceite superior", 5, [0, -0.88, 0], [0, -1.15, 0], (group) => {
    addBox(group, [3.8, 0.34, 1.42], [0, 0, 0], materials.cast, 0.1);
    addBox(group, [3.95, 0.07, 1.52], [0, 0.18, 0], materials.gasket, 0.025);
    for (const side of [-1, 1]) {
      for (const x of [-1.7, -1.15, -0.6, 0, 0.6, 1.15, 1.7]) {
        addBolt(group, [x, 0.22, side * 0.65], "y", materials, 0.8);
      }
    }
  });

  part("sump_lower", "Cárter inferior, aletas y sensor", 5, [0, -1.18, 0], [0, -1.7, 0], (group) => {
    addBox(group, [3.25, 0.46, 1.15], [0, 0, 0], materials.cast, 0.13);
    addBox(group, [2.5, 0.25, 0.9], [0.2, -0.28, 0], materials.cast, 0.1);
    for (let rib = 0; rib < 10; rib += 1) {
      addBox(group, [0.06, 0.16, 0.95], [-1.42 + rib * 0.31, -0.24, 0], materials.aluminum, 0.015);
    }
    addCylinder(group, 0.09, 0.08, "y", [0.85, -0.45, 0], materials.darkSteel, 6);
    addCylinder(group, 0.12, 0.12, "y", [-0.8, -0.42, 0.2], materials.polymer, 20);
  }, 0.04);

  part("oil_pump", "Bomba de aceite variable y chupador", 5, [1.25, -0.57, 0], [1.0, -0.4, 0], (group) => {
    addCylinder(group, 0.28, 0.32, "x", [0, 0, 0], materials.cast, 28);
    addCylinder(group, 0.14, 0.36, "x", [0, 0, 0], materials.darkSteel, 24);
    addTube(group, [[0, -0.1, 0], [-0.35, -0.45, 0], [-0.65, -0.55, 0.2]], 0.075, materials.aluminum);
    addBox(group, [0.5, 0.12, 0.38], [-0.7, -0.57, 0.2], materials.darkSteel, 0.04);
  }, 0.07);

  part("oil_filter", "Filtro e intercambiador aceite-agua", 5, [1.55, -0.55, -0.95], [0.45, -0.55, -0.55], (group) => {
    addCylinder(group, 0.22, 0.58, "y", [0, 0, 0], materials.darkSteel, 32);
    addCylinder(group, 0.24, 0.08, "y", [0, 0.32, 0], materials.aluminum, 28);
    addBox(group, [0.6, 0.35, 0.48], [-0.45, 0.1, 0], materials.cast, 0.07);
    for (let plate = 0; plate < 5; plate += 1) {
      addBox(group, [0.52, 0.025, 0.42], [-0.45, -0.02 + plate * 0.07, 0], materials.aluminum, 0.008);
    }
  }, 0.09);

  part("flywheel", "Volante bimasa · configuración manual", 10, [2.43, 0, 0], [1.5, 0, 0], (group) => {
    addCylinder(group, 0.72, 0.2, "x", [0, 0, 0], materials.darkSteel, 48);
    addCylinder(group, 0.56, 0.23, "x", [0, 0, 0], materials.steel, 48);
    addTorus(group, 0.68, 0.07, "x", [0, 0, 0], materials.darkSteel, 48);
    addCylinder(group, 0.16, 0.3, "x", [0, 0, 0], materials.darkSteel, 28);
    for (let tooth = 0; tooth < 28; tooth += 1) {
      const angle = (tooth / 28) * Math.PI * 2;
      addBox(group, [0.18, 0.09, 0.1], [0, Math.cos(angle) * 0.75, Math.sin(angle) * 0.75], materials.steel, 0.012, [angle, 0, 0]);
    }
    for (let bolt = 0; bolt < 8; bolt += 1) {
      const angle = (bolt / 8) * Math.PI * 2;
      addBolt(group, [0.16, Math.cos(angle) * 0.3, Math.sin(angle) * 0.3], "x", materials);
    }
  }, 0.04);

  part("crank_pulley", "Polea del cigüeñal y amortiguador", 4, [-2.36, 0, 0], [-1.25, 0, 0], (group) => {
    addCylinder(group, 0.43, 0.26, "x", [0, 0, 0], materials.darkSteel, 36);
    for (const x of [-0.12, 0, 0.12]) {
      addTorus(group, 0.4, 0.035, "x", [x, 0, 0], materials.rubber, 36);
    }
    addCylinder(group, 0.13, 0.34, "x", [0, 0, 0], materials.steel, 24);
  });

  part("serpentine", "Correa y poleas de accesorios", 4, [-2.47, 0, 0], [-1.55, 0, 0], (group) => {
    addTube(group, [[0, -0.1, -0.45], [0, 0.55, -1.0], [0, 0.9, -0.65], [0, 0.45, 0.15], [0, -0.55, 1.0], [0, -0.85, 0.55]], 0.045, materials.rubber, true);
    for (const [y, z, radius] of [[0.55, -1.0, 0.25], [0.45, 0.15, 0.18], [-0.55, 1.0, 0.3]] as Vec3[]) {
      addCylinder(group, radius, 0.16, "x", [0, y, z], materials.aluminum, 28);
      addTorus(group, radius * 0.85, 0.025, "x", [-0.1, y, z], materials.darkSteel, 24);
    }
  }, 0.03);

  part("alternator", "Alternador", 4, [-2.0, 0.5, -1.0], [-1.3, 0.2, -0.25], (group) => {
    addCylinder(group, 0.4, 0.65, "x", [0, 0, 0], materials.cast, 32);
    addCylinder(group, 0.3, 0.68, "x", [0, 0, 0], materials.darkSteel, 28);
    for (let fin = 0; fin < 10; fin += 1) {
      const angle = (fin / 10) * Math.PI * 2;
      addBox(group, [0.5, 0.06, 0.15], [0, Math.cos(angle) * 0.34, Math.sin(angle) * 0.34], materials.aluminum, 0.015, [angle, 0, 0]);
    }
    addBox(group, [0.25, 0.25, 0.2], [0.15, 0.35, 0], materials.polymer, 0.04);
  }, 0.07);

  part("ac_compressor", "Compresor de aire acondicionado", 4, [-2.0, -0.55, 1.0], [-1.3, -0.15, 0.25], (group) => {
    addCylinder(group, 0.36, 0.72, "x", [0, 0, 0], materials.cast, 32);
    addCylinder(group, 0.2, 0.22, "x", [-0.43, 0, 0], materials.darkSteel, 28);
    addBox(group, [0.45, 0.35, 0.35], [0.2, 0.25, 0], materials.cast, 0.08);
    addTube(group, [[0.25, 0.4, 0], [0.5, 0.55, 0.2], [0.7, 0.5, 0.4]], 0.055, materials.aluminum);
  }, 0.09);

  part("water_pump", "Bomba de refrigerante y termostato", 4, [-2.2, -0.12, 0.35], [-1.25, -0.15, 0.15], (group) => {
    addCylinder(group, 0.34, 0.38, "x", [0, 0, 0], materials.cast, 32);
    addCylinder(group, 0.25, 0.18, "x", [-0.28, 0, 0], materials.aluminum, 28);
    addBox(group, [0.42, 0.52, 0.45], [0.15, 0.32, 0], materials.cast, 0.09);
    addTube(group, [[0.15, 0.55, 0], [0.4, 0.75, 0.1], [0.7, 0.85, 0.1]], 0.09, materials.rubber);
  }, 0.11);

  part("mounts", "Soportes y consolas del motor", 4, [0, -0.45, 0], [0, -0.3, 0], (group) => {
    for (const side of [-1, 1]) {
      for (const x of [-1.65, 1.65]) {
        addBox(group, [0.5, 0.22, 0.6], [x, 0, side * 1.0], materials.cast, 0.055);
        addCylinder(group, 0.18, 0.32, "y", [x, -0.22, side * 1.15], materials.rubber, 24);
        addBolt(group, [x, 0.15, side * 1.0], "y", materials, 1.2);
      }
    }
  }, 0.12);

  const geometries = new Set<THREE.BufferGeometry>();
  const materialSet = new Set<THREE.Material>();
  let triangles = 0;
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    geometries.add(child.geometry);
    materialSet.add(child.material);
    const geometry = child.geometry;
    triangles += geometry.index ? geometry.index.count / 3 : geometry.attributes.position.count / 3;
  });

  return {
    root,
    parts,
    materials: Object.values(materials),
    stats: { meshes: geometries.size, triangles: Math.round(triangles), parts: parts.length },
    dispose: () => {
      geometries.forEach((geometry) => geometry.dispose());
      materialSet.forEach((material) => material.dispose());
    },
  };
}
