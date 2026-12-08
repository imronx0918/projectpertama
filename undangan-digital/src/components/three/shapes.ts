import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Semua ornamen dibuat prosedural (tanpa file .glb/.gltf eksternal)
 * sehingga tidak ada risiko 404/CORS.
 */

/** Daun botanikal melengkung (ExtrudeGeometry + pembengkokan vertex). */
export function createLeafGeometry(length = 1.6, width = 0.55): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width, length * 0.18, width * 0.95, length * 0.68, 0, length);
  s.bezierCurveTo(-width * 0.95, length * 0.68, -width, length * 0.18, 0, 0);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 28,
  });

  // Lengkungkan daun: ujung melengkung ke belakang & sisi menekuk seperti lipatan tulang daun.
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = y / length;
    const z = pos.getZ(i) - 0.38 * t * t + 0.55 * x * x * (1 - t * 0.4);
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Bingkai bintang geometris 8-sudut (bintang dengan lubang di tengah). */
export function createStarFrameGeometry(outer = 2, inner = 1.45, thickness = 0.16, depth = 0.05) {
  const star = (R: number, r: number) => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
      const rad = i % 2 === 0 ? R : r;
      pts.push(new THREE.Vector2(Math.cos(a) * rad, Math.sin(a) * rad));
    }
    return pts;
  };
  const shape = new THREE.Shape(star(outer, inner));
  const k = 1 - thickness / outer;
  shape.holes.push(new THREE.Path(star(outer * k, inner * k).reverse()));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/** Garis luar siluet Gunungan (kayon) modern. */
function gununganOutline(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  const p = (x: number, y: number) => [x * scale, y * scale] as const;
  s.moveTo(...p(-1.5, 0));
  s.lineTo(...p(1.5, 0));
  s.lineTo(...p(1.5, 0.32));
  s.lineTo(...p(1.22, 0.32));
  s.bezierCurveTo(...p(1.62, 1.0), ...p(1.58, 1.95), ...p(1.12, 2.62));
  s.bezierCurveTo(...p(0.78, 3.15), ...p(0.32, 3.62), ...p(0, 4.35));
  s.bezierCurveTo(...p(-0.32, 3.62), ...p(-0.78, 3.15), ...p(-1.12, 2.62));
  s.bezierCurveTo(...p(-1.58, 1.95), ...p(-1.62, 1.0), ...p(-1.22, 0.32));
  s.lineTo(...p(-1.5, 0.32));
  s.closePath();
  return s;
}

/** Gunungan berukir: pintu gapura, dua lidah api, belah ketupat, dan lingkaran surya. */
export function createGununganGeometry(): THREE.BufferGeometry {
  const s = gununganOutline();

  const door = new THREE.Path();
  door.moveTo(-0.36, 0.52);
  door.lineTo(0.36, 0.52);
  door.lineTo(0.36, 1.12);
  door.quadraticCurveTo(0.36, 1.58, 0, 1.74);
  door.quadraticCurveTo(-0.36, 1.58, -0.36, 1.12);
  door.closePath();
  s.holes.push(door);

  for (const side of [-1, 1]) {
    const flame = new THREE.Path();
    const x = side * 0.62;
    flame.moveTo(x, 1.95);
    flame.bezierCurveTo(x + side * 0.28, 2.15, x + side * 0.12, 2.6, x - side * 0.02, 2.95);
    flame.bezierCurveTo(x - side * 0.2, 2.6, x - side * 0.26, 2.2, x, 1.95);
    s.holes.push(flame);

    const diamond = new THREE.Path();
    const dx = side * 0.86;
    diamond.moveTo(dx, 0.95);
    diamond.lineTo(dx + 0.14, 1.2);
    diamond.lineTo(dx, 1.45);
    diamond.lineTo(dx - 0.14, 1.2);
    diamond.closePath();
    s.holes.push(diamond);
  }

  const sun = new THREE.Path();
  sun.absarc(0, 3.28, 0.2, 0, Math.PI * 2, true);
  s.holes.push(sun);

  const mid = new THREE.Path();
  mid.moveTo(0, 2.0);
  mid.lineTo(0.16, 2.32);
  mid.lineTo(0, 2.64);
  mid.lineTo(-0.16, 2.32);
  mid.closePath();
  s.holes.push(mid);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 36,
  });
  geo.translate(0, -2.1, 0);
  return geo;
}

