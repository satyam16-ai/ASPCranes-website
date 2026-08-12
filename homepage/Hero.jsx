"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { X, Crop, Check, ZoomIn } from "lucide-react";

import hero1 from "@/public/homepage/hero1.jpg";
import hero2 from "@/public/homepage/hero12.jpg";
import hero3 from "@/public/homepage/hero13.jpg";
import hero4 from "@/public/homepage/hero14.jpg";
import hero5 from "@/public/homepage/hero15.jpg";
import hero6 from "@/public/homepage/hero16.jpg";

const localImages = [hero1, hero2, hero3, hero4, hero5, hero6];

// ─── Fullscreen Lightbox ──────────────────────────────────────────────────────
function Lightbox({ src, alt, onClose }) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 z-10 transition-colors"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close"
      >
        <X className="w-6 h-6" />
      </button>
      <div className="flex items-center justify-center w-full h-full p-8" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={typeof src === "object" ? src.src : src}
          alt={alt}
          className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl select-none"
          draggable={false}
        />
      </div>
    </div>
  );
}

// ─── Crop Tool ────────────────────────────────────────────────────────────────
function CropTool({ src, alt, onClose }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [cropBox, setCropBox] = useState({ x: 50, y: 50, w: 200, h: 150 });
  const [startPos, setStartPos] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [cropped, setCropped] = useState(null);

  const imageSrc = typeof src === "object" ? src.src : src;

  const getPos = (e, el) => {
    const rect = el.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleMouseDown = (e) => {
    const pos = getPos(e, e.currentTarget);
    setDragging(true);
    setStartPos(pos);
    setCropBox({ x: pos.x, y: pos.y, w: 0, h: 0 });
  };

  const handleMouseMove = (e) => {
    if (!dragging || !startPos) return;
    const pos = getPos(e, e.currentTarget);
    setCropBox({
      x: Math.min(startPos.x, pos.x),
      y: Math.min(startPos.y, pos.y),
      w: Math.abs(pos.x - startPos.x),
      h: Math.abs(pos.y - startPos.y),
    });
  };

  const handleMouseUp = () => setDragging(false);

  const doCrop = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas || cropBox.w < 5 || cropBox.h < 5) return;
    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;
    canvas.width = cropBox.w * scaleX;
    canvas.height = cropBox.h * scaleY;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      img,
      cropBox.x * scaleX, cropBox.y * scaleY,
      cropBox.w * scaleX, cropBox.h * scaleY,
      0, 0, canvas.width, canvas.height
    );
    setCropped(canvas.toDataURL("image/jpeg", 0.92));
  };

  const downloadCrop = () => {
    if (!cropped) return;
    const a = document.createElement("a");
    a.href = cropped;
    a.download = "cropped-image.jpg";
    a.click();
  };

  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/95 p-4">
      {/* Header */}
      <div className="flex items-center justify-between w-full max-w-4xl mb-3">
        <span className="text-white font-bold text-sm flex items-center gap-2">
          <Crop className="w-4 h-4 text-red-400" />
          {cropped ? "Cropped Preview" : "Drag to select crop area"}
        </span>
        <div className="flex gap-2">
          {!cropped ? (
            <button
              onClick={doCrop}
              disabled={cropBox.w < 5 || cropBox.h < 5}
              className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Apply Crop
            </button>
          ) : (
            <>
              <button
                onClick={() => setCropped(null)}
                className="bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
              >
                Re-crop
              </button>
              <button
                onClick={downloadCrop}
                className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
              >
                ↓ Download
              </button>
            </>
          )}
          <button
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 text-white rounded-lg p-2 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas (hidden) */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Crop area or preview */}
      {cropped ? (
        <div className="max-w-4xl w-full flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cropped} alt="Cropped" className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl" />
        </div>
      ) : (
        <div
          className="relative max-w-4xl w-full overflow-hidden rounded-xl select-none cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={imageSrc}
            alt={alt}
            className="w-full max-h-[75vh] object-contain pointer-events-none"
            draggable={false}
            onLoad={() => setImgLoaded(true)}
          />
          {/* Crop selection box */}
          {cropBox.w > 2 && cropBox.h > 2 && (
            <div
              className="absolute border-2 border-white shadow-lg pointer-events-none"
              style={{
                left: cropBox.x, top: cropBox.y,
                width: cropBox.w, height: cropBox.h,
                background: "rgba(255,255,255,0.1)",
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
              }}
            >
              {/* Corner handles */}
              {[["top-0 left-0", "-translate-x-1 -translate-y-1"], ["top-0 right-0", "translate-x-1 -translate-y-1"], ["bottom-0 left-0", "-translate-x-1 translate-y-1"], ["bottom-0 right-0", "translate-x-1 translate-y-1"]].map(([pos, trans], i) => (
                <span key={i} className={`absolute ${pos} ${trans} w-3 h-3 bg-white rounded-sm`} />
              ))}
            </div>
          )}
        </div>
      )}
      <p className="text-white/40 text-xs mt-2">
        {cropped ? "Download your cropped image" : "Click and drag on the image to select crop area"}
      </p>
    </div>
  );
}

