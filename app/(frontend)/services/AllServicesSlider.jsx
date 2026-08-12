"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { HardHat, ChevronLeft, ChevronRight, ArrowRight, Loader2, Star, Construction, Wind, Cog, Anchor, Wrench } from "lucide-react";

const getIcon = (title = "") => {
  const t = title.toLowerCase();
  const cls = "w-5 h-5 text-red-500";
  if (t.includes("wind") || t.includes("turbine")) return <Wind className={cls} />;
  if (t.includes("crane") || t.includes("load") || t.includes("shift")) return <Construction className={cls} />;
  if (t.includes("winch") || t.includes("handl")) return <Anchor className={cls} />;
  if (t.includes("jack") || t.includes("level")) return <Cog className={cls} />;
  if (t.includes("maintenance") || t.includes("repair")) return <Wrench className={cls} />;
  return <HardHat className={cls} />;
};

function SlideCard({ service }) {
  const img = service.images?.[0] || service.image || null;

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex-shrink-0 w-64 sm:w-72 flex flex-col rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative w-full h-44 bg-gray-100 overflow-hidden flex-shrink-0">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={service.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-50 to-gray-100">
            <HardHat className="w-12 h-12 text-red-200" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

        {service.isFeatured && (
          <span className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            <Star className="w-2.5 h-2.5 fill-white" /> Featured
          </span>
        )}

        {/* Multiple images indicator */}
        {(service.images?.length > 1) && (
          <span className="absolute top-2.5 right-2.5 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            +{service.images.length - 1} more
          </span>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            View <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex items-start gap-3 flex-1">
        <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center flex-shrink-0 group-hover:bg-red-600 group-hover:border-red-600 transition-colors duration-300">
          <span className="group-hover:[&_svg]:!text-white transition-colors">{getIcon(service.title)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-gray-900 leading-snug group-hover:text-red-600 transition-colors line-clamp-2">
            {service.title}
          </h3>
          {service.subtitle && (
            <p className="text-xs text-red-500 font-medium mt-0.5 line-clamp-1 opacity-80">{service.subtitle}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function AllServicesSlider() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const sliderRef = useRef(null);

  useEffect(() => {
    apiFetch("/services")
      .then((r) => { if (r.success) setServices(r.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const scroll = (dir) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = sliderRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 10);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  useEffect(() => {
    const el = sliderRef.current;
    if (el) { el.addEventListener("scroll", onScroll); onScroll(); }
    return () => { if (el) el.removeEventListener("scroll", onScroll); };
  }, [services]);

  if (loading) return (
    <div className="flex justify-center items-center h-40">
      <Loader2 className="w-7 h-7 text-red-600 animate-spin" />
    </div>
  );

  if (!services.length) return null;

  return (
    <section className="py-10 sm:py-14 bg-gray-50 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header row */}
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-6 h-px bg-red-600 block" />
              <span className="text-xs font-bold text-red-600 uppercase tracking-widest">All Services</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Explore Our Full Range</h2>
          </div>

          {/* Arrow controls */}
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => scroll("left")}
              disabled={!canLeft}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-red-600 hover:text-white hover:border-red-600 disabled:opacity-30 transition-all"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canRight}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-red-600 hover:text-white hover:border-red-600 disabled:opacity-30 transition-all"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Slider */}
        <div
          ref={sliderRef}
          className="flex gap-4 overflow-x-auto pb-4 scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {services.map((service) => (
            <SlideCard key={service._id} service={service} />
          ))}
        </div>

        {/* Scroll hint dots */}
        <div className="flex justify-center gap-1.5 mt-4">
          {services.map((_, i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-gray-300"
            />
          ))}
        </div>

        {/* View all link */}
        <div className="text-center mt-6">
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {services.length} services available — scroll to explore all
          </span>
        </div>
      </div>
    </section>
  );
}
