"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2, ArrowLeft, Phone, Mail, ArrowRight,
  Loader2, HardHat, X, ZoomIn, ChevronLeft, ChevronRight,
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
      <button className="absolute top-3 right-3 sm:top-5 sm:right-5 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 z-20 transition-colors"
        onClick={(e) => { e.stopPropagation(); onClose(); }}>
        <X className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
      {images.length > 1 && (
        <span className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs sm:text-sm font-semibold px-3 py-1 rounded-full z-20">
          {current + 1} / {images.length}
        </span>
      )}
      {images.length > 1 && (
        <button className="absolute left-2 sm:left-5 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 sm:p-3 z-20 transition-colors"
          onClick={(e) => { e.stopPropagation(); prev(); }}>
          <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7" />
        </button>
      )}
      <div className="flex items-center justify-center w-full h-full px-12 sm:px-20 py-16 sm:py-20" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[current]} alt={`Image ${current + 1}`} className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl select-none" draggable={false} />
      </div>
      {images.length > 1 && (
        <button className="absolute right-2 sm:right-5 bg-white/20 hover:bg-white/30 text-white rounded-full p-2.5 sm:p-3 z-20 transition-colors"
          onClick={(e) => { e.stopPropagation(); next(); }}>
          <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7" />
        </button>
      )}
      {images.length > 1 && (
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 flex-wrap justify-center px-4 z-20 max-w-[90vw]">
          {images.map((img, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={`w-10 h-7 sm:w-14 sm:h-9 rounded overflow-hidden border-2 flex-shrink-0 transition-all ${i === current ? "border-red-500 opacity-100 scale-110" : "border-white/20 opacity-50 hover:opacity-80"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── constants (same as AboutCranes) ─────────────────────────────────────────
const typeOfWorkOptions = ["General Construction", "Erection (Tower)", "Loading/Unloading", "Material Handling", "Concrete Pouring", "Other"];
const durationOptions   = ["1-7 Days", "1 Month", "2 Months", "3 Months", "4-6 Months", "6+ Months (Long Term)"];

// ─── Quote Modal — identical to our-cranes modal ──────────────────────────────
function QuoteModal({ serviceName, onClose }) {
  const [showMore, setShowMore]       = useState(false);
  const [quoteStatus, setQuoteStatus] = useState("idle"); // idle | submitting | success | error
  const [quoteError, setQuoteError]   = useState("");
  const [formData, setFormData] = useState({
    companyName:   "",
    contactPerson: "",
    contactNumber: "",
    designation:   "",
    typeOfWork:    "",
    location:      "",
    startDate:     "",
    noOfShifts:    "1",
    shiftHours:    "8hrs",
    duration:      "",
    modelType:     "",
    reqCapacity:   "",
    loadWeight:    "",
    reqRadius:     "",
    maxHeight:     "",
  });

  // Lock scroll + Escape to close
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setQuoteStatus("submitting");
    setQuoteError("");

    const lines = [
      `Quote request for service: ${serviceName}`,
      `Company: ${formData.companyName}`,
      `Designation: ${formData.designation || "-"}`,
      formData.typeOfWork  && `Type of Work: ${formData.typeOfWork}`,
      formData.location    && `Project Location: ${formData.location}`,
      formData.startDate   && `Start Date: ${formData.startDate}`,
      `Shifts: ${formData.noOfShifts} x ${formData.shiftHours}`,
      formData.duration    && `Rental Duration: ${formData.duration}`,
      formData.modelType   && `Model/Type Preference: ${formData.modelType}`,
      formData.reqCapacity && `Required Capacity: ${formData.reqCapacity} MT`,
      formData.loadWeight  && `Max Load Weight: ${formData.loadWeight} MT`,
      formData.reqRadius   && `Working Radius: ${formData.reqRadius} m`,
      formData.maxHeight   && `Max Lifting Height: ${formData.maxHeight} m`,
    ].filter(Boolean);

    try {
      const res = await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify({
          name:    formData.contactPerson,
          email:   formData.companyName
            ? `${formData.companyName.replace(/\s+/g, ".").toLowerCase()}@quote-request.local`
            : "quote@quote-request.local",
          phone:   formData.contactNumber,
          inquiry: `Service Quote: ${serviceName}`,
          message: lines.join("\n"),
        }),
      });
      if (res.success) setQuoteStatus("success");
      else { setQuoteStatus("error"); setQuoteError(res.message || "Submission failed."); }
    } catch (err) {
      setQuoteStatus("error");
      setQuoteError(err.message || "Something went wrong. Please try again or call us directly.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center bg-white sticky top-0 z-20">
          <div>
            <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Request Quote</h3>
            <p className="text-sm text-red-600 font-bold">{serviceName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 text-gray-500 hover:bg-red-500 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success state */}
        {quoteStatus === "success" ? (
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-3xl">✓</div>
            <h4 className="text-xl font-black text-gray-900">Quote Request Sent!</h4>
            <p className="text-gray-500 text-sm max-w-sm">
              Thanks — our team will review your requirements for <strong>{serviceName}</strong> and get back to you shortly.
            </p>
            <button
              onClick={onClose}
              className="mt-2 bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 rounded-lg transition"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable form body */}
            <div className="overflow-y-auto flex-1 p-6 lg:p-8">
              <form id="service-quote-form" onSubmit={handleSubmit} className="space-y-6">

                {/* Company Information */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-2">Company Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Company Name *</label>
                      <input type="text" name="companyName" onChange={handleInputChange} required
                        className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 bg-gray-50/50 transition"
                        placeholder="e.g. ABC Construction" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Contact Person *</label>
                      <input type="text" name="contactPerson" onChange={handleInputChange} required
                        className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 bg-gray-50/50 transition"
                        placeholder="John Doe" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Contact Number *</label>
                      <input type="tel" name="contactNumber" onChange={handleInputChange} required
                        className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 bg-gray-50/50 transition"
                        placeholder="+91 00000 00000" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Designation</label>
                      <input type="text" name="designation" onChange={handleInputChange}
                        className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 bg-gray-50/50 transition"
                        placeholder="Project Manager" />
                    </div>
                  </div>
                </div>

                {/* Expandable technical details */}
                {!showMore ? (
                  <button
                    type="button"
                    onClick={() => setShowMore(true)}
                    className="group w-full py-4 border-2 border-dashed border-red-500 text-red-600 hover:border-gray-300 hover:text-gray-500 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <span className="text-xl group-hover:rotate-90 transition-transform">+</span>
                    Add Technical &amp; Site Details (Recommended)
                  </button>
                ) : (
                  <div className="space-y-6">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-2">Site &amp; Machine Specs</h4>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700">Specific Model / Type Preference</label>
                      <input type="text" name="modelType" onChange={handleInputChange}
                        className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 bg-gray-50/50 transition"
                        placeholder="e.g. Scissor Lift, Boom Lift, Cherry Picker" />
                    </div>

                    <div className="bg-red-50/50 p-5 rounded-2xl border border-red-100">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-red-600 uppercase">Req. Capacity (MT)</label>
                          <input type="text" name="reqCapacity" onChange={handleInputChange}
                            className="w-full border-2 border-white p-2.5 rounded-lg shadow-sm outline-none focus:border-red-400"
                            placeholder="e.g. 50" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-blue-600 uppercase">Max Load Weight (MT)</label>
                          <input type="text" name="loadWeight" onChange={handleInputChange}
                            className="w-full border-2 border-white p-2.5 rounded-lg shadow-sm outline-none focus:border-blue-400"
                            placeholder="e.g. 40" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-600 uppercase">Working Radius (Mtr)</label>
                          <input type="text" name="reqRadius" onChange={handleInputChange}
                            className="w-full border-2 border-white p-2.5 rounded-lg shadow-sm outline-none focus:border-gray-400"
                            placeholder="e.g. 30" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-600 uppercase">Max Lifting Height (Mtr)</label>
                          <input type="text" name="maxHeight" onChange={handleInputChange}
                            className="w-full border-2 border-white p-2.5 rounded-lg shadow-sm outline-none focus:border-gray-400"
                            placeholder="e.g. 60" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">Work Environment</label>
                        <select name="typeOfWork" onChange={handleInputChange}
                          className="w-full border-2 border-gray-100 p-3 rounded-xl bg-white outline-none focus:border-red-500 transition">
                          <option value="">Select Work Type</option>
                          {typeOfWorkOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">Project Location</label>
                        <input type="text" name="location" onChange={handleInputChange}
                          className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 transition"
                          placeholder="City / Site Address" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">Start Date</label>
                        <input type="date" name="startDate" onChange={handleInputChange}
                          className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 transition" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">Rental Duration</label>
                        <select name="duration" onChange={handleInputChange}
                          className="w-full border-2 border-gray-100 p-3 rounded-xl bg-white outline-none focus:border-red-500 transition">
                          <option value="">Select Duration</option>
                          {durationOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">No. of Shifts</label>
                        <input type="number" name="noOfShifts" onChange={handleInputChange} defaultValue="1" min="1"
                          className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 transition" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">Shift Duration</label>
                        <input type="text" name="shiftHours" onChange={handleInputChange} placeholder="e.g. 8hrs or 12hrs"
                          className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-red-500 transition" />
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Sticky footer submit */}
            <div className="p-6 border-t bg-white z-30">
              {quoteStatus === "error" && (
                <p className="text-red-600 text-sm font-semibold mb-3">{quoteError}</p>
              )}
              <button
                type="submit"
                form="service-quote-form"
                disabled={quoteStatus === "submitting"}
                className="w-full bg-red-600 hover:bg-gray-900 text-white font-black py-4 rounded-lg transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
              >
                {quoteStatus === "submitting" ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                ) : (
                  <>Submit Quote Request <span className="text-lg">→</span></>
                )}
              </button>
            </div>
          </>
        )}
      </div>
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
  const [quoteModal, setQuoteModal] = useState(false);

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

  const rawImages = service.images?.length > 0 ? service.images : service.image ? [service.image] : [];
  const allImages = rawImages;
  const coverImage = allImages[0] || null;

  return (
    <div className="font-sans">
      {/* Lightbox */}
      {lightbox.open && allImages.length > 0 && (
        <Lightbox images={allImages} startIndex={lightbox.index} onClose={() => setLightbox({ open: false, index: 0 })} />
      )}

      {/* Quote Modal */}
      {quoteModal && (
        <QuoteModal serviceName={service.title} onClose={() => setQuoteModal(false)} />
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
        <div className="relative w-full h-[45vw] min-h-[260px] max-h-[520px] overflow-hidden cursor-zoom-in group"
          onClick={() => setLightbox({ open: true, index: 0 })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverImage} alt={service.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/50 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 py-6 sm:py-10 max-w-7xl mx-auto pointer-events-none">
            <span className="text-[10px] sm:text-xs font-bold text-red-400 uppercase tracking-widest">Our Services</span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mt-1 leading-tight">{service.title}</h1>
            {service.subtitle && <p className="text-red-300 font-semibold mt-1 sm:mt-2 text-sm sm:text-base">{service.subtitle}</p>}
          </div>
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
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">{service.description}</p>
            )}

            {service.features?.length > 0 && (
              <div className="bg-gray-50 rounded-2xl p-5 sm:p-6 border border-gray-100">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-red-600 rounded-full inline-block" /> Key Highlights
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {service.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />{f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Gallery */}
            {allImages.length > 0 && (
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-red-600 rounded-full inline-block" />
                  {allImages.length > 1 ? `Photos (${allImages.length})` : "Photo"}
                </h2>
                <div className="w-full rounded-2xl overflow-hidden mb-3 cursor-zoom-in group relative" style={{ aspectRatio: "16/7" }}
                  onClick={() => setLightbox({ open: true, index: 0 })}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={allImages[0]} alt={`${service.title} 1`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                  </div>
                </div>
                {allImages.length > 1 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                    {allImages.slice(1).map((img, i) => (
                      <button key={i} className="relative rounded-xl overflow-hidden bg-gray-100 group cursor-zoom-in focus:outline-none"
                        style={{ aspectRatio: "4/3" }} onClick={() => setLightbox({ open: true, index: i + 1 })}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img} alt={`${service.title} ${i + 2}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }} />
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
              <button
                onClick={() => setQuoteModal(true)}
                className="w-full text-center bg-white text-red-600 font-bold py-2.5 sm:py-3 px-6 rounded-xl hover:bg-red-50 transition-colors text-sm"
              >
                Get a Free Quote →
              </button>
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
                            <img src={img} alt={s.title} className="w-full h-full object-cover"
                              onError={(e) => { e.currentTarget.style.display = "none"; }} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <HardHat className="w-5 h-5 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-gray-800 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug">{s.title}</p>
                          {s.subtitle && <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{s.subtitle}</p>}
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
