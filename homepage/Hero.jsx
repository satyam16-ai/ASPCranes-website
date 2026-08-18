"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

import hero1 from "@/public/homepage/hero1.jpg";
import hero2 from "@/public/homepage/hero12.jpg";
import hero3 from "@/public/homepage/hero13.jpg";
import hero4 from "@/public/homepage/hero14.jpg";
import hero5 from "@/public/homepage/hero15.jpg";
import hero6 from "@/public/homepage/hero16.jpg";

const localImages = [hero1, hero2, hero3, hero4, hero5, hero6];

// ── Mapping helpers ──────────────────────────────────────────────────────────

// Horizontal position → justify class
const X_MAP = {
  left:   "justify-start",
  center: "justify-center",
  right:  "justify-end",
};

// Vertical position → items class
const Y_MAP = {
  top:    "items-start pt-24",
  middle: "items-center",
  bottom: "items-end pb-20",
};

// Text alignment
const ALIGN_MAP = {
  left:   "text-left",
  center: "text-center",
  right:  "text-right",
};

// Title font size
const TITLE_SIZE_MAP = {
  sm:  "text-2xl sm:text-3xl lg:text-4xl",
  md:  "text-3xl sm:text-4xl lg:text-5xl",
  lg:  "text-3xl sm:text-4xl lg:text-5xl xl:text-[3.5rem]",
  xl:  "text-4xl sm:text-5xl lg:text-6xl xl:text-7xl",
  xxl: "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
};

