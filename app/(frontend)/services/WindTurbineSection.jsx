"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Wind, CheckCircle, ArrowRight } from "lucide-react";

const WIND_CAPABILITIES = [
  "Nacelle, Hub & Blade Lifting — up to 350 MT capacity",
  "Tower Section Erection with precision stacking",
  "Port-to-Site Component Logistics & Unloading",
  "Crawler Cranes & Telescopic Cranes for all terrain",
  "Certified Wind Energy Operators (IEC & OSHA trained)",
  "Full O&M Crane Support throughout project lifecycle",
];

const WIND_FALLBACK = "https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?w=900&auto=format&fit=crop";

export default function WindTurbineSection() {
  const [service, setService] = useState(null);

  useEffect(() => {
    apiFetch("/services")
      .then((r) => {
        if (r.success && Array.isArray(r.data)) {
          const wind = r.data.find(
            (s) => s.title?.toLowerCase().includes("wind") || s.slug?.includes("wind")
          );
          if (wind) setService(wind);
        }
      })
      .catch(() => {});
  }, []);

  const slug = service?.slug || "wind-turbine-installation-logistics";
  const features = service?.features?.length > 0 ? service.features : WIND_CAPABILITIES;
  const description = service?.description ||
    "ASP Cranes delivers end-to-end crane and logistics solutions for wind turbine installations across India — from component receipt at port to final tower-top placement.";
  const imgSrc = service?.images?.[0] || service?.image || WIND_FALLBACK;

  return (
    <section className="py-14 sm:py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Background dot pattern */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`, backgroundSize: "40px 40px" }}
      />
      {/* Red glow */}
      <div className="absolute top-0 right-1/3 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(220,38,38,0.15) 0%, transparent 70%)", filter: "blur(80px)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex items-center gap-2 mb-4 sm:mb-6">
          <div className="w-8 h-px bg-red-500" />
          <span className="text-red-500 text-xs font-bold uppercase tracking-widest">Renewable Energy</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-14 items-center">
          {/* LEFT */}
          <div>
            <div className="flex items-start sm:items-center gap-3 mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-red-600/20 border border-red-600/30 flex items-center justify-center flex-shrink-0">
                <Wind className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight">
                Wind Turbine <span className="text-red-500">Installation</span> &amp; Logistics
              </h2>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6 sm:mb-8 max-w-xl">
              {description.split("\n")[0]}
            </p>

            <ul className="space-y-2.5 sm:space-y-3 mb-8 sm:mb-10">
              {features.slice(0, 6).map((feat, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-300 text-xs sm:text-sm">{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              href={`/services/${slug}`}
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-5 sm:px-7 py-3 sm:py-3.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/30"
            >
              Explore Wind Energy Solutions
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* RIGHT — Image */}
          <div className="relative mt-6 lg:mt-0">
            <Link href={`/services/${slug}`} className="block">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="relative w-full" style={{ paddingBottom: "62.5%" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt="Wind Turbine Installation by ASP Cranes"
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = WIND_FALLBACK; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                </div>

                {/* Stats overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 grid grid-cols-3 gap-2 sm:gap-4">
                  {[
                    { value: "350 MT", label: "Max Lift" },
                    { value: "Pan India", label: "Coverage" },
                    { value: "24 / 7", label: "Support" },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <p className="text-white text-base sm:text-xl font-black">{s.value}</p>
                      <p className="text-slate-400 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Link>

            <div className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 bg-red-600 text-white text-xs font-bold px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-lg shadow-red-600/40">
              New Service
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
