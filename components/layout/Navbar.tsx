'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services' },
  { href: '/pricing', label: 'Prices' },
  { href: '/contact', label: 'Contact Us' },
];

// Static pages where navbar should not appear
const hiddenNavbarRoutes = [
  '/login',
  '/signup',
  '/forgot-password',
    '/unauthorized',
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hide navbar on specific pages
  const shouldHideNavbar =
    hiddenNavbarRoutes.includes(pathname) ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard') ||
    /^\/c\/[^/]+\/dashboard(?:\/.*)?$/.test(pathname) ||
    /^\/c\/[^/]+\/login$/.test(pathname) ||
      /^\/c\/[^/]+\/members$/.test(pathname) ||
      /^\/c\/[^/]+\/rep(?:\/.*)?$/.test(pathname) ||
      /^\/c\/[^/]+\/londary-details(?:\/.*)?$/.test(pathname) ||
      /^\/c\/[^/]+\/retail-shops(?:\/.*)?$/.test(pathname) ||
            /^\/c\/[^/]+\/routes(?:\/.*)?$/.test(pathname) ||
                      /^\/c\/[^/]+\/route-assignments(?:\/.*)?$/.test(pathname);
  if (shouldHideNavbar) {
    return null;
  }

  return (
    <header className="bg-white sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Desktop */}
        <div className="hidden md:grid grid-cols-[auto_1fr_auto] items-center h-[70px] gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 select-none flex-shrink-0"
          >
            <div className="w-10 h-10 rounded-full bg-[#5c52e5] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-black text-[18px] leading-none">
                G
              </span>
            </div>

            <div className="leading-[1.15]">
              <span className="block text-[18px] font-black text-[#181838] tracking-tight">
                Go
              </span>
              <span className="block text-[18px] font-black text-[#181838] tracking-tight">
                Clean
              </span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center justify-center gap-6 lg:gap-9">
            {navLinks.map(({ href, label }) => {
              const isActive =
                href === '/'
                  ? pathname === '/'
                  : pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  className={`text-[15px] whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? 'text-[#5c52e5] font-semibold'
                      : 'text-[#3d3d5c] font-medium hover:text-[#5c52e5]'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="flex items-center justify-end flex-shrink-0">
            <Link
              href="/pickup"
              className="inline-flex items-center gap-2.5 bg-[#5c52e5] hover:bg-[#4b41d0] text-white font-semibold text-[14.5px] px-5 py-2.5 rounded-full transition-all duration-200 shadow-[0_4px_16px_rgba(92,82,229,0.30)] hover:shadow-[0_6px_22px_rgba(92,82,229,0.42)] hover:-translate-y-px whitespace-nowrap"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[17px] h-[17px] fill-none stroke-white flex-shrink-0"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
                <rect x="9" y="11" width="14" height="10" rx="2" />
                <path d="M12 11v10M9 14h14" />
              </svg>

              Request Pickup
            </Link>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex md:hidden items-center justify-between h-[64px]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 select-none">
            <div className="w-9 h-9 rounded-full bg-[#5c52e5] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-black text-[16px] leading-none">
                G
              </span>
            </div>

            <div className="leading-[1.15]">
              <span className="block text-[16px] font-black text-[#181838] tracking-tight">
                Go
              </span>
              <span className="block text-[16px] font-black text-[#181838] tracking-tight">
                Clean
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {/* Mobile CTA */}
            <Link
              href="/pickup"
              className="hidden sm:inline-flex items-center gap-2 bg-[#5c52e5] text-white font-semibold text-[13px] px-4 py-2 rounded-full whitespace-nowrap"
            >
              Request Pickup
            </Link>

            {/* Hamburger */}
            <button
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5 text-[#181838]" />
              ) : (
                <Menu className="w-5 h-5 text-[#181838]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 sm:px-6 pb-6 pt-2 shadow-lg">
          <nav className="flex flex-col">
            {navLinks.map(({ href, label }) => {
              const isActive =
                href === '/'
                  ? pathname === '/'
                  : pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`text-[15px] font-medium py-3.5 border-b border-gray-100 transition-colors ${
                    isActive
                      ? 'text-[#5c52e5] font-semibold'
                      : 'text-[#3d3d5c] hover:text-[#5c52e5]'
                  }`}
                >
                  {label}
                </Link>
              );
            })}

            {/* Small-screen CTA */}
            <Link
              href="/pickup"
              onClick={() => setMobileOpen(false)}
              className="sm:hidden mt-5 inline-flex items-center justify-center gap-2 bg-[#5c52e5] text-white font-semibold text-[14.5px] px-5 py-3 rounded-full"
            >
              Request Pickup
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}