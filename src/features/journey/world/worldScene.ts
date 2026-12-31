import * as THREE from 'three';
import type { SignTone } from '@/features/street/streetContent';
import type { Reading } from '@/features/street/thaiReading';
import type { ChoreStatus } from '../journeyLogic';
import type { PlaceId } from '../journeyTypes';
import { figure, leg } from './worldFigures';
import { Kit } from './worldKit';
import {
  distance,
  keyDirection,
  layoutColliders,
  layoutInteractables,
  movementKey,
  moveWithColliders,
  nearestInteractable,
  sameTarget,
  turnToward,
  walkStep,
  zoneAt,
  zoneOf,
} from './worldLogic';
import { restaurantDoor } from './worldCityProps';
import { buildStatic, type Ambient } from './worldProps';
import { drawBadge, drawRideBoard, drawSign, SIGN_FONT, SIGN_HEIGHT, SIGN_WIDTH, type Badge } from './worldSigns';
import type { Interactable, Point, WorldLayout, WorldTarget } from './worldTypes';

export interface SignView {
  reading: Reading;
  tone: SignTone;
  english: string;
}

export type ReunionState = 'locked' | 'open';

interface PreparedWorld {
  solid: THREE.BufferGeometry | null;
  glow: THREE.BufferGeometry | null;
  ambient: Ambient;
}

const preparedWorlds = new WeakMap<WorldLayout, PreparedWorld>();

export function prepareWorld(layout: WorldLayout): PreparedWorld {
  const found = preparedWorlds.get(layout);
  if (found) return found;
  const solidKit = new Kit();
  const glowKit = new Kit();
  const ambient = buildStatic(solidKit, glowKit, layout);
  const prepared = { solid: solidKit.build(), glow: glowKit.build(), ambient };
  solidKit.dispose();
  glowKit.dispose();
  preparedWorlds.set(layout, prepared);
  return prepared;
}

function shared(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) geometry.setAttribute(name, source.getAttribute(name));
  return geometry;
}

export interface WorldOptions {
  layout: WorldLayout;
  start: PlaceId;
  reducedMotion: boolean;
  dark: boolean;
  reunion: ReunionState;
  keyRoot: HTMLElement;
  prompt: HTMLElement;
  signs: ReadonlyMap<string, SignView>;
  statuses: ReadonlyMap<string, ChoreStatus>;
  onUnavailable: () => void;
  onZone: (place: PlaceId) => void;
  onFocus: (target: WorldTarget | null) => void;
  onInteract: (target: WorldTarget) => void;
  onStall: () => void;
  onReady: () => void;
}

export interface WorldController {
  dispose: () => void;
  setStatuses: (statuses: ReadonlyMap<string, ChoreStatus>) => void;
  setSigns: (signs: ReadonlyMap<string, SignView>) => void;
  setReunion: (state: ReunionState) => void;
  teleport: (place: PlaceId) => void;
  restoreZone: (failed: PlaceId, place: PlaceId) => void;
  interact: () => void;
}

const SPEED = 4.2;
const COOL = new THREE.Color(0x5b6f9e);
const CAMERA_OFFSET = new THREE.Vector3(0, 13, 17.5);
const CAMERA_FOV = 32;
const CAMERA_AIM = 1.4;
const NARROW_ASPECT = 1.35;
const SHADOW_SPAN = 15;
const BASELINE_FRAMES = 30;
const SLOW_FACTOR = 1.4;
const IDLE_SLOW = 4000;
const IDLE_STOP = 20000;

function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  const ctx = element.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [element, ctx];
}

function modalPresent(): boolean {
  return document.querySelector('[aria-modal="true"]') !== null;
}

