---
name: motion-three-scroll
description: Scroll-driven 3D scenes in Next.js with React Three Fiber + drei ScrollControls — camera moves, material changes and DOM captions synced to scroll. Use when the user wants real-time interactive 3D scroll storytelling instead of pre-rendered video.
---

# React Three Fiber Scroll Scenes

```bash
pnpm add three @react-three/fiber @react-three/drei
pnpm add -D @types/three
```

R3F 9.x pairs with React 19 / Next.js 15+. Reference implementation: `src/app/demos/three/` in the RoykeUI repo (github.com/Rnijland/RoykeUI).

## Next.js integration (required)

three.js touches WebGL/window — keep it fully out of SSR via a client-component loader:

```tsx
"use client";
import dynamic from "next/dynamic";
const Scene = dynamic(() => import("./scene"), { ssr: false, loading: () => <Fallback /> });
```

`@types/three` is required or `next build` fails type-checking.

## Core pattern: ScrollControls + useScroll

```tsx
<div className="h-screen w-full">
  <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
    <ScrollControls pages={4} damping={0.18}>
      <SceneContents />              {/* 3D, reads useScroll */}
      <Scroll html style={{ width: "100%" }}>
        {/* DOM captions, absolutely positioned at 35vh, 130vh, 230vh… */}
      </Scroll>
    </ScrollControls>
  </Canvas>
</div>
```

`pages={4}` = 4 viewport-heights of virtual scroll inside the canvas. `damping` smooths it (Lenis-like inertia for free).

Inside the scene, drive everything from `useFrame` + `useScroll`:

```tsx
const scroll = useScroll();
useFrame((state, delta) => {
  const act1 = scroll.range(0, 1/3);       // 0→1 across the first third
  const act2 = scroll.range(1/3, 1/3);
  const flare = scroll.range(2/3, 1/3);
  const pulse = scroll.curve(1/3, 1/3);    // 0→1→0 (good for transient effects)

  mesh.rotation.x = act1 * Math.PI * 0.4 + act2 * Math.PI;
  mesh.position.z = act1 * 2.2;
  (mesh.material as MeshStandardMaterial).emissiveIntensity = 0.2 + flare * 2.5;
  state.camera.position.y = -scroll.offset * 1.5;  // offset = overall 0..1
  state.camera.lookAt(0, 0, 0);
});
```

`scroll.range(start, length)` slices the scrollbar into acts — the 3D analogue of GSAP timeline positions. Always mutate in `useFrame`; never setState per frame.

## Cheap cinematic dressing

- `<Stars radius={60} depth={40} count={2500} fade />` — instant space backdrop
- `<Float speed={1.4} rotationIntensity={0.3}>` — idle hover so nothing feels frozen
- `<Environment preset="city" />` — reflections for metallic materials
- Emissive material + high `emissiveIntensity` reads as glow even without bloom; add `@react-three/postprocessing` Bloom for the real thing
- `meshStandardMaterial` with `metalness 0.9 / roughness 0.15` = the "premium object" look

## Hybrid DOM+WebGL (when the page is mostly DOM)

Skip ScrollControls; render the Canvas `fixed inset-0 -z-10` and feed normal page scroll into the scene via a shared ref/zustand store updated by ScrollTrigger or `useScroll` (motion). ScrollControls is best when the 3D IS the page; the hybrid is best for 3D accents behind DOM content.

## Pitfalls

- Canvas inside ScrollControls hijacks wheel events over it — size the canvas wrapper exactly; content after it scrolls normally.
- GLTF models: use `useGLTF` (drei) + `useGLTF.preload(url)`; compress with gltf-transform/draco.
- Cap `dpr={[1, 2]}` on `<Canvas>` for retina perf.
- dispose: R3F handles it for declarative objects; manual `new Texture()` etc. needs cleanup.
- Mobile GPUs: test particle counts; halve everything under `matchMedia("(pointer: coarse)")`.
