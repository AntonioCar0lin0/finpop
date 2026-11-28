"use client";

import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFinPopStore } from "@/store/useFinPopStore";
import { FloatingDemoSwitcher } from "./DemoSwitcher";
import { LeftSidebar } from "./LeftSidebar";
import { BottomNav, MobileTopBar } from "./MobileChrome";
import { RightSidebar } from "./RightSidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hasOnboarded = useFinPopStore((s) => s.hasOnboarded);

  useEffect(() => {
    if (!hasOnboarded) router.replace("/diagnostico");
  }, [hasOnboarded, router]);

  return (
    <div className="min-h-screen">
      <LeftSidebar />
      <div className="md:pl-[88px] lg:pl-[256px]">
        <MobileTopBar />
        <div className="mx-auto flex max-w-[1180px] justify-center gap-8 xl:gap-10">
          <main className="min-w-0 flex-1 px-4 pb-32 pt-6 sm:px-6 md:pb-16 xl:max-w-[640px] xl:px-0">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </main>
          <RightSidebar />
        </div>
      </div>
      <BottomNav />
      <FloatingDemoSwitcher />
    </div>
  );
}