export function mountWorld(host: HTMLElement, options: WorldOptions): WorldController {
  const { layout, reducedMotion, keyRoot, prompt } = options;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const kit = new Kit();
  const textures = new Set<THREE.Texture>();
  const sun = new THREE.DirectionalLight(0xffd9a8, 1.8);
  const cleanups: (() => void)[] = [];
  let resizeObserver: ResizeObserver | undefined;
  let viewObserver: IntersectionObserver | undefined;
  let raf = 0;
  let disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    resizeObserver?.disconnect();
    viewObserver?.disconnect();
    cleanups.forEach(cleanup => {
      cleanup();
    });
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Sprite) {
        geometries.add(object.geometry as THREE.BufferGeometry);
        const list = Array.isArray(object.material) ? object.material : [object.material];
        list.forEach((material: THREE.Material) => materials.add(material));
      }
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
    geometries.forEach(geometry => {
      geometry.dispose();
    });
    materials.forEach(material => {
      material.dispose();
    });
    textures.forEach(texture => {
      texture.dispose();
    });
    kit.dispose();
    sun.shadow.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    renderer.dispose();
    renderer.domElement.remove();
    if (import.meta.env.DEV) delete (window as { __journeyWorld?: unknown }).__journeyWorld;
  };

  const listen = <K extends keyof WindowEventMap>(target: Window, type: K, handler: (event: WindowEventMap[K]) => void) => {
    target.addEventListener(type, handler);
    cleanups.push(() => {
      target.removeEventListener(type, handler);
    });
  };

  try {
    const ratioCap = Math.min(window.devicePixelRatio || 1, 1.5);
    let pixelRatio = ratioCap;
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    const element = renderer.domElement;
    element.style.width = '100%';
    element.style.height = '100%';
    element.style.display = 'block';
    element.style.touchAction = 'pan-y';
    element.setAttribute('aria-hidden', 'true');
    host.append(element);
    const lost = (event: Event) => {
      event.preventDefault();
      options.onUnavailable();
    };
    element.addEventListener('webglcontextlost', lost);
    cleanups.push(() => {
      element.removeEventListener('webglcontextlost', lost);
    });

    const palette = layout.palette;
    const tint = (hex: number, amount: number) => new THREE.Color(hex).lerp(COOL, options.dark ? amount : 0);
    const fog = tint(palette.fog, 0.22);
    scene.background = fog;
    scene.fog = new THREE.Fog(fog, palette.fogNear, palette.fogFar);
    scene.add(new THREE.HemisphereLight(tint(palette.sky, 0.14), tint(palette.groundLight, 0.14), palette.hemi * (options.dark ? 0.88 : 1)));
    sun.color.copy(tint(palette.sun, 0.12));
    sun.intensity = palette.sunPower * (options.dark ? 0.9 : 1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -SHADOW_SPAN;
    sun.shadow.camera.right = SHADOW_SPAN;
    sun.shadow.camera.top = SHADOW_SPAN;
    sun.shadow.camera.bottom = -SHADOW_SPAN;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 50;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    const sunOffset = new THREE.Vector3(-11, 16, 9);
    scene.add(sun, sun.target);

    const surface = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    const prepared = prepareWorld(layout);
    const ambient = prepared.ambient;
    if (prepared.solid) {
      const world = new THREE.Mesh(shared(prepared.solid), surface);
      world.castShadow = true;
      world.receiveShadow = true;
      world.matrixAutoUpdate = false;
      world.frustumCulled = false;
      scene.add(world);
    }
    if (prepared.glow) {
      const lit = new THREE.Mesh(shared(prepared.glow), glow);
      lit.matrixAutoUpdate = false;
      lit.frustumCulled = false;
      scene.add(lit);
    }

    const water = new THREE.MeshLambertMaterial({ color: palette.water, emissive: palette.waterGlow, emissiveIntensity: 0.25 });
    for (const rect of ambient.water) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rect.maxX - rect.minX, rect.maxZ - rect.minZ), water);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set((rect.minX + rect.maxX) / 2, 0.035, (rect.minZ + rect.maxZ) / 2);
      mesh.receiveShadow = true;
      scene.add(mesh);
    }

    const glintsPer = 70;
    const glintSpots: { x: number; z: number; phase: number; size: number }[] = [];
    ambient.sea.forEach((rect, r) => {
      for (let i = 0; i < glintsPer; i++) {
        const a = Math.sin((i + r * 97) * 12.9898) * 43758.5453;
        const b = Math.sin((i + r * 97) * 78.233) * 12543.123;
        const u = a - Math.floor(a);
        const v = b - Math.floor(b);
        glintSpots.push({ x: rect.minX + u * (rect.maxX - rect.minX), z: rect.maxZ - v * v * (rect.maxZ - rect.minZ), phase: u * 40, size: 0.6 + v * 0.8 });
      }
    });
    const glints = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.9, 0.12).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }),
      Math.max(1, glintSpots.length),
    );
    glints.count = glintSpots.length;
    glints.frustumCulled = false;
    if (glintSpots.length > 0) scene.add(glints);
    const foams = ambient.sea.map(rect => {
      const foam = new THREE.Mesh(
        new THREE.PlaneGeometry(rect.maxX - rect.minX, 0.35).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }),
      );
      foam.position.set((rect.minX + rect.maxX) / 2, 0.06, rect.shore);
      scene.add(foam);
      return { foam, shore: rect.shore };
    });

    const placeGlints = (time: number) => {
      if (glintSpots.length === 0) return;
      glintSpots.forEach((spot, i) => {
        const pulse = Math.max(0, Math.sin(time * 1.3 + spot.phase));
        quaternion.identity();
        matrix.compose(position.set(spot.x + Math.sin(time * 0.3 + spot.phase) * 0.3, 0.05, spot.z), quaternion, scale.set(spot.size * pulse, 1, 1));
        glints.setMatrixAt(i, matrix);
      });
      glints.instanceMatrix.needsUpdate = true;
      for (const entry of foams) entry.foam.position.z = entry.shore + Math.sin(time * 0.8) * 0.22;
    };

    const picks: THREE.Object3D[] = [];
    const hidden = new THREE.MeshBasicMaterial({ visible: false });
    const pickBox = new THREE.BoxGeometry(0.9, 1.6, 0.9);
    const addPick = (target: WorldTarget, x: number, z: number) => {
      const mesh = new THREE.Mesh(pickBox, hidden);
      mesh.position.set(x, 0.8, z);
      mesh.userData.target = target;
      scene.add(mesh);
      picks.push(mesh);
    };

    const badgeMaterials = new Map<Badge, THREE.SpriteMaterial>();
    for (const badge of ['ready', 'locked', 'done'] as const) {
      const [badgeCanvas, ctx] = canvas(128, 128);
      drawBadge(ctx, badge);
      const texture = new THREE.CanvasTexture(badgeCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      textures.add(texture);
      badgeMaterials.set(badge, new THREE.SpriteMaterial({ map: texture, fog: false }));
    }
    cleanups.push(() => {
      badgeMaterials.forEach(material => {
        material.dispose();
      });
    });
    const people = layout.people.map((person, i) => {
      const geometry = (() => {
        figure(kit, person.look, true);
        return kit.build();
      })();
      const mesh = new THREE.Mesh(geometry ?? undefined, surface);
      mesh.position.set(person.at.x, 0, person.at.z);
      mesh.rotation.y = person.facing;
      mesh.castShadow = true;
      scene.add(mesh);
      const badge = new THREE.Sprite(badgeMaterials.get(options.statuses.get(person.chore) ?? 'locked'));
      badge.scale.setScalar(0.44);
      badge.position.set(person.at.x, 1.62, person.at.z);
      scene.add(badge);
      addPick({ kind: 'chore', id: person.chore }, person.at.x, person.at.z);
      return { person, mesh, badge, phase: i * 1.7 };
    });

    const reunionSpot = layout.reunion;
    const reunionParts = (() => {
      if (!reunionSpot || ambient.restaurant === null) return null;
      figure(kit, 'host', true);
      const host = new THREE.Mesh(kit.build() ?? undefined, surface);
      host.position.set(reunionSpot.at.x, 0, reunionSpot.at.z);
      host.castShadow = true;
      restaurantDoor(kit, ambient.restaurant, true);
      const open = new THREE.Mesh(kit.build() ?? undefined, glow);
      restaurantDoor(kit, ambient.restaurant, false);
      const closed = new THREE.Mesh(kit.build() ?? undefined, surface);
      const badge = new THREE.Sprite(badgeMaterials.get('locked'));
      badge.scale.setScalar(0.44);
      badge.position.set(reunionSpot.at.x, 1.62, reunionSpot.at.z);
      scene.add(host, open, closed, badge);
      addPick({ kind: 'reunion' }, reunionSpot.at.x, reunionSpot.at.z);
      return { host, open, closed, badge };
    })();
    const showReunion = (state: ReunionState) => {
      if (!reunionParts) return;
      const isOpen = state === 'open';
      reunionParts.host.visible = isOpen;
      reunionParts.open.visible = isOpen;
      reunionParts.closed.visible = !isOpen;
      const material = badgeMaterials.get(isOpen ? 'ready' : 'locked');
      if (material) reunionParts.badge.material = material;
    };
    showReunion(options.reunion);

    const playerUpper = (() => {
      figure(kit, 'player', false);
      return kit.build();
    })();
    const legGeometry = (side: number) => {
      leg(kit, 'player', side);
      return kit.build();
    };
    const player = new THREE.Group();
    const upper = new THREE.Mesh(playerUpper ?? undefined, surface);
    upper.castShadow = true;
    const legs = [legGeometry(-1), legGeometry(1)].map(geometry => {
      const mesh = new THREE.Mesh(geometry ?? undefined, surface);
      mesh.position.y = 0.36;
      mesh.castShadow = true;
      return mesh;
    });
    player.add(upper, ...legs);
    scene.add(player);

    const signMeshes: { id: string; draw: (view: SignView) => void }[] = [];
    const blurSupported = typeof (canvas(1, 1)[1] as { filter?: unknown }).filter === 'string';
    const signMaterials = new Map<string, THREE.MeshLambertMaterial>();
    for (const sign of layout.signs) {
      let material = signMaterials.get(sign.sign);
      if (!material) {
        const [signCanvas, ctx] = canvas(SIGN_WIDTH, SIGN_HEIGHT);
        const texture = new THREE.CanvasTexture(signCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        textures.add(texture);
        material = new THREE.MeshLambertMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.05,
          emissive: 0xffffff,
          emissiveMap: texture,
          emissiveIntensity: palette.night ? 0.5 : 0,
        });
        signMaterials.set(sign.sign, material);
        signMeshes.push({
          id: sign.sign,
          draw: view => {
            drawSign(ctx, view.reading, view.tone, view.english, blurSupported);
            texture.needsUpdate = true;
          },
        });
      }
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sign.width, sign.width / 2), material);
      mesh.position.set(sign.x, sign.y, sign.z);
      mesh.rotation.y = sign.facing;
      mesh.userData.target = { kind: 'sign', id: sign.sign } satisfies WorldTarget;
      scene.add(mesh);
      picks.push(mesh);
    }
    const drawSigns = (views: ReadonlyMap<string, SignView>) => {
      for (const entry of signMeshes) {
        const view = views.get(entry.id);
        if (view) entry.draw(view);
      }
    };
    let signViews = options.signs;
    drawSigns(signViews);

    const [rideCanvas, rideCtx] = canvas(128, 128);
    drawRideBoard(rideCtx);
    const rideTexture = new THREE.CanvasTexture(rideCanvas);
    rideTexture.colorSpace = THREE.SRGBColorSpace;
    textures.add(rideTexture);
    const rideMaterial = new THREE.MeshLambertMaterial({ map: rideTexture, transparent: true, alphaTest: 0.05 });
    const rideGeometry = new THREE.PlaneGeometry(0.55, 0.55);
    layout.rides.forEach((ride, index) => {
      const board = new THREE.Mesh(rideGeometry, rideMaterial);
      board.position.set(ride.at.x, 1.82, ride.at.z + 0.07);
      scene.add(board);
      addPick({ kind: 'ride', index }, ride.at.x, ride.at.z);
    });

    const lantern = (() => {
      kit.cylinder(0.01, 0.01, 0.3, 4, 0, -0.15, 0, 0x49305e);
      kit.cylinder(0.08, 0.08, 0.05, 8, 0, -0.32, 0, 0xeab84a);
      kit.ball(0.16, 0, -0.5, 0, 0xd63a2f, 1.2, 1);
      kit.cylinder(0.08, 0.08, 0.05, 8, 0, -0.69, 0, 0xeab84a);
      kit.cylinder(0.02, 0.04, 0.14, 5, 0, -0.78, 0, 0xeab84a);
      return kit.build();
    })();
    const lanterns = new THREE.InstancedMesh(lantern ?? undefined, palette.night ? glow : surface, Math.max(1, ambient.lanterns.length));
    lanterns.count = ambient.lanterns.length;
    scene.add(lanterns);
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const unit = new THREE.Vector3(1, 1, 1);
    const position = new THREE.Vector3();
    const placeLanterns = (time: number) => {
      ambient.lanterns.forEach((entry, i) => {
        quaternion.setFromEuler(euler.set(Math.sin(time * 1.3 + i) * 0.035, 0, Math.sin(time * 1.1 + i * 0.7) * 0.09));
        matrix.compose(position.set(entry.x, entry.y, entry.z), quaternion, unit);
        lanterns.setMatrixAt(i, matrix);
      });
      lanterns.instanceMatrix.needsUpdate = true;
    };
    placeLanterns(0);

    const wirePoints: number[] = [];
    const bulbSpots: THREE.Vector3[] = [];
    for (const wire of ambient.wires) {
      const a = new THREE.Vector3(...wire.from);
      const b = new THREE.Vector3(...wire.to);
      const segments = 12;
      let previous = a.clone();
      for (let s = 1; s <= segments; s++) {
        const t = s / segments;
        const next = a.clone().lerp(b, t);
        next.y -= 0.55 * 4 * t * (1 - t);
        wirePoints.push(previous.x, previous.y, previous.z, next.x, next.y, next.z);
        if (wire.bulbs && s % 2 === 1) bulbSpots.push(next.clone().setY(next.y - 0.06));
        previous = next;
      }
    }
    if (wirePoints.length > 0) {
      const wireGeometry = new THREE.BufferGeometry();
      wireGeometry.setAttribute('position', new THREE.Float32BufferAttribute(wirePoints, 3));
      scene.add(new THREE.LineSegments(wireGeometry, new THREE.LineBasicMaterial({ color: palette.night ? 0x3a2a36 : 0x8c6f86 })));
    }
    if (bulbSpots.length > 0) {
      const bulbs = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(0.07, 0),
        new THREE.MeshBasicMaterial({ color: 0xffe09a }),
        bulbSpots.length,
      );
      bulbSpots.forEach((spot, i) => {
        bulbs.setMatrixAt(i, matrix.makeTranslation(spot.x, spot.y, spot.z));
      });
      scene.add(bulbs);
    }

    const puffsPer = 4;
    const steam = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.13, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }),
      Math.max(1, ambient.steam.length * puffsPer),
    );
    steam.count = ambient.steam.length * puffsPer;
    scene.add(steam);
    const scale = new THREE.Vector3();
    const placeSteam = (time: number) => {
      ambient.steam.forEach((source, s) => {
        for (let k = 0; k < puffsPer; k++) {
          const p = (time * 0.45 + k / puffsPer + s * 0.3) % 1;
          const size = Math.sin(p * Math.PI) * 0.9 + 0.15;
          quaternion.identity();
          matrix.compose(
            position.set(source.x + Math.sin(p * 6 + k) * 0.08, source.y + p * 0.9, source.z),
            quaternion,
            scale.setScalar(size),
          );
          steam.setMatrixAt(s * puffsPer + k, matrix);
        }
      });
      steam.instanceMatrix.needsUpdate = true;
    };
    placeSteam(0.2);
    placeGlints(0.5);

    const bird = (() => {
      kit.box(0.12, 0.08, 0.3, 0, 0, 0, 0x49305e);
      kit.box(0.5, 0.02, 0.14, -0.28, 0.02, 0.02, 0x5b3a7a, 0, 0, 0.25);
      kit.box(0.5, 0.02, 0.14, 0.28, 0.02, 0.02, 0x5b3a7a, 0, 0, -0.25);
      return kit.build();
    })();
    const birdCount = ambient.birds.length * 2;
    const birds = new THREE.InstancedMesh(bird ?? undefined, surface, Math.max(1, birdCount));
    birds.count = birdCount;
    scene.add(birds);
    const placeBirds = (time: number) => {
      ambient.birds.forEach((center, c) => {
        for (let k = 0; k < 2; k++) {
          const angle = time * 0.35 + k * 0.9 + c;
          const radius = 4.5 + k * 1.2;
          quaternion.setFromEuler(euler.set(0, -angle, Math.sin(time * 9 + k) * 0.35));
          matrix.compose(
            position.set(center.x + Math.cos(angle) * radius, 6.2 + k * 0.6 + Math.sin(time * 1.4 + k) * 0.25, center.z + Math.sin(angle) * radius),
            quaternion,
            unit,
          );
          birds.setMatrixAt(c * 2 + k, matrix);
        }
      });
      birds.instanceMatrix.needsUpdate = true;
    };
    placeBirds(0);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.3, 24),
      new THREE.MeshBasicMaterial({ color: 0x8a2be2, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    scene.add(ring);

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 140);
    const colliders = layoutColliders(layout);
    const interactables = layoutInteractables(layout);
    const startZone = zoneOf(layout.zones, options.start) ?? layout.zones[0];
    let pos: Point = { ...startZone.spawn };
    let heading = 0;
    let zone = startZone.place;
    let focus: Interactable | null = null;
    let walk: { to: Point; interact: WorldTarget | null; stuck: number } | null = null;
    let stride = 0;
    const keys = new Set<string>();
    const cameraTarget = new THREE.Vector3();
    const desired = new THREE.Vector3();
    const cameraOffset = new THREE.Vector3();
    const shadowAt = new THREE.Vector3(Infinity, 0, 0);
    const delta: Point = { x: 0, z: 0 };
    const direction: Point = { x: 0, z: 0 };
    const next: Point = { x: 0, z: 0 };
    let shadowsDirty = true;
    let modal = modalPresent();
    let aspect = 1;
    let width = 1;
    let height = 1;

    const modalObserver = new MutationObserver(() => {
      modal = modalPresent();
    });
    modalObserver.observe(document.body, { childList: true });
    cleanups.push(() => {
      modalObserver.disconnect();
    });

    const narrow = () => Math.max(0, NARROW_ASPECT - aspect);
    const offset = () => cameraOffset.copy(CAMERA_OFFSET).multiplyScalar(1 + narrow() * 0.85);
    const aim = (out: THREE.Vector3) => out.set(pos.x, 1.7, pos.z - CAMERA_AIM - narrow() * 2);
    const placeCamera = () => {
      camera.position.copy(cameraTarget).add(offset());
      camera.lookAt(cameraTarget);
      sun.position.copy(cameraTarget).add(sunOffset);
      sun.target.position.copy(cameraTarget);
    };
    aim(cameraTarget);
    placeCamera();

    const anchor = new THREE.Vector3();
    const anchorOf = (item: Interactable) => {
      const { target } = item;
      if (target.kind === 'chore') {
        const person = layout.people.find(entry => entry.chore === target.id);
        return anchor.set(person?.at.x ?? item.at.x, 1.95, person?.at.z ?? item.at.z);
      }
      if (target.kind === 'sign') {
        const sign = layout.signs.find(entry => entry.spot === item.at) ?? layout.signs.find(entry => entry.sign === target.id);
        if (sign) return anchor.set(sign.x, sign.y + sign.width / 4 + 0.12, sign.z);
      }
      if (target.kind === 'reunion' && reunionSpot) return anchor.set(reunionSpot.at.x, 1.95, reunionSpot.at.z);
      return anchor.set(item.at.x, 2.25, item.at.z);
    };
    const placePrompt = () => {
      if (!focus) return;
      anchorOf(focus).project(camera);
      const x = ((anchor.x + 1) / 2) * width;
      const y = ((1 - anchor.y) / 2) * height;
      prompt.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    };

    const updateFocus = () => {
      const next = nearestInteractable(pos, interactables);
      if (next === focus) return;
      const changed = !sameTarget(next?.target ?? null, focus?.target ?? null);
      focus = next;
      if (changed) options.onFocus(next?.target ?? null);
    };

    const syncPlayer = () => {
      player.position.set(pos.x, 0, pos.z);
      player.rotation.y = heading;
    };
    syncPlayer();

    const arrive = () => {
      const pending = walk?.interact ?? null;
      walk = null;
      ring.visible = false;
      if (!pending) return;
      const item = interactables.find(entry => sameTarget(entry.target, pending));
      if (!item) return;
      if (distance(pos, item.at) <= item.reach + 0.4) options.onInteract(pending);
      else options.onStall();
    };

    const step = (dt: number): boolean => {
      if ((keys.size > 0 || walk) && modal) {
        keys.clear();
        walk = null;
        ring.visible = false;
      }
      keyDirection(keys, direction);
      delta.x = 0;
      delta.z = 0;
      if (direction.x !== 0 || direction.z !== 0) {
        delta.x = direction.x * SPEED * dt;
        delta.z = direction.z * SPEED * dt;
        walk = null;
        ring.visible = false;
      } else if (walk) {
        walkStep(pos, walk.to, SPEED * dt, delta);
      }
      let moved = 0;
      const wanted = Math.hypot(delta.x, delta.z);
      if (wanted > 0) {
        moveWithColliders(pos, delta, colliders, layout.bounds, undefined, next);
        moved = distance(next, pos);
        if (walk) walk.stuck = moved < wanted * 0.3 ? walk.stuck + dt : 0;
        pos.x = next.x;
        pos.z = next.z;
        const target = Math.atan2(delta.x, delta.z);
        heading = reducedMotion ? target : turnToward(heading, target, dt * 14);
      }
      if (walk && (distance(pos, walk.to) < 0.06 || walk.stuck > 0.18)) arrive();
      if (moved > 0) {
        stride += moved * 8;
        const swing = Math.sin(stride) * 0.6;
        legs[0].rotation.x = swing;
        legs[1].rotation.x = -swing;
        upper.position.y = Math.abs(Math.cos(stride)) * 0.035;
      } else if (legs[0].rotation.x !== 0) {
        legs[0].rotation.x = 0;
        legs[1].rotation.x = 0;
        upper.position.y = 0;
        shadowsDirty = true;
      }
      if (moved > 0) shadowsDirty = true;
      syncPlayer();
      if (moved > 0) {
        const now = zoneAt(layout.zones, pos.x);
        if (now !== zone) {
          zone = now;
          options.onZone(now);
        }
        updateFocus();
      }
      aim(desired);
      let easing = false;
      if (reducedMotion) cameraTarget.copy(desired);
      else {
        cameraTarget.lerp(desired, 1 - Math.exp(-dt * 5));
        easing = cameraTarget.distanceToSquared(desired) > 0.0004;
        if (!easing) cameraTarget.copy(desired);
      }
      placeCamera();
      return moved > 0 || easing || walk !== null;
    };

    const animate = (time: number) => {
      placeLanterns(time);
      placeSteam(time);
      placeBirds(time);
      for (const entry of people) {
        entry.mesh.scale.y = 1 + Math.sin(time * 2 + entry.phase) * 0.012;
        entry.badge.position.y = 1.62 + Math.sin(time * 2.4 + entry.phase) * 0.04;
      }
      if (reunionParts?.host.visible) {
        reunionParts.host.scale.y = 1 + Math.sin(time * 2.2) * 0.014;
        reunionParts.badge.position.y = 1.62 + Math.sin(time * 2.4) * 0.04;
      }
      placeGlints(time);
      if (ring.visible) (ring.material).opacity = 0.55 + Math.sin(time * 6) * 0.3;
    };

    let visible = !document.hidden;
    let inView = true;
    let dirty = true;
    let last = 0;
    let lastInput = performance.now();
    let clock = 0;
    let tick = 0;
    let perfTime = 0;
    let perfFrames = 0;
    let baselineTime = 0;
    let baselineFrames = 0;

    const render = () => {
      placePrompt();
      if (shadowsDirty || !shadowAt.equals(cameraTarget)) {
        renderer.shadowMap.needsUpdate = true;
        shadowAt.copy(cameraTarget);
        shadowsDirty = false;
      }
      renderer.render(scene, camera);
    };

    const measure = (gap: number) => {
      if (gap > 0.1 || baselineFrames >= BASELINE_FRAMES) return;
      baselineTime += gap;
      baselineFrames++;
    };

    const adapt = (gap: number) => {
      if (gap > 0.1 || baselineFrames < BASELINE_FRAMES) return;
      perfTime += gap;
      perfFrames++;
      if (perfTime < 2) return;
      const average = perfTime / perfFrames;
      perfTime = 0;
      perfFrames = 0;
      if (average < (baselineTime / baselineFrames) * SLOW_FACTOR) return;
      if (pixelRatio > 1) {
        pixelRatio = Math.max(1, pixelRatio - 0.25);
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
      } else if (sun.castShadow) {
        sun.castShadow = false;
        renderer.shadowMap.enabled = false;
        scene.traverse(object => {
          if (object instanceof THREE.Mesh) (object.material as THREE.Material).needsUpdate = true;
        });
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const measured = last !== 0;
      const gap = measured ? (now - last) / 1000 : 1 / 60;
      last = now;
      const dt = Math.min(gap, 0.05);
      const active = step(dt);
      const idle = now - lastInput;
      const ambientOn = !reducedMotion && idle < IDLE_STOP;
      let draw = dirty || active;
      if (ambientOn) {
        clock += dt;
        tick++;
        if (active || idle < IDLE_SLOW || tick % 2 === 0) {
          animate(clock);
          draw = true;
        }
      }
      if (draw) {
        render();
        dirty = false;
        if (measured) {
          measure(gap);
          if (active) adapt(gap);
        }
      }
      if (active || ambientOn || keys.size > 0) schedule();
      else last = 0;
    };

    let compiled = false;
    const schedule = () => {
      if (!raf && !disposed && compiled && visible && inView) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      lastInput = performance.now();
      schedule();
    };
    const invalidate = () => {
      dirty = true;
      schedule();
    };

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h || disposed) return;
      width = w;
      height = h;
      aspect = w / h;
      camera.aspect = aspect;
      camera.fov = CAMERA_FOV + narrow() * 22;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      aim(cameraTarget);
      placeCamera();
      shadowsDirty = true;
      invalidate();
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    viewObserver = new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting);
      if (inView) invalidate();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    viewObserver.observe(host);
    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) invalidate();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        keys.clear();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    cleanups.push(() => {
      document.removeEventListener('visibilitychange', onVisibility);
    });

    const keysAllowed = (event: KeyboardEvent, strict: boolean) => {
      if (event.ctrlKey || event.metaKey || event.altKey || !inView || modal) return false;
      const active = document.activeElement;
      return active === keyRoot || (!strict && (active === document.body || active === null));
    };
    listen(window, 'keydown', event => {
      const name = movementKey(event.key);
      const arrow = event.key.startsWith('Arrow');
      if (name) {
        if (!compiled || !keysAllowed(event, arrow)) return;
        event.preventDefault();
        keys.add(name);
        walk = null;
        wake();
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'e' || key === 'enter' || key === ' ') {
        if (!compiled || !keysAllowed(event, key !== 'e') || !focus || event.repeat) return;
        event.preventDefault();
        keys.clear();
        if (document.activeElement !== keyRoot) keyRoot.focus({ preventScroll: true });
        options.onInteract(focus.target);
      }
    });
    listen(window, 'keyup', event => {
      const name = movementKey(event.key);
      if (name) keys.delete(name);
    });
    listen(window, 'blur', () => {
      keys.clear();
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    const onPointerDown = () => {
      keyRoot.focus({ preventScroll: true });
    };
    const onClick = (event: MouseEvent) => {
      if (!compiled) return;
      const rect = element.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const picked = raycaster.intersectObjects(picks, false)[0]?.object.userData.target as WorldTarget | undefined;
      if (picked) {
        const item = interactables.find(entry => sameTarget(entry.target, picked));
        if (!item) return;
        if (distance(pos, item.at) <= item.reach) {
          walk = null;
          ring.visible = false;
          options.onInteract(picked);
          return;
        }
        walk = { to: { ...item.at }, interact: picked, stuck: 0 };
        ring.position.set(item.at.x, 0.05, item.at.z);
        ring.visible = true;
        wake();
        return;
      }
      if (!raycaster.ray.intersectPlane(floor, hit)) return;
      const to = {
        x: Math.min(layout.bounds.maxX - 0.4, Math.max(layout.bounds.minX + 0.4, hit.x)),
        z: Math.min(layout.bounds.maxZ - 0.4, Math.max(layout.bounds.minZ + 0.4, hit.z)),
      };
      walk = { to, interact: null, stuck: 0 };
      ring.position.set(to.x, 0.05, to.z);
      ring.visible = true;
      wake();
    };
    element.addEventListener('pointerdown', onPointerDown);
    element.addEventListener('click', onClick);
    cleanups.push(() => {
      element.removeEventListener('pointerdown', onPointerDown);
      element.removeEventListener('click', onClick);
    });

    void document.fonts.load(`700 64px ${SIGN_FONT}`, 'กขค').then(
      () => {
        if (disposed) return;
        drawSigns(signViews);
        invalidate();
      },
      () => undefined,
    );

    if (import.meta.env.DEV) {
      (window as { __journeyWorld?: unknown }).__journeyWorld = {
        info: () => ({ ...renderer.info.render, pixelRatio: renderer.getPixelRatio(), shadows: sun.castShadow, baseline: baselineFrames ? baselineTime / baselineFrames : 0 }),
        position: () => ({ ...pos }),
      };
    }

    resize();
    updateFocus();
    const start = () => {
      if (disposed) return;
      compiled = true;
      dirty = true;
      wake();
      options.onReady();
    };
    const compileTimer = window.setTimeout(() => {
      if (disposed) return;
      renderer.compileAsync(scene, camera).then(start, start);
    }, 0);
    cleanups.push(() => {
      window.clearTimeout(compileTimer);
    });

    return {
      dispose,
      setStatuses: statuses => {
        for (const entry of people) {
          const material = badgeMaterials.get(statuses.get(entry.person.chore) ?? 'locked');
          if (material) entry.badge.material = material;
        }
        invalidate();
      },
      setReunion: state => {
        showReunion(state);
        shadowsDirty = true;
        invalidate();
      },
      setSigns: views => {
        if (views === signViews) return;
        signViews = views;
        drawSigns(views);
        invalidate();
      },
      teleport: place => {
        const target = zoneOf(layout.zones, place);
        if (!target) return;
        pos = { ...target.spawn };
        walk = null;
        ring.visible = false;
        zone = place;
        shadowsDirty = true;
        syncPlayer();
        updateFocus();
        if (reducedMotion) {
          aim(cameraTarget);
          placeCamera();
        }
        wake();
        invalidate();
      },
      restoreZone: (failed, place) => {
        if (zone === failed) zone = place;
      },
      interact: () => {
        if (focus) options.onInteract(focus.target);
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
