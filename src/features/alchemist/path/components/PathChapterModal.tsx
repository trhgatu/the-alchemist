"use client";

import { useCallback, useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLang } from "@/hooks/useLang";
import { translations } from "@/constants/translations";
import { getLenis } from "@/lib/lenis";
import type { FlexCarouselRect } from "@/features/alchemist/craftings/components/FlexCarousel";
import { ModalMistPortal } from "@/features/alchemist/craftings/components/ModalMistPortal";

gsap.registerPlugin(useGSAP);

const SCROLL_KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);

export function PathChapterModal({
  chapterIdx,
  imageSrc,
  originRect = null,
  closing = false,
  onSelectChapter,
  onClose,
  onExited,
}: {
  chapterIdx: number;
  imageSrc: string;
  originRect?: FlexCarouselRect | null;
  closing?: boolean;
  onSelectChapter: (nextIdx: number) => void;
  onClose: () => void;
  onExited: () => void;
}) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef({ value: 0, alpha: 1 });
  const closingRef = useRef(false);

  const lang = useLang();
  const milestones = translations[lang].pathPage.milestones;
  const item = milestones[chapterIdx] ?? milestones[0];
  const hasDisciplines = "disciplines" in item;

  const close = useCallback(() => {
    if (closing || closingRef.current) return;
    onClose();
  }, [closing, onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    getLenis()?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onSelectChapter((chapterIdx + 1) % milestones.length);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onSelectChapter((chapterIdx - 1 + milestones.length) % milestones.length);
        return;
      }
      if (SCROLL_KEYS.has(e.key)) {
        const target = e.target as Element | null;
        if (!target?.closest?.("[data-lenis-prevent]")) {
          e.preventDefault();
        }
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      getLenis()?.start();
    };
  }, [chapterIdx, close, milestones.length, onSelectChapter]);

  useGSAP(
    () => {
      const panel = panelRef.current;
      const backdrop = backdropRef.current;
      const chrome = panel?.querySelectorAll(".modal-chrome") ?? [];

      gsap.killTweensOf([backdrop, panel, expandRef.current, ...Array.from(chrome)]);

      if (closing) {
        closingRef.current = true;
        const tl = gsap.timeline({ onComplete: () => onExited() });

        tl.to(chrome, { opacity: 0, y: 10, duration: 0.2, ease: "power2.in" }, 0);
        if (originRect) {
          tl.to(expandRef.current, { value: 0, duration: 0.52, ease: "power3.inOut" }, 0.04)
            .to(expandRef.current, { alpha: 0, duration: 0.16, ease: "power2.in" }, 0.44)
            .to(backdrop, { opacity: 0, duration: 0.42, ease: "power2.in" }, 0.12);
        } else {
          tl.to(
            expandRef.current,
            { value: 0.65, alpha: 0, duration: 0.28, ease: "power2.in" },
            0
          ).to(backdrop, { opacity: 0, duration: 0.28, ease: "power2.in" }, 0.04);
        }
        return;
      }

      closingRef.current = false;
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: "power2.out" });

      if (originRect) {
        expandRef.current.value = 0;
        expandRef.current.alpha = 1;
        gsap.to(expandRef.current, {
          value: 1,
          duration: 0.68,
          ease: "power3.inOut",
        });
      } else {
        expandRef.current.value = 0.45;
        expandRef.current.alpha = 0;
        gsap.to(expandRef.current, {
          value: 1,
          alpha: 1,
          duration: 0.48,
          ease: "power3.out",
        });
      }

      if (chrome.length) {
        gsap.fromTo(
          chrome,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.44,
            stagger: 0.06,
            delay: originRect ? 0.28 : 0.14,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    },
    { scope: backdropRef, dependencies: [closing, chapterIdx] }
  );

  const prevChapter = milestones[(chapterIdx - 1 + milestones.length) % milestones.length];
  const nextChapter = milestones[(chapterIdx + 1) % milestones.length];

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.company}
      onClick={(e) => {
        if (e.target === backdropRef.current) close();
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md md:p-5"
    >
      <ModalMistPortal
        src={imageSrc}
        originRect={originRect}
        panelRef={panelRef}
        slotRef={coverRef}
        expandRef={expandRef}
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 max-h-[92vh] w-full max-w-[1280px] overflow-y-auto px-6 py-8 text-[#e9dfcc] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:px-14 md:py-12"
      >
        <div className="modal-chrome pointer-events-none sticky top-0 z-20 -mb-10 flex justify-end">
          <button
            type="button"
            onClick={close}
            aria-label={lang === "vi" ? "Đóng" : "Close"}
            className="pointer-events-auto flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e9dfcc]/15 bg-[#08090e]/75 font-garamond text-lg leading-none text-[#a39680] backdrop-blur-sm transition-colors hover:border-amber-200/40 hover:text-[#f3ead8]"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left slot filled by ModalMistPortal */}
          <div className="lg:col-span-5">
            <div ref={coverRef} className="aspect-square w-full" aria-hidden />
          </div>

          {/* Right editorial folio matching CraftingDetailModal */}
          <div className="modal-chrome lg:col-span-7">
            <p className="font-garamond text-sm italic tracking-[0.2em] text-[#a39680]">
              {item.period}
            </p>

            <h2 className="mt-2 font-garamond text-4xl italic leading-tight text-[#f3ead8] md:text-5xl">
              {item.fullCompany}
            </h2>
            <p className="mt-1 font-garamond text-xl italic text-[#a39680] md:text-2xl">
              {item.role}
            </p>

            <p className="mt-6 font-garamond text-xl leading-[1.65] text-[#e9dfcc]">
              {item.summary}
            </p>

            <div className="mt-6 space-y-4 font-garamond text-lg leading-[1.7] text-[#e9dfcc]/80">
              {item.achievements.map((ach) => (
                <p key={ach}>{ach}</p>
              ))}
            </div>

            {"materials" in item ? (
              <dl className="mt-8 font-garamond text-lg">
                <div className="border-y border-[#e9dfcc]/12 py-4">
                  <dt className="italic text-[#a39680]">
                    {lang === "vi" ? "Vật liệu" : "Materials"}
                  </dt>
                  <dd className="mt-2.5 flex flex-wrap gap-2">
                    {item.materials.map((mat) => (
                      <span
                        key={mat}
                        className="border border-[#e9dfcc]/15 px-2.5 py-0.5 text-base text-[#e9dfcc]/90"
                      >
                        {mat}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            ) : (
              hasDisciplines && (
                <dl className="mt-8 font-garamond text-lg">
                  {item.disciplines.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-col gap-2 border-t border-[#e9dfcc]/12 py-3.5 last:border-b sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <dt className="shrink-0 italic text-[#a39680]">{d.title}</dt>
                      <dd className="flex flex-wrap gap-2 sm:justify-end">
                        {d.items.map((tech) => (
                          <span
                            key={tech}
                            className="border border-[#e9dfcc]/15 px-2.5 py-0.5 text-base text-[#e9dfcc]/90"
                          >
                            {tech}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              )
            )}

            {/* Prev / Next Navigation */}
            <div className="mt-10 flex items-center justify-between pt-2 font-garamond text-base italic text-[#a39680]">
              <button
                type="button"
                onClick={() =>
                  onSelectChapter((chapterIdx - 1 + milestones.length) % milestones.length)
                }
                className="cursor-pointer transition-colors hover:text-amber-200"
              >
                ← {prevChapter.company}
              </button>
              <button
                type="button"
                onClick={() => onSelectChapter((chapterIdx + 1) % milestones.length)}
                className="cursor-pointer transition-colors hover:text-amber-200"
              >
                {nextChapter.company} →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