// ─── Main Hero Component ──────────────────────────────────────────────────────
export default function Hero() {
  const [slides, setSlides] = useState([]);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(false);
  const [cropTool, setCropTool] = useState(false);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const json = await apiFetch("/homepage");
        if (json.success && json.data?.hero?.slides) {
          const dynamicSlides = json.data.hero.slides.map((slide, idx) => {
            let imageSrc;
            const img = slide.image;
            if (img && (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/"))) {
              imageSrc = img;
            } else {
              imageSrc = localImages[idx % localImages.length];
            }
            return { ...slide, imageSrc };
          });
          setSlides(dynamicSlides);
        }
      } catch (error) {
        console.error("Failed to fetch homepage data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHeroData();
  }, []);

  const nextSlide = () => setIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  useEffect(() => {
    if (!isPaused && slides.length > 0 && !lightbox && !cropTool) {
      const interval = setInterval(nextSlide, 4000);
      return () => clearInterval(interval);
    }
  }, [index, isPaused, slides.length, lightbox, cropTool]);

  if (loading || slides.length === 0) {
    return (
      <div className="w-full h-[90vh] lg:h-screen bg-neutral-900 flex items-center justify-center text-white">
        <p className="animate-pulse tracking-widest text-sm">LOADING HERO SLIDER...</p>
      </div>
    );
  }

  const currentSlide = slides[index];

  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <Lightbox
          src={currentSlide.imageSrc}
          alt={currentSlide.title}
          onClose={() => setLightbox(false)}
        />
      )}

      {/* Crop Tool */}
      {cropTool && (
        <CropTool
          src={currentSlide.imageSrc}
          alt={currentSlide.title}
          onClose={() => setCropTool(false)}
        />
      )}

      <section
        className="relative w-full h-[90vh] lg:h-screen overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* SLIDES */}
        <div
          className="flex h-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, i) => (
            <div
              key={slide._id || i}
              className="relative min-w-full h-full text-white group"
              onDoubleClick={() => setLightbox(true)}
            >
              {/* Background Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={typeof slide.imageSrc === "object" ? slide.imageSrc.src : slide.imageSrc}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />

              {/* Double-click zoom hint */}
              <div className="absolute top-4 right-4 bg-black/40 text-white text-xs font-semibold px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 pointer-events-none z-10">
                <ZoomIn className="w-3.5 h-3.5" /> Double-click to zoom
              </div>

              {/* Crop Button — top-left */}
              <button
                className="absolute top-4 left-4 z-20 bg-black/50 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all opacity-0 group-hover:opacity-100"
                onClick={(e) => { e.stopPropagation(); setCropTool(true); }}
                aria-label="Crop image"
              >
                <Crop className="w-3.5 h-3.5" /> Crop
              </button>

              {/* CONTENT */}
              <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center">
                <div className="max-w-lg text-center lg:text-left">
                  {/* Subtitle — smaller */}
                  <p className="uppercase tracking-widest text-[10px] sm:text-xs mb-2 text-red-400 font-bold leading-relaxed">
                    {slide.subtitle}
                  </p>

                  {/* Title — smaller */}
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-3 leading-tight">
                    {slide.title}
                  </h1>

                  {/* Description — smaller */}
                  <p className="text-gray-300 text-xs sm:text-sm lg:text-base mb-5 max-w-md leading-relaxed line-clamp-3">
                    {(slide.description || "")
                      .replace(/Aapka project,?\s*hamari zimmedari\.?/gi, "")
                      .replace(/\s{2,}/g, " ")
                      .trim()}
                  </p>

                  {/* Buttons */}
                  <div className="flex flex-col w-full sm:flex-row gap-3 max-lg:items-center">
                    <Link
                      href={slide.btn1Link || "/about"}
                      className="inline-flex items-center justify-between w-44 border border-gray-300 rounded-md font-semibold text-gray-900 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-200 group/btn overflow-hidden"
                    >
                      <span className="px-4 py-2.5 flex-1 text-xs">{slide.btn1Text || "Our Services"}</span>
                      <span className="px-3 py-2.5 bg-red-600 text-white text-base leading-none group-hover/btn:bg-white group-hover/btn:text-gray-900 transition-all duration-200 flex items-center justify-center self-stretch">
                        »
                      </span>
                    </Link>

                    <Link
                      href={slide.btn2Link || "/contact"}
                      className="inline-flex items-center justify-between w-44 border border-gray-300 rounded-md font-semibold text-gray-900 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-200 group/btn overflow-hidden"
                    >
                      <span className="px-4 py-2.5 flex-1 text-xs">
                        {(slide.btn2Text || "Get in Touch").replace(/^get\s+a\s+contact$/i, "Get in Touch")}
                      </span>
                      <span className="px-3 py-2.5 bg-red-600 text-white text-base leading-none group-hover/btn:bg-white group-hover/btn:text-gray-900 transition-all duration-200 flex items-center justify-center self-stretch">
                        »
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* NAV BUTTONS */}
        <div className="absolute bottom-5 right-4 sm:right-6 flex gap-2 z-20">
          <button
            onClick={prevSlide}
            className="w-9 h-9 sm:w-11 sm:h-11 bg-red-600 text-white flex items-center justify-center text-xl hover:bg-white/40 transition rounded-sm"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            onClick={nextSlide}
            className="w-9 h-9 sm:w-11 sm:h-11 bg-red-600 text-white flex items-center justify-center text-xl hover:bg-white/40 transition rounded-sm"
            aria-label="Next slide"
          >
            ›
          </button>
        </div>

        {/* DOTS */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {slides.map((_, i) => (
            <span
              key={i}
              onClick={() => setIndex(i)}
              className={`h-1 rounded-full cursor-pointer transition-all ${
                index === i ? "w-8 bg-red-600" : "w-4 bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>
    </>
  );
}
