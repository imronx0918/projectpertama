"use client";

import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HeroAnchor, useHalfView } from "./common";
import { interaction } from "./interaction";
import {
  createArchGeometry,
  createGununganGeometry,
  createGununganRimGeometry,
  createJasmineGeometry,
  seeded,
  wrap,
} from "./shapes";

/** Relief Gunungan perunggu antik dengan lapisan bingkai ukiran tembaga. */
function Gunungan() {
  const ref = useRef<THREE.Group>(null);
  const body = useMemo(createGununganGeometry, []);
  const rim = useMemo(createGununganRimGeometry, []);
  useEffect(() => () => {
    body.dispose();
    rim.dispose();
  }, [body, rim]);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.y = Math.sin(t * 0.35) * 0.32 + interaction.pointerX * 0.25;
    g.rotation.x = Math.sin(t * 0.25) * 0.05 - interaction.pointerY * 0.1;
  });
  return (
    <group ref={ref} scale={0.82}>
      <mesh geometry={body}>
        <meshPhysicalMaterial
          color="#B45309"
          metalness={0.85}
          roughness={0.35}
          clearcoat={0.3}
          clearcoatRoughness={0.4}
          envMapIntensity={1.5}
        />
      </mesh>
      <mesh geometry={rim}>
        <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.28} envMapIntensity={1.6} />
      </mesh>
      {/* Permata surya di puncak */}
      <mesh position={[0, 1.18, 0.12]}>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshStandardMaterial color="#FDBA74" emissive="#F59E0B" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Lengkungan ukiran (gapura) di kedua sisi layar. */
function Arch({ side, y, z }: { side: 1 | -1; y: number; z: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(createArchGeometry, []);
  const { halfW, halfH, mobile } = useHalfView();
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((state, delta) => {
    const m = ref.current;
    if (!m) return;
    const range = halfH * 2 + 7;
    const ty = wrap(y * halfH + interaction.scroll * 16, range);
    m.position.x = side * halfW * (mobile ? 1.0 : 0.88);
    m.position.y = Math.abs(ty - m.position.y) > range / 2 ? ty : THREE.MathUtils.damp(m.position.y, ty, 4, delta);
    m.position.z = z;
    m.rotation.y = -side * 0.55 + Math.sin(state.clock.elapsedTime * 0.4 + side) * 0.08;
  });
  return (
    <mesh ref={ref} geometry={geo} scale={mobile ? 0.7 : 0.95}>
      <meshPhysicalMaterial color="#92400E" metalness={0.85} roughness={0.38} clearcoat={0.2} envMapIntensity={1.4} />
    </mesh>
  );
}

/** Kelopak melati putih gading yang melayang lembut (satu draw call via instancing). */
function JasmineField({ count = 16 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(createJasmineGeometry, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { halfW, halfH } = useHalfView();
  const seeds = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: count }, () => ({
      x: rnd() * 2 - 1,
      y: rnd() * 2 - 1,
      z: -0.5 - rnd() * 3.5,
      speed: 0.5 + rnd(),
      rx: rnd() * Math.PI,
      ry: rnd() * Math.PI,
      spin: 0.2 + rnd() * 0.5,
      s: 0.45 + rnd() * 0.5,
    }));
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useLayoutEffect(() => {
    // Matriks awal agar tidak berkedip di frame pertama.
    if (ref.current) ref.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, []);
  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const range = halfH * 2 + 3;
    seeds.forEach((s, i) => {
      // Melayang turun perlahan, namun naik saat halaman di-scroll (parallax).
      const fall = -t * 0.12 * s.speed;
      dummy.position.set(
        s.x * halfW + Math.sin(t * 0.5 + i) * 0.35 + interaction.pointerX * 0.5 * (1 + s.z * -0.1),
        wrap(s.y * halfH + fall + interaction.scroll * 20 * s.speed, range),
        s.z,
      );
      dummy.rotation.set(s.rx + t * s.spin, s.ry + t * s.spin * 0.7, t * 0.2 + i);
      dummy.scale.setScalar(s.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} frustumCulled={false}>
      <meshPhysicalMaterial
        vertexColors
        roughness={0.45}
        sheen={1}
        sheenColor="#FFFFFF"
        sheenRoughness={0.4}
        clearcoat={0.3}
        side={THREE.DoubleSide}
        envMapIntensity={0.9}
      />
    </instancedMesh>
  );
}

/** Bola cahaya lentera hangat. */
function Lanterns({ count = 5 }: { count?: number }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const { halfW, halfH } = useHalfView();
  const seeds = useMemo(() => {
    const rnd = seeded(99);
    return Array.from({ length: count }, (_, i) => ({
      x: (i % 2 === 0 ? -1 : 1) * (0.55 + rnd() * 0.4),
      y: rnd() * 2 - 1,
      z: -1.5 - rnd() * 2.5,
      speed: 0.4 + rnd() * 0.8,
      phase: rnd() * 6,
    }));
  }, [count]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const range = halfH * 2 + 3;
    seeds.forEach((s, i) => {
      const g = refs.current[i];
      if (!g) return;
      g.position.set(
        s.x * halfW,
        wrap(s.y * halfH + interaction.scroll * 15 * s.speed + Math.sin(t * 0.8 + s.phase) * 0.25, range),
        s.z,
      );
      const pulse = 1 + Math.sin(t * 2 + s.phase) * 0.08;
      g.scale.setScalar(pulse);
    });
  });
  return (
    <>
      {seeds.map((_, i) => (
        <group
          key={i}
          ref={(g) => {
            refs.current[i] = g;
          }}
        >
          <mesh>
            <sphereGeometry args={[0.12, 20, 20]} />
            <meshBasicMaterial color="#FFEDD5" toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.34, 20, 20]} />
            <meshBasicMaterial
              color="#F59E0B"
              transparent
              opacity={0.22}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.7, 20, 20]} />
            <meshBasicMaterial
              color="#FB923C"
              transparent
              opacity={0.07}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function AdatOrnaments({ low }: { low: boolean }) {
  return (
    <>
      <HeroAnchor from={[0, 0.48, -0.5]} to={[0.7, 0.7, -2.5]} scaleTo={0.42}>
        <Float speed={1} rotationIntensity={0.15} floatIntensity={0.6}>
          <Gunungan />
        </Float>
      </HeroAnchor>
      <Arch side={-1} y={-0.45} z={-1.8} />
      <Arch side={1} y={-1.6} z={-2.6} />
      <JasmineField count={low ? 9 : 16} />
      <Lanterns count={low ? 3 : 5} />
      <Sparkles count={low ? 40 : 90} scale={[14, 12, 6]} size={3.2} speed={0.3} opacity={0.9} color="#F59E0B" />
      <Sparkles count={low ? 15 : 30} scale={[10, 10, 4]} size={5} speed={0.2} opacity={0.55} color="#FDBA74" />
    </>
  );
}
