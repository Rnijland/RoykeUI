import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { demos } from "@/lib/demos";
import { Badge } from "@/components/ui/badge";

export function DemoHeader({ slug }: { slug: string }) {
  const demo = demos.find((d) => d.slug === slug)!;
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-background/90 to-transparent px-6 py-4 backdrop-blur-sm">
      <Link
        href="/"
        className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Motion Lab
      </Link>
      <div className="hidden items-center gap-2 md:flex">
        {demo.tech.map((t) => (
          <Badge key={t} variant="secondary" className="font-mono text-[11px]">
            {t}
          </Badge>
        ))}
      </div>
    </header>
  );
}

export function DemoExplainer({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const demo = demos.find((d) => d.slug === slug)!;
  const index = demos.findIndex((d) => d.slug === slug);
  const next = demos[(index + 1) % demos.length];

  return (
    <section className="border-t bg-card/50 px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <div className="prose-invert mt-6 space-y-4 text-muted-foreground [&_code]:rounded [&_code]:bg-secondary [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-foreground">
          {children}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          Best for: <span className="text-foreground">{demo.useFor}</span>
        </p>
        <Link
          href={`/demos/${next.slug}`}
          className="mt-10 inline-flex items-center gap-2 text-primary hover:underline"
        >
          Next technique: {next.title} →
        </Link>
      </div>
    </section>
  );
}
