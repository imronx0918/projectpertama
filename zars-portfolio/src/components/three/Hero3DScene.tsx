"use client";

import { Float, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import * as THREE from "three";

// Adegan hero terinspirasi simbol "Z" logo ZARS: huruf Z bersudut tajam (merah) + bilah diagonal (oranye)
// + prisma kecil melayang. Warna dari props (aksen profil), bawaan warna logo.
type SceneProps = { primary?: string; secondary?: string };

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

/** Posisi mouse ternormalisasi (-1..1) di seluruh window. */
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

function ParallaxRig({ pointer, still, children }: { pointer: MutableRefObject<{ x: number; y: number }>; still: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!g.current) return;
    const k = Math.min(1, delta * 3);
    g.current.rotation.y += ((still ? 0 : pointer.current.x * 0.35) - g.current.rotation.y) * k;
    g.current.rotation.x += ((still ? 0 : -pointer.current.y * 0.2) - g.current.rotation.x) * k;
  });
  return <group ref={g}>{children}</group>;
}

/** Huruf Z tebal (garis atas, diagonal, garis bawah) sebagai satu Shape. */
function zShape() {
  const s = new THREE.Shape();
  const w = 2.4, h = 2.6, t = 0.55; // lebar, tinggi, tebal goresan
  s.moveTo(-w / 2, h / 2);
  s.lineTo(w / 2, h / 2);
  s.lineTo(w / 2, h / 2 - t);
  s.lineTo(-w / 2 + t * 1.5, -h / 2 + t);
  s.lineTo(w / 2, -h / 2 + t);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(-w / 2, -h / 2);
  s.lineTo(-w / 2, -h / 2 + t);
  s.lineTo(w / 2 - t * 1.5, h / 2 - t);
  s.lineTo(-w / 2, h / 2 - t);
  s.closePath();
  return s;
}

function ZMark({ color, still }: { color: string; still: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(zShape(), { depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 2 });
    g.center();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    if (ref.current && !still) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.35;
  });
  return (
    <mesh ref={ref} geometry={geo} castShadow>
      <meshStandardMaterial color={color} metalness={0.35} roughness={0.35} emissive={color} emissiveIntensity={0.12} />
    </mesh>
  );
}

/** Bilah diagonal sejajar diagonal Z, seperti goresan oranye di logo. */
function Stripes({ color }: { color: string }) {
  return (
    <group rotation={[0, 0, Math.atan2(2.6, 2.4) - Math.PI / 2 + 0.02]} position={[0.15, 0.05, -0.7]}>
      {[-0.9, 0, 0.9].map((x, i) => (
        <mesh key={x} position={[x, 0, -i * 0.15]}>
          <boxGeometry args={[0.22, 3.6 - i * 0.6, 0.18]} />
          <meshStandardMaterial color={color} metalness={0.2} roughness={0.45} emissive={color} emissiveIntensity={0.18} />
        </mesh>
      ))}
    </group>
  );
}

function Shards({ primary, secondary, count }: { primary: string; secondary: string; count: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const r = 2.4 + (i % 3) * 0.45;
        return { pos: [Math.cos(a) * r, Math.sin(a) * r * 0.75, -0.5 - (i % 4) * 0.4] as [number, number, number], size: 0.12 + (i % 3) * 0.06, color: i % 3 === 0 ? "#ffffff" : i % 2 ? primary : secondary };
      }),
    [count, primary, secondary],
  );
  return (
    <>
      {items.map((it, i) => (
        <Float key={i} speed={1.2 + (i % 3) * 0.4} rotationIntensity={1.4} floatIntensity={0.8}>
          <mesh position={it.pos}>
            <tetrahedronGeometry args={[it.size]} />
            <meshStandardMaterial color={it.color} roughness={0.3} metalness={0.3} flatShading />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function Hero3DScene({ primary = "#E62129", secondary = "#F08519" }: SceneProps) {
  const pointer = useWindowPointer();
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const small = useMediaQuery("(max-width: 640px)");
  // Berhenti menggambar saat hero tak terlihat: di HP, render 60 fps terus-menerus membuat ketukan di bagian lain telat.
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" aria-hidden="true">
      <Canvas dpr={[1, small ? 1.5 : 2]} camera={{ position: [0, 0, 7.2], fov: 42 }} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }} frameloop={still || !visible ? "demand" : "always"}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 5]} intensity={1.4} />
        <pointLight position={[-4, -2, 3]} intensity={18} color={secondary} />
        <ParallaxRig pointer={pointer} still={still}>
          <Float speed={still ? 0 : 1.4} rotationIntensity={still ? 0 : 0.25} floatIntensity={still ? 0 : 0.5}>
            <ZMark color={primary} still={still} />
            <Stripes color={secondary} />
          </Float>
          <Shards primary={primary} secondary={secondary} count={small ? 7 : 12} />
          {!still && <Sparkles count={small ? 25 : 50} scale={[8, 6, 3]} size={2} speed={0.3} color={secondary} opacity={0.6} />}
        </ParallaxRig>
      </Canvas>
    </div>
  );
}
