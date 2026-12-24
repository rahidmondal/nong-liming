import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export interface TempleController {
  dispose: () => void;
  rotate: (angle: number) => void;
  reset: () => void;
}

export function mountTempleScene(host: HTMLElement, onUnavailable: () => void): TempleController {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const model = new THREE.Group();
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const batches = new Set<THREE.InstancedMesh>();
  let controls: OrbitControls | undefined;
  let observer: ResizeObserver | undefined;
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    controls?.dispose();
    renderer.domElement.removeEventListener('webglcontextlost', lost);
    batches.forEach(batch => {
      batch.dispose();
    });
    geometries.forEach(geometry => {
      geometry.dispose();
    });
    materials.forEach(material => {
      material.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
  const lost = (event: Event) => {
    event.preventDefault();
    onUnavailable();
  };

  try {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.addEventListener('webglcontextlost', lost);
    host.append(renderer.domElement);
    scene.add(model);
    scene.add(new THREE.HemisphereLight(0xfff9ee, 0xc7a0e3, 1.85));
    const sun = new THREE.DirectionalLight(0xffefdc, 2.3);
    sun.position.set(-3, 7, 6);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xffded3, 1.65);
    rim.position.set(4, 3, -4);
    scene.add(rim);

    const material = (color: number, metalness = 0, roughness = 0.55) => {
      const result = new THREE.MeshStandardMaterial({ color, metalness, roughness });
      materials.add(result);
      return result;
    };
    const ivory = material(0xfff5e1);
    const gold = material(0xffcf69, 0.12, 0.44);
    const clay = material(0xc65c48);
    const tile = material(0xfa9772);
    const jade = material(0x30796c);
    const lilac = material(0xd0b3d8);
    const plum = material(0x492951);
    const shadow = new THREE.MeshBasicMaterial({ color: 0x321841, transparent: true, opacity: 0.3, depthWrite: false });
    materials.add(shadow);

    const add = (geometry: THREE.BufferGeometry, surface: THREE.Material, x = 0, y = 0, z = 0) => {
      geometries.add(geometry);
      const mesh = new THREE.Mesh(geometry, surface);
      mesh.position.set(x, y, z);
      model.add(mesh);
      return mesh;
    };
    const baseShadow = add(new THREE.CircleGeometry(1, 32), shadow, 0, -0.02, 0);
    baseShadow.rotation.x = -Math.PI / 2;
    baseShadow.scale.set(3.04, 2.6, 1);

    const blocks = new Map<THREE.Material, THREE.Matrix4[]>();
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, surface: THREE.Material = ivory) => {
      const instances = blocks.get(surface) ?? [];
      instances.push(new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z));
      blocks.set(surface, instances);
    };
    const carve = (shape: THREE.Shape, depth: number) => {
      const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 7 });
      geometries.add(geometry);
      return geometry;
    };

    box(4.8, 0.15, 4, 0, 0.075, 0, lilac);
    box(4.75, 0.07, 3.95, 0, 0.18, 0);
    box(4.5, 0.12, 3.7, 0, 0.27, 0, gold);
    box(4.32, 0.1, 3.55, 0, 0.38, 0, lilac);
    box(4.4, 0.1, 3.62, 0, 0.48, 0);
    box(3.76, 0.035, 3.08, 0, 0.545, 0, lilac);
    box(2.64, 1.39, 2.38, 0, 1.25, 0);
    box(2.7, 0.08, 2.44, 0, 0.6, 0, gold);
    box(3.55, 0.14, 3, 0, 1.93, 0, plum);
    box(3.79, 0.1, 3.28, 0, 2, 0, jade);
    box(3.85, 0.055, 3.34, 0, 2.075, 0, gold);

    const sides = [-1, 1];
    const pillar = new THREE.CylinderGeometry(0.085, 0.115, 1.26, 10);
    const column = (x: number, z: number) => {
      add(pillar, ivory, x, 1.21, z);
      box(0.28, 0.12, 0.28, x, 0.605, z, gold);
      box(0.24, 0.08, 0.24, x, 1.75, z, gold);
      box(0.32, 0.11, 0.32, x, 1.835, z, gold);
    };
    const opening = new THREE.Shape();
    opening.moveTo(-0.48, 0);
    opening.lineTo(-0.48, 0.74);
    opening.quadraticCurveTo(-0.48, 1.04, 0, 1.37);
    opening.quadraticCurveTo(0.48, 1.04, 0.48, 0.74);
    opening.lineTo(0.48, 0);
    opening.closePath();
    const arch = carve(opening, 0.07);
    const portal = (x: number, y: number, z: number, scale: number, angle: number) => {
      const outer = add(arch, gold, x, y, z);
      outer.rotation.y = angle;
      outer.scale.set(scale, scale, 1);
      const inset = add(arch, plum, x + Math.sin(angle) * 0.071, y, z + Math.cos(angle) * 0.071);
      inset.rotation.y = angle;
      inset.scale.set(scale * 0.69, scale * 0.86, 0.35);
    };
    for (const side of sides) {
      for (const z of [-1.35, -0.45, 0.45, 1.35]) column(side * 1.57, z);
      for (const z of [-0.82, 0, 0.82]) portal(1.318 * side, 0.79, z, 0.64, (side * Math.PI) / 2);
      for (let i = 0; i < 3; i++) {
        const width = 1.8 - i * 0.21;
        const z = side * (1.965 - i * 0.15);
        const y = 0.17 + i * 0.14;
        box(width, 0.14, 0.35, 0, y + 0.025, z);
        for (const edge of sides) box(0.105, 0.17, 0.35, (edge * width) / 2, y + 0.049, z, gold);
      }
      portal(0, 0.56, side * 1.188, 1, side === 1 ? 0 : Math.PI);
      box(0.035, 0.94, 0.04, 0, 1.03, side * 1.3, gold);
      for (const edge of sides) {
        column(edge * 0.61, side * 1.35);
        portal(edge * 0.98, 0.79, side * 1.188, 0.57, side === 1 ? 0 : Math.PI);
        box(0.04, 0.16, 0.04, edge * 0.13, 1.04, side * 1.3, gold);
      }
    }

    const profile = new THREE.Shape();
    profile.moveTo(-1.9, 0);
    profile.quadraticCurveTo(-0.61, 0.59, 0, 1.84);
    profile.quadraticCurveTo(0.61, 0.59, 1.9, 0);
    profile.closePath();
    const slope = new THREE.Shape();
    slope.moveTo(0, 1.84);
    slope.quadraticCurveTo(0.61, 0.59, 1.9, 0);
    slope.lineTo(1.9, 0.065);
    slope.quadraticCurveTo(0.61, 0.655, 0, 1.905);
    slope.closePath();
    const edge = new THREE.Shape();
    edge.moveTo(0, 1.95);
    edge.quadraticCurveTo(0.36, 1.23, 0.73, 1);
    edge.lineTo(0.78, 1.22);
    edge.quadraticCurveTo(0.85, 0.9, 1.16, 0.67);
    edge.lineTo(1.27, 0.93);
    edge.quadraticCurveTo(1.32, 0.53, 1.76, 0.37);
    edge.lineTo(2.06, 0.63);
    edge.quadraticCurveTo(2.01, 0.02, 1.79, 0);
    edge.quadraticCurveTo(0.55, 0.58, 0, 1.72);
    edge.closePath();
    const tip = new THREE.Shape();
    tip.moveTo(-0.095, 1.77);
    tip.quadraticCurveTo(-0.08, 2.11, 0.19, 2.36);
    tip.quadraticCurveTo(0.06, 2.03, 0.095, 1.77);
    tip.closePath();
    const bud = new THREE.Shape();
    bud.moveTo(0, 0);
    bud.quadraticCurveTo(-0.28, 0.29, 0, 0.62);
    bud.quadraticCurveTo(0.28, 0.29, 0, 0);
    bud.closePath();
    const roof = carve(profile, 1);
    const rib = carve(slope, 0.04);
    const trim = carve(edge, 0.1);
    const finial = carve(tip, 0.11);
    const petal = carve(bud, 0.045);
    const tier = (y: number, scale: number, depth: number) => {
      add(roof, clay, 0, y, -depth / 2).scale.set(scale, scale, depth);
      box(0.12, 0.11, depth, 0, y + 1.85 * scale, 0, gold);
      for (const side of sides) {
        box(0.09, 0.085, depth, 1.88 * side * scale, y + 0.03, 0, gold);
        for (let i = 1; i < 6; i++) {
          add(rib, tile, 0, y, depth * (i / 6 - 0.5)).scale.set(side * scale, scale, 1);
        }
        const z = (side * depth) / 2;
        add(roof, jade, 0, y, z).scale.set(scale, scale, side * 0.052);
        add(roof, gold, 0, y + 0.07, z + side * 0.05).scale.set(0.74 * scale, 0.77 * scale, side * 0.036);
        add(roof, plum, 0, y + 0.13, z + side * 0.084).scale.set(0.59 * scale, 0.62 * scale, side * 0.024);
        add(finial, gold, 0, y, z + side * 0.067).scale.set(side * scale, scale, side);
        add(petal, gold, 0, y + 0.25 * scale, z + side * 0.11).scale.set(scale, scale, side);
        for (const flank of sides) {
          add(trim, gold, 0, y, z + side * 0.05).scale.set(flank * scale, scale, side);
          add(rib, ivory, 0, y, z + side * 0.154).scale.set(flank * scale * 0.94, scale * 0.976, side * 0.3);
          const leaf = add(petal, gold, 0.08 * flank * scale, y + 0.25 * scale, z + side * 0.11);
          leaf.scale.set(0.76 * scale, 0.75 * scale, side);
          leaf.rotation.z = -flank * 0.95;
        }
      }
    };
    tier(2.1, 1, 3.25);
    box(3.05, 0.46, 1.89, 0, 2.28, 0, plum);
    box(3.23, 0.105, 1.94, 0, 2.49, 0, jade);
    tier(2.54, 0.87, 1.95);

    const cube = new THREE.BoxGeometry();
    geometries.add(cube);
    for (const [surface, matrices] of blocks) {
      const batch = new THREE.InstancedMesh(cube, surface, matrices.length);
      batches.add(batch);
      matrices.forEach((matrix, i) => {
        batch.setMatrixAt(i, matrix);
      });
      model.add(batch);
    }

    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
    const initial = new THREE.Vector3(4.4, 4.35, 8.7);
    camera.position.copy(initial);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.08, 0);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = false;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.rotateSpeed = 0.65;
    renderer.domElement.style.touchAction = 'pan-y';
    controls.update();
    let aspect = 1;
    const render = () => {
      if (disposed) return;
      const polarAngle = controls?.getPolarAngle() ?? Math.PI / 2;
      const span = Math.max(2.95, 2.18 * Math.sin(polarAngle) + 3.25 * Math.cos(polarAngle), 3.23 / aspect);
      camera.left = -span * aspect;
      camera.right = span * aspect;
      camera.top = span;
      camera.bottom = -span;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    controls.addEventListener('change', render);
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height || disposed) return;
      aspect = width / height;
      renderer.setSize(width, height, false);
      render();
    };
    observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    return {
      dispose,
      rotate: angle => {
        model.rotation.y += angle;
        render();
      },
      reset: () => {
        model.rotation.y = 0;
        camera.position.copy(initial);
        if (!controls?.update()) render();
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
