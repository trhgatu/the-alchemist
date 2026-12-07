/**
 * ⚙️ GRIMOIRE TIMELINE HOOK
 * ═══════════════════════════════════════════════════════════
 *
 * Custom hook to manage GSAP timeline for the Tech Grimoire section.
 * Drives the scroll-scrubbed book, constellation, and climax transition.
 *
 * @module tech-grimoire/hooks/useGrimoireTimeline
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TIMELINE_CONFIG } from "../constants";
import type { HTMLElementRef } from "../types";

gsap.registerPlugin(ScrollTrigger);

export interface UseGrimoireTimelineParams {
  /** Container element ref (ScrollTrigger target) */
  containerRef: HTMLElementRef;
  /** Fullscreen flash overlay ref used at the climax of the constellation burst */
  flashRef?: React.RefObject<HTMLDivElement | null>;
}

export interface UseGrimoireTimelineReturn {
  /** Current scroll progress (0-1) */
  scrollProgress: React.MutableRefObject<number>;
}

export function useGrimoireTimeline({
  containerRef,
  flashRef,
}: UseGrimoireTimelineParams): UseGrimoireTimelineReturn {
  const scrollProgress = useRef(0);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: `+=${TIMELINE_CONFIG.PIN_SCREENS * 100}%`,
        pin: true,
        refreshPriority: TIMELINE_CONFIG.REFRESH_PRIORITY,
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top bottom",
          // Runs until #craftings reaches top-top (100vh enter + PIN_SCREENS + 100vh handoff)
          end: () => `+=${(TIMELINE_CONFIG.PIN_SCREENS + 2) * window.innerHeight}`,
          scrub: TIMELINE_CONFIG.SCRUB,
          onUpdate: (self) => {
            const raw = self.progress;
            const bookEnd = (TIMELINE_CONFIG.PIN_SCREENS + 1) / (TIMELINE_CONFIG.PIN_SCREENS + 2);
            // Keep 0..1 mapped to the exact 600vh book + constellation timeline
            const p = Math.min(1, raw / bookEnd);
            scrollProgress.current = p;

            const flashEl = flashRef?.current ?? document.getElementById("grimoire-flash");
            if (flashEl) {
              // Ramp 0->1 as burst peaks at unpin (raw = bookEnd), hold while #craftings enters, clear at 1.0
              let flash = 0;
              const fadeInStart = bookEnd * 0.95;
              const holdEnd = bookEnd + (1 - bookEnd) * 0.45;
              if (raw > fadeInStart && raw < bookEnd) {
                flash = Math.pow((raw - fadeInStart) / (bookEnd - fadeInStart), 1.3);
              } else if (raw >= bookEnd && raw <= holdEnd) {
                flash = 1;
              } else if (raw > holdEnd && raw < 1.0) {
                flash = (1.0 - raw) / (1.0 - holdEnd);
              }
              flashEl.style.opacity = String(Math.max(0, Math.min(1, flash)));
            }
          },
        },
      });
    },
    { scope: containerRef }
  );

  return { scrollProgress };
}
