'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  Truck, Package, Star, CheckCircle, Clock, Shield, Leaf,
  ChevronDown, ChevronUp, ArrowRight, ArrowLeft, Phone, Mail, MapPin, Send
} from 'lucide-react';

// ─── Data ─────────────────────────────────────────────────────────────────────

const steps = [
  {
    num: '01',
    title: 'Schedule Pickup',
    desc: 'Choose a time that works for you online in seconds.',
    image: '/step1.jpg',
  },
  {
    num: '02',
    title: 'We Collect Clothes',
    desc: 'Our team collects your clothes right from your home.',
    image: '/step2.jpg',
  },
  {
    num: '03',
    title: 'Professional Clean',
    desc: 'Expert care and deep clean for every fabric.',
    image: '/step3.jpg',
  },
  {
    num: '04',
    title: 'Fresh Delivery',
    desc: 'Clean clothes returned to you fresh and pressed.',
    image: '/hero_professional.jpg',
  },
];

const expertiseServices = [
  {
    title: 'Dry Cleaning',
    desc: 'Professional dry cleaning for suits, dresses, and delicate coats.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8L12 2z" />
        <circle cx="6" cy="19" r="1.5" fill="#6052ff" />
      </svg>
    ),
  },
  {
    title: 'Delicate Fabrics',
    desc: 'Gentle care for silk, wool, cashmere, and fine linen fabrics.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10a2 2 0 002 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z" />
      </svg>
    ),
  },
  {
    title: 'Steam Pressing',
    desc: 'Wrinkle-free finishing for all garments, ready to wear.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5a4.5 4.5 0 014.5 4.5c0 3-4.5 6.5-4.5 6.5S7.5 10 7.5 7A4.5 4.5 0 0112 2.5z" />
        <path d="M5 19.5c0-1.5 3.1-2.5 7-2.5s7 1 7 2.5" />
      </svg>
    ),
  },
  {
    title: 'Stain Removal',
    desc: 'Tough stains gone gently with expert spot-treatment cleaning.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z" />
        <circle cx="10" cy="14" r="1.5" fill="#6052ff" />
      </svg>
    ),
  },
];

const whyUs = [
  {
    title: 'Doorstep Pickup',
    desc: 'We pick up and deliver clothes right from your door.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
        <rect x="9" y="11" width="14" height="10" rx="2" />
        <path d="M12 11v10M9 14h14" />
      </svg>
    ),
  },
  {
    title: 'Professional Care',
    desc: 'We clean every garment carefully using dry cleaning.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'On-Time Service',
    desc: 'Reliable pickup and delivery with guaranteed timing.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: 'Safe & Eco-Friendly',
    desc: 'We use safe, eco-friendly cleaning for your garments.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#6052ff]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.1 2 8 0 5.5-4.5 10-10 10z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
];

const stats = [
  { value: '10K+', label: 'Happy Clients' },
  { value: '50K+', label: 'Orders Completed' },
  { value: '4.9★', label: 'Average Rating' },
  { value: '48hr', label: 'Max Turnaround' },
];

const clientFeedbacks = [
  {
    title: 'Spotless & Hassle-Free',
    text: '"GoClean picked up my clothes right from my doorstep and returned them perfectly clean, fresh, and neatly packed. The entire process was smooth. Absolutely love it!"',
    name: 'Sarah M.',
    location: 'New York',
    avatar: '/step1.jpg',
  },
  {
    title: 'Always On-Time & Reliable',
    text: '"As a busy professional, I never have time for laundry. GoClean handles all my shirts and suits with dry cleaning precision. Highly recommended!"',
    name: 'James K.',
    location: 'Brooklyn, NY',
    avatar: '/step2.jpg',
  },
  {
    title: 'Incredible Quality & Care',
    text: '"My delicate silk dresses came back looking brand new! The customer service is outstanding and the doorstep pickup makes it so convenient."',
    name: 'Aisha R.',
    location: 'Manhattan, NY',
    avatar: '/step3.jpg',
  },
];

