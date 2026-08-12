"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2, ArrowLeft, Phone, Mail, ArrowRight,
  Loader2, HardHat, X, ZoomIn, ChevronLeft, ChevronRight
} from "lucide-react";
import Contact from "@/homepage/Contact";
import { apiFetch } from "@/lib/api";

// ─── Lightbox ────────────────────────────────────────────────────────────────
function Lightbox({ images, startIndex, onClose }) {
  const [current, setCurrent] = useState(startIndex ?? 0);

  const prev = useCallback(() => setCurrent((c) => (c - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose, prev, next]);

  if (!images?.length) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center" onClick={onClose}>
      {/* Close */}
      <button
        className="absolute top-3 right-3 sm:top-5 sm:right-5 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 z-20 transition-colors"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
      >
        <X className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Counter */}
      {images.length > 1 && (
        <span className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs sm:text-sm font-semibold px-3 py-1 rounded-full z-20">
          {current + 1} / {images.length}
        </span>
      )}

      {/* Prev */}
      {images.length > 1 && (
        <button
          className="absolute left-2 sm:left-5 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 sm:p-3 z-20 transition-colors"
          onClick={(e) => { e.stopPropagation(); prev(); }}
        >
          <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7" />
        </button>
      )}

      {/* Image */}
      <div className="flex items-center justify-center w-full h-full px-12 sm:px-20 py-16 sm:py-20" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[current]}
          alt={`Image ${current + 1}`}
          className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl select-none"
          draggable={false}
        />
      </div>

      {/* Next */}
      {images.length > 1 && (
        <button
          className="absolute right-2 sm:right-5 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 sm:p-3 z-20 transition-colors"
          onClick={(e) => { e.stopPropagation(); next(); }}
        >
          <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7" />
        </button>
      )}

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 flex-wrap justify-center px-4 z-20 max-w-[90vw]">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={`w-10 h-7 sm:w-14 sm:h-9 rounded overflow-hidden border-2 flex-shrink-0 transition-all ${
                i === current ? "border-red-500 opacity-100 scale-110" : "border-white/20 opacity-50 hover:opacity-80"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      apiFetch(`/services/${slug}`).catch(() => null),
      apiFetch("/services").catch(() => ({ data: [] })),
    ]).then(([svc, all]) => {
      if (!svc?.success) { setNotFound(true); setLoading(false); return; }
      setService(svc.data);
      setRelated((all.data || []).filter(s => s.slug !== slug).slice(0, 4));
      setLoading(false);
    });
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-red-600 animate-spin" />
    </div>
  );

  if (notFound) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 font-sans px-4">
      <HardHat className="w-16 h-16 text-red-200" />
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center">Service not found</h1>
      <Link href="/services" className="text-red-600 font-semibold hover:underline flex items-center gap-2">
        <ArrowLeft className="w-4 h-4" /> Back to Services
      </Link>
    </div>
  );

  // Build full images array
  const rawImages = service.images?.length > 0
    ? service.images
    : service.image ? [service.image] : [];
  const allImages = rawImages;
  const coverImage = allImages[0] || null;
  const galleryImages = allImages.slice(1);

  const openLightbox = (index) => setLightbox({ open: true, index });

  return (
    <div className="font-sans">
      {/* Lightbox */}
      {lightbox.open && allImages.length > 0 && (
        <Lightbox
          images={allImages}
          startIndex={lightbox.index}
          onClose={() => setLightbox({ open: false, index: 0 })}
        />
      )}

      {/* Breadcrumb */}
      <div className="bg-gray-900 text-white py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-gray-400 flex-wrap">
          <Link href="/" className="hover:text-red-400 transition">Home</Link>
          <span>/</span>
          <Link href="/services" className="hover:text-red-400 transition">Services</Link>
          <span>/</span>
          <span className="text-white line-clamp-1">{service.title}</span>
        </div>
      </div>

      {/* Hero */}
      {coverImage ? (
        <div
          className="relative w-full h-[45vw] min-h-[260px] max-h-[520px] overflow-hidden cursor-zoom-in group"
          onClick={() => openLightbox(0)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage}
            alt={service.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/50 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 py-6 sm:py-10 max-w-7xl mx-auto pointer-events-none">
            <span className="text-[10px] sm:text-xs font-bold text-red-400 uppercase tracking-widest">Our Services</span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mt-1 leading-tight">{service.title}</h1>
            {service.subtitle && <p className="text-red-300 font-semibold mt-1 sm:mt-2 text-sm sm:text-base">{service.subtitle}</p>}
          </div>
          {/* Image count badge */}
          {allImages.length > 1 && (
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-black/50 text-white text-xs font-bold px-2.5 py-1 rounded-full pointer-events-none flex items-center gap-1">
              <ZoomIn className="w-3 h-3" /> {allImages.length} photos
            </div>
          )}
        </div>
      ) : (
        <div className="bg-gray-900 py-12 sm:py-16 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Our Services</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">{service.title}</h1>
            {service.subtitle && <p className="text-red-400 font-semibold mt-2">{service.subtitle}</p>}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">

          {/* ── Main Content ── */}
          <div className="lg:col-span-2 space-y-6 sm:space-y-8">

            {service.description && (
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {service.description}
              </p>
            )}

            {/* Key Highlights */}
            {service.features?.length > 0 && (
              <div className="bg-gray-50 rounded-2xl p-5 sm:p-6 border border-gray-100">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-red-600 rounded-full inline-block" />
                  Key Highlights
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {service.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Gallery — all images shown */}
            {allImages.length > 0 && (
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-red-600 rounded-full inline-block" />
                  {allImages.length > 1 ? `Photos (${allImages.length})` : "Photo"}
                </h2>

                {/* First image — full width featured */}
                <div
                  className="w-full rounded-2xl overflow-hidden mb-3 cursor-zoom-in group relative"
                  style={{ aspectRatio: "16/7" }}
                  onClick={() => openLightbox(0)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={allImages[0]}
                    alt={`${service.title} 1`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                  </div>
                </div>

                {/* Rest of images in grid */}
                {allImages.length > 1 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                    {allImages.slice(1).map((img, i) => (
                      <button
                        key={i}
                        className="relative rounded-xl overflow-hidden bg-gray-100 group cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        style={{ aspectRatio: "4/3" }}
                        onClick={() => openLightbox(i + 1)}
                        aria-label={`View image ${i + 2}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={`${service.title} ${i + 2}`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <ZoomIn className="w-6 h-6 sm:w-8 sm:h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                  <ZoomIn className="w-3 h-3" /> Click any photo to view full size
                </p>
              </div>
            )}

            <Link href="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-red-600 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to all services
            </Link>
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-4 sm:space-y-6">
            {/* Book CTA */}
            <div className="bg-red-600 rounded-2xl p-5 sm:p-6 text-white shadow-lg">
              <h3 className="text-base sm:text-lg font-bold mb-2">Book This Service</h3>
              <p className="text-red-100 text-xs sm:text-sm leading-relaxed mb-4 sm:mb-5">
                Get a free quote for {service.title}. Our team responds within 24 hours.
              </p>
              <Link
                href="/contact"
                className="block text-center bg-white text-red-600 font-bold py-2.5 sm:py-3 px-6 rounded-xl hover:bg-red-50 transition-colors text-sm"
              >
                Get a Free Quote →
              </Link>
            </div>

            {/* Quick Contact */}
            <div className="bg-gray-50 rounded-2xl p-5 sm:p-6 border border-gray-100 space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-wide">Quick Contact</h3>
              <a href="tel:+919876543210" className="flex items-center gap-3 text-xs sm:text-sm text-gray-600 hover:text-red-600 transition-colors">
                <Phone className="w-4 h-4 text-red-600 flex-shrink-0" /> +91 98765 43210
              </a>
              <a href="mailto:info@aspcranes.com" className="flex items-center gap-3 text-xs sm:text-sm text-gray-600 hover:text-red-600 transition-colors">
                <Mail className="w-4 h-4 text-red-600 flex-shrink-0" /> info@aspcranes.com
              </a>
            </div>

            {/* Other Services */}
            {related.length > 0 && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-sm">
                <h3 className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-wide mb-4">Other Services</h3>
                <div className="space-y-3">
                  {related.map((s) => {
                    const img = s.images?.[0] || s.image || null;
                    return (
                      <Link key={s._id} href={`/services/${s.slug}`} className="flex items-center gap-3 group">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          {img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={img}
                              alt={s.title}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.currentTarget.style.display = "none"; }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <HardHat className="w-5 h-5 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-gray-800 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug">
                            {s.title}
                          </p>
                          {s.subtitle && (
                            <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{s.subtitle}</p>
                          )}
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-red-600 flex-shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Contact />
    </div>
  );
}
