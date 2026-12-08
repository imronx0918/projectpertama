"use client";

import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HeroAnchor, useHalfView } from "./common";
import { interaction } from "./interaction";
import { createLeafGeometry, createStarFrameGeometry, seeded, wrap } from "./shapes";

const GOLD = "#D4AF37";

/** Sepasang cincin kawin emas dengan berlian kecil. */
function GoldRings() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    g.rotation.y += delta * 0.22;
    g.rotation.x = 0.4 + Math.sin(state.clock.elapsedTime * 0.35) * 0.1 + interaction.scroll * 1.4;
  });
  return (
    <group ref={ref}>
      <group position={[-0.46, 0, 0]}>
        <mesh>
          <torusGeometry args={[1, 0.13, 48, 160]} />
          <meshPhysicalMaterial color={GOLD} metalness={0.92} roughness={0.15} clearcoat={0.6} envMapIntensity={1.8} />
        </mesh>
        <mesh position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transmission={1}
            thickness={0.4}
            roughness={0}
            ior={2.4}
            iridescence={0.6}
            envMapIntensity={3}
          />
        </mesh>
      </group>
      <mesh position={[0.46, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.11, 48, 160]} />
        <meshPhysicalMaterial color="#E9C85B" metalness={0.92} roughness={0.15} clearcoat={0.6} envMapIntensity={1.8} />
      </mesh>
    </group>
  );
}

/** Bingkai bintang 8-sudut tipis yang berotasi lambat di belakang cincin. */
function StarFrame({ radius = 2.2 }: { radius?: number }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => createStarFrameGeometry(radius, radius * 0.76, 0.14, 0.04), [radius]);
  const inner = useMemo(() => createStarFrameGeometry(radius * 0.82, radius * 0.6, 0.06, 0.03), [radius]);
  useEffect(() => () => {
    geo.dispose();
    inner.dispose();
  }, [geo, inner]);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * 0.06;
    ref.current.children[1].rotation.z -= delta * 0.12;
  });
  return (
    <group ref={ref} position={[0, 0, -1.2]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.28} envMapIntensity={1.4} />
      </mesh>
      <mesh geometry={inner} position={[0, 0, 0.1]}>
        <meshStandardMaterial color="#FDE68A" metalness={0.85} roughness={0.35} emissive="#7A5C0E" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

/** Ranting daun botanikal (kaca zamrud & emas matte) yang bergoyang mengikuti scroll. */
function LeafSprig({
  side,
  y,
  z,
  phase,
  leaves = 6,
}: {
  side: 1 | -1;
  y: number;
  z: number;
  phase: number;
  leaves?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const { halfW, halfH, mobile } = useHalfView();
  const leafGeo = useMemo(() => createLeafGeometry(1.05, 0.36), []);
  const stem = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.9, 0),
      new THREE.Vector3(0.18, -0.6, 0.1),
      new THREE.Vector3(-0.05, 0.7, 0.05),
      new THREE.Vector3(0.22, 1.9, -0.1),
    ]);
    return { curve, geo: new THREE.TubeGeometry(curve, 64, 0.025, 8, false) };
  }, []);
  useEffect(() => () => {
    leafGeo.dispose();
    stem.geo.dispose();
  }, [leafGeo, stem]);

  const placements = useMemo(
    () =>
      Array.from({ length: leaves }, (_, i) => {
        const t = 0.12 + (i / leaves) * 0.82;
        const p = stem.curve.getPointAt(t);
        const dir = i % 2 === 0 ? 1 : -1;
        return {
          position: [p.x, p.y, p.z] as [number, number, number],
          rotation: [0.2, dir * 0.5, -dir * (0.95 - t * 0.45)] as [number, number, number],
          scale: 0.85 + (1 - t) * 0.4,
          glass: i % 3 !== 1,
        };
      }),
    [leaves, stem],
  );

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const range = halfH * 2 + 6;
    const ty = wrap(y * halfH + interaction.scroll * 18, range);
    g.position.x = side * halfW * (mobile ? 1.12 : 0.86) + interaction.pointerX * 0.3;
    g.position.y = Math.abs(ty - g.position.y) > range / 2 ? ty : THREE.MathUtils.damp(g.position.y, ty, 4, delta);
    g.position.z = z;
    const sway = Math.sin(t * 0.7 + phase) * 0.09 + interaction.velocity * 0.12 + interaction.scroll * 0.6 * side;
    g.rotation.z = -side * 0.35 + sway;
    g.rotation.y = side * 0.4 + Math.sin(t * 0.5 + phase) * 0.1;
  });

  return (
    <group ref={ref} scale={mobile ? 0.75 : 1}>
      <mesh geometry={stem.geo}>
        <meshStandardMaterial color="#C9A227" metalness={0.8} roughness={0.5} />
      </mesh>
      {placements.map((p, i) => (
        <mesh key={i} geometry={leafGeo} position={p.position} rotation={p.rotation} scale={p.scale}>
          {p.glass ? (
            <meshPhysicalMaterial
              color="#10B981"
              transmission={0.55}
              thickness={0.4}
              roughness={0.22}
              ior={1.5}
              clearcoat={1}
              attenuationColor="#064E3B"
              attenuationDistance={1.2}
              envMapIntensity={1.4}
              side={THREE.DoubleSide}
            />
          ) : (
            <meshStandardMaterial color="#C9A227" metalness={0.8} roughness={0.55} side={THREE.DoubleSide} />
          )}
        </mesh>
      ))}
    </group>
  );
}

