"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import * as THREE from "three";
import { THEMES, type ThemeKey } from "@/config/themes";
import { AdatOrnaments } from "./AdatOrnaments";
import { BlueOrnaments } from "./BlueOrnaments";
import { EmeraldOrnaments } from "./EmeraldOrnaments";
import { attachInteraction, interaction } from "./interaction";

/** Kamera mengikuti kursor/giroskop dan melakukan zoom masuk saat undangan dibuka. */
function CameraRig() {
  useFrame((state, delta) => {
    const cam = state.camera;
    const targetZ = interaction.opened ? 9.6 : 12.5;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, interaction.pointerX * 0.7, 2, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, interaction.pointerY * 0.45, 2, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetZ, 1.6, delta);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

function Lights({ theme }: { theme: ThemeKey }) {
  const { ambient, directional, point, spot } = THEMES[theme].lighting;
  return (
    <>
      <ambientLight color={ambient.color} intensity={ambient.intensity} />
      <directionalLight color={directional.color} intensity={directional.intensity} position={directional.position} />
      {point && <pointLight color={point.color} intensity={point.intensity} position={point.position} distance={14} />}
      {spot && (
        <spotLight
          color={spot.color}
          intensity={spot.intensity}
          position={spot.position}
          angle={0.6}
          penumbra={0.8}
          distance={18}
        />
      )}
    </>
  );
}

/** Peta pantulan prosedural dari Lightformer — tanpa file HDR eksternal. */
function ProceduralEnvironment({ theme }: { theme: ThemeKey }) {
  const [a, b, c, d] = THEMES[theme].envLights;
  return (
    <Environment resolution={256} frames={1}>
      {/* Latar peta pantulan = warna tema, agar tepi kaca/metal tidak memantulkan hitam. */}
      <color attach="background" args={[THEMES[theme].colors.bgFrom]} />
      <Lightformer form="rect" intensity={2.2} color={a} position={[0, 5, -6]} scale={[12, 3, 1]} />
      <Lightformer form="circle" intensity={3} color={b} position={[-6, 1.5, 2]} scale={3.5} />
      <Lightformer form="rect" intensity={1.6} color={c} position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[4, 7, 1]} />
      <Lightformer form="ring" intensity={2.2} color={d} position={[0, -5, 3]} scale={4} />
      <Lightformer form="rect" intensity={1.2} color="#FFFFFF" position={[0, 0, 8]} scale={[6, 6, 1]} />
    </Environment>
  );
}

function Ornaments({ theme, low }: { theme: ThemeKey; low: boolean }) {
  if (theme === "emerald") return <EmeraldOrnaments low={low} />;
  if (theme === "adat") return <AdatOrnaments low={low} />;
  return <BlueOrnaments low={low} />;
}

/** Jika WebGL gagal (perangkat lama), halaman tetap tampil dengan latar gradasi. */
class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("Scene 3D dinonaktifkan:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Scene3D({ theme }: { theme: ThemeKey }) {
  const [low, setLow] = useState(false);

  useEffect(() => attachInteraction(), []);

  useEffect(() => {
    // Mode hemat untuk perangkat kecil/berdaya rendah sejak awal.
    const cores = navigator.hardwareConcurrency ?? 8;
    if (cores <= 4 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setLow(true);
  }, []);

  return (
    <SceneErrorBoundary>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 12.5], fov: 42, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        fallback={null}
      >
        <PerformanceMonitor onDecline={() => setLow(true)} />
        <Lights theme={theme} />
        <Suspense fallback={null}>
          <ProceduralEnvironment theme={theme} />
          <Ornaments theme={theme} low={low} />
        </Suspense>
        <CameraRig />
      </Canvas>
    </SceneErrorBoundary>
  );
}
