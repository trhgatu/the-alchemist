"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLang } from "@/hooks/useLang";
import { translations } from "@/constants/translations";
import { usePublicProjects } from "@/features/alchemist/craftings/hooks";
import { LINK } from "@/features/alchemist/craftings/utils/format";
import { getLenis } from "@/lib/lenis";
import type { FlexCarouselRect } from "./FlexCarousel";
import { ModalMistPortal } from "./ModalMistPortal";

gsap.registerPlugin(useGSAP);

const SCROLL_KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);

export function CraftingDetailModal({
  slug,
  originRect = null,
  closing = false,
  onClose,
  onExited,
}: {
  slug: string;
  originRect?: FlexCarouselRect | null;
  closing?: boolean;
  onClose?: () => void;
  onExited?: () => void;
}) {
  const router = useRouter();
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef({ value: 0, alpha: 1 });
  const closingRef = useRef(false);
  const lang = useLang();
  const t = translations[lang].craftingsPage;
  const { data: projects = [] } = usePublicProjects(lang);

  const project = projects.find((p) => p.slug === slug);
  const cover = project?.thumbnail ?? project?.images?.[0];
  const figures = (project?.images ?? []).filter((src) => src !== cover);

  const close = useCallback(() => {
    if (closing || closingRef.current) return;
    if (onClose) {
      onClose();
    } else {
      closingRef.current = true;
      gsap.killTweensOf([backdropRef.current, panelRef.current]);
      gsap
        .timeline({ onComplete: () => router.back() })
        .to(
          panelRef.current,
          { opacity: 0, y: 16, scale: 0.985, duration: 0.25, ease: "power2.in" },
          0
        )
        .to(backdropRef.current, { opacity: 0, duration: 0.25, ease: "power2.in" }, 0.04);
    }
  }, [closing, onClose, router]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    getLenis()?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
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
  }, [close]);

  useGSAP(
    () => {
      const panel = panelRef.current;
      const backdrop = backdropRef.current;
      const chrome = panel?.querySelectorAll(".modal-chrome") ?? [];

      gsap.killTweensOf([backdrop, panel, expandRef.current, ...Array.from(chrome)]);

      if (closing) {
        closingRef.current = true;
        const tl = gsap.timeline({ onComplete: () => onExited?.() });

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
    { scope: backdropRef, dependencies: [closing, slug, project?.slug] }
  );

  const ledger = project
    ? [
        { label: t.labels.year, value: project.year },
        { label: t.labels.state, value: t.states[project.projectStatus] },
      ].filter((row) => row.value)
    : [];

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={project?.name ?? "Project details"}
      onClick={(e) => {
        if (e.target === backdropRef.current) close();
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md md:p-5"
    >
      <ModalMistPortal
        src={cover ?? ""}
        originRect={originRect}
        panelRef={panelRef}
        slotRef={coverRef}
        expandRef={expandRef}
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 max-h-[92vh] w-full max-w-[1320px] overflow-y-auto px-6 py-8 text-[#e9dfcc] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:px-14 md:py-12"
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

        <div className="modal-chrome pr-14">
          {project?.year && (
            <p className="font-garamond text-base md:text-lg italic text-[#a39680]">
              {project.year}
            </p>
          )}
          <h2 className="mt-2 font-garamond text-4xl italic leading-none text-[#f3ead8] sm:text-5xl md:text-7xl">
            {project?.name ?? t.notFound}
          </h2>
        </div>

        {project && (
          <>
            {cover && (
              <div
                ref={coverRef}
                role="img"
                aria-label={project.name}
                className="relative mt-8 aspect-video w-full"
              />
            )}

            <div className="modal-chrome mt-10 grid grid-cols-1 gap-10 border-t border-[#e9dfcc]/10 pt-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <p className="font-garamond text-xl leading-[1.6] text-[#e9dfcc] md:text-2xl">
                  {project.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-garamond text-xl italic">
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={LINK}
                    >
                      {t.visit}
                    </a>
                  )}
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={LINK}
                    >
                      {t.source}
                    </a>
                  )}
                </div>

                {project.credit && (
                  <p className="mt-6 font-garamond text-sm md:text-base italic text-[#9b8e78]">
                    {project.credit}
                  </p>
                )}
              </div>

              <dl className="font-garamond text-lg md:col-span-5">
                {ledger.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-4 border-t border-[#e9dfcc]/12 py-3"
                  >
                    <dt className="italic text-[#a39680]">{row.label}</dt>
                    <dd className="text-right text-xl text-[#f3ead8]">{row.value}</dd>
                  </div>
                ))}
                {project.tech && project.tech.length > 0 && (
                  <div className="border-y border-[#e9dfcc]/12 py-4">
                    <dt className="italic text-[#a39680]">{t.labels.materials}</dt>
                    <dd className="mt-2.5 flex flex-wrap gap-2">
                      {project.tech.map((x) => (
                        <span
                          key={x.name}
                          className="border border-[#e9dfcc]/15 px-2.5 py-0.5 text-base text-[#e9dfcc]/90"
                        >
                          {x.name}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {(project.origin || project.reflection) && (
              <div className="modal-chrome mt-10 grid grid-cols-1 gap-8 border-t border-[#e9dfcc]/10 pt-8 md:grid-cols-2 md:gap-12">
                {project.origin && (
                  <div>
                    <h3 className="font-garamond text-lg italic text-[#a39680]">
                      {t.labels.origin}
                    </h3>
                    <p className="mt-2.5 font-garamond text-xl leading-[1.65] text-[#e9dfcc]/90">
                      {project.origin}
                    </p>
                  </div>
                )}
                {project.reflection && (
                  <div>
                    <h3 className="font-garamond text-lg italic text-[#a39680]">
                      {t.labels.reflection}
                    </h3>
                    <p className="mt-2.5 font-garamond text-xl leading-[1.65] text-[#e9dfcc]/90">
                      {project.reflection}
                    </p>
                  </div>
                )}
              </div>
            )}

            {figures.length > 0 && (
              <div className="modal-chrome mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                {figures.map((src, i) => (
                  <div
                    key={src}
                    className="relative aspect-video overflow-hidden bg-[#08090e] ring-1 ring-[#e9dfcc]/10"
                  >
                    <Image
                      src={src}
                      alt={`${project.name} ${i + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 480px"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(8,9,14,0.62)_100%)]"
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
