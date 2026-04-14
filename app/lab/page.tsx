"use client";

import dynamic from "next/dynamic";

const PlatformerLab = dynamic(
  () =>
    import("@/components/lab/PlatformerLab").then(
      (module) => module.PlatformerLab,
    ),
  {
    ssr: false,
  },
);

export default function LabPage() {
  return <PlatformerLab />;
}