const faqs = [
  { q: 'What areas do you service?', a: 'We currently serve the greater metropolitan area with plans to expand. Enter your zip code on our booking page to check availability.' },
  { q: 'How long does the process take?', a: 'Standard service is 48 hours. We also offer 24-hour express and same-day options for urgent needs.' },
  { q: 'What happens if something is damaged?', a: 'We carry full insurance on all garments. In the rare event of damage, we will compensate you for the fair market value.' },
  { q: 'How do I pay?', a: 'We accept all major credit/debit cards, Apple Pay, and Google Pay. Payment is processed after delivery.' },
  { q: 'Can I set recurring pickups?', a: 'Yes! You can schedule weekly or bi-weekly pickups and save up to 15% with a subscription plan.' },
];

// Avatars for social proof
const avatars = ['A', 'M', 'J', 'K'];

// Marquee ticker items
const tickerItems = Array(12).fill('Clean');

// ─── FAQ Item ─────────────────────────────────────────────────────────────────

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`rounded-2xl border transition-all duration-300 overflow-hidden bg-white ${
      open ? 'border-[#6052ff]/40 shadow-[0_6px_24px_rgba(96,82,255,0.08)]' : 'border-[#ebe7fe] hover:border-[#6052ff]/30 shadow-[0_2px_10px_rgba(0,0,0,0.02)]'
    }`}>
      <button
        className="w-full flex items-center justify-between gap-4 px-6 sm:px-7 py-5 text-left transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="font-black text-[#0f172a] text-[16px] sm:text-[17px] leading-snug">{q}</span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
          open ? 'bg-[#6052ff] text-white' : 'bg-[#e6e2fe]/70 text-[#6052ff]'
        }`}>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>
      {open && (
        <div className="px-6 sm:px-7 pb-6 text-gray-500 text-[14px] leading-relaxed border-t border-[#f4f2ff] pt-4">
          {a}
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [currentFeedbackIndex, setCurrentFeedbackIndex] = useState(0);
  const [pickupFormSubmitted, setPickupFormSubmitted] = useState(false);

  return (
    <main className="bg-[#f5f4fe] min-h-screen">

      {/* ══════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════ */}
      <section className="bg-[#f5f4fe] overflow-hidden pt-8 pb-14 lg:pt-12 lg:pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">

            {/* ── Left: Content ── */}
            <div className="space-y-6">

              {/* Tag Badge */}
              <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
                <span className="text-[12.5px] font-bold text-[#6052ff] tracking-wider uppercase">
                  ALL-IN-ONE CLEANING SERVICE
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-[2.75rem] sm:text-5xl lg:text-[3.6rem] font-black text-[#0f172a] leading-[1.08] tracking-tight">
                We Pick Up Your{' '}
                <span className="text-[#6052ff]">Clothes.</span>{' '}
                You Get Them Back Clean.
              </h1>

              {/* Subtitle */}
              <p className="text-[15.5px] text-gray-500 leading-relaxed max-w-[440px]">
                Book at home pickups anytime and let us handle everything
                — from doorstep collection to professional cleaning and
                fresh delivery back to you.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/pickup"
                  className="inline-flex items-center gap-2.5 bg-[#6052ff] hover:bg-[#4f3eff] text-white font-semibold text-[15px] px-6 py-3.5 rounded-full transition-all duration-200 shadow-[0_6px_20px_rgba(96,82,255,0.35)] hover:-translate-y-px"
                >
                  {/* Package/Box icon */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white flex-shrink-0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
                    <rect x="9" y="11" width="14" height="10" rx="2" />
                    <path d="M12 11v10M9 14h14" />
                  </svg>
                  Pick Up My Clothes
                </Link>

                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-300 text-[#0f172a] font-semibold text-[15px] px-6 py-3.5 rounded-full transition-all duration-200 hover:-translate-y-px"
                >
                  Explore Services
                </Link>
              </div>

              {/* Social Proof */}
              <div className="flex items-center gap-3.5 pt-2">
                {/* Stacked Avatars with purple background */}
                <div className="flex -space-x-2">
                  {avatars.map((label) => (
                    <div
                      key={label}
                      className="w-8 h-8 rounded-full bg-[#e6e2fe] border-2 border-white flex items-center justify-center text-[#6052ff] font-bold text-[12px] shadow-sm"
                    >
                      {label}
                    </div>
                  ))}
                </div>

                {/* Stars + Rating */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-[#6052ff] text-[#6052ff]" />
                    ))}
                  </div>
                  <span className="font-bold text-[#0f172a] text-[15px]">4.5</span>
                  <span className="text-[12px] text-gray-400 ml-1">by 120+ clients</span>
                </div>
              </div>
            </div>

            {/* ── Right: Hero Image Card ── */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[420px] lg:max-w-[470px]">
                {/* Soft Pastel Lavender Rounded Card Container */}
                <div className="bg-[#dcd6fc] rounded-[32px] overflow-hidden w-full aspect-[4/4.6] relative shadow-sm">
                  <Image
                    src="/hero_professional.jpg"
                    alt="Professional laundry service woman holding clean folded clothes"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 470px"
                    className="object-cover object-top"
                    priority
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          MARQUEE TICKER BANNER
      ══════════════════════════════════════════ */}
      <div className="bg-[#0e0c28] py-6 overflow-hidden border-t border-b border-[#1c1947]">
        <div className="animate-marquee">
          {tickerItems.concat(tickerItems).map((item, i) => (
            <div key={i} className="flex items-center gap-8 px-8 flex-shrink-0">
              <span className="text-white font-black text-3xl md:text-4xl tracking-wider">{item}</span>
              <span className="text-[#6052ff] text-2xl md:text-3xl font-light">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════ */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm mb-4">
              <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
              <span className="text-[12px] font-bold text-[#6052ff] tracking-wider uppercase">
                HOW IT WORKS
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0f172a] tracking-tight">
              How Our Home <span className="text-[#6052ff] italic font-black">Pickup</span> Works
            </h2>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, title, desc, image }) => (
              <div
                key={num}
                className="bg-white rounded-[26px] border border-[#ebe7fe] p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(96,82,255,0.08)] transition-all duration-300 flex flex-col group"
              >
                {/* Image Container */}
                <div className="relative w-full aspect-[4/3] rounded-[20px] overflow-hidden mb-4 bg-[#f4f2ff]">
                  <Image
                    src={image}
                    alt={title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Step Badge (Dark Navy Circle with Number) */}
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0e0c28] text-white font-bold text-[12px] flex items-center justify-center shadow-md">
                    {num}
                  </div>
                </div>

                {/* Content */}
                <div className="px-2 pb-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[17px] font-black text-[#0f172a] mb-2 leading-snug">
                      {title}
                    </h3>
                    <p className="text-[13.5px] text-gray-500 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SERVICES / EXPERTISE
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-[#f5f4fe]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm mb-4">
              <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
              <span className="text-[12px] font-bold text-[#6052ff] tracking-wider uppercase">
                OUR EXPERTISE
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0f172a] tracking-tight">
              Professional <span className="text-[#6052ff] italic font-black">Dry Cleaning</span> Services
            </h2>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {expertiseServices.map(({ title, desc, icon }) => (
              <div
                key={title}
                className="bg-white rounded-[28px] border border-[#ebe7fe] p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(96,82,255,0.09)] transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Soft lavender squircle icon container */}
                  <div className="w-11 h-11 rounded-2xl bg-[#e6e2fe]/70 flex items-center justify-center mb-6">
                    {icon}
                  </div>

                  <h3 className="text-[18px] font-black text-[#0f172a] mb-2.5 leading-snug">
                    {title}
                  </h3>
                  <p className="text-[13.5px] text-gray-500 leading-relaxed mb-6">
                    {desc}
                  </p>
                </div>

                <div>
                  <Link
                    href="/pickup"
                    className="inline-flex items-center justify-center bg-white border border-gray-200 text-[#0f172a] hover:bg-[#6052ff] hover:text-white hover:border-[#6052ff] text-[13px] font-bold px-5 py-2 rounded-full transition-all duration-200"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Button below services to go to full Services page */}
          <div className="text-center mt-12">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 bg-[#6052ff] hover:bg-[#4f3eff] text-white font-semibold text-[15px] px-7 py-3.5 rounded-full transition-all duration-200 shadow-[0_8px_32px_rgba(96,82,255,0.25)] hover:-translate-y-0.5"
            >
              Explore All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHY GO CLEAN
      ══════════════════════════════════════════ */}
      <section id="why-choose-us" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Left Column — Image Card */}
            <div className="flex justify-center lg:justify-start">
              <div className="relative w-full max-w-[440px] lg:max-w-[460px] aspect-square rounded-[32px] overflow-hidden shadow-sm bg-[#ddd8f7]">
                <Image
                  src="/step3.jpg"
                  alt="Folded clean sweaters held carefully"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 460px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Right Column — Content */}
            <div className="space-y-6">

              {/* Tag Badge */}
              <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
                <span className="text-[12px] font-bold text-[#6052ff] tracking-wider uppercase">
                  WHY GO CLEAN
                </span>
              </div>

              {/* Heading */}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0f172a] tracking-tight leading-[1.15]">
                Why Customers <span className="text-[#6052ff] italic font-black">Choose</span> Go Clean
              </h2>

              {/* 4 Feature Row Cards */}
              <div className="space-y-3.5 pt-2">
                {whyUs.map(({ title, desc, icon }) => (
                  <div
                    key={title}
                    className="bg-white rounded-2xl border border-[#ebe7fe] p-4 sm:p-4.5 flex items-center gap-4 hover:border-[#6052ff]/40 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_6px_20px_rgba(96,82,255,0.06)] transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#e6e2fe]/70 flex items-center justify-center flex-shrink-0">
                      {icon}
                    </div>
                    <div>
                      <h3 className="text-[15.5px] font-black text-[#0f172a] mb-0.5">{title}</h3>
                      <p className="text-[13px] text-gray-500 leading-snug">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <div className="pt-3">
                <Link
                  href="/pickup"
                  className="inline-flex items-center gap-2.5 bg-[#6052ff] hover:bg-[#4f3eff] text-white font-semibold text-[15px] px-6 py-3.5 rounded-full transition-all duration-200 shadow-[0_6px_20px_rgba(96,82,255,0.3)] hover:-translate-y-px"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white flex-shrink-0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
                    <rect x="9" y="11" width="14" height="10" rx="2" />
                    <path d="M12 11v10M9 14h14" />
                  </svg>
                  Pick Up My Clothes
                </Link>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          STATS BANNER (Matching image reference)
      ══════════════════════════════════════════ */}
      <section className="bg-[#110e33] py-12 md:py-14 border-t border-b border-[#1c184d] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/10">
            
            {/* Stat 1 */}
            <div className="text-center py-6 md:py-2 px-4 group cursor-default transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-white mb-1 tracking-tight group-hover:text-[#8075ff] transition-colors">
                4.5/5
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-400 tracking-wide">
                Average Rating
              </p>
            </div>

            {/* Stat 2 */}
            <div className="text-center py-6 md:py-2 px-4 group cursor-default transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-white mb-1 tracking-tight group-hover:text-[#8075ff] transition-colors">
                120+
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-400 tracking-wide">
                Happy Clients
              </p>
            </div>

            {/* Stat 3 */}
            <div className="text-center py-6 md:py-2 px-4 group cursor-default transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-white mb-1 tracking-tight group-hover:text-[#8075ff] transition-colors">
                5000+
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-400 tracking-wide">
                Clothes Delivered
              </p>
            </div>

            {/* Stat 4 */}
            <div className="text-center py-6 md:py-2 px-4 group cursor-default transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-white mb-1 tracking-tight group-hover:text-[#8075ff] transition-colors">
                99%
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-400 tracking-wide">
                On-Time Service
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          TESTIMONIALS / WHAT CUSTOMERS SAY
      ══════════════════════════════════════════ */}
      <section id="reviews" className="py-20 bg-[#f5f4fe]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column — 5 cols */}
            <div className="lg:col-span-5 space-y-6">

              {/* Tag Badge */}
              <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
                <span className="text-[12px] font-bold text-[#6052ff] tracking-wider uppercase">
                  WHAT CUSTOMERS SAY
                </span>
              </div>

              {/* Heading */}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0f172a] tracking-tight leading-[1.15]">
                Real <span className="text-[#6052ff] italic font-black">Feedback</span> From Our Happy Clients
              </h2>

              {/* Subtitle */}
              <p className="text-[15px] text-gray-500 leading-relaxed max-w-[380px]">
                Hear from our happy customers who love our doorstep dry cleaning service.
              </p>

              {/* Carousel Arrows */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setCurrentFeedbackIndex(prev => (prev - 1 + clientFeedbacks.length) % clientFeedbacks.length)}
                  className="w-11 h-11 rounded-full bg-white border border-gray-200 hover:border-[#6052ff] text-[#0f172a] hover:text-[#6052ff] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95"
                  aria-label="Previous testimonial"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentFeedbackIndex(prev => (prev + 1) % clientFeedbacks.length)}
                  className="w-11 h-11 rounded-full bg-[#6052ff] hover:bg-[#4f3eff] text-white flex items-center justify-center transition-all duration-200 shadow-md hover:-translate-y-px active:scale-95"
                  aria-label="Next testimonial"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

            </div>

            {/* Right Column — 7 cols */}
            <div className="lg:col-span-7">
              <div className="bg-[#ede9fe] rounded-[32px] p-8 sm:p-10 relative shadow-sm border border-[#e4dcfe] transition-all duration-500 min-h-[280px] flex flex-col justify-between">

                {/* Decorative Quote Icon (Top Right) */}
                <div className="absolute top-8 right-8 text-[#b8a9fc] opacity-80 pointer-events-none select-none">
                  <svg viewBox="0 0 24 24" className="w-12 h-12 fill-current">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                </div>

                <div>
                  {/* Card Title */}
                  <h3 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-4 pr-12 leading-snug">
                    {clientFeedbacks[currentFeedbackIndex].title}
                  </h3>

                  {/* Testimonial Quote */}
                  <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8 max-w-xl">
                    {clientFeedbacks[currentFeedbackIndex].text}
                  </p>
                </div>

                {/* Author Info */}
                <div className="flex items-center gap-3.5 pt-2">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden bg-[#6052ff] flex-shrink-0 border-2 border-white shadow-sm">
                    <Image
                      src={clientFeedbacks[currentFeedbackIndex].avatar}
                      alt={clientFeedbacks[currentFeedbackIndex].name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-black text-[#0f172a] text-[15px] leading-tight">
                      {clientFeedbacks[currentFeedbackIndex].name}
                    </h4>
                    <p className="text-gray-500 text-[12.5px] mt-0.5 font-medium">
                      {clientFeedbacks[currentFeedbackIndex].location}
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SCHEDULE YOUR DRY CLEANING PICKUP
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm mb-4">
              <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
              <span className="text-[12px] font-bold text-[#6052ff] tracking-wider uppercase">
                BOOK YOUR PICKUP
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0f172a] tracking-tight">
              Schedule Your <span className="text-[#6052ff] italic font-black">Dry Cleaning</span> Pickup
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">

            {/* Left Column — Contact Info & Working Hours (5 cols) */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* Contact Info Group */}
              <div>
                <h3 className="text-lg font-black text-[#0f172a] mb-4">Contact Info</h3>
                <div className="space-y-3">

                  {/* Phone */}
                  <div className="bg-white rounded-2xl border border-[#ebe7fe] p-4 flex items-center gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    <div className="w-10 h-10 rounded-xl bg-[#e6e2fe]/70 flex items-center justify-center text-[#6052ff] flex-shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11.5px] font-medium text-gray-400">Phone</p>
                      <p className="text-[15px] font-black text-[#0f172a]">+1 234 567 890</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="bg-white rounded-2xl border border-[#ebe7fe] p-4 flex items-center gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    <div className="w-10 h-10 rounded-xl bg-[#e6e2fe]/70 flex items-center justify-center text-[#6052ff] flex-shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11.5px] font-medium text-gray-400">Email</p>
                      <p className="text-[15px] font-black text-[#0f172a]">info@goclean.com</p>
                    </div>
                  </div>

                  {/* Office Address */}
                  <div className="bg-white rounded-2xl border border-[#ebe7fe] p-4 flex items-center gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    <div className="w-10 h-10 rounded-xl bg-[#e6e2fe]/70 flex items-center justify-center text-[#6052ff] flex-shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11.5px] font-medium text-gray-400">Office Address</p>
                      <p className="text-[15px] font-black text-[#0f172a]">123 Dry Street, Clean, USA</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Working Hours Group */}
              <div>
                <h3 className="text-lg font-black text-[#0f172a] mb-4">Working Hours</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  
                  {/* Monday - Friday */}
                  <div className="bg-[#f9f8fe] rounded-2xl border border-[#ebe7fe] p-4 flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#6052ff] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[13px] font-bold text-[#0f172a]">Monday – Friday</p>
                      <p className="text-[12px] text-gray-500 mt-0.5">8:00 AM – 8:00 PM</p>
                    </div>
                  </div>

                  {/* Saturday */}
                  <div className="bg-[#f9f8fe] rounded-2xl border border-[#ebe7fe] p-4 flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#6052ff] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[13px] font-bold text-[#0f172a]">Saturday</p>
                      <p className="text-[12px] text-gray-500 mt-0.5">9:00 AM – 6:00 PM</p>
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Right Column — Form Card (7 cols) */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-[28px] border border-[#ebe7fe] p-7 sm:p-9 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
                
                {pickupFormSubmitted ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-[#e6e2fe] text-[#6052ff] flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-black text-[#0f172a] mb-2">Request Received!</h3>
                    <p className="text-gray-500 text-sm max-w-md mx-auto">
                      Thank you! We&apos;ve received your pickup request and will get back to you within a few minutes.
                    </p>
                    <button
                      onClick={() => setPickupFormSubmitted(false)}
                      className="mt-6 inline-flex items-center gap-2 bg-[#6052ff] text-white font-semibold text-xs px-5 py-2.5 rounded-full"
                    >
                      Submit Another Request
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setPickupFormSubmitted(true);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="text-xl font-black text-[#0f172a] mb-1">Request a Pickup</h3>
                      <p className="text-xs text-gray-400">We&apos;ll get back to you within a few minutes.</p>
                    </div>

                    {/* Row 1: Name + Phone */}
                    <div className="grid sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">First Name</label>
                        <input
                          type="text"
                          placeholder="John"
                          required
                          className="w-full px-4 py-3 rounded-xl bg-[#f9f8fe] border border-gray-100 text-[#0f172a] placeholder-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6052ff]/30 focus:bg-white transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Contact Number</label>
                        <input
                          type="tel"
                          placeholder="+1 234 567 890"
                          required
                          className="w-full px-4 py-3 rounded-xl bg-[#f9f8fe] border border-gray-100 text-[#0f172a] placeholder-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6052ff]/30 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    {/* Row 2: Email + Service Type */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Contact Email</label>
                        <input
                          type="email"
                          placeholder="john@email.com"
                          required
                          className="w-full px-4 py-3 rounded-xl bg-[#f9f8fe] border border-gray-100 text-[#0f172a] placeholder-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6052ff]/30 focus:bg-white transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Service Type</label>
                        <select
                          required
                          defaultValue=""
                          className="w-full px-4 py-3 rounded-xl bg-[#f9f8fe] border border-gray-100 text-[#0f172a] text-sm focus:outline-none focus:ring-2 focus:ring-[#6052ff]/30 focus:bg-white transition-all appearance-none cursor-pointer"
                        >
                          <option value="" disabled>Select service</option>
                          <option value="dry-cleaning">Dry Cleaning</option>
                          <option value="wash-fold">Wash & Fold</option>
                          <option value="steam-pressing">Steam Pressing</option>
                          <option value="stain-removal">Stain Removal</option>
                        </select>
                      </div>
                    </div>

                    {/* Row 3: Pickup Address */}
                    <div>
                      <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Pickup Address</label>
                      <input
                        type="text"
                        placeholder="123 Dry Street, Clean, USA"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-[#f9f8fe] border border-gray-100 text-[#0f172a] placeholder-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6052ff]/30 focus:bg-white transition-all"
                      />
                    </div>

                    {/* Row 4: Additional Notes */}
                    <div>
                      <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Additional Notes</label>
                      <textarea
                        rows={3}
                        placeholder="Anything we should know?"
                        className="w-full px-4 py-3 rounded-xl bg-[#f9f8fe] border border-gray-100 text-[#0f172a] placeholder-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6052ff]/30 focus:bg-white transition-all resize-none"
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#6052ff] hover:bg-[#4f3eff] text-white font-bold text-[14.5px] py-3.5 rounded-full transition-all duration-200 shadow-[0_6px_20px_rgba(96,82,255,0.3)] hover:-translate-y-px active:scale-[0.99]"
                      >
                        <Send className="w-4 h-4 rotate-45" />
                        Schedule Pickup
                      </button>
                    </div>

                    {/* Privacy Note */}
                    <p className="text-[11.5px] text-gray-400 text-center pt-1">
                      We respect your privacy. Your info is safe with us.
                    </p>
                  </form>
                )}

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════ */}
      <section id="faqs" className="py-20 bg-[#f5f4fe]">
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-white border border-[#e4e1fe] rounded-full px-4 py-1.5 shadow-sm mb-4">
              <span className="w-2 h-2 rounded-full bg-[#6052ff] flex-shrink-0" />
              <span className="text-[12px] font-bold text-[#6052ff] tracking-wider uppercase">
                FREQUENTLY ASKED QUESTIONS
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0f172a] tracking-tight">
              Got <span className="text-[#6052ff] italic font-black">Questions?</span> We Have Answers
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map(({ q, a }) => (
              <FAQItem key={q} q={q} a={a} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-gradient-to-br from-[#6052ff] to-[#7c6fff]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-5">Ready for Cleaner Clothes?</h2>
          <p className="text-white/80 text-lg mb-10 max-w-xl mx-auto">
            Book your first pickup today and get 20% off your first order.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/pickup" className="inline-flex items-center gap-2 bg-white text-[#6052ff] font-bold px-8 py-4 rounded-full hover:bg-gray-100 transition-all duration-200 shadow-lg hover:-translate-y-0.5">
              <Truck className="w-5 h-5" /> Schedule a Pickup
            </Link>
            <Link href="/pricing" className="inline-flex items-center gap-2 border-2 border-white text-white font-bold px-8 py-4 rounded-full hover:bg-white/10 transition-all duration-200 hover:-translate-y-0.5">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
