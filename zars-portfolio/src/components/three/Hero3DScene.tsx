"use client";

import { Edges, Float, Grid, Html, OrbitControls, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

type SceneProps = { primary?: string; secondary?: string };

/* ------------------------------------------------------------------ */
/* Utilitas                                                             */
/* ------------------------------------------------------------------ */

/** PRNG deterministik agar layout node network stabil di setiap render. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setMatch(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return match;
}

/** Posisi mouse ternormalisasi (-1..1) di seluruh window, bukan hanya di atas canvas. */
function useWindowPointer() {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return pointer;
}

/* ------------------------------------------------------------------ */
/* Parallax rig: seluruh scene condong mengikuti mouse                  */
/* ------------------------------------------------------------------ */

function ParallaxRig({
  pointer,
  strength,
  children,
}: {
  pointer: MutableRefObject<{ x: number; y: number }>;
  strength: number;
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-3 * delta); // damping independen frame-rate
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.current.x * 0.35 * strength, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.current.y * 0.12 * strength, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, pointer.current.y * 0.15 * strength, k);
  });
  return <group ref={group}>{children}</group>;
}

/* ------------------------------------------------------------------ */
/* Isometric floating server rack                                       */
/* ------------------------------------------------------------------ */

const BLADE_COUNT = 4;
const LEDS_PER_BLADE = 6;
const BLADE = { w: 1.5, h: 0.26, d: 1.0, gap: 0.07 };

function ServerRack({ primary, secondary, speed }: { primary: string; secondary: string; speed: number }) {
  const leds = useRef<THREE.InstancedMesh>(null);
  const count = BLADE_COUNT * LEDS_PER_BLADE;
  const phases = useMemo(() => {
    const rand = mulberry32(7);
    return Array.from({ length: count }, () => ({ phase: rand() * Math.PI * 2, rate: 2 + rand() * 7, alt: rand() > 0.72 }));
  }, [count]);

  const cPrimary = useMemo(() => new THREE.Color(primary), [primary]);
  const cSecondary = useMemo(() => new THREE.Color(secondary), [secondary]);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const dim = useMemo(() => new THREE.Color("#0b1220"), []);

  useLayoutEffect(() => {
    const mesh = leds.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    let i = 0;
    for (let b = 0; b < BLADE_COUNT; b++) {
      const y = b * (BLADE.h + BLADE.gap);
      for (let l = 0; l < LEDS_PER_BLADE; l++) {
        m.setPosition(-0.6 + l * 0.085, y + 0.04, BLADE.d / 2 + 0.006);
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, cPrimary);
        i++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cPrimary]);

  useFrame(({ clock }) => {
    const mesh = leds.current;
    if (!mesh) return;
    const t = clock.elapsedTime * speed;
    for (let i = 0; i < count; i++) {
      const p = phases[i];
      const on = Math.sin(t * p.rate + p.phase) > -0.2 ? 1 : 0.15;
      tmpColor.copy(dim).lerp(p.alt ? cSecondary : cPrimary, on);
      mesh.setColorAt(i, tmpColor);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const rackHeight = BLADE_COUNT * (BLADE.h + BLADE.gap);

  return (
    <group>
      {Array.from({ length: BLADE_COUNT }, (_, b) => {
        const y = b * (BLADE.h + BLADE.gap);
        return (
          <group key={b} position={[0, y, 0]}>
            {/* chassis */}
            <mesh castShadow>
              <boxGeometry args={[BLADE.w, BLADE.h, BLADE.d]} />
              <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.35} />
              <Edges threshold={15} color={primary} />
            </mesh>
            {/* drive bays */}
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[0.12 + k * 0.15, 0, BLADE.d / 2 + 0.004]}>
                <boxGeometry args={[0.12, BLADE.h * 0.62, 0.01]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
              </mesh>
            ))}
            {/* status bar */}
            <mesh position={[-0.37, -0.07, BLADE.d / 2 + 0.006]}>
              <boxGeometry args={[0.5, 0.018, 0.01]} />
              <meshBasicMaterial color={secondary} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      <instancedMesh ref={leds} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.045, 0.045, 0.012]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* rel vertikal tipis */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (BLADE.w + 0.08)) / 2, rackHeight / 2 - BLADE.h / 2, 0]}>
          <boxGeometry args={[0.03, rackHeight + 0.18, BLADE.d + 0.06]} />
          <meshStandardMaterial color="#111827" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* glow pad di bawah rack */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -BLADE.h / 2 - 0.12, 0]}>
        <circleGeometry args={[1.05, 48]} />
        <meshBasicMaterial color={primary} transparent opacity={0.08} toneMapped={false} />
      </mesh>

      <Html position={[0, rackHeight + 0.12, 0]} center distanceFactor={7} zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-md border border-slate-700/70 bg-slate-900/80 px-2 py-1 font-mono text-[10px] text-slate-300 backdrop-blur">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent2" />
          srv-edge-01 · uptime 99.98%
        </div>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cyber core: kubus kaca + icosahedron wireframe + cincin orbit        */
