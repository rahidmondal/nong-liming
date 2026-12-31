import * as THREE from 'three';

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
  private positions = new Float32Array(3 * 4096);
  private normals = new Float32Array(3 * 4096);
  private colors = new Float32Array(3 * 4096);
  private count = 0;
  private bases = new Map<string, THREE.BufferGeometry>();
  private frame = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];
  private local = new THREE.Matrix4();
  private normalMatrix = new THREE.Matrix3();
  private rotation = new THREE.Quaternion();
  private euler = new THREE.Euler();
  private scale = new THREE.Vector3();
  private offset = new THREE.Vector3();

  private reserve(vertices: number) {
    const needed = (this.count + vertices) * 3;
    if (needed <= this.positions.length) return;
    let size = this.positions.length * 2;
    while (size < needed) size *= 2;
    const grow = (from: Float32Array) => {
      const next = new Float32Array(size);
      next.set(from.subarray(0, this.count * 3));
      return next;
    };
    this.positions = grow(this.positions);
    this.normals = grow(this.normals);
    this.colors = grow(this.colors);
  }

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
    this.rotation.setFromEuler(this.euler.set(rx, ry, rz));
    this.local.compose(this.offset.set(x, y, z), this.rotation, this.scale.set(sx, sy, sz)).premultiply(this.frame);
    this.normalMatrix.getNormalMatrix(this.local);
    const m = this.local.elements;
    const n = this.normalMatrix.elements;
    const source = geometry.getAttribute('position').array;
    const sourceNormals = geometry.getAttribute('normal').array;
    const vertices = source.length / 3;
    this.reserve(vertices);
    scratchColor.setHex(color);
    const { r, g, b } = scratchColor;
    const positions = this.positions;
    const normals = this.normals;
    const colors = this.colors;
    let at = this.count * 3;
    for (let i = 0; i < source.length; i += 3, at += 3) {
      const px = source[i];
      const py = source[i + 1];
      const pz = source[i + 2];
      positions[at] = m[0] * px + m[4] * py + m[8] * pz + m[12];
      positions[at + 1] = m[1] * px + m[5] * py + m[9] * pz + m[13];
      positions[at + 2] = m[2] * px + m[6] * py + m[10] * pz + m[14];
      const nx = sourceNormals[i];
      const ny = sourceNormals[i + 1];
      const nz = sourceNormals[i + 2];
      const ox = n[0] * nx + n[3] * ny + n[6] * nz;
      const oy = n[1] * nx + n[4] * ny + n[7] * nz;
      const oz = n[2] * nx + n[5] * ny + n[8] * nz;
      const length = Math.hypot(ox, oy, oz) || 1;
      normals[at] = ox / length;
      normals[at + 1] = oy / length;
      normals[at + 2] = oz / length;
      colors[at] = r;
      colors[at + 1] = g;
      colors[at + 2] = b;
    }
    this.count += vertices;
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
    if (this.count === 0) return null;
    const size = this.count * 3;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions.slice(0, size), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals.slice(0, size), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.colors.slice(0, size), 3));
    this.count = 0;
    return geometry;
  }

  dispose() {
    this.count = 0;
    this.bases.forEach(base => {
      base.dispose();
    });
    this.bases.clear();
  }
}
