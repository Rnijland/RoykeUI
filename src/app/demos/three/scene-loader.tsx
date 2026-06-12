"use client";

import dynamic from "next/dynamic";

// three.js touches window/WebGL at import time — keep it out of SSR entirely.
const ThreeScene = dynamic(() => import("./scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-sm text-muted-foreground">
      loading scene…
    </div>
  ),
});

export function SceneLoader() {
  return <ThreeScene />;
}