/* ------------------------------------------------------------------ */

function CyberCore({ primary, secondary, speed }: { primary: string; secondary: string; speed: number }) {
  const outer = useRef<THREE.Mesh>(null);
  const cube = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const d = delta * speed;
    if (outer.current) {
      outer.current.rotation.y += d * 0.25;
      outer.current.rotation.x += d * 0.1;
    }
    if (cube.current) {
      cube.current.rotation.y -= d * 0.45;
      cube.current.rotation.z += d * 0.2;
    }
    if (inner.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 2.4 * speed) * 0.08;
      inner.current.scale.setScalar(s);
      inner.current.rotation.y += d * 1.2;
    }
    if (ringA.current) ringA.current.rotation.z += d * 0.6;
    if (ringB.current) ringB.current.rotation.x += d * 0.45;
  });

  return (
    <group>
      <mesh ref={outer}>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshBasicMaterial color={primary} wireframe transparent opacity={0.22} toneMapped={false} />
      </mesh>

      <mesh ref={cube}>
        <boxGeometry args={[0.95, 0.95, 0.95]} />
        <meshStandardMaterial
          color="#0b1626"
          emissive={primary}
          emissiveIntensity={0.12}
          metalness={0.4}
          roughness={0.15}
          transparent
          opacity={0.55}
        />
        <Edges threshold={15} color={primary} />
      </mesh>

      <mesh ref={inner}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshBasicMaterial color={secondary} toneMapped={false} />
      </mesh>
      <pointLight color={secondary} intensity={6} distance={4} decay={2} />

      <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.55, 0.008, 8, 128]} />
        <meshBasicMaterial color={primary} transparent opacity={0.7} toneMapped={false} />
      </mesh>
      <mesh ref={ringB} rotation={[0, Math.PI / 3, Math.PI / 2]}>
        <torusGeometry args={[1.75, 0.006, 8, 128]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.45} toneMapped={false} />
      </mesh>

      <Html position={[0, 1.95, 0]} center distanceFactor={7} zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-md border border-accent/40 bg-slate-900/80 px-2 py-1 font-mono text-[10px] text-accent backdrop-blur">
          core.zars.my.id
        </div>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Node network: titik-titik terhubung + paket data yang berjalan       */
/* ------------------------------------------------------------------ */

const PULSES = 10;

