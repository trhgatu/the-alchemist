"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import {
  HeroForgeEntry,
  TechGrimoire,
  TheAlchemist,
  TheCraftings,
  TheJourney,
} from "@/features/alchemist/chronicles/components";
import { GlobalAtmosphere } from "@/features/alchemist/shared/atmosphere";
import { usePublicProjects } from "@/features/alchemist/craftings/hooks";
import { useLang } from "@/hooks";

gsap.registerPlugin(ScrollTrigger);

export function ChroniclesClient() {
  const lang = useLang();
  const { data: projects = [] } = usePublicProjects(lang);

  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => clearTimeout(timer);
  }, [lang]);

  return (
    <main className="relative w-full">
      <GlobalAtmosphere isIgnited={true} />
      <div
        id="grimoire-flash"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] opacity-0 bg-[radial-gradient(circle_at_50%_50%,#ffffff_0%,#f8f7f4_55%,#f3f1ec_100%)]"
      />

      {/* HERO INTRODUCTION */}
      <div className="relative z-20 w-full">
        <HeroForgeEntry />
      </div>

      {/* JOURNEY CONTENT */}
      <div className="relative z-20 w-full">
        <TheAlchemist />
        <TechGrimoire />
        <TheCraftings projects={projects} />
        <TheJourney />
      </div>
    </main>
  );
}
