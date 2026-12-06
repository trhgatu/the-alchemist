"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLang } from "@/hooks/useLang";
import { translations } from "@/constants/translations";
import { usePublicProjects } from "../hooks";
import { ArchiveGround } from "../components/ArchiveGround";
import { CraftingDetailModal } from "../components/CraftingDetailModal";
import FlexCarousel, {
  type FlexCarouselItem,
  type FlexCarouselRect,
} from "../components/FlexCarousel";

gsap.registerPlugin(useGSAP);

function slugFromPath(pathname: string): string | null {
  if (!pathname.startsWith("/craftings/")) return null;
  const slug = pathname.slice("/craftings/".length).replace(/\/$/, "");
  return slug || null;
}

export default function CraftingsPage({ initialSlug }: { initialSlug?: string }) {
  const scope = useRef<HTMLDivElement>(null);
  const lang = useLang();
  const t = translations[lang].craftingsPage;
  const desc = translations[lang].chronicles.craftings.desc;
  const { data: projects = [] } = usePublicProjects(lang);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug ?? null);
  const [originRect, setOriginRect] = useState<FlexCarouselRect | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const selectedSlugRef = useRef<string | null>(null);
  selectedSlugRef.current = selectedSlug;

  const items: FlexCarouselItem[] = useMemo(
    () =>
      projects.map((p) => ({
        src: p.thumbnail ?? p.images?.[0] ?? "",
        alt: p.name,
        title: p.name,
        subtitle: p.year,
        slug: p.slug,
      })),
    [projects]
  );

  useEffect(() => {
    const onPopState = () => {
      const nextSlug = slugFromPath(window.location.pathname);
      if (nextSlug) {
        setIsClosing(false);
        setSelectedSlug(nextSlug);
      } else if (selectedSlugRef.current !== null) {
        setIsClosing(true);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openModal = useCallback((slug: string, rect?: FlexCarouselRect) => {
    setIsClosing(false);
    setOriginRect(rect ?? null);
    setSelectedSlug(slug);
    if (window.location.pathname !== `/craftings/${slug}`) {
      window.history.pushState({ modalSlug: slug }, "", `/craftings/${slug}`);
    }
  }, []);

  const requestCloseModal = useCallback(() => {
    if (window.history.state?.modalSlug) {
      window.history.back();
    } else {
      window.history.replaceState(null, "", "/craftings");
      setIsClosing(true);
    }
  }, []);

  const handleExited = useCallback(() => {
    setSelectedSlug(null);
    setOriginRect(null);
    setIsClosing(false);
  }, []);

  useGSAP(
    () => {
      gsap.from(".intro-line", {
        y: 24,
        opacity: 0,
        duration: 1.2,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.2,
      });
    },
    { scope, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <ArchiveGround className="flex min-h-screen flex-col justify-between">
      <div ref={scope} className="mx-auto w-full max-w-7xl px-6 pt-28 md:px-12 md:pt-32">
        <header className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <h1 className="intro-line font-kings text-4xl md:text-5xl text-[#f3ead8]">{t.title}</h1>
          <p className="intro-line font-garamond italic text-lg md:text-xl text-[#a39680]">
            {desc}
          </p>
        </header>
      </div>

      <div className="relative h-[68vh] min-h-[460px] max-h-[680px] w-full">
        {items.length > 0 && (
          <FlexCarousel
            items={items}
            preset="liquid"
            intro="rise"
            cardHeight={0.56}
            gap={-12}
            squeeze={0.14}
            fit="landscape"
            radius={2}
            lensWidth={0.74}
            lensHeight={1.18}
            tilt={62}
            roundness={1}
            bend={0.34}
            reach={0.38}
            curl="twist"
            dispersion={0.35}
            liquid={0}
            followCursor={false}
            autoplay={false}
            captureWheel
            focusOnClick={false}
            onSelect={(_index, item, rect) => {
              if (item.slug) openModal(item.slug, rect);
            }}
          />
        )}
      </div>
      {selectedSlug && (
        <CraftingDetailModal
          slug={selectedSlug}
          originRect={originRect}
          closing={isClosing}
          onClose={requestCloseModal}
          onExited={handleExited}
        />
      )}
    </ArchiveGround>
  );
}