/** Bingkai relief tipis yang mengikuti tepi gunungan (lapisan ukiran kedua). */
export function createGununganRimGeometry(): THREE.BufferGeometry {
  const outer = gununganOutline(1.0);
  const inner = gununganOutline(0.9);
  // Geser lapisan dalam agar tepinya rata di sekeliling siluet.
  const innerPts = inner.getPoints(48).map((p) => new THREE.Vector2(p.x, p.y + 0.16));
  outer.holes.push(new THREE.Path(innerPts.reverse()));
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 36,
  });
  geo.translate(0, -2.1, 0.2);
  return geo;
}

/** Lengkungan ukiran (gapura/kori) bergaya ogee. */
export function createArchGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-1, 0);
  s.lineTo(-1, 1.6);
  s.bezierCurveTo(-1, 2.3, -0.3, 2.4, 0, 2.95);
  s.bezierCurveTo(0.3, 2.4, 1, 2.3, 1, 1.6);
  s.lineTo(1, 0);
  s.lineTo(0.78, 0);
  s.lineTo(0.78, 1.55);
  s.bezierCurveTo(0.78, 2.1, 0.25, 2.2, 0, 2.6);
  s.bezierCurveTo(-0.25, 2.2, -0.78, 2.1, -0.78, 1.55);
  s.lineTo(-0.78, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.translate(0, -1.45, 0);
  return geo;
}

function paint(geo: THREE.BufferGeometry, hex: string) {
  const c = new THREE.Color(hex);
  const arr = new Float32Array(geo.attributes.position.count * 3);
  for (let i = 0; i < arr.length; i += 3) {
    arr[i] = c.r;
    arr[i + 1] = c.g;
    arr[i + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return geo;
}

/**
 * Bunga melati: 5 kelopak dari LatheGeometry (kurva cekung seperti sendok)
 * + putik di tengah, digabung jadi satu geometri ber-vertex color (siap instancing).
 */
export function createJasmineGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.12, 0.012),
    new THREE.Vector2(0.24, 0.045),
    new THREE.Vector2(0.32, 0.1),
    new THREE.Vector2(0.35, 0.15),
  ];
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const petal = new THREE.LatheGeometry(profile, 18);
    petal.scale(0.52, 1, 1.15);
    petal.rotateX(Math.PI / 2 - 0.35); // hadapkan cekungan ke depan (+Z) & sedikit mekar
    petal.translate(0, 0.3, 0.02);
    petal.rotateZ((i / 5) * Math.PI * 2);
    parts.push(paint(petal.toNonIndexed(), "#FFFBEB"));
  }
  const bud = new THREE.LatheGeometry(
    [new THREE.Vector2(0, -0.02), new THREE.Vector2(0.07, 0.02), new THREE.Vector2(0.06, 0.09), new THREE.Vector2(0, 0.12)],
    14,
  );
  bud.rotateX(Math.PI / 2);
  parts.push(paint(bud.toNonIndexed(), "#FCD34D"));

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!merged) throw new Error("Gagal membuat geometri melati");
  merged.computeVertexNormals();
  return merged;
}

/** Bungkus nilai ke rentang [-range/2, range/2] untuk efek parallax tanpa akhir. */
export function wrap(value: number, range: number): number {
  return ((((value + range / 2) % range) + range) % range) - range / 2;
}

/** Bilangan acak deterministik agar tata letak ornamen stabil di setiap render. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
