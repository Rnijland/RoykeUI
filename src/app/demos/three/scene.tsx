"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ScrollControls, Scroll, useScroll, Stars, Float } from "@react-three/drei";
import type { Group, Mesh, MeshStandardMaterial } from "three";

function Knot() {
  const group = useRef<Group>(null);
  const mesh = useRef<Mesh>(null);
  const scroll = useScroll();

  useFrame((state, delta) => {
    if (!group.current || !mesh.current) return;
    // scroll.range(start, length) -> 0..1 inside that slice of the scroll
    const intro = scroll.range(0, 1 / 3);
    const spin = scroll.range(1 / 3, 1 / 3);
    const flare = scroll.range(2 / 3, 1 / 3);

    group.current.rotation.y += delta * 0.15;
    group.current.rotation.x = intro * Math.PI * 0.4 + spin * Math.PI;
    group.current.position.z = intro * 2.2;
    group.current.scale.setScalar(0.8 + flare * 0.6);

    const mat = mesh.current.material as MeshStandardMaterial;
    mat.emissiveIntensity = 0.2 + flare * 2.5;

    state.camera.position.y = -scroll.offset * 1.5;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}>
      <group ref={group}>
        <mesh ref={mesh}>
          <torusKnotGeometry args={[1, 0.32, 220, 36]} />
          <meshStandardMaterial
            color="#f5b54a"
            emissive="#f5b54a"
            emissiveIntensity={0.2}
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>
      </group>
    </Float>
  );
}

function Caption({ children, top }: { children: React.ReactNode; top: string }) {
  return (
    <div
      className="absolute left-1/2 w-full max-w-2xl -translate-x-1/2 px-6 text-center"
      style={{ top }}
    >
      {children}
    </div>
  );
}

export default function ThreeScene() {
  return (
    <div className="h-screen w-full">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <color attach="background" args={["#0b0b12"]} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 4, 6]} intensity={1.6} />
        <pointLight position={[-4, -2, -4]} intensity={1.2} color="#7c5cff" />
        <Stars radius={60} depth={40} count={2500} factor={4} fade speed={0.6} />

        <ScrollControls pages={4} damping={0.18}>
          <Knot />
          <Scroll html style={{ width: "100%" }}>
            <Caption top="35vh">
              <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
                Real-time, not rendered.
              </h1>
              <p className="mt-4 text-lg text-white/60">
                This isn&apos;t a video — scroll drives a live three.js scene.
              </p>
            </Caption>
            <Caption top="130vh">
              <h2 className="text-4xl font-semibold tracking-tight">The camera descends…</h2>
            </Caption>
            <Caption top="230vh">
              <h2 className="text-4xl font-semibold tracking-tight">…the knot flips over…</h2>
            </Caption>
            <Caption top="330vh">
              <h2 className="text-4xl font-semibold tracking-tight">…and flares to a finale.</h2>
              <p className="mt-4 text-lg text-white/60">
                scroll.range() slices one scrollbar into three acts.
              </p>
            </Caption>
          </Scroll>
        </ScrollControls>
      </Canvas>
    </div>
  );
}
