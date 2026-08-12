"use client";

import React, { useState, useEffect } from "react";
import { HardHat, Ruler, Construction, Loader2, Star, ArrowRight, Wind, Cog, Anchor, Wrench } from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

const getIcon = (title = "") => {
  const t = title.toLowerCase();
  const cls = "w-5 h-5 text-red-600";
  if (t.includes("wind") || t.includes("turbine")) return <Wind className={cls} />;
  if (t.includes("shift") || t.includes("load") || t.includes("crane")) return <Construction className={cls} />;
  if (t.includes("winch") || t.includes("handl")) return <Anchor className={cls} />;
  if (t.includes("jack") || t.includes("level")) return <Cog className={cls} />;
  if (t.includes("maintenance") || t.includes("repair")) return <Wrench className={cls} />;
  return <HardHat className={cls} />;
};

// Renders image with fallback — avoids next/image 404 for backend images
function ServiceImage({ src, alt, className }) {
  const [errored, setErrored] = useState(false);
  if (!src || errored) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-50 to-gray-100">
        <HardHat className="w-16 h-16 text-red-200" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setErrored(true)}
      loading="lazy"
    />
  );
}

function ServiceCard({ service }) {
  const isWindTurbine = service.slug?.includes("wind") || service.title?.toLowerCase().includes("wind");
  const windFallback = "https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?w=800&auto=format&fit=crop";
  const coverImage = service.images?.[0] || service.image || (isWindTurbine ? windFallback : null);

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex flex-col h-full bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden"
    >
      {/* Cover image */}
      <div className="relative w-full h-52 overflow-hidden flex-shrink-0 bg-gray-100">
        <ServiceImage
          src={coverImage}
          alt={service.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Featured badge */}
        {service.isFeatured && (
          <span className="absolute top-3 left-3 flex items-center gap-1 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg">
            <Star className="w-3 h-3 fill-white" /> Featured
          </span>
        )}

        {/* Hover zoom hint */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            View Details <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>

      {/* Card footer */}
      <div className="flex items-start gap-3 p-5 flex-1">
        <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-red-600 group-hover:border-red-600 transition-colors duration-300">
          <span className="group-hover:[&_svg]:text-white transition-colors duration-300">
            {getIcon(service.title)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-gray-900 leading-snug group-hover:text-red-600 transition-colors duration-200 line-clamp-2">
            {service.title}
          </h3>
          {service.subtitle && (
            <p className="text-xs text-red-600 font-medium mt-1 line-clamp-1 opacity-80">
              {service.subtitle}
            </p>
          )}
          {service.description && !service.subtitle && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
              {service.description}
            </p>
          )}
        </div>
        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-red-600 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
      </div>
    </Link>
  );
}

export default function GeneralConstruction() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch("/services")
      .then((r) => {
        if (r.success) setServices(r.data);
        else throw new Error("Failed to load services");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3">
        <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        <span className="text-sm text-gray-400 font-medium">Loading services...</span>
      </div>
    );

  if (error)
    return (
      <div className="text-center py-16 px-6">
        <HardHat className="w-12 h-12 text-red-200 mx-auto mb-3" />
        <p className="text-red-600 font-medium text-sm">Error loading services: {error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 text-xs text-gray-500 underline hover:text-red-600"
        >
          Try again
        </button>
      </div>
    );

  return (
    <section className="py-16 px-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="mb-12">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-8 h-px bg-red-600 block" />
          <span className="text-xs font-bold text-red-600 uppercase tracking-widest">
            What We Offer
          </span>
        </div>
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          The services we provide
        </h2>
        <p className="text-gray-500 leading-relaxed max-w-2xl text-sm md:text-base">
          We deliver heavy industrial setups, equipment alignments, and field
          maintenance with over 7 years of specialized expertise.
        </p>
      </div>

      {/* Service count badge */}
      {services.length > 0 && (
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 bg-red-50 border border-red-100 text-red-600 text-xs font-bold px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {services.length} Active Service{services.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Grid */}
      {services.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <HardHat className="w-16 h-16 mx-auto mb-4 text-gray-200" />
          <p className="font-medium">No services available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {services.map((service, i) => (
            <ServiceCard key={service._id} service={service} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