/** Bintang-bintang kecil yang melayang sepanjang halaman. */
function FloatingStars({ count = 7 }: { count?: number }) {
  const geo = useMemo(() => createStarFrameGeometry(0.42, 0.3, 0.07, 0.03), []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const { halfW, halfH } = useHalfView();
  const seeds = useMemo(() => {
    const rnd = seeded(42);
    return Array.from({ length: count }, () => ({
      x: rnd() * 2 - 1,
      y: rnd() * 2 - 1,
      z: -1 - rnd() * 3,
      speed: 0.6 + rnd() * 1.2,
      spin: (rnd() - 0.5) * 1.2,
      s: 0.6 + rnd() * 0.7,
    }));
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const range = halfH * 2 + 4;
    seeds.forEach((s, i) => {
      const m = refs.current[i];
      if (!m) return;
      m.position.set(
        s.x * halfW * 0.9 + interaction.pointerX * 0.4,
        wrap(s.y * halfH + interaction.scroll * 22 * s.speed + Math.sin(t * 0.6 + i) * 0.15, range),
        s.z,
      );
      m.rotation.set(Math.sin(t * 0.3 + i) * 0.5, t * s.spin * 0.4, t * s.spin);
      m.scale.setScalar(s.s);
    });
  });
  return (
    <>
      {seeds.map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          geometry={geo}
        >
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.3} envMapIntensity={1.5} />
        </mesh>
      ))}
    </>
  );
}

export function EmeraldOrnaments({ low }: { low: boolean }) {
  return (
    <>
      <HeroAnchor from={[0, 0.52, 0]} to={[0.7, 0.74, -1.5]} scaleTo={0.46}>
        <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.8}>
          <StarFrame />
          <GoldRings />
        </Float>
      </HeroAnchor>
      <LeafSprig side={-1} y={-0.35} z={-0.8} phase={0} leaves={7} />
      <LeafSprig side={1} y={0.55} z={-1.4} phase={1.7} />
      <LeafSprig side={1} y={-1.4} z={-2.2} phase={3.1} leaves={5} />
      <FloatingStars count={low ? 4 : 7} />
      <Sparkles count={low ? 45 : 110} scale={[14, 12, 6]} size={3} speed={0.3} opacity={0.95} color="#FDE68A" />
      <Sparkles count={low ? 15 : 35} scale={[10, 10, 4]} size={5} speed={0.2} opacity={0.6} color="#D4AF37" />
    </>
  );
}
