import type { Metadata } from "next";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { SceneLoader } from "./scene-loader";

export const metadata: Metadata = {
  title: "3D Scroll Scene — RoykeUI Motion Lab",
};

export default function ThreeDemo() {
  return (
    <main>
      <DemoHeader slug="three" />

      <SceneLoader />

      <DemoExplainer slug="three">
        <p>
          drei&apos;s <code>&lt;ScrollControls pages={"{4}"}&gt;</code> creates a virtual
          scroll area over the canvas; <code>useScroll()</code> inside the scene exposes{" "}
          <code>offset</code> (overall 0–1) and <code>range(start, length)</code> to slice
          the scrollbar into acts. Here act one pushes the knot toward the camera, act two
          flips it, act three flares the emissive material — while the camera descends
          continuously.
        </p>
        <p>
          The <code>&lt;Scroll html&gt;</code> layer scrolls DOM captions in sync with the
          3D content, so you mix real text (selectable, accessible) with WebGL.
        </p>
        <p>
          Everything loads via <code>next/dynamic</code> with <code>ssr: false</code> —
          three.js never runs on the server. When you outgrow pre-rendered AI video
          (you want the scene to respond to the pointer, change materials per product,
          etc.), this is the upgrade path; the frame-sequence and video techniques are the
          cheaper, more controllable alternative when you don&apos;t.
        </p>
      </DemoExplainer>
    </main>
  );
}
