"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { NavbarForge, ForgeFooter, BackToHero } from "@/components/shared/forge";

export function ForgeNavigationWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Craftings and Path routes live on the standalone ArchiveGround canvas without the home footer.
  const isArchiveRoute = pathname.startsWith("/craftings") || pathname.startsWith("/path");

  return (
    <>
      <NavbarForge />
      {children}
      {!isArchiveRoute && <ForgeFooter />}
      {!isArchiveRoute && <BackToHero />}
    </>
  );
}
