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
          const dynamicSlides = json.data.hero.slides.map((slide, idx) => {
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
        {slides.map((slide, i) => (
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

            {/* Cinematic overlay — left-heavy, right stays bright */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
            {/* Bottom vignette for depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

            {/* ── CONTENT ────────────────────────────────────────── */}
            <div className="relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-10 flex items-center">
              <div className="max-w-xl">

                {/* Subtitle badge */}
                <span className="inline-flex items-center gap-2 bg-red-600/25 border border-red-500/40 text-red-300 text-[11px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-5 backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  {slide.subtitle}
                </span>

                {/* Headline */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[3.5rem] font-extrabold mb-5 leading-[1.08] tracking-tight">
                  {slide.title}
                </h1>

                {/* Body text */}
                {slide.description && (
                  <p className="text-gray-200/90 text-sm sm:text-base lg:text-lg mb-8 max-w-md leading-relaxed font-light line-clamp-3">
                    {slide.description
                      .replace(/Aapka project,?\s*hamari zimmedari\.?/gi, "")
                      .replace(/\s{2,}/g, " ")
                      .trim()}
                  </p>
                )}

                {/* CTAs */}
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={slide.btn1Link || "/our-cranes"}
                    className="inline-flex items-center gap-2.5 bg-white text-gray-900 hover:bg-red-600 hover:text-white font-bold text-sm px-6 py-3 rounded-full transition-all duration-200 shadow-lg shadow-black/25"
                  >
                    {slide.btn1Text || "Explore Fleet"}
                    <span className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] font-bold transition-colors duration-200">
                      ›
                    </span>
                  </Link>

                  <Link
                    href={slide.btn2Link || "/contact"}
                    className="inline-flex items-center gap-2.5 bg-transparent border border-white/60 text-white hover:bg-white hover:text-gray-900 font-bold text-sm px-6 py-3 rounded-full transition-all duration-200 backdrop-blur-sm"
                  >
                    {(slide.btn2Text || "Get a Quote").replace(/^get\s+a\s+contact$/i, "Get a Quote")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── PROGRESS BAR ─────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/10 z-20">
        <div
          key={index}
          className="h-full bg-red-500 origin-left"
          style={{
            animation: isPaused ? "none" : "progress 5s linear forwards",
          }}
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
              index === i
                ? "w-7 h-2 bg-red-500"
                : "w-2 h-2 bg-white/35 hover:bg-white/65"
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

      {/* Progress bar keyframe */}
      <style jsx>{`
        @keyframes progress {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </section>
  );
}
