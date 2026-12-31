import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const scratchColor = new THREE.Color();

function triangle(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, 0);
  shape.lineTo(0.5, 0);
  shape.lineTo(0, 1);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
  geometry.translate(0, 0, -0.5);
  return geometry;
}

export class Kit {
  private parts: THREE.BufferGeometry[] = [];
  private bases = new Map<string, THREE.BufferGeometry>();
  private frame = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];
  private local = new THREE.Matrix4();
  private rotation = new THREE.Quaternion();
  private euler = new THREE.Euler();
  private scale = new THREE.Vector3();
  private offset = new THREE.Vector3();

  private base(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
    const found = this.bases.get(key);
    if (found) return found;
    const made = make();
    made.deleteAttribute('uv');
    const flat = made.index ? made.toNonIndexed() : made;
    if (flat !== made) made.dispose();
    this.bases.set(key, flat);
    return flat;
  }

  within(x: number, y: number, z: number, ry: number, build: () => void) {
    this.stack.push(this.frame.clone());
    this.local.makeRotationY(ry).setPosition(x, y, z);
    this.frame.multiply(this.local);
    try {
      build();
    } finally {
      const previous = this.stack.pop();
      if (previous) this.frame.copy(previous);
    }
  }

  place(
    geometry: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const part = geometry.clone();
    this.rotation.setFromEuler(this.euler.set(rx, ry, rz));
    this.local.compose(this.offset.set(x, y, z), this.rotation, this.scale.set(sx, sy, sz));
    part.applyMatrix4(this.local.premultiply(this.frame));
    scratchColor.setHex(color);
    const count = part.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      colors[i * 3] = scratchColor.r;
      colors[i * 3 + 1] = scratchColor.g;
      colors[i * 3 + 2] = scratchColor.b;
    }
    part.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.parts.push(part);
  }

  box(w: number, h: number, d: number, x: number, y: number, z: number, color: number, ry = 0, rx = 0, rz = 0) {
    this.place(this.base('box', () => new THREE.BoxGeometry()), color, x, y, z, w, h, d, rx, ry, rz);
  }

  cylinder(top: number, bottom: number, h: number, sides: number, x: number, y: number, z: number, color: number, rx = 0, rz = 0) {
    const ratio = Math.round((top / bottom) * 100) / 100;
    const geometry = this.base(`cyl:${String(ratio)}:${String(sides)}`, () => new THREE.CylinderGeometry(ratio, 1, 1, sides));
    this.place(geometry, color, x, y, z, bottom, h, bottom, rx, 0, rz);
  }

  cone(r: number, h: number, sides: number, x: number, y: number, z: number, color: number, rx = 0, rz = 0) {
    const geometry = this.base(`cone:${String(sides)}`, () => new THREE.ConeGeometry(1, 1, sides));
    this.place(geometry, color, x, y, z, r, h, r, rx, 0, rz);
  }

  ball(r: number, x: number, y: number, z: number, color: number, sy = 1, detail = 0) {
    const geometry = this.base(`ball:${String(detail)}`, () => new THREE.IcosahedronGeometry(1, detail));
    this.place(geometry, color, x, y, z, r, r * sy, r);
  }

  prism(length: number, width: number, height: number, x: number, y: number, z: number, color: number, ry = 0) {
    this.place(this.base('prism', triangle), color, x, y, z, width, height, length, 0, ry, 0);
  }

  build(): THREE.BufferGeometry | null {
    if (this.parts.length === 0) return null;
    const merged = mergeGeometries(this.parts, false);
    this.parts.forEach(part => {
      part.dispose();
    });
    this.parts = [];
    return merged;
  }

  dispose() {
    this.parts.forEach(part => {
      part.dispose();
    });
    this.parts = [];
    this.bases.forEach(base => {
      base.dispose();
    });
    this.bases.clear();
  }
}