function NodeNetwork({
  primary,
  secondary,
  speed,
  count = 46,
  radius = 2.45,
}: {
  primary: string;
  secondary: string;
  speed: number;
  count?: number;
  radius?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { points, edges, adjacency, lineGeometry } = useMemo(() => {
    const rand = mulberry32(42);
    const pts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const jitter = radius * (0.88 + rand() * 0.24);
      pts.push(new THREE.Vector3(Math.cos(theta) * r * jitter, y * jitter * 0.8, Math.sin(theta) * r * jitter));
    }
    const edgeList: [number, number][] = [];
    const adj: number[][] = pts.map(() => []);
    const threshold = radius * 0.78;
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (pts[i].distanceTo(pts[j]) < threshold) {
          adj[i].push(edgeList.length);
          adj[j].push(edgeList.length);
          edgeList.push([i, j]);
        }
      }
    }
    const positions = new Float32Array(edgeList.length * 6);
    edgeList.forEach(([a, b], k) => {
      positions.set([pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z], k * 6);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { points: pts, edges: edgeList, adjacency: adj, lineGeometry: geo };
  }, [count, radius]);

  useEffect(() => () => lineGeometry.dispose(), [lineGeometry]);

  // state paket data: edge aktif, arah, progres
  const pulses = useMemo(() => {
    const rand = mulberry32(99);
    return Array.from({ length: PULSES }, () => ({
      edge: Math.floor(rand() * Math.max(edges.length, 1)),
      forward: rand() > 0.5,
      t: rand(),
      speed: 0.35 + rand() * 0.5,
      rand,
    }));
  }, [edges.length]);

  useLayoutEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    points.forEach((p, i) => {
      m.makeScale(1, 1, 1).setPosition(p);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [points]);

  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.06 * speed;
    if (!edges.length) return;
    pulses.forEach((pulse, i) => {
      pulse.t += delta * pulse.speed * speed;
      if (pulse.t >= 1) {
        // lompat ke edge yang terhubung dengan node tujuan → aliran data terlihat kontinu
        const [a, b] = edges[pulse.edge];
        const node = pulse.forward ? b : a;
        const options = adjacency[node];
        const next = options[Math.floor(pulse.rand() * options.length)] ?? pulse.edge;
        pulse.edge = next;
        pulse.forward = edges[next][0] === node;
        pulse.t = 0;
      }
      const [a, b] = edges[pulse.edge];
      const from = pulse.forward ? points[a] : points[b];
      const to = pulse.forward ? points[b] : points[a];
      tmp.lerpVectors(from, to, pulse.t);
      pulseRefs.current[i]?.position.copy(tmp);
    });
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color={primary} transparent opacity={0.16} toneMapped={false} />
      </lineSegments>
      <instancedMesh ref={nodesRef} args={[undefined, undefined, points.length]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial color={primary} toneMapped={false} />
      </instancedMesh>
      {pulses.map((_, i) => (
        <mesh key={i} ref={(el) => void (pulseRefs.current[i] = el)}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color={i % 3 === 0 ? secondary : "#e0f2fe"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene utama                                                           */
/* ------------------------------------------------------------------ */

function Scene({ primary, secondary, reduced, interactive }: Required<SceneProps> & { reduced: boolean; interactive: boolean }) {
  const pointer = useWindowPointer();
  const speed = reduced ? 0.25 : 1;

  return (
    <>
      <fog attach="fog" args={["#090D16", 9, 20]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 5]} intensity={1.1} />
      <pointLight position={[-4, 2.5, 3]} color={primary} intensity={30} distance={14} />
      <pointLight position={[4, -1, -3]} color={secondary} intensity={18} distance={12} />

      <ParallaxRig pointer={pointer} strength={reduced ? 0.3 : 1}>
        <group position={[0.35, 0.5, -0.15]}>
          <CyberCore primary={primary} secondary={secondary} speed={speed} />
          <NodeNetwork primary={primary} secondary={secondary} speed={speed} radius={2.15} count={40} />
        </group>

        <Float speed={reduced ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.6} floatingRange={[-0.08, 0.12]}>
          <group position={[-1.25, -1.05, 1.75]} rotation={[0, 0.62, 0]} scale={0.7}>
            <ServerRack primary={primary} secondary={secondary} speed={speed} />
          </group>
        </Float>

        <Sparkles count={70} scale={[11, 5, 11]} size={2.2} speed={0.35 * speed} color={primary} opacity={0.55} />
      </ParallaxRig>

      <Grid
        position={[0, -1.75, 0]}
        args={[30, 30]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#1e293b"
        sectionSize={2.5}
        sectionThickness={1.1}
        sectionColor={primary}
        fadeDistance={14}
        fadeStrength={2}
        infiniteGrid
      />

      {interactive && (
        <OrbitControls
          makeDefault
          target={[0, 0.2, 0]}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.45}
          minPolarAngle={Math.PI / 3.4}
          maxPolarAngle={Math.PI / 2.05}
          minAzimuthAngle={-0.9}
          maxAzimuthAngle={0.9}
        />
      )}
    </>
  );
}

export default function Hero3DScene({ primary = "#38BDF8", secondary = "#10B981" }: SceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  // Perangkat sentuh: tanpa OrbitControls agar swipe tetap men-scroll halaman.
  const coarse = useMediaQuery("(pointer: coarse)");

  // Hentikan render loop saat hero tidak terlihat (hemat GPU/baterai).
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full [mask-image:radial-gradient(ellipse_70%_70%_at_50%_45%,black_55%,transparent_100%)]"
      aria-label="Interactive 3D server and network scene"
      role="img"
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [5.4, 3.2, 6.9], fov: 40, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ camera }) => camera.lookAt(0, 0.2, 0)}
        className={coarse ? "" : "cursor-grab active:cursor-grabbing"}
      >
        <Scene primary={primary} secondary={secondary} reduced={reduced} interactive={!coarse} />
      </Canvas>
    </div>
  );
}