export default function Hero() {
  const [slides, setSlides]     = useState([]);
  const [index, setIndex]       = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const json = await apiFetch("/homepage");
        if (json.success && json.data?.hero?.slides) {
          const dynamicSlides = json.data.hero.slides
            .filter(s => s.isActive !== false)
            .map((slide, idx) => {
              const img = slide.image;
              const imageSrc =
                img && (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/"))
                  ? img
                  : localImages[idx % localImages.length];
              return { ...slide, imageSrc };
            });
          setSlides(dynamicSlides);
        }
      } catch (err) {
        console.error("Failed to fetch homepage data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHeroData();
  }, []);

  const nextSlide = () => setIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  useEffect(() => {
    if (!isPaused && slides.length > 0) {
      const timer = setInterval(nextSlide, 5000);
      return () => clearInterval(timer);
    }
  }, [index, isPaused, slides.length]);

  if (loading || slides.length === 0) {
    return (
      <div className="w-full h-[90vh] lg:h-screen bg-neutral-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          <p className="tracking-widest text-xs text-gray-400 uppercase">Loading</p>
        </div>
      </div>
    );
  }

  return (
    <section
      className="relative w-full h-[90vh] lg:h-screen overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* ── SLIDES TRACK ─────────────────────────────────────────── */}
      <div
        className="flex h-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide, i) => {
          // Read per-slide layout settings with sensible defaults
          const contentX      = slide.contentX      || "left";
          const contentY      = slide.contentY      || "middle";
          const textAlign     = slide.textAlign     || "left";
          const titleSize     = slide.titleSize     || "lg";
          const overlayPct    = slide.overlayOpacity ?? 65;

          const xClass        = X_MAP[contentX]    || X_MAP.left;
          const yClass        = Y_MAP[contentY]    || Y_MAP.middle;
          const alignClass    = ALIGN_MAP[textAlign] || ALIGN_MAP.left;
          const titleClass    = TITLE_SIZE_MAP[titleSize] || TITLE_SIZE_MAP.lg;

          // Build overlay gradient based on position so dark side is where text is
          const overlayFrom   = `rgba(0,0,0,${(overlayPct / 100).toFixed(2)})`;
          const overlayStyle  =
            contentX === "right"
              ? `linear-gradient(to left, ${overlayFrom} 0%, rgba(0,0,0,0.25) 55%, transparent 100%)`
              : contentX === "center"
              ? `linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, ${overlayFrom} 40%, rgba(0,0,0,0.3) 100%)`
              : `linear-gradient(to right, ${overlayFrom} 0%, rgba(0,0,0,0.25) 55%, transparent 100%)`;

          return (
            <div
              key={slide._id || i}
              className="relative min-w-full h-full text-white"
            >
              {/* Background image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={typeof slide.imageSrc === "object" ? slide.imageSrc.src : slide.imageSrc}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Dynamic directional overlay */}
              <div className="absolute inset-0" style={{ background: overlayStyle }} />
              {/* Bottom vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

              {/* ── CONTENT ─────────────────────────────────────── */}
              <div className={`relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-10 flex ${xClass} ${yClass}`}>
                <div className={`max-w-2xl ${alignClass}`}>

                  {/* Subtitle badge */}
                  {slide.subtitle && (
                    <span className={`inline-flex items-center gap-2 bg-red-600/25 border border-red-500/40 text-red-300 text-[11px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-5 backdrop-blur-sm ${textAlign === "center" ? "mx-auto" : textAlign === "right" ? "ml-auto" : ""}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                      {slide.subtitle}
                    </span>
                  )}

                  {/* Headline */}
                  <h1 className={`${titleClass} font-extrabold mb-5 leading-[1.08] tracking-tight`}>
                    {slide.title}
                  </h1>

                  {/* Body text */}
                  {slide.description && (
                    <p className="text-gray-200/90 text-sm sm:text-base lg:text-lg mb-8 max-w-md leading-relaxed font-light line-clamp-3"
                      style={{ marginLeft: textAlign === "center" ? "auto" : undefined, marginRight: textAlign === "center" || textAlign === "right" ? "auto" : undefined }}>
                      {slide.description
                        .replace(/Aapka project,?\s*hamari zimmedari\.?/gi, "")
                        .replace(/\s{2,}/g, " ")
                        .trim()}
                    </p>
                  )}

                  {/* CTAs */}
                  <div className={`flex flex-wrap gap-3 ${textAlign === "center" ? "justify-center" : textAlign === "right" ? "justify-end" : "justify-start"}`}>
                    {(slide.btn1Text || slide.btn1Link) && (
                      <Link
                        href={slide.btn1Link || "/our-cranes"}
                        className="inline-flex items-center justify-between w-44 border border-gray-300 rounded-md font-semibold text-gray-900 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-200 group/btn overflow-hidden shadow-lg shadow-black/20"
                      >
                        <span className="px-4 py-2.5 flex-1 text-xs">{slide.btn1Text || "Explore Fleet"}</span>
                        <span className="px-3 py-2.5 bg-red-600 text-white text-base leading-none group-hover/btn:bg-white group-hover/btn:text-gray-900 transition-all duration-200 flex items-center justify-center self-stretch">»</span>
                      </Link>
                    )}

                    {(slide.btn2Text || slide.btn2Link) && (
                      <Link
                        href={slide.btn2Link || "/contact"}
                        className="inline-flex items-center justify-between w-44 border border-gray-300 rounded-md font-semibold text-gray-900 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-200 group/btn2 overflow-hidden shadow-lg shadow-black/20"
                      >
                        <span className="px-4 py-2.5 flex-1 text-xs">{(slide.btn2Text || "Get a Quote").replace(/^get\s+a\s+contact$/i, "Get a Quote")}</span>
                        <span className="px-3 py-2.5 bg-red-600 text-white text-base leading-none group-hover/btn2:bg-white group-hover/btn2:text-gray-900 transition-all duration-200 flex items-center justify-center self-stretch">»</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── PROGRESS BAR ─────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/10 z-20">
        <div
          key={index}
          className="h-full bg-red-500 origin-left"
          style={{ animation: isPaused ? "none" : "hero-progress 5s linear forwards" }}
        />
      </div>

      {/* ── DOTS ─────────────────────────────────────────────────── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              index === i ? "w-7 h-2 bg-red-500" : "w-2 h-2 bg-white/35 hover:bg-white/65"
            }`}
          />
        ))}
      </div>

      {/* ── PREV / NEXT ───────────────────────────────────────────── */}
      <div className="absolute bottom-4 right-6 flex gap-2 z-20">
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xl flex items-center justify-center hover:bg-red-600 hover:border-red-600 transition-all duration-200"
        >
          ‹
        </button>
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xl flex items-center justify-center hover:bg-red-600 hover:border-red-600 transition-all duration-200"
        >
          ›
        </button>
      </div>

      <style jsx>{`
        @keyframes hero-progress {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </section>
  );
}
