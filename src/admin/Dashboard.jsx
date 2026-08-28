import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  LayoutDashboard,
  Layers,
  BarChart3,
  Users,
  FolderKanban,
  LogOut,
  Search,
  Bell,
  Download,
  Plus,
  ArrowUpRight,
  ChevronRight,
  MoreHorizontal,
  Edit2,
  Check,
  X,
  FileText,
  ExternalLink,
  Eye,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [jobPositions, setJobPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [timeframe, setTimeframe] = useState("weekly");

  // Inline Editing States
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    status: "",
    job_position_id: "",
  });
  const [savingId, setSavingId] = useState(null);

  // Resume Preview Modal State
  const [previewResumeUrl, setPreviewResumeUrl] = useState(null);
  const [previewApplicantName, setPreviewApplicantName] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const { data: appData, error: appError } = await supabase
      .from("applicants")
      .select("*, job_positions(id, job_title, clients(client_name))")
      .order("created_at", { ascending: false });

    const { data: jobsData } = await supabase
      .from("job_positions")
      .select("id, job_title, clients(client_name)");

    if (!appError && appData) {
      setApplicants(appData);
    }
    if (jobsData) {
      setJobPositions(jobsData);
    }

    setLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const getGreeting = () => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) return "Good Morning";
    if (currentHour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Helper para makuha ang buong URL ng Resume
  const getResumeUrl = (filePath) => {
    if (!filePath) return null;
    // Kung full URL na (http...)
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }
    // Kung nakalagay sa Supabase Storage bucket na 'resumes'
    const { data } = supabase.storage.from("resumes").getPublicUrl(filePath);
    if (data?.publicUrl) return data.publicUrl;

    // Fallback sa backend uploads folder
    return `http://localhost:5000/uploads/${filePath}`;
  };

  const openResumePreview = (item) => {
    const url = getResumeUrl(item.file_path);
    if (url) {
      setPreviewResumeUrl(url);
      setPreviewApplicantName(item.name || "Applicant");
    } else {
      alert("No resume file attached for this applicant.");
    }
  };

  // Inline Edit Handlers
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditFormData({
      status: item.status || "For review",
      job_position_id: item.job_position_id || jobPositions[0]?.id || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (applicantId) => {
    setSavingId(applicantId);

    const { error } = await supabase
      .from("applicants")
      .update({
        status: editFormData.status,
        job_position_id: editFormData.job_position_id
          ? parseInt(editFormData.job_position_id)
          : null,
      })
      .eq("id", applicantId);

    if (!error) {
      setApplicants((prev) =>
        prev.map((a) => {
          if (a.id === applicantId) {
            const matchedJob = jobPositions.find(
              (j) => j.id === parseInt(editFormData.job_position_id),
            );
            return {
              ...a,
              status: editFormData.status,
              job_position_id: parseInt(editFormData.job_position_id),
              job_positions: matchedJob || a.job_positions,
            };
          }
          return a;
        }),
      );
      setEditingId(null);
    } else {
      alert("Failed to update: " + error.message);
    }
    setSavingId(null);
  };

  // Metrics Calculations
  const totalCount = applicants.length;
  const approvedCount = applicants.filter(
    (a) => a.status === "Passed" || a.status === "Approved",
  ).length;
  const forReviewCount = applicants.filter(
    (a) => a.status === "Reconsideration" || a.status === "For review",
  ).length;
  const appliedCount = totalCount - (approvedCount + forReviewCount);

  const approvedPercent =
    totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;
  const reviewPercent =
    totalCount > 0 ? Math.round((forReviewCount / totalCount) * 100) : 0;
  const appliedPercent =
    totalCount > 0 ? 100 - approvedPercent - reviewPercent : 0;

  // Dynamic Chart Data Generator
  const chartData = useMemo(() => {
    if (timeframe === "weekly") {
      const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
      const counts = { MON: 0, TUE: 0, WED: 0, THU: 0, FRI: 0, SAT: 0, SUN: 0 };

      applicants.forEach((app) => {
        if (app.created_at) {
          const d = new Date(app.created_at);
          const dayName = days[d.getDay()];
          counts[dayName] = (counts[dayName] || 0) + 1;
        }
      });

      return ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => ({
        name: day,
        applicants: counts[day],
      }));
    } else {
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const counts = {};
      months.forEach((m) => (counts[m] = 0));

      applicants.forEach((app) => {
        if (app.created_at) {
          const d = new Date(app.created_at);
          const monthName = months[d.getMonth()];
          counts[monthName] = (counts[monthName] || 0) + 1;
        }
      });

      return months.map((m) => ({
        name: m,
        applicants: counts[m],
      }));
    }
  }, [applicants, timeframe]);

  // Search Filter
  const filteredApplicants = applicants.filter(
    (a) =>
      a.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.job_positions?.job_title
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      a.location?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getStatusBadge = (status) => {
    if (status === "Passed" || status === "Approved") {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#d1fae5] text-[#065f46]">
          Approved
        </span>
      );
    }
    if (status === "Reconsideration" || status === "For review") {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#fef3c7] text-[#92400e]">
          For review
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#e0e7ff] text-[#3730a3]">
        Applied
      </span>
    );
  };

  const formatApplicantDate = (timestamp) => {
    if (!timestamp) return "Today";
    const d = new Date(timestamp);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex h-screen bg-[#f7f8fb] text-[#1e2b5e] font-sans antialiased overflow-hidden">
      {/* 1. LEFT SIDEBAR */}
      <aside className="w-64 bg-[#1e2b5e] text-white flex flex-col justify-between p-6 shrink-0 shadow-xl z-20">
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-white text-[#1e2b5e] flex items-center justify-center font-bold text-sm shadow">
              ▲
            </div>
            <div>
              <span className="font-black text-sm tracking-tight block leading-none">
                SAINT GABRIELLE
              </span>
              <span className="text-[9px] font-semibold tracking-widest text-emerald-400 block uppercase">
                HR Solutions
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 text-white font-semibold text-xs transition shadow-sm cursor-pointer">
              <LayoutDashboard className="w-4 h-4 text-[#f59e0b]" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => navigate("/clients")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-gray-300 hover:text-white font-semibold text-xs transition cursor-pointer"
            >
              <FolderKanban className="w-4 h-4 text-gray-400" />
              <span>Manage Clients & Jobs</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-gray-300 hover:text-white font-semibold text-xs transition cursor-pointer">
              <Users className="w-4 h-4 text-gray-400" />
              <span>All Candidates</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-gray-300 hover:text-white font-semibold text-xs transition cursor-pointer">
              <BarChart3 className="w-4 h-4 text-gray-400" />
              <span>Analytics</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-gray-300 hover:text-white font-semibold text-xs transition cursor-pointer">
              <Layers className="w-4 h-4 text-gray-400" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#f59e0b] text-[#1e2b5e] font-bold flex items-center justify-center text-xs uppercase">
                T
              </div>
              <div>
                <p className="font-bold text-xs leading-none">Tom</p>
                <p className="text-[10px] text-gray-400 mt-1">
                  Administrative Assistant
                </p>
              </div>
            </div>
            <MoreHorizontal className="w-4 h-4 text-gray-400 cursor-pointer" />
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="px-8 py-5 flex items-center justify-between border-b border-gray-200/70 bg-white/70 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
            <span>Workplace</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#1e2b5e] font-bold">Overview</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search applicant..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-1.5 bg-gray-100/80 rounded-full text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1e2b5e] w-48 transition-all focus:w-64"
              />
            </div>

            <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition cursor-pointer">
              <Bell className="w-4 h-4" />
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-full transition cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button
              onClick={() => navigate("/jobs")}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#f59e0b] hover:bg-[#d97706] text-[#1e2b5e] text-xs font-extrabold rounded-full transition shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Applicant
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-8 space-y-8 max-w-7xl">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <h1 className="text-3xl font-black tracking-tight text-[#1e2b5e] mt-1">
              {getGreeting()}, Tom
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Here is what is happening across your talent pipeline today.
            </p>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#1e2b5e] text-white p-6 rounded-3xl relative overflow-hidden shadow-lg border-b-4 border-[#f59e0b]">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-gray-300">
                  Total Applicants
                </span>
                <span className="text-xs bg-white/10 px-2 py-0.5 rounded-lg text-[#f59e0b]">
                  24h
                </span>
              </div>
              <p className="text-4xl font-black mt-4 mb-2">{totalCount}</p>
              <p className="text-[11px] text-gray-300 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-bold">12.5%</span> vs
                last week
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-gray-500">
                  Approved
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <div>
                <p className="text-4xl font-black text-[#1e2b5e] mt-2 mb-2">
                  {approvedCount.toString().padStart(2, "0")}
                </p>
                <p className="text-[11px] text-gray-400 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 font-semibold">
                    {approvedPercent}%
                  </span>{" "}
                  pass rate
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-gray-500">
                  For Review
                </span>
                <span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
              </div>
              <div>
                <p className="text-4xl font-black text-[#1e2b5e] mt-2 mb-2">
                  {forReviewCount.toString().padStart(2, "0")}
                </p>
                <p className="text-[11px] text-gray-400">
                  <span className="text-[#f59e0b] font-semibold">
                    {forReviewCount} candidates
                  </span>{" "}
                  need review
                </p>
              </div>
            </div>
          </div>

          {/* Chart & Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white p-7 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-sm text-[#1e2b5e]">
                    Application Trend
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    {timeframe === "weekly"
                      ? "Weekly applicant intake overview"
                      : "Monthly intake overview"}
                  </p>
                </div>

                <div className="flex gap-1 text-[11px] text-gray-400 bg-gray-50 p-1 rounded-xl">
                  <button
                    onClick={() => setTimeframe("weekly")}
                    className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                      timeframe === "weekly"
                        ? "bg-white shadow-xs text-[#1e2b5e]"
                        : "hover:text-[#1e2b5e]"
                    }`}
                  >
                    Weekly
                  </button>
                  <button
                    onClick={() => setTimeframe("monthly")}
                    className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                      timeframe === "monthly"
                        ? "bg-white shadow-xs text-[#1e2b5e]"
                        : "hover:text-[#1e2b5e]"
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              <div className="h-48 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="applicantWave"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#6366f1"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="95%"
                          stopColor="#6366f1"
                          stopOpacity={0.0}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e2b5e",
                        borderRadius: "12px",
                        border: "none",
                        color: "#fff",
                        fontSize: "11px",
                        fontWeight: "bold",
                      }}
                      itemStyle={{ color: "#f59e0b" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="applicants"
                      stroke="#6366f1"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#applicantWave)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white p-7 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm text-[#1e2b5e]">
                  Pipeline Snapshot
                </h3>
                <p className="text-[11px] text-gray-400">
                  All active applications
                </p>

                <div className="mt-4 p-4 rounded-2xl bg-[#fbf8ef] flex justify-between items-baseline">
                  <span className="text-3xl font-black text-[#1e2b5e]">
                    {totalCount}
                  </span>
                  <span className="text-[11px] font-bold text-gray-500 uppercase">
                    Total in queue
                  </span>
                </div>

                <div className="flex h-2 rounded-full overflow-hidden mt-4 bg-gray-100 gap-1">
                  <div
                    style={{ width: `${appliedPercent}%` }}
                    className="bg-[#1e2b5e] rounded-full"
                  />
                  <div
                    style={{ width: `${reviewPercent}%` }}
                    className="bg-[#f59e0b] rounded-full"
                  />
                  <div
                    style={{ width: `${approvedPercent}%` }}
                    className="bg-[#0f766e] rounded-full"
                  />
                </div>

                <div className="mt-6 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#1e2b5e]"></span>
                      <span className="text-gray-600 font-medium">Applied</span>
                    </div>
                    <span className="font-bold text-gray-800">
                      {appliedCount}{" "}
                      <span className="text-gray-400 font-normal">
                        ({appliedPercent}%)
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
                      <span className="text-gray-600 font-medium">
                        For review
                      </span>
                    </div>
                    <span className="font-bold text-gray-800">
                      {forReviewCount}{" "}
                      <span className="text-gray-400 font-normal">
                        ({reviewPercent}%)
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#0f766e]"></span>
                      <span className="text-gray-600 font-medium">
                        Approved
                      </span>
                    </div>
                    <span className="font-bold text-gray-800">
                      {approvedCount}{" "}
                      <span className="text-gray-400 font-normal">
                        ({approvedPercent}%)
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* LATEST APPLICANTS TABLE WITH RESUME FILE ACCESS           */}
          {/* ========================================================= */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base text-[#1e2b5e]">
                  Latest Applicants
                </h3>
                <p className="text-xs text-gray-400">
                  Recent submissions processed by automated OCR screening
                </p>
              </div>
              <button
                onClick={() => navigate("/jobs")}
                className="text-xs font-bold text-[#1e2b5e] hover:text-[#f59e0b] flex items-center gap-1 transition cursor-pointer"
              >
                View live job board <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-gray-400">
                Loading applicant data...
              </div>
            ) : filteredApplicants.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                No applicants found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Applicant</th>
                      <th className="py-3 px-4">Role & Client</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Resume</th>
                      <th className="py-3 px-4">Applied</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs">
                    {filteredApplicants.map((item) => {
                      const isEditing = editingId === item.id;
                      const hasResume = Boolean(item.file_path);

                      return (
                        <tr
                          key={item.id}
                          className={`transition ${isEditing ? "bg-amber-50/40" : "hover:bg-gray-50/80"}`}
                        >
                          {/* Name & Contact */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-xs uppercase">
                                {item.name ? item.name.charAt(0) : "U"}
                              </div>
                              <div>
                                <p className="font-bold text-[#1e2b5e]">
                                  {item.name || "Unnamed"}
                                </p>
                                <p className="text-[11px] text-gray-400">
                                  {item.contact_number || "No contact"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Role & Client */}
                          <td className="py-4 px-4">
                            {isEditing ? (
                              <select
                                value={editFormData.job_position_id}
                                onChange={(e) =>
                                  setEditFormData({
                                    ...editFormData,
                                    job_position_id: e.target.value,
                                  })
                                }
                                className="px-2 py-1 bg-white border border-gray-300 rounded-lg text-xs font-medium focus:ring-1 focus:ring-[#1e2b5e] focus:outline-none"
                              >
                                {jobPositions.map((jp) => (
                                  <option key={jp.id} value={jp.id}>
                                    {jp.job_title} ({jp.clients?.client_name})
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <div>
                                <p className="font-semibold text-gray-800">
                                  {item.job_positions?.job_title ||
                                    "General Applicant"}
                                </p>
                                <p className="text-[10px] text-gray-400">
                                  {item.job_positions?.clients?.client_name ||
                                    "Saint Gabrielle"}
                                </p>
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-4 px-4">
                            {isEditing ? (
                              <select
                                value={editFormData.status}
                                onChange={(e) =>
                                  setEditFormData({
                                    ...editFormData,
                                    status: e.target.value,
                                  })
                                }
                                className="px-2 py-1 bg-white border border-gray-300 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#1e2b5e] focus:outline-none"
                              >
                                <option value="Approved">Approved</option>
                                <option value="For review">For review</option>
                                <option value="Applied">Applied</option>
                              </select>
                            ) : (
                              getStatusBadge(item.status)
                            )}
                          </td>

                          {/* Location */}
                          <td className="py-4 px-4 text-gray-600 font-medium">
                            {item.location || "Pasig City"}
                          </td>

                          {/* RESUME FILE ACCESS COLUMN */}
                          <td className="py-4 px-4">
                            {hasResume ? (
                              <button
                                onClick={() => openResumePreview(item)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-gray-100 hover:bg-[#1e2b5e] text-gray-700 hover:text-white text-[11px] font-bold transition shadow-2xs group cursor-pointer"
                                title="View uploaded resume"
                              >
                                <FileText className="w-3.5 h-3.5 text-[#f59e0b] group-hover:text-white transition" />
                                <span>View File</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-gray-400 italic">
                                No File
                              </span>
                            )}
                          </td>

                          {/* Applied Date */}
                          <td className="py-4 px-4 text-gray-400 font-medium text-[11px]">
                            {formatApplicantDate(item.created_at)}
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-center">
                            {isEditing ? (
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => saveEdit(item.id)}
                                  disabled={savingId === item.id}
                                  className="p-1.5 bg-[#0f766e] text-white rounded-lg hover:bg-[#0d625c] transition shadow-xs cursor-pointer"
                                  title="Save Changes"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="p-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => startEdit(item)}
                                className="p-1.5 text-gray-400 hover:text-[#1e2b5e] hover:bg-gray-100 rounded-lg transition cursor-pointer"
                                title="Edit Role & Status"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ========================================================= */}
      {/* 3. RESUME PREVIEW MODAL                                   */}
      {/* ========================================================= */}
      {previewResumeUrl && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#f59e0b]" />
                <div>
                  <h3 className="font-bold text-sm text-[#1e2b5e]">
                    Resume Document — {previewApplicantName}
                  </h3>
                  <p className="text-[10px] text-gray-400">
                    Uploaded resume attachment
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={previewResumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-xs font-bold text-[#1e2b5e] hover:bg-gray-100 rounded-xl transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open in New Tab
                </a>
                <button
                  onClick={() => setPreviewResumeUrl(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-200 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Viewer Frame */}
            <div className="flex-1 bg-gray-100 p-2 overflow-hidden flex items-center justify-center">
              <iframe
                src={previewResumeUrl}
                title="Resume Preview"
                className="w-full h-full rounded-2xl border border-gray-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
