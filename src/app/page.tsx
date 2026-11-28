"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Splash } from "@/components/providers/Splash";
import { useFinPopStore } from "@/store/useFinPopStore";

export default function Home() {
  const router = useRouter();
  const hasOnboarded = useFinPopStore((s) => s.hasOnboarded);
  useEffect(() => {
    router.replace(hasOnboarded ? "/trilha" : "/diagnostico");
  }, [hasOnboarded, router]);
  return <Splash />;
}
