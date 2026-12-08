"use client";

import { Float, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HeroAnchor, useHalfView } from "./common";
import { interaction } from "./interaction";
import { wrap } from "./shapes";

/** Sepasang cincin: kaca iridescent & perak kebiruan yang saling bertautan. */
function IridescentRings() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    g.rotation.y += delta * 0.25;
    g.rotation.x = 0.35 + Math.sin(state.clock.elapsedTime * 0.4) * 0.12 + interaction.scroll * 1.6;
    g.rotation.z = 0.12 + interaction.velocity * 0.08;
  });
  return (
    <group ref={ref}>
      <mesh position={[-0.48, 0, 0]}>
        <torusGeometry args={[1, 0.14, 48, 160]} />
        <meshPhysicalMaterial
          color="#E0F2FE"
          transmission={0.85}
          thickness={0.6}
          roughness={0.06}
          ior={1.45}
          iridescence={1}
          iridescenceIOR={1.35}
          iridescenceThicknessMinimum={120}
          iridescenceThicknessMaximum={680}
          clearcoat={1}
          clearcoatRoughness={0.05}
          attenuationColor="#BAE6FD"
          attenuationDistance={2.5}
          envMapIntensity={1.4}
        />
      </mesh>
      <mesh position={[0.48, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.12, 48, 160]} />
        <meshPhysicalMaterial
          color="#C7D7FE"
          metalness={0.95}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.1}
          iridescence={0.35}
          envMapIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

/** Untaian mutiara mengilap yang mengorbit cincin. */
function PearlStrand({ count = 28 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.15, Math.sin(a * 2) * 0.22, Math.sin(a) * 1.25);
      dummy.scale.setScalar(i % 4 === 0 ? 1.35 : 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, dummy]);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y -= delta * 0.18;
  });
  return (
    <group rotation={[0.42, 0, -0.18]}>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.085, 24, 24]} />
        <meshPhysicalMaterial
          color="#F8FAFC"
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.05}
          sheen={0.8}
          sheenColor="#BAE6FD"
          iridescence={0.5}
          iridescenceIOR={1.3}
          envMapIntensity={1.5}
        />
      </instancedMesh>
    </group>
  );
}

const BLOBS = [
  { x: -0.78, y: 0.62, z: -2.5, r: 1.05, color: "#BAE6FD", speed: 1.3, depth: 0.5 },
  { x: 0.86, y: -0.15, z: -3.2, r: 1.35, color: "#FFFFFF", speed: 0.9, depth: 0.35 },
  { x: -0.62, y: -0.72, z: -1.6, r: 0.75, color: "#FFFFFF", speed: 1.7, depth: 0.7 },
  { x: 0.5, y: 0.95, z: -4, r: 1.6, color: "#BAE6FD", speed: 0.6, depth: 0.25 },
  { x: 0.12, y: -1.25, z: -2.8, r: 0.95, color: "#E0F2FE", speed: 1.1, depth: 0.45 },
] as const;

/** Awan/blob organik yang bereaksi terhadap scroll dan arah kursor/giroskop. */
function CloudBlob({ blob, index }: { blob: (typeof BLOBS)[number]; index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const { halfW, halfH, mobile } = useHalfView();
  const radius = blob.r * (mobile ? 0.68 : 1);
  useFrame((state, delta) => {
    const m = ref.current;
    if (!m) return;
    const range = halfH * 2 + 5;
    const tx = blob.x * halfW * 1.05 + interaction.pointerX * blob.depth * 1.2;
    const ty = wrap(blob.y * halfH + interaction.scroll * 26 * blob.speed, range) + interaction.pointerY * blob.depth;
    m.position.x = THREE.MathUtils.damp(m.position.x, tx, 2.5, delta);
    m.position.y = Math.abs(ty - m.position.y) > range / 2 ? ty : THREE.MathUtils.damp(m.position.y, ty, 4, delta);
    m.position.z = blob.z;
    const squash = 1 + Math.abs(interaction.velocity) * 0.08;
    m.scale.set(radius / squash, radius * squash, radius);
    m.rotation.y = state.clock.elapsedTime * 0.1 + index;
  });
  return (
    <mesh ref={ref} position={[blob.x * 4, blob.y * 3, blob.z]}>
      <sphereGeometry args={[1, 64, 64]} />
      <MeshDistortMaterial
        color={blob.color}
        distort={0.45}
        speed={1.4 + index * 0.15}
        roughness={0.22}
        metalness={0.05}
        clearcoat={1}
        clearcoatRoughness={0.2}
        emissive="#E0F2FE"
        emissiveIntensity={0.32}
        transparent
        opacity={0.82}
        envMapIntensity={1.1}
      />
    </mesh>
  );
}

export function BlueOrnaments({ low }: { low: boolean }) {
  return (
    <>
      <HeroAnchor from={[0, 0.52, 0]} to={[0.7, 0.74, -1.5]} scaleTo={0.46}>
        <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.9}>
          <IridescentRings />
          <PearlStrand />
        </Float>
      </HeroAnchor>
      {BLOBS.map((b, i) => (
        <CloudBlob key={i} blob={b} index={i} />
      ))}
      <Sparkles count={low ? 40 : 90} scale={[14, 12, 6]} size={3.2} speed={0.35} opacity={0.9} color="#FFFFFF" />
      <Sparkles count={low ? 20 : 45} scale={[12, 10, 4]} size={4.5} speed={0.25} opacity={0.7} color="#7DD3FC" />
    </>
  );
}
