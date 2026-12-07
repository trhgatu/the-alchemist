"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { NavbarForge, ForgeFooter, BackToHero } from "@/components/shared/forge";

export function ForgeNavigationWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Craftings routes (/craftings and /craftings/[slug]) live on the ArchiveGround canvas
  // with their own spatial folio and navigation. The grand home footer is hidden here.
  const isCraftingsRoute = pathname.startsWith("/craftings");

  return (
    <>
      <NavbarForge />
      {children}
      {!isCraftingsRoute && <ForgeFooter />}
      {!isCraftingsRoute && <BackToHero />}
    </>
  );
}
