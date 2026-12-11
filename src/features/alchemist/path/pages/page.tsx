"use client";

import { useCallback, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLang } from "@/hooks/useLang";
import { translations } from "@/constants/translations";
import { ArchiveGround } from "@/features/alchemist/craftings/components/ArchiveGround";
import type { FlexCarouselRect } from "@/features/alchemist/craftings/components/FlexCarousel";
import { MistFrame } from "@/features/alchemist/shared/effects/MistFrame";
import { PathChapterModal } from "../components/PathChapterModal";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const CHAPTER_PLATES = [
  {
    src: "/assets/images/path/logo-huit.jpg",
    focus: [0.5, 0.5] as [number, number],
    zoom: 1,
  },
  {
    src: "/assets/images/path/logo-cyberskill.svg",
    focus: [0.5, 0.5] as [number, number],
    zoom: 1,
  },
  {
    src: "/assets/images/path/logo-8eyond.jpg",
    focus: [0.5, 0.5] as [number, number],
    zoom: 1,
  },
] as const;

export default function PathPage() {
  const scope = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLDivElement | null)[]>([]);

  const lang = useLang();
  const t = translations[lang].pathPage;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [originRect, setOriginRect] = useState<FlexCarouselRect | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const openChapter = useCallback((idx: number) => {
    const el = plateRefs.current[idx];
    if (el) {
      const r = el.getBoundingClientRect();
      setOriginRect({ left: r.left, top: r.top, width: r.width, height: r.height });
    } else {
      setOriginRect(null);
    }
    setIsClosing(false);
    setSelectedIdx(idx);
  }, []);

  const selectInsideModal = useCallback((nextIdx: number) => {
    const el = plateRefs.current[nextIdx];
    if (el) {
      const r = el.getBoundingClientRect();
      setOriginRect({ left: r.left, top: r.top, width: r.width, height: r.height });
    }
    setSelectedIdx(nextIdx);
  }, []);

  const requestClose = useCallback(() => {
    setIsClosing(true);
  }, []);

  const handleExited = useCallback(() => {
    setSelectedIdx(null);
    setOriginRect(null);
    setIsClosing(false);
  }, []);

  useGSAP(
    () => {
      gsap.from(".path-intro", {
        y: 22,
        opacity: 0,
        duration: 1.15,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.15,
        clearProps: "transform,opacity",
      });
    },
    { scope, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <ArchiveGround className="flex min-h-screen flex-col">
      <div
        ref={scope}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-6 pt-20 pb-10 md:px-12 md:pt-24 md:pb-12"
      >
        {/* Header matching /craftings */}
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="path-intro font-kings text-4xl tracking-wider text-[#f3ead8] drop-shadow-[0_4px_35px_rgba(245,158,11,0.25)] md:text-5xl">
            {t.title}
          </h1>
          <p className="path-intro max-w-2xl font-garamond text-lg leading-relaxed tracking-wide text-[#e9dfcc]/85 md:text-xl">
            {t.subtitle}
          </p>
        </header>

        {/* Calm 3-Plate Triptych Gallery */}
        <div className="my-auto grid grid-cols-1 gap-10 py-10 md:grid-cols-3 md:gap-8 lg:gap-12">
          {t.milestones.map((item, idx) => {
            const plate = CHAPTER_PLATES[idx] ?? CHAPTER_PLATES[0];
            const dimmed = hoveredIdx !== null && hoveredIdx !== idx;

            return (
              <button
                key={item.period}
                type="button"
                onClick={() => openChapter(idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={cn(
                  "path-intro group flex cursor-pointer flex-col text-left transition-all duration-500",
                  dimmed && "opacity-45 md:scale-[0.985]"
                )}
              >
                <div
                  ref={(el) => {
                    plateRefs.current[idx] = el;
                  }}
                  className="w-full"
                >
                  <MistFrame
                    src={plate.src}
                    alt={item.company}
                    focus={[...plate.focus]}
                    zoom={plate.zoom}
                    transmuteOnHover
                    className="aspect-square w-full"
                  />
                </div>

                <div className="mt-5 flex flex-col items-center text-center">
                  <span className="font-garamond text-sm tracking-[0.22em] text-[#a39680]/90 md:text-base">
                    {item.period}
                  </span>
                  <h2 className="mt-1.5 font-garamond text-3xl italic tracking-wide text-[#f3ead8] transition-colors duration-300 group-hover:text-amber-200 md:text-4xl">
                    {item.company}
                  </h2>
                  <p className="mt-1 font-garamond text-lg italic text-[#a39680]/90 md:text-xl">
                    {item.role}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedIdx !== null && (
        <PathChapterModal
          chapterIdx={selectedIdx}
          imageSrc={(CHAPTER_PLATES[selectedIdx] ?? CHAPTER_PLATES[0]).src}
          originRect={originRect}
          closing={isClosing}
          onSelectChapter={selectInsideModal}
          onClose={requestClose}
          onExited={handleExited}
        />
      )}
    </ArchiveGround>
  );
}
