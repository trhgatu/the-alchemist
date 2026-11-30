"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "./useAppStore";

export function useTransitionRouter() {
  const router = useRouter();
  const { isTransitioning, setIsTransitioning, setTransitionHref } = useAppStore();

  const transitionTo = (href: string) => {
    // Ignore if already on the target page or a transition is in flight
    if (window.location.pathname === href || isTransitioning) return;

    // Set transition state to trigger exit animation
    setTransitionHref(href);
    setIsTransitioning(true);

    // The actual routing will be handled by the GlobalTransition component
    // after the exit animation completes.
  };

  return { transitionTo, router };
}
