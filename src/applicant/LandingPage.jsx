import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import Navbar from "../components/Navbar";
import {
  Briefcase,
  MapPin,
  Clock,
  ChevronRight,
  ChevronDown,
  Upload,
  CheckCircle,
  Search,
  ArrowRight,
  Users,
  ShieldCheck,
  FileCheck2,
  TrendingUp,
  Receipt,
  UserCheck,
  HeartHandshake,
  GraduationCap,
  Scale,
  MessagesSquare,
  BookOpenCheck,
} from "lucide-react";

export default function LandingPage() {
  const [jobs, setJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedJobId, setExpandedJobId] = useState(null);

  // Application Form States
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    location: "",
    height: "",
    contact_number: "",
  });
  const [file, setFile] = useState(null);
  const [fileHash, setFileHash] = useState("");
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    lookingFor: "",
    message: "",
  });
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const { data, error } = await supabase
      .from("job_positions")
      .select("*, clients(client_name, client_logo, is_active)")
      .order("created_at", { ascending: false });

    if (!error) {
      const activeJobs = (data || []).filter(
        (j) => j.clients?.is_active !== false,
      );
      setJobs(activeJobs);
    }
  };

  const toggleExpand = (jobId) => {
    if (expandedJobId === jobId) {
      setExpandedJobId(null);
    } else {
      setExpandedJobId(jobId);
      setFormData({
        name: "",
        age: "",
        gender: "",
        location: "",
        height: "",
        contact_number: "",
      });
      setFile(null);
      setStatusMsg("");
      setSubmittedSuccess(false);
    }
  };

  // Helper para sa Job Description
  const getJobDescription = (job) => {
    const saved = localStorage.getItem(`job_desc_${job.id}`);
    if (saved) return saved;
    return "Standard operational duties and customer assistance.";
  };

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setScanning(true);
    setStatusMsg("Scanning resume & auto-filling details...");

    const ocrPayload = new FormData();
    ocrPayload.append("file", selectedFile);

    try {
      const res = await fetch("http://localhost:5000/api/scan", {
        method: "POST",
        body: ocrPayload,
      });
      const result = await res.json();

      if (res.ok && result.data) {
        const d = result.data;
        setFormData((prev) => ({
          ...prev,
          name: d.name || prev.name,
          age: d.age || prev.age,
          gender: d.gender || prev.gender,
          location: d.location || prev.location,
          height: d.height || prev.height,
          contact_number: d.contact_number || prev.contact_number,
        }));
        setFileHash(d.file_hash || "");
        setStatusMsg("Resume scanned! Please verify details below.");
      } else {
        setStatusMsg(
          "Could not auto-read file. Please fill in fields manually.",
        );
      }
    } catch (err) {
      setStatusMsg("OCR Service unavailable. Please enter details manually.");
    } finally {
      setScanning(false);
    }
  };

  const handleApplicationSubmit = async (e, jobId) => {
    e.preventDefault();
    if (!file) {
      setStatusMsg("Please upload your resume file.");
      return;
    }

    setSubmitting(true);
    setStatusMsg("Submitting application...");

    const payload = new FormData();
    payload.append("file", file);
    payload.append("job_id", jobId);
    payload.append("name", formData.name);
    payload.append("age", formData.age);
    payload.append("gender", formData.gender);
    payload.append("location", formData.location);
    payload.append("height", formData.height);
    payload.append("contact_number", formData.contact_number);
    payload.append("file_hash", fileHash);

    try {
      const res = await fetch("http://localhost:5000/api/apply", {
        method: "POST",
        body: payload,
      });

      if (res.ok) {
        setSubmittedSuccess(true);
        setStatusMsg("Application submitted successfully!");
      } else {
        setStatusMsg("Submission error. Please try again.");
      }
    } catch (err) {
      setStatusMsg("Connection error. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    setTimeout(() => {
      setContactSent(false);
      setContactForm({ name: "", email: "", lookingFor: "", message: "" });
    }, 4000);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const filteredJobs = jobs.filter(
    (j) =>
      j.job_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.clients?.client_name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#fbf8ef] text-[#1e2b5e] font-sans antialiased selection:bg-[#f59e0b] selection:text-white">
      {/* Floating Navbar */}
      <Navbar />

      {/* ========================================================= */}
      {/* 1. HERO SECTION                                           */}
      {/* ========================================================= */}
      <section
        id="home"
        className="relative pt-36 pb-24 px-6 md:px-12 overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-[#1e2b5e]/5 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full border border-gray-200 shadow-sm text-xs font-semibold text-gray-700">
              <span className="text-sm">🏔️</span> Your needs. Our Solutions.
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-[#1e2b5e] tracking-tight leading-[1.05]">
              Work that moves <br />
              <span className="text-[#f59e0b]">people.</span>
            </h1>

            <p className="text-sm sm:text-base text-gray-600 max-w-lg leading-relaxed">
              We connect Filipino talent with opportunities that fit — and help
              businesses build capable, committed teams that move forward
              together.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => scrollToSection("opportunities")}
                className="bg-[#f59e0b] hover:bg-[#d97706] text-[#1e2b5e] font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-full flex items-center gap-2 shadow-md transition cursor-pointer"
              >
                Find your next role <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollToSection("services")}
                className="bg-[#1e2b5e] hover:bg-[#151f42] text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-full flex items-center gap-2 shadow-md transition cursor-pointer"
              >
                Explore solutions <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200/70 max-w-md">
              <div>
                <span className="text-xl font-extrabold text-[#1e2b5e] block">
                  01
                </span>
                <span className="text-[11px] text-gray-500 font-medium">
                  right person
                </span>
              </div>
              <div>
                <span className="text-xl font-extrabold text-[#1e2b5e] block">
                  01
                </span>
                <span className="text-[11px] text-gray-500 font-medium">
                  right opportunity
                </span>
              </div>
              <div>
                <span className="text-xl font-extrabold text-[#1e2b5e] block">
                  ∞
                </span>
                <span className="text-[11px] text-gray-500 font-medium">
                  room to grow
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative p-3 bg-[#0f766e] rounded-[2.5rem] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                alt="Team collaboration"
                className="rounded-[2.2rem] w-full h-[400px] object-cover"
              />
              <div className="absolute bottom-7 left-7 right-7 bg-white/95 backdrop-blur-sm p-4 rounded-2xl border border-gray-100 shadow-lg">
                <span className="text-[9px] font-bold tracking-widest text-[#f59e0b] uppercase block">
                  BASED IN MANILA • BUILT FOR PEOPLE
                </span>
                <p className="text-xs font-extrabold text-[#1e2b5e] mt-0.5">
                  A better workday starts with a better match.
                </p>
              </div>

              <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-[#1e2b5e] border-4 border-[#fbf8ef] text-white rounded-full flex flex-col items-center justify-center shadow-xl">
                <span className="text-[8px] font-medium uppercase tracking-wider text-gray-300">
                  Since
                </span>
                <span className="text-xs font-black text-[#f59e0b]">2023</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. SERVICES SECTION                                       */}
      {/* ========================================================= */}
      <section
        id="services"
        className="py-24 px-6 md:px-12 bg-white/50 border-t border-b border-gray-100"
      >
        <div className="max-w-6xl mx-auto">
          <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider uppercase text-[#0f766e]">
                What We Do
              </span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-[#1e2b5e] mt-1">
                Solutions for the <br />
                <span className="text-[#0f766e]">work ahead.</span>
              </h2>
            </div>
            <p className="text-xs md:text-sm text-gray-500 max-w-sm leading-relaxed">
              From the first applicant to long-term workforce planning, we make
              the journey feel considered.
            </p>
          </div>

          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Core Services
              </span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#1e2b5e] text-white p-7 rounded-3xl relative flex flex-col justify-between shadow-lg">
                <span className="absolute top-6 right-6 text-xs font-bold text-gray-400">
                  01
                </span>
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-[#f59e0b] mb-6">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-[#f59e0b] tracking-wider uppercase block">
                    Core • Services
                  </span>
                  <h3 className="text-xl font-black mt-1 mb-3">
                    Staff Augmentation
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed mb-6">
                    Build capacity with capable people who can step into your
                    workflow and contribute with confidence.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-gray-200 border-t border-white/10 pt-4">
                  <li className="flex items-center gap-2">
                    ✓ Targeted talent sourcing
                  </li>
                  <li className="flex items-center gap-2">
                    ✓ Screening and placement
                  </li>
                  <li className="flex items-center gap-2">
                    ✓ Project-based support
                  </li>
                </ul>
              </div>

              <div className="bg-white p-7 rounded-3xl relative flex flex-col justify-between border border-gray-200 shadow-sm">
                <span className="absolute top-6 right-6 text-xs font-bold text-gray-400">
                  02
                </span>
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-[#e6f4ea] flex items-center justify-center text-[#0f766e] mb-6">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-[#0f766e] tracking-wider uppercase block">
                    Core • Services
                  </span>
                  <h3 className="text-xl font-black text-[#1e2b5e] mt-1 mb-3">
                    Background Checks
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed mb-6">
                    Make informed hiring decisions with reliable checks and a
                    clearer view of every candidate.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-gray-600 border-t border-gray-100 pt-4">
                  <li className="flex items-center gap-2">
                    ✓ Background & reference checks
                  </li>
                  <li className="flex items-center gap-2">
                    ✓ Credential verification
                  </li>
                  <li className="flex items-center gap-2">
                    ✓ Medical testing coordination
                  </li>
                </ul>
              </div>

              <div className="bg-white p-7 rounded-3xl relative flex flex-col justify-between border border-gray-200 shadow-sm">
                <span className="absolute top-6 right-6 text-xs font-bold text-gray-400">
                  03
                </span>
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-[#eff6ff] flex items-center justify-center text-[#1e2b5e] mb-6">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-[#1e2b5e] tracking-wider uppercase block">
                    Core • Services
                  </span>
                  <h3 className="text-xl font-black text-[#1e2b5e] mt-1 mb-3">
                    Batch Application Pre-screening
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed mb-6">
                    Move through high-volume hiring with an organized first pass
                    built around your role requirements.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-gray-600 border-t border-gray-100 pt-4">
                  <li className="flex items-center gap-2">
                    ✓ Applicant sorting
                  </li>
                  <li className="flex items-center gap-2">
                    ✓ Initial phone screening
                  </li>
                  <li className="flex items-center gap-2">
                    ✓ Shortlist preparation
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Non-Recruitment Services
              </span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  id: "01",
                  icon: TrendingUp,
                  title: "Labor Market Research",
                  desc: "Bring current hiring trends and talent supply insights into your workforce planning.",
                },
                {
                  id: "02",
                  icon: Receipt,
                  title: "Payroll Services",
                  desc: "Keep the people side of operations accurate, clear, and on schedule.",
                },
                {
                  id: "03",
                  icon: UserCheck,
                  title: "Employee Orientation Program",
                  desc: "Thoughtful onboarding that gives new hires the context and confidence to perform.",
                },
                {
                  id: "04",
                  icon: HeartHandshake,
                  title: "Team Building Hosting",
                  desc: "Create shared momentum through thoughtful experiences designed for your people.",
                },
                {
                  id: "05",
                  icon: GraduationCap,
                  title: "Capacity Development Workshops",
                  desc: "Practical learning sessions that help teams build the skills their next chapter requires.",
                },
                {
                  id: "06",
                  icon: Scale,
                  title: "Labor Law Compliance",
                  desc: "Strengthen workplace practices with guidance that keeps people and policy aligned.",
                },
                {
                  id: "07",
                  icon: MessagesSquare,
                  title: "HR Consulting",
                  desc: "Shape a stronger internal HR framework with advice grounded in your business.",
                },
                {
                  id: "08",
                  icon: BookOpenCheck,
                  title: "Company Manual & Policy Crafting",
                  desc: "Clear, useful documentation that turns workplace expectations into everyday practice.",
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.id}
                    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-[#0f766e]">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400">
                          {s.id}
                        </span>
                      </div>
                      <span className="text-[9px] font-bold text-[#0f766e] tracking-wider uppercase block">
                        Non • Recruitment
                      </span>
                      <h4 className="font-extrabold text-sm text-[#1e2b5e] mt-1 mb-2">
                        {s.title}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed mb-4">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. OUR EDGE SECTION                                       */}
      {/* ========================================================= */}
      <section
        id="edge"
        className="py-24 px-6 md:px-12 bg-[#1e2b5e] text-white"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold tracking-widest text-[#f59e0b] uppercase block">
              Our Edge
            </span>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
              Fresh eyes. <br />
              <span className="text-[#f59e0b]">Steady hands</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 max-w-sm leading-relaxed">
              We are new enough to question old habits, and experienced enough
              to make every detail count.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="border-b border-white/10 pb-6">
              <div className="flex items-start gap-4">
                <span className="text-lg font-bold text-[#f59e0b]">01</span>
                <div>
                  <h3 className="text-lg font-bold">Fresh perspective</h3>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                    We challenge conventional recruitment practices with
                    smarter, more adaptive talent solutions.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-b border-white/10 pb-6">
              <div className="flex items-start gap-4">
                <span className="text-lg font-bold text-[#f59e0b]">02</span>
                <div>
                  <h3 className="text-lg font-bold">Efficiency redefined</h3>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                    Streamlined processes and data-informed insights help you
                    find and onboard the right talent swiftly.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-start gap-4">
                <span className="text-lg font-bold text-[#f59e0b]">03</span>
                <div>
                  <h3 className="text-lg font-bold">Commitment to growth</h3>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                    We do not just fill vacancies. We support clients and
                    candidates as they grow, every step of the way.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. OPEN OPPORTUNITIES (JOB LISTINGS & APPLICATION FORM)   */}
      {/* ========================================================= */}
      <section id="opportunities" className="py-24 px-6 md:px-12 bg-[#fbf8ef]">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider uppercase text-[#0f766e]">
                Open Opportunities
              </span>
              <h2 className="text-4xl md:text-5xl font-black mt-1 tracking-tight text-[#1e2b5e]">
                Find a place to <span className="text-[#0f766e]">grow.</span>
              </h2>
            </div>
            <p className="text-xs md:text-sm text-gray-500 max-w-xs leading-relaxed">
              These are a few of the teams looking for thoughtful, capable
              people right now.
            </p>
          </div>

          <div className="relative mb-8">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search roles, companies, or locations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white pl-12 pr-4 py-3.5 rounded-full border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1e2b5e] text-sm text-gray-700"
            />
          </div>

          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 text-gray-500">
                No open positions found matching your search.
              </div>
            ) : (
              filteredJobs.map((job) => {
                const isExpanded = expandedJobId === job.id;

                return (
                  <div
                    key={job.id}
                    className={`bg-white rounded-3xl border transition-all duration-300 shadow-sm overflow-hidden ${
                      isExpanded
                        ? "border-[#1e2b5e] ring-1 ring-[#1e2b5e]"
                        : "border-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <div
                      onClick={() => toggleExpand(job.id)}
                      className="p-5 md:p-6 flex items-center justify-between cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#fdf3db] flex items-center justify-center text-[#d97706] font-bold">
                          <Briefcase className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-[#1e2b5e]">
                            {job.job_title}{" "}
                            <span className="font-normal text-gray-500">
                              — {job.clients?.client_name}
                            </span>
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{job.employment_type || "Full-time"}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <div className="hidden sm:flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#0f766e]" />
                          <span>{job.location || "Pasig City"}</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-gray-100 p-6 md:p-8 bg-[#fafaf8]">
                        {submittedSuccess ? (
                          <div className="text-center py-8">
                            <CheckCircle className="w-12 h-12 text-[#0f766e] mx-auto mb-3" />
                            <h4 className="text-xl font-bold text-[#1e2b5e]">
                              Application Submitted!
                            </h4>
                            <p className="text-sm text-gray-600 mt-1 max-w-md mx-auto">
                              Thank you for your interest. We have received your
                              details and our team will review your
                              qualifications.
                            </p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            {/* Left Side: Dynamic Description & Qualifications */}
                            <div className="lg:col-span-4 space-y-4">
                              <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                  Position Overview
                                </h4>
                                <p className="font-bold text-lg text-[#1e2b5e] mt-1">
                                  {job.job_title}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {job.clients?.client_name}
                                </p>
                              </div>

                              <div className="bg-white p-4 rounded-2xl border border-gray-100 text-xs space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-400">
                                    Location:
                                  </span>
                                  <span className="font-semibold">
                                    {job.location || "Pasig City"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-400">Type:</span>
                                  <span className="font-semibold">
                                    {job.employment_type || "Full-Time"}
                                  </span>
                                </div>
                              </div>

                              {/* Real-time Job Description and Criteria */}
                              <div className="bg-white p-4.5 rounded-2xl border border-gray-200/70 space-y-4">
                                <div>
                                  <h5 className="text-[10px] font-bold text-[#1e2b5e] uppercase tracking-wider mb-1.5">
                                    Job Description
                                  </h5>
                                  <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                                    {getJobDescription(job)}
                                  </p>
                                </div>

                                <div className="border-t border-gray-100 pt-3 space-y-1.5">
                                  <h5 className="text-[10px] font-bold text-[#1e2b5e] uppercase tracking-wider mb-1">
                                    Job Qualifications
                                  </h5>
                                  <div className="text-xs text-gray-600 space-y-1">
                                    <p>
                                      • <strong>Age:</strong>{" "}
                                      {job.max_age
                                        ? `Up to ${job.max_age} years old`
                                        : "Open to all ages"}
                                    </p>
                                    <p>
                                      • <strong>Gender:</strong>{" "}
                                      {job.required_gender || "Any"}
                                    </p>
                                    <p>
                                      • <strong>Min Height:</strong>{" "}
                                      {job.min_height
                                        ? `${job.min_height} cm`
                                        : "Not specified"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Right Side: Form & OCR Uploader */}
                            <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                              <form
                                onSubmit={(e) =>
                                  handleApplicationSubmit(e, job.id)
                                }
                                className="space-y-4"
                              >
                                <div className="border-2 border-dashed border-gray-200 hover:border-[#1e2b5e] rounded-2xl p-5 text-center transition">
                                  <input
                                    type="file"
                                    id={`resume-upload-${job.id}`}
                                    accept=".pdf,image/*"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                  />
                                  <label
                                    htmlFor={`resume-upload-${job.id}`}
                                    className="cursor-pointer flex flex-col items-center gap-1.5"
                                  >
                                    <Upload className="w-6 h-6 text-[#1e2b5e]" />
                                    <span className="text-xs font-bold text-[#1e2b5e]">
                                      {file
                                        ? file.name
                                        : "Upload Resume (PDF or Image)"}
                                    </span>
                                    <span className="text-[10px] text-gray-400">
                                      {scanning
                                        ? "Reading resume details..."
                                        : "Click to browse file and auto-fill details"}
                                    </span>
                                  </label>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div>
                                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                                      Full Name
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Juan Dela Cruz"
                                      value={formData.name}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          name: e.target.value,
                                        })
                                      }
                                      required
                                      className="w-full mt-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                                      Contact Number
                                    </label>
                                    <input
                                      type="tel"
                                      placeholder="09171234567"
                                      value={formData.contact_number}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          contact_number: e.target.value,
                                        })
                                      }
                                      required
                                      className="w-full mt-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                                      Age
                                    </label>
                                    <input
                                      type="number"
                                      placeholder="e.g. 23"
                                      value={formData.age}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          age: e.target.value,
                                        })
                                      }
                                      required
                                      className="w-full mt-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                                      Gender
                                    </label>
                                    <select
                                      value={formData.gender}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          gender: e.target.value,
                                        })
                                      }
                                      required
                                      className="w-full mt-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                                    >
                                      <option value="">Select Gender</option>
                                      <option value="Male">Male</option>
                                      <option value="Female">Female</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                                      Height (cm)
                                    </label>
                                    <input
                                      type="number"
                                      placeholder="e.g. 165"
                                      value={formData.height}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          height: e.target.value,
                                        })
                                      }
                                      required
                                      className="w-full mt-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                                      Home Address
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="City / Municipality"
                                      value={formData.location}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          location: e.target.value,
                                        })
                                      }
                                      required
                                      className="w-full mt-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                                    />
                                  </div>
                                </div>

                                {statusMsg && (
                                  <p className="text-xs font-medium text-gray-600 bg-gray-50 p-2.5 rounded-lg">
                                    {statusMsg}
                                  </p>
                                )}

                                <button
                                  type="submit"
                                  disabled={submitting || scanning}
                                  className="w-full py-3 bg-[#1e2b5e] hover:bg-[#162046] text-white font-bold rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  {submitting
                                    ? "Submitting..."
                                    : "Submit Application"}
                                  <ArrowRight className="w-4 h-4" />
                                </button>
                              </form>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-10 bg-[#ebe5d8] p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-sm text-[#1e2b5e]">
                Nothing here that feels like you?
              </h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Send your resume anyway. We keep good people in mind.
              </p>
            </div>
            <button className="text-xs font-bold text-[#1e2b5e] flex items-center gap-1 hover:underline cursor-pointer">
              Send your Resume <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. CONTACT US SECTION                                     */}
      {/* ========================================================= */}
      <section id="contact" className="py-24 px-6 md:px-12 bg-[#e2e4ea]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold tracking-widest text-[#f59e0b] uppercase block">
              Contact Us
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-[#1e2b5e] tracking-tight leading-tight">
              Good work <br />
              starts <span className="text-[#f59e0b]">here.</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 max-w-sm leading-relaxed">
              Whether you are building a team or building your career, we would
              like to hear what is next for you.
            </p>

            <div className="pt-6 space-y-1 text-xs text-gray-600 font-medium">
              <p className="font-bold text-[#1e2b5e]">
                Saint Gabrielle HR Solutions, Inc.
              </p>
              <p>(02) 8584-0548 • +63 9171557367</p>
              <p>34 Wilson Street Greenhills, San Juan City, Philippines</p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-8 rounded-3xl shadow-md border border-gray-200/60">
            {contactSent ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-[#0f766e] mx-auto mb-2" />
                <h4 className="font-bold text-lg text-[#1e2b5e]">
                  Message Sent!
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Thank you for reaching out. We will get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                      Your name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Andres Perez"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                      required
                      className="w-full mt-1 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="andres@gmail.com"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          email: e.target.value,
                        })
                      }
                      required
                      className="w-full mt-1 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase">
                    I am looking to...
                  </label>
                  <input
                    type="text"
                    placeholder="Build a dependable team"
                    value={contactForm.lookingFor}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        lookingFor: e.target.value,
                      })
                    }
                    className="w-full mt-1 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase">
                    Tell us a little more
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Hello! Let us know how we can help..."
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        message: e.target.value,
                      })
                    }
                    required
                    className="w-full mt-1 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#5c6c9e] hover:bg-[#1e2b5e] text-white font-bold rounded-xl text-sm transition shadow cursor-pointer"
                >
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. CALL-TO-ACTION BANNER                                  */}
      {/* ========================================================= */}
      <section className="py-20 px-6 md:px-12 bg-[#f59e0b] relative overflow-hidden">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 border-[40px] border-white/10 rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div>
            <span className="text-xs font-black tracking-widest text-[#1e2b5e] uppercase block">
              Ready when you are
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-[#1e2b5e] tracking-tight mt-1">
              Let’s make <br className="hidden sm:inline" /> work better.
            </h2>
          </div>

          <button
            onClick={() => scrollToSection("contact")}
            className="bg-[#1e2b5e] hover:bg-[#151f42] text-white font-extrabold text-sm px-8 py-4 rounded-full flex items-center gap-3 shadow-xl transition cursor-pointer"
          >
            Talk to Saint Gabrielle ↗
          </button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. FOOTER                                                 */}
      {/* ========================================================= */}
      <footer className="bg-[#1e2b5e] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full text-[#1e2b5e]">
                <div className="w-5 h-5 rounded-full bg-[#1e2b5e] text-[#f59e0b] flex items-center justify-center font-bold text-[10px]">
                  ▲
                </div>
                <span className="font-extrabold text-xs tracking-tight">
                  SAINT GABRIELLE
                </span>
              </div>
              <p className="text-xs text-gray-300 max-w-sm leading-relaxed">
                Connecting people to opportunities. Helping organizations build
                capable, committed teams.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2">
              <h5 className="text-[11px] font-black uppercase tracking-wider text-[#f59e0b]">
                Navigate
              </h5>
              <ul className="space-y-1.5 text-xs text-gray-300">
                <li>
                  <button
                    onClick={() => scrollToSection("home")}
                    className="hover:text-white transition cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <a href="/about" className="hover:text-white transition">
                    About
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("services")}
                    className="hover:text-white transition cursor-pointer"
                  >
                    Services
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("edge")}
                    className="hover:text-white transition cursor-pointer"
                  >
                    Our edge
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2">
              <h5 className="text-[11px] font-black uppercase tracking-wider text-[#f59e0b]">
                Connect
              </h5>
              <ul className="space-y-1.5 text-xs text-gray-300">
                <li>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
            <p>
              © {new Date().getFullYear()} Saint Gabrielle HR Solutions, Inc.
            </p>
            <div className="flex items-center gap-4">
              <p className="font-serif italic text-gray-300">
                Your needs. Our Solutions.
              </p>
              <a
                href="/login"
                className="text-gray-500 hover:text-gray-300 transition text-[11px]"
              >
                Admin Portal
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
