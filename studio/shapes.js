import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PI = Math.PI;
export const vec = (x, y, z) => new T.Vector3(x, y, z);
const colors = new Map();
const cube = new T.BoxGeometry();
const sphere = new T.SphereGeometry(1, 24, 16);
const plane = new T.PlaneGeometry();
const rounded = new Map();

export function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function paint(color, options = {}) {
  return new T.MeshPhongMaterial({ color, shininess: 28, specular: 0x242133, ...options });
}
export function lit(color, options = {}) {
  return new T.MeshBasicMaterial({ color, ...options });
}

export function mesh(parent, shape, color, x, y, z) {
  if (!color.isMaterial && !colors.has(color)) colors.set(color, paint(color));
  const m = new T.Mesh(shape, color.isMaterial ? color : colors.get(color));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial && !m.material.transparent;
  parent.add(m);
  return m;
}

export function box(g, color, x, y, z, w, h, d, r = 0, segments = 2) {
  if (!r) {
    const m = mesh(g, cube, color, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  const key = [w, h, d, r, segments].join('/');
  if (!rounded.has(key)) rounded.set(key, new RoundedBoxGeometry(w, h, d, segments, r));
  return mesh(g, rounded.get(key), color, x, y, z);
}

export function ball(g, color, x, y, z, w, h = w, d = w) {
  const m = mesh(g, sphere, color, x, y, z);
  m.scale.set(w, h, d);
  return m;
}

export function cylinder(g, color, x, y, z, r, h, base = r, segments = 32) {
  return mesh(g, new T.CylinderGeometry(r, base, h, segments), color, x, y, z);
}
export function ring(g, color, x, y, z, radius, tube) {
  return mesh(g, new T.TorusGeometry(radius, tube, 8, 40), color, x, y, z);
}
export function wire(g, color, points, radius, steps = 24) {
  const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)));
  return mesh(g, new T.TubeGeometry(curve, steps, radius, 8), color, 0, 0, 0);
}

export function texture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function panel(g, material, x, y, z, w, h) {
  const m = mesh(g, plane, material, x, y, z);
  m.scale.set(w, h, 1);
  return m;
}

export function screen(g, map, x, y, z, w, h) {
  return panel(g, lit(0xffffff, { map, transparent: true }), x, y, z, w, h);
}

function gradient(stops) {
  return texture(128, 128, (c) => {
    const fill = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, value] of stops) fill.addColorStop(p, 'rgba(255,255,255,' + value + ')');
    c.fillStyle = fill;
    c.fillRect(0, 0, 128, 128);
  });
}
let shade, shine;
function shadeTexture() {
  return (shade ??= gradient([
    [0, 1],
    [0.52, 0.75],
    [1, 0],
  ]));
}
function shineTexture() {
  return (shine ??= gradient([
    [0, 1],
    [0.1, 0.65],
    [0.29, 0.22],
    [0.6, 0.055],
    [1, 0],
  ]));
}
export function shadow(g, x, y, z, width, depth, opacity = 0.72) {
  const m = panel(
    g,
    lit(0x1b0e20, { transparent: true, map: shadeTexture(), opacity, depthWrite: false }),
    x,
    y + 0.002,
    z,
    width,
    depth
  );
  m.rotation.x = -PI / 2;
  m.renderOrder = -1;
  return m;
}

export function halo(g, color, x, y, z, size, opacity) {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: shineTexture(),
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  m.position.set(x, y, z);
  m.scale.setScalar(size);
  m.renderOrder = 2;
  g.add(m);
  return m;
}

// Batch the fixed, opaque pieces of each selectable object. Keep its pivot
// and hit target intact. Textures, lights and animated subgroups stay separate.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  const sources = [];
  function visit(obj) {
    if (obj.userData.dynamic) return;
    if (obj.isMesh && obj.castShadow && colors.get(obj.material.color.getHex()) === obj.material)
      sources.push(obj);
    obj.children.forEach(visit);
  }
  visit(root);
  if (!sources.length) return;
  const pieces = sources.map((obj) => {
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, obj.matrixWorld));
    const count = geo.attributes.position.count;
    const color = new T.BufferAttribute(new Float32Array(count * 3), 3);
    const { r, g, b } = obj.material.color;
    for (let j = 0; j < count; j++) color.setXYZ(j, r, g, b);
    geo.setAttribute('color', color);
    obj.removeFromParent();
    return geo;
  });
  mesh(root, mergeGeometries(pieces), paint(0xffffff, { vertexColors: true }), 0, 0, 0);
}
