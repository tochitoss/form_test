import React from "react";
import { useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();

  const handleNavClick = (sectionId) => {
    if (window.location.pathname === "/") {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    }
  };

  return (
    <footer className="bg-[#2C326F] text-white pt-16 pb-14 px-6 sm:px-12 md:px-20 font-['Lexend']">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          {/* Left Column: Brand Pill & Subtitle */}
          <div className="md:col-span-6 space-y-5">
            {/* White Pill Container with Exact Mountain Logo & Brand Name */}
            <div
              onClick={() => handleNavClick("home")}
              className="inline-flex items-center gap-3 bg-[#E5E7EB] px-5 py-2 rounded-full cursor-pointer select-none shadow-sm hover:bg-white transition-colors"
            >
              <div className="flex items-center shrink-0">
                <svg
                  width="38"
                  height="24"
                  viewBox="0 0 54 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g
                    stroke="#F0A322"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.9"
                  >
                    <line x1="16" y1="12" x2="13" y2="7" />
                    <line x1="20" y1="10" x2="20" y2="4" />
                    <line x1="25" y1="12" x2="28" y2="7" />
                  </g>
                  <circle cx="20.5" cy="14" r="4.5" fill="#FFCC78" />
                  <path d="M4 31L19 9L31 24L37 16L49 31H4Z" fill="#2C326F" />
                </svg>
              </div>

              <div className="flex flex-col justify-center">
                <span className="font-extrabold text-[12px] sm:text-[13px] tracking-tight text-[#0A714E] leading-none">
                  SAINT GABRIELLE
                </span>
                <span className="text-[7px] sm:text-[7.5px] font-bold tracking-[0.16em] text-[#0A714E] leading-tight block uppercase mt-0.5">
                  HR SOLUTIONS, INC.
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-white/90 font-bold max-w-sm leading-[1.65]">
              Connecting people to opportunities. Helping organizations build
              capable, committed teams.
            </p>
          </div>

          {/* Middle Column: NAVIGATE */}
          <div className="md:col-span-3 space-y-3">
            <h5 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#F0A322]">
              NAVIGATE
            </h5>
            <ul className="space-y-2 text-xs sm:text-[13px] font-bold text-white/95">
              <li>
                <button
                  onClick={() => {
                    navigate("/about");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="hover:text-[#F0A322] transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick("services")}
                  className="hover:text-[#F0A322] transition-colors cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick("edge")}
                  className="hover:text-[#F0A322] transition-colors cursor-pointer"
                >
                  Our Edge
                </button>
              </li>
            </ul>
          </div>

          {/* Right Column: CONNECT */}
          <div className="md:col-span-3 space-y-3">
            <h5 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#F0A322]">
              CONNECT
            </h5>
            <ul className="space-y-2 text-xs sm:text-[13px] font-bold text-white/95">
              <li>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#F0A322] transition-colors"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Thin Divider Line */}
        <div className="w-full h-[1px] bg-white/20" />

        {/* Bottom Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="font-bold text-white/95">
            © 2023 Saint Gabrielle HR Solutions, Inc.
          </p>
          <p className="font-serif italic text-white/80 text-sm tracking-wide">
            Your needs. Our Solutions.
          </p>
        </div>
      </div>
    </footer>
  );
}
