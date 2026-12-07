"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { OglTransitionOverlay, OglTransitionRef } from "@/components/OglTransitionOverlay";
import { useAppStore } from "@/hooks/useAppStore";
import { getLenis } from "@/lib/lenis";

gsap.registerPlugin(ScrollTrigger);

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

    const onInPageTransition = (e: Event) => {
      const targetY = (e as CustomEvent<{ scrollY?: number }>).detail?.scrollY ?? 0;
      setIsVisible(true);

      requestAnimationFrame(() => {
        activeTweenRef.current?.kill();
        oglRef.current?.setProgress(1.0);

        const state = { p: 1.0 };
        activeTweenRef.current = gsap.to(state, {
          p: 0.0,
          duration: 1.4,
          ease: "power1.inOut",
          onUpdate: () => {
            oglRef.current?.setProgress(state.p);
          },
          onComplete: () => {
            const lenis = getLenis();
            if (lenis) {
              lenis.scrollTo(targetY, { immediate: true });
            } else {
              window.scrollTo(0, targetY);
            }
            ScrollTrigger.update();

            const entryState = { p: 0.0 };
            activeTweenRef.current = gsap.to(entryState, {
              p: 1.0,
              duration: 2.2,
              ease: "sine.inOut",
              onUpdate: () => {
                oglRef.current?.setProgress(entryState.p);
              },
              onComplete: () => {
                activeTweenRef.current = null;
                setIsVisible(false);
              },
            });
          },
        });
      });
    };

    window.addEventListener("alchemist-transition-to", onInPageTransition);
    return () => {
      window.removeEventListener("alchemist-transition-to", onInPageTransition);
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
          duration: 1.4,
          ease: "power1.inOut",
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
      duration: 2.8,
      ease: "sine.inOut",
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
