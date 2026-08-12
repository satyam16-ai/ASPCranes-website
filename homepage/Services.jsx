"use client";
import Button1 from "@/ui/buttons/Button1";
import Link from "next/link";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import lift from "@/public/homepage/lift.png";
import { apiFetch } from "@/lib/api";
import { HardHat, ArrowRight } from "lucide-react";

const fallbackImages = [
  "https://images.unsplash.com/photo-1590650046871-92c887180603?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?q=80&w=800&auto=format&fit=crop",
];

function ServiceCard({ service, index }) {
  const [imgErr, setImgErr] = useState(false);
  const imgSrc = service.images?.[0] || service.image || null;
  const showImg = imgSrc && !imgErr;
  const fallback = fallbackImages[index % fallbackImages.length];

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col cursor-pointer"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gray-100 flex-shrink-0">
        {showImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgSrc}
            alt={service.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={() => setImgErr(true)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fallback}
            alt={service.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow flex items-center gap-1.5">
            View Details <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 line-clamp-1 group-hover:text-red-600 transition-colors">
          {service.title}
        </h3>
        <p className="text-gray-500 text-sm flex-grow line-clamp-3 leading-relaxed">
          {service.description || service.subtitle || ""}
        </p>
        <div className="mt-4 flex items-center gap-1.5 text-red-600 text-xs font-bold group-hover:gap-2.5 transition-all">
          Learn More <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch("/services")
      .then((r) => {
        const active = (r.data || []).filter((s) => s.isActive !== false);
        setServices(active);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <section className="w-full py-24 flex items-center justify-center">
      <div className="text-base font-semibold text-gray-400 animate-pulse">Loading Services...</div>
    </section>
  );

  if (error) return (
    <section className="w-full py-24 flex items-center justify-center">
      <div className="text-base font-semibold text-red-500">Error: {error}</div>
    </section>
  );

  return (
    <section className="w-full py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-10">
          <div>
            <p className="text-sm sm:text-base inline-flex font-bold text-red-500 gap-2 border-b tracking-widest mb-3">
              <Image src={lift} alt="" width={24} height={24} priority />
              <span>OUR SERVICES</span>
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
              Reliable Solutions for Heavy &amp; <br className="hidden sm:block" /> Industrial Operations
            </h2>
          </div>
          <Button1 button1={"See More"} link="/services" />
        </div>

        {/* Grid */}
        {services.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <HardHat className="w-12 h-12 mx-auto mb-3 text-gray-200" />
            <p>No services available yet.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <ServiceCard key={service._id} service={service} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
