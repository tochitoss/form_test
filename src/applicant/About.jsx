import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { supabase } from "../supabaseClient";
import {
  Shield,
  GraduationCap,
  Handshake,
  FileCheck,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

export default function About() {
  const [partnerClients, setPartnerClients] = useState([]);

  useEffect(() => {
    fetchPartnerClients();
  }, []);

  const fetchPartnerClients = async () => {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      setPartnerClients(data);
    } else {
      // Static / Local Fallback list
      setPartnerClients([
        { client_name: "Saint Gabrielle", bg: "bg-white", isLocalSvg: true },
        {
          client_name: "MJV Industries",
          bg: "bg-white",
          img: "/assets/logos/mjv.png",
        },
        {
          client_name: "BALIWAG",
          bg: "bg-[#0A714E]",
          textCol: "text-white",
          isCustomBadge: true,
        },
        {
          client_name: "Knights of Columbus",
          bg: "bg-white",
          img: "/assets/logos/kofc.png",
        },
        {
          client_name: "ACEA Subic",
          bg: "bg-white",
          img: "/assets/logos/acea.png",
        },
        {
          client_name: "TOTAL TECH",
          bg: "bg-white",
          img: "/assets/logos/totaltech.png",
        },
        {
          client_name: "Innovations",
          bg: "bg-white",
          img: "/assets/logos/tech.png",
        },
        {
          client_name: "§§",
          bg: "bg-[#73D0C6]",
          textCol: "text-white",
          isCustomBadge: true,
        },
        {
          client_name: "CMC Chemico",
          bg: "bg-white",
          img: "/assets/logos/chemico.png",
        },
        {
          client_name: "Zion Extend a Life Foundation",
          bg: "bg-[#5A5E62]",
          textCol: "text-white",
          img: "/assets/logos/zion.png",
        },
      ]);
    }
  };

  const getLogoSource = (client) => {
    if (client.client_logo) {
      if (client.client_logo.startsWith("http")) return client.client_logo;
      const { data } = supabase.storage
        .from("client_logos")
        .getPublicUrl(client.client_logo);
      if (data?.publicUrl) return data.publicUrl;
      return `/assets/logos/${client.client_logo}`;
    }
    return client.img || null;
  };

  const teamMembers = [
    {
      name: "Paul Christian",
      role: "Project Manager",
      img: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
      offset: false,
    },
    {
      name: "Paul Christian",
      role: "Project Manager",
      img: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=400&q=80",
      offset: true,
    },
    {
      name: "Paul Christian",
      role: "Project Manager",
      img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
      offset: false,
    },
    {
      name: "Paul Christian",
      role: "Project Manager",
      img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
      offset: true,
    },
  ];

  const valuesList = [
    {
      title: "Integrity",
      desc: "Trust remains at the heart of every partnership we build.",
      icon: Shield,
    },
    {
      title: "Excellence",
      desc: "We keep raising the bar for service and delivery.",
      icon: GraduationCap,
    },
    {
      title: "Empathy",
      desc: "People-first decisions, guided by pakikipagkapwa.",
      icon: Handshake,
    },
    {
      title: "Commitment",
      desc: "We stay with clients and candidates through every stage.",
      icon: FileCheck,
    },
    {
      title: "Growth",
      desc: "We nurture talent, partnerships, and better industries.",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFF5E5] text-[#2C326F] font-['Lexend'] antialiased overflow-x-hidden selection:bg-[#F0A322] selection:text-white">
      {/* Floating Navbar */}
      <Navbar />

      {/* ========================================================= */}
      {/* 1. HERO SECTION (#2C326F)                                 */}
      {/* ========================================================= */}
      <section className="relative bg-[#2C326F] text-white pt-36 pb-32 px-6 sm:px-12 md:px-20 overflow-hidden">
        {/* Subtle Decorative Gold Accent Curves */}
        <div className="absolute -top-12 -right-12 w-[480px] h-[480px] border border-[#F0A322]/20 rounded-full pointer-events-none transition-transform duration-700 hover:scale-105" />
        <div className="absolute top-8 -right-24 w-[480px] h-[480px] border border-[#F0A322]/15 rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Text Block */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#F0A322] font-['Lexend'] block">
              ABOUT SAINT GABRIELLE
            </span>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-['Adamina'] font-normal tracking-tight text-white leading-[1.08]">
              People are <br />
              <span className="text-[#F0A322]">the point.</span>
            </h1>

            <div className="space-y-4 pt-1 max-w-lg font-['Lexend']">
              <p className="text-xs sm:text-[13px] font-light text-gray-200/90 leading-[1.7]">
                Saint Gabrielle HR Solutions, Inc. (SGHRSI) is a dynamic and
                forwardthinking manpower solutions provider dedicated to
                connecting talented individuals with opportunities that best
                match their skills and aspirations.
              </p>

              <p className="text-xs sm:text-[13px] font-light text-gray-200/90 leading-[1.7]">
                We aim to help businesses achieve their goals by delivering
                staffing solutions aligned with their operational needs and
                growth objectives.
              </p>
            </div>
          </div>

          {/* Right Image Block */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="relative group">
              <div className="rounded-[2.4rem] overflow-hidden shadow-2xl w-full max-w-md h-[340px] sm:h-[390px] border-2 border-white/5 relative z-10 transition-transform duration-500 group-hover:scale-[1.01]">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                  alt="Team collaboration"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 w-24 h-24 sm:w-28 sm:h-28 bg-[#F0A322] rounded-[2rem] z-0 shadow-lg transition-transform duration-500 group-hover:-translate-x-1 group-hover:translate-y-1" />
            </div>
          </div>
        </div>

        {/* Hero Bottom Exact Wave Curve (#FFF5E5) */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none z-0 pointer-events-none w-full">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="relative block w-full h-16 sm:h-20 text-[#FFF5E5] fill-current"
          >
            <path d="M0,32 C280,32 420,95 720,95 C1020,95 1160,25 1440,25 L1440,120 L0,120 Z" />
          </svg>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. OUR VISION (#FFF5E5)                                   */}
      {/* ========================================================= */}
      <section className="py-24 px-6 sm:px-12 md:px-20 max-w-6xl mx-auto bg-[#FFF5E5]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5 space-y-2">
            <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#F0A322] block font-['Lexend']">
              OUR VISION
            </span>
            <h2 className="text-4xl sm:text-5xl font-['Adamina'] font-normal text-[#2C326F] leading-[1.12]">
              A workforce that <br />
              <span className="text-[#0A714E]">moves forward.</span>
            </h2>
          </div>

          <div className="md:col-span-7 space-y-6 pt-3 font-['Lexend']">
            <p className="font-bold text-sm sm:text-[15px] text-[#2C326F] leading-[1.6]">
              To be the most trusted and people-centered manpower solutions firm
              in the Philippines — bridging talent and opportunity with
              integrity, excellence, and care.
            </p>
            <p className="text-xs sm:text-[13px] text-gray-500 font-light leading-[1.7]">
              We envision a future where every individual we deploy is empowered
              to succeed, and every client we serve achieves sustainable growth
              through a capable, committed, and inspired workforce.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. OUR MISSION (Deep Green #0A714E)                       */}
      {/* ========================================================= */}
      <section className="bg-[#0A714E] text-white py-20 md:py-24 px-6 sm:px-12 md:px-20 relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10">
          <div className="lg:col-span-6 relative">
            {/* Gold Circle Ring Overlay */}
            <div className="absolute -left-12 -top-10 sm:-left-16 sm:-top-14 w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] rounded-full border-[1.5px] border-[#F0A322]/70 pointer-events-none z-0" />

            <div className="relative z-10 space-y-4 max-w-lg">
              <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#F0A322] block font-['Lexend']">
                OUR MISSION
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-[2.65rem] font-['Adamina'] font-normal leading-[1.22] text-white">
                The right opportunity can change a life. The right team can
                change a company.
              </h2>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6 font-['Lexend']">
            <p className="text-xs sm:text-[13px] font-normal text-white/95 leading-[1.8]">
              At Saint Gabrielle, our mission is to connect the right people
              with the right opportunities — creating meaningful partnerships
              that drive success for both talent and clients.
            </p>

            <p className="text-xs sm:text-[13px] font-normal text-white/95 leading-[1.8]">
              We deliver innovative, reliable, and efficient solutions tailored
              to each client; equip talents with the knowledge, skills, and
              confidence to perform from day one; and foster a culture of
              growth, empathy, and shared achievement.
            </p>

            <div className="border-l-[3.5px] border-[#F0A322] pl-4 py-0.5 mt-6 transition-all duration-300 hover:border-white">
              <p className="text-sm sm:text-[14.5px] font-bold text-white font-['Lexend'] leading-snug">
                Operational efficiency, with genuine human connection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. TEAM: PEOPLE BEHIND THE PERSPECTIVE                    */}
      {/* ========================================================= */}
      <section className="py-28 px-6 sm:px-12 md:px-20 max-w-6xl mx-auto bg-[#FFF5E5]">
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#F0A322] block font-['Lexend']">
              PEOPLE BEHIND THE PERSPECTIVE
            </span>
            <h2 className="text-4xl sm:text-5xl font-['Adamina'] font-normal text-[#2C326F] mt-2">
              People who make the <br />
              <span className="text-[#0A714E]">match matter.</span>
            </h2>
          </div>
          <p className="text-xs text-gray-500 max-w-xs leading-relaxed font-light font-['Lexend']">
            A hands-on team bringing empathy, industry understanding, and steady
            follow-through to every client and candidate relationship.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
          {teamMembers.map((member, index) => (
            <div
              key={index}
              className={`bg-white p-4 rounded-[2.2rem] border border-gray-100/90 shadow-sm text-center transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-xl group cursor-pointer ${
                member.offset ? "md:translate-y-6" : ""
              }`}
            >
              <div className="w-full h-52 rounded-[1.8rem] overflow-hidden bg-gray-100 mb-3.5">
                <img
                  src={member.img}
                  alt={member.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h4 className="font-bold text-xs text-[#2C326F] group-hover:text-[#0A714E] transition-colors font-['Lexend']">
                {member.name}
              </h4>
              <p className="text-[10px] text-gray-400 font-light font-['Lexend'] mt-0.5">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. OUR TIMELINE (Growing with purpose)                    */}
      {/* ========================================================= */}
      <section className="py-24 px-6 sm:px-12 md:px-20 bg-[#F4E8D7] text-[#2C326F]">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-2">
              <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#F0A322] block font-['Lexend']">
                OUR TIMELINE
              </span>
              <h2 className="text-4xl sm:text-5xl md:text-[3.2rem] font-['Adamina'] font-normal text-[#2C326F] leading-tight">
                Growing with <span className="text-[#0A714E]">purpose.</span>
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pt-8 font-['Lexend']">
              <p className="text-xs sm:text-[13px] text-[#2C326F] font-normal leading-[1.7] max-w-sm">
                A young company with a clear point of view: better workforce
                outcomes begin with better human connection.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 font-['Lexend'] pt-4">
            {/* 2023 */}
            <div className="space-y-4 group cursor-default">
              <div className="relative flex items-center mb-6">
                <div className="w-2 h-2 rounded-full bg-[#2C326F] group-hover:scale-125 transition-transform duration-300 absolute left-0" />
                <div className="w-full h-[1.5px] bg-[#2C326F]/80 ml-2 group-hover:bg-[#0A714E] transition-colors duration-300" />
              </div>
              <span className="text-[11px] font-black uppercase text-[#2C326F] tracking-wider block">
                2023
              </span>
              <h4 className="text-[15px] font-bold text-[#0A714E]">
                Saint Gabrielle begins
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#2C326F]/90 leading-[1.7] font-normal">
                A new people-centered manpower solutions firm takes root in San
                Juan City.
              </p>
            </div>

            {/* TODAY */}
            <div className="space-y-4 group cursor-default">
              <div className="relative flex items-center mb-6">
                <div className="w-2 h-2 rounded-full bg-[#2C326F] group-hover:scale-125 transition-transform duration-300 absolute left-0" />
                <div className="w-full h-[1.5px] bg-[#2C326F]/80 ml-2 group-hover:bg-[#0A714E] transition-colors duration-300" />
              </div>
              <span className="text-[11px] font-black uppercase text-[#2C326F] tracking-wider block">
                TODAY
              </span>
              <h4 className="text-[15px] font-bold text-[#0A714E]">
                Building Trust
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#2C326F]/90 leading-[1.7] font-normal">
                Growing partnerships across recruitment, HR, compliance, and
                workforce development.
              </p>
            </div>

            {/* NEXT */}
            <div className="space-y-4 group cursor-default">
              <div className="relative flex items-center mb-6">
                <div className="w-2 h-2 rounded-full bg-[#2C326F] group-hover:scale-125 transition-transform duration-300 absolute left-0" />
                <div className="w-full h-[1.5px] bg-[#2C326F]/80 ml-2 group-hover:bg-[#0A714E] transition-colors duration-300" />
              </div>
              <span className="text-[11px] font-black uppercase text-[#2C326F] tracking-wider block">
                NEXT
              </span>
              <h4 className="text-[15px] font-bold text-[#0A714E]">
                More room to grow
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#2C326F]/90 leading-[1.7] font-normal">
                A future where every deployed individual is empowered to
                succeed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. PARTNERSHIPS                                           */}
      {/* ========================================================= */}
      <section className="py-24 px-6 sm:px-12 md:px-20 max-w-6xl mx-auto relative overflow-hidden bg-[#FFF5E5]">
        {/* Left Gold Circle Outline */}
        <div className="absolute -left-16 top-12 w-[340px] h-[340px] rounded-full border-[1.5px] border-[#F0A322]/60 pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
          <div className="lg:col-span-5 space-y-3 pt-6">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#F0A322] block font-['Lexend']">
              PARTNERSHIPS
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-[3.2rem] font-['Adamina'] font-normal text-[#2C326F] leading-[1.15]">
              Better work <br />
              is <span className="text-[#0A714E]">shared work.</span>
            </h2>
          </div>

          <div className="lg:col-span-7 grid grid-cols-3 gap-4 sm:gap-5">
            {partnerClients.map((client, idx) => {
              const logoUrl = getLogoSource(client);

              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-[1.6rem] sm:rounded-[1.8rem] flex items-center justify-center p-4 sm:p-5 shadow-xs border border-gray-200/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 cursor-pointer group relative overflow-hidden ${
                    client.bg || "bg-white"
                  }`}
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={client.client_name}
                      className="max-h-16 sm:max-h-20 max-w-[85%] object-contain transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.target.style.display = "none";
                        if (e.target.nextSibling)
                          e.target.nextSibling.style.display = "block";
                      }}
                    />
                  ) : null}

                  <div
                    className={`${logoUrl ? "hidden" : "block"} text-center select-none`}
                  >
                    {client.isLocalSvg ? (
                      <div className="flex flex-col items-center">
                        <svg
                          width="44"
                          height="26"
                          viewBox="0 0 54 36"
                          fill="none"
                        >
                          <g
                            stroke="#F0A322"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          >
                            <line x1="16" y1="12" x2="13" y2="7" />
                            <line x1="20" y1="10" x2="20" y2="4" />
                            <line x1="25" y1="12" x2="28" y2="7" />
                          </g>
                          <circle cx="20.5" cy="14" r="4.5" fill="#FFCC78" />
                          <path
                            d="M4 31L19 9L31 24L37 16L49 31H4Z"
                            fill="#2C326F"
                          />
                        </svg>
                        <span className="font-extrabold text-[9px] tracking-tight text-[#0A714E] block mt-1 font-['Lexend']">
                          SAINT GABRIELLE
                        </span>
                      </div>
                    ) : (
                      <span
                        className={`font-black text-xs sm:text-sm uppercase tracking-wider block ${client.textCol || "text-[#2C326F]"}`}
                      >
                        {client.client_name}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. WHAT WE BELIEVE (#EFEEEE)                              */}
      {/* ========================================================= */}
      <section className="bg-[#EFEEEE] pt-24 pb-20 px-6 sm:px-12 md:px-20 text-[#2C326F]">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#F0A322] block font-['Lexend']">
              WHAT WE BELIEVE
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-[3.2rem] font-['Adamina'] font-normal text-[#2C326F] leading-tight">
              Five values. One way of working.
            </h2>
            <p className="text-xs sm:text-[13px] text-[#2C326F]/90 font-normal font-['Lexend'] max-w-lg leading-relaxed pt-1">
              Our values are not wall art. They are the decisions we make when
              the work gets complex.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6 font-['Lexend']">
            {valuesList.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div key={idx} className="space-y-4 group cursor-default">
                  <div className="w-full h-[1.5px] bg-[#2C326F]/80 mb-6 group-hover:bg-[#0A714E] transition-colors duration-300" />
                  <div className="text-[#0A714E] group-hover:scale-110 transition-transform duration-300 origin-left">
                    <Icon className="w-5 h-5 stroke-[1.8]" />
                  </div>
                  <h4 className="font-bold text-sm sm:text-[15px] text-[#2C326F]">
                    {val.title}
                  </h4>
                  <p className="text-xs sm:text-[12px] text-[#2C326F]/80 leading-[1.65] font-normal">
                    {val.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 8. QUOTE BANNER (#F4E8D7)                                 */}
      {/* ========================================================= */}
      <section className="bg-[#F4E8D7] py-16 sm:py-20 px-6 sm:px-12 md:px-20 text-[#2C326F] border-t border-[#2C326F]/5">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          <div className="flex items-start gap-4 max-w-4xl">
            <span className="text-4xl sm:text-5xl font-serif text-[#F0A322] leading-none select-none shrink-0 -mt-1">
              “
            </span>
            <h3 className="text-2xl sm:text-3xl md:text-[2.2rem] font-['Adamina'] font-normal text-[#2C326F] leading-[1.3]">
              Your success fuels ours, and we are committed to growing with you
              every step of the way.”
            </h3>
          </div>

          <div className="shrink-0">
            <button
              onClick={() => (window.location.href = "/#contact")}
              className="bg-[#2C326F] hover:bg-[#1f2350] active:scale-95 text-white text-xs sm:text-[13px] font-['Lexend'] font-bold px-8 py-4 rounded-full flex items-center gap-2.5 whitespace-nowrap shadow-md hover:shadow-lg transition-all duration-200 group cursor-pointer"
            >
              <span>Work with us</span>
              <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-200" />
            </button>
          </div>
        </div>
      </section>

      {/* Reusable Footer Component */}
      <Footer />
    </div>
  );
}
