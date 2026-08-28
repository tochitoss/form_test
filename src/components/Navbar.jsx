import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const isAboutPage = location.pathname === "/about";

  // Scroll Spy: Sinusubaybayan ang active section habang nag-iiscroll
  useEffect(() => {
    if (isAboutPage) {
      setActiveSection("about");
      return;
    }

    const handleScroll = () => {
      const sections = ["home", "services", "edge", "opportunities"];
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAboutPage]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    setActiveSection(id);

    if (location.pathname === "/" || location.pathname === "/jobs") {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    }
  };

  const handleAboutClick = () => {
    setMobileMenuOpen(false);
    setActiveSection("about");
    navigate("/about");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-8 max-w-6xl mx-auto">
      {/* Main Navbar: Rounded-2xl to 3xl Box halip na full-pill */}
      <nav className="bg-white px-6 sm:px-8 py-3 rounded-2xl md:rounded-[1.4rem] shadow-xl border border-gray-100/90 flex items-center justify-between relative z-50">
        {/* Brand Logo (Exact Mountain + Rising Sunrays + Aligned Text) */}
        <div
          onClick={() => scrollToSection("home")}
          className="flex items-center gap-3 cursor-pointer select-none shrink-0"
        >
          {/* Detailed Mountain & Rising Sun SVG */}
          <div className="flex items-center shrink-0">
            <svg
              width="42"
              height="28"
              viewBox="0 0 54 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Sun Rays */}
              <g
                stroke="#F0A322"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.9"
              >
                <line x1="16" y1="12" x2="13" y2="7" />
                <line x1="20" y1="10" x2="20" y2="4" />
                <line x1="25" y1="12" x2="28" y2="7" />
                <line x1="12" y1="16" x2="7" y2="13" />
                <line x1="29" y1="15" x2="34" y2="12" />
              </g>

              {/* Sun Body */}
              <circle cx="20.5" cy="14" r="5" fill="#FFCC78" />

              {/* Main Navy Mountain Peaks */}
              <path d="M4 31L19 9L31 24L37 16L49 31H4Z" fill="#2C326F" />

              {/* Snow/Light Ridge Highlights */}
              <path d="M19 9L23 15L20 18L19 9Z" fill="#FFFFFF" opacity="0.9" />
              <path
                d="M37 16L40 21L38 23L37 16Z"
                fill="#FFFFFF"
                opacity="0.9"
              />
              <path
                d="M19 9L21 21L15 31"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                opacity="0.7"
                strokeLinecap="round"
              />
              <path
                d="M37 16L39 24L35 31"
                stroke="#FFFFFF"
                strokeWidth="1"
                opacity="0.7"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Typography */}
          <div className="flex flex-col justify-center">
            <span className="font-extrabold text-[13px] sm:text-[14px] tracking-tight text-[#0A714E] leading-none font-['Lexend']">
              SAINT GABRIELLE
            </span>
            <span className="text-[7.5px] sm:text-[8px] font-bold tracking-[0.18em] text-[#0A714E] leading-tight block uppercase mt-0.5 font-['Lexend']">
              HR SOLUTIONS, INC.
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links with Animated Underline */}
        <div className="hidden md:flex items-center gap-8 text-xs font-bold font-['Lexend']">
          {/* Home */}
          <button
            onClick={() => scrollToSection("home")}
            className={`relative py-1 cursor-pointer transition-colors duration-200 group ${
              activeSection === "home" && !isAboutPage
                ? "text-[#0A714E]"
                : "text-[#2C326F]"
            }`}
          >
            <span>Home</span>
            <span
              className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ease-out ${
                activeSection === "home" && !isAboutPage
                  ? "w-full bg-[#0A714E]"
                  : "w-0 bg-[#2C326F] group-hover:w-full"
              }`}
            />
          </button>

          {/* About */}
          <button
            onClick={handleAboutClick}
            className={`relative py-1 cursor-pointer transition-colors duration-200 group ${
              isAboutPage ? "text-[#0A714E]" : "text-[#2C326F]"
            }`}
          >
            <span>About</span>
            <span
              className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ease-out ${
                isAboutPage
                  ? "w-full bg-[#0A714E]"
                  : "w-0 bg-[#2C326F] group-hover:w-full"
              }`}
            />
          </button>

          {/* Services */}
          <button
            onClick={() => scrollToSection("services")}
            className={`relative py-1 cursor-pointer transition-colors duration-200 group ${
              activeSection === "services" && !isAboutPage
                ? "text-[#0A714E]"
                : "text-[#2C326F]"
            }`}
          >
            <span>Services</span>
            <span
              className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ease-out ${
                activeSection === "services" && !isAboutPage
                  ? "w-full bg-[#0A714E]"
                  : "w-0 bg-[#2C326F] group-hover:w-full"
              }`}
            />
          </button>

          {/* Our Edge */}
          <button
            onClick={() => scrollToSection("edge")}
            className={`relative py-1 cursor-pointer transition-colors duration-200 group ${
              activeSection === "edge" && !isAboutPage
                ? "text-[#0A714E]"
                : "text-[#2C326F]"
            }`}
          >
            <span>Our edge</span>
            <span
              className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ease-out ${
                activeSection === "edge" && !isAboutPage
                  ? "w-full bg-[#0A714E]"
                  : "w-0 bg-[#2C326F] group-hover:w-full"
              }`}
            />
          </button>

          {/* Apply */}
          <button
            onClick={() => scrollToSection("opportunities")}
            className={`relative py-1 cursor-pointer transition-colors duration-200 group ${
              activeSection === "opportunities" && !isAboutPage
                ? "text-[#0A714E]"
                : "text-[#2C326F]"
            }`}
          >
            <span>Apply</span>
            <span
              className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 ease-out ${
                activeSection === "opportunities" && !isAboutPage
                  ? "w-full bg-[#0A714E]"
                  : "w-0 bg-[#2C326F] group-hover:w-full"
              }`}
            />
          </button>
        </div>

        {/* Right CTA Button & Mobile Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => scrollToSection("contact")}
            className="bg-[#2C326F] hover:bg-[#1f2350] text-white text-xs font-['Lexend'] font-bold px-6 py-2.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap cursor-pointer"
          >
            Talk to us
          </button>

          {/* Lucide Mobile Drawer Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#2C326F] hover:bg-gray-100 rounded-xl transition focus:outline-none flex items-center justify-center cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#2C326F]" />
            ) : (
              <Menu className="w-5 h-5 text-[#2C326F]" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 bg-white rounded-2xl p-5 shadow-2xl border border-gray-100 space-y-2 animate-in fade-in duration-150">
          <button
            onClick={() => scrollToSection("home")}
            className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeSection === "home" && !isAboutPage
                ? "text-[#0A714E] bg-emerald-50"
                : "text-[#2C326F] hover:bg-gray-50"
            }`}
          >
            Home
          </button>
          <button
            onClick={handleAboutClick}
            className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              isAboutPage
                ? "text-[#0A714E] bg-emerald-50"
                : "text-[#2C326F] hover:bg-gray-50"
            }`}
          >
            About
          </button>
          <button
            onClick={() => scrollToSection("services")}
            className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeSection === "services" && !isAboutPage
                ? "text-[#0A714E] bg-emerald-50"
                : "text-[#2C326F] hover:bg-gray-50"
            }`}
          >
            Services
          </button>
          <button
            onClick={() => scrollToSection("edge")}
            className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeSection === "edge" && !isAboutPage
                ? "text-[#0A714E] bg-emerald-50"
                : "text-[#2C326F] hover:bg-gray-50"
            }`}
          >
            Our edge
          </button>
          <button
            onClick={() => scrollToSection("opportunities")}
            className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeSection === "opportunities" && !isAboutPage
                ? "text-[#0A714E] bg-emerald-50"
                : "text-[#2C326F] hover:bg-gray-50"
            }`}
          >
            Apply
          </button>
        </div>
      )}
    </header>
  );
}
