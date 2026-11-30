"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { OglTransitionOverlay, OglTransitionRef } from "@/components/OglTransitionOverlay";
import { useAppStore } from "@/hooks/useAppStore";

export function GlobalTransitionOverlay() {
  const oglRef = useRef<OglTransitionRef>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const { isTransitioning, setIsTransitioning, transitionHref, setTransitionHref } = useAppStore();
  const [isVisible, setIsVisible] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
    return () => {
      activeTweenRef.current?.kill();
    };
  }, []);

  useGSAP(() => {
    if (!hasHydrated) return;

    if (isTransitioning && transitionHref) {
      setIsVisible(true);

      // Wait one animation frame for OglTransitionOverlay to mount when it was hidden
      const rafId = requestAnimationFrame(() => {
        activeTweenRef.current?.kill();
        oglRef.current?.setProgress(1.0);

        const state = { p: 1.0 };
        activeTweenRef.current = gsap.to(state, {
          p: 0.0,
          duration: 1.2,
          ease: "power2.inOut",
          onUpdate: () => {
            oglRef.current?.setProgress(state.p);
          },
          onComplete: () => {
            activeTweenRef.current = null;
            router.push(transitionHref);
          },
        });
      });

      return () => cancelAnimationFrame(rafId);
    }
  }, [isTransitioning, transitionHref, hasHydrated, router]);

  // When pathname changes, trigger the ENTRY animation (0.0 -> 1.0)
  useGSAP(() => {
    if (!hasHydrated || !isTransitioning) return;

    setTransitionHref(null);
    setIsTransitioning(false);

    activeTweenRef.current?.kill();
    const state = { p: 0.0 };
    activeTweenRef.current = gsap.to(state, {
      p: 1.0,
      duration: 1.8,
      ease: "power2.inOut",
      onUpdate: () => {
        oglRef.current?.setProgress(state.p);
      },
      onComplete: () => {
        activeTweenRef.current = null;
        setIsVisible(false);
      },
    });
  }, [pathname]);

  if (!isVisible) return null;

  return (
    <div ref={containerRef} className="fixed inset-0 z-[10000] pointer-events-none">
      <OglTransitionOverlay ref={oglRef} />
    </div>
  );
}
