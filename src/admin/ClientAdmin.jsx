import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  ArrowLeft,
  MapPin,
  Clock,
  Sliders,
} from "lucide-react";

export default function ClientAdmin() {
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("jobs");

  // Exact Database Schema Form State
  const [jobForm, setJobForm] = useState({
    id: null,
    client_id: "",
    job_title: "",
    location: "",
    employment_type: "Full Time",
    description: "",
    required_gender: "Any",
    max_age: "35",
    min_height: "155",
  });
  const [isEditingJob, setIsEditingJob] = useState(false);
  const [jobModalOpen, setJobModalOpen] = useState(false);

  // Client Form State
  const [clientForm, setClientForm] = useState({
    client_id: null,
    client_name: "",
    is_active: true,
  });
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [clientModalOpen, setClientModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    // Fetch Clients
    const { data: clientsData } = await supabase
      .from("clients")
      .select("*")
      .order("client_name", { ascending: true });

    // Fetch Jobs with Client Data
    const { data: jobsData } = await supabase
      .from("job_positions")
      .select("*, clients(client_name, is_active)")
      .order("created_at", { ascending: false });

    if (clientsData) setClients(clientsData);
    if (jobsData) setJobs(jobsData);

    setLoading(false);
  };

  // ==========================================
  // JOB CRUD (Accurate Column Mapping)
  // ==========================================
  const handleOpenJobModal = (job = null) => {
    if (job) {
      setIsEditingJob(true);
      const savedDesc = localStorage.getItem(`job_desc_${job.id}`) || "";

      setJobForm({
        id: job.id,
        client_id: job.client_id || "",
        job_title: job.job_title || "",
        location: job.location || "",
        employment_type: job.employment_type || "Full Time",
        description: savedDesc,
        required_gender: job.required_gender || "Any",
        max_age: job.max_age ? String(job.max_age) : "35",
        min_height: job.min_height ? String(job.min_height) : "155",
      });
    } else {
      setIsEditingJob(false);
      setJobForm({
        id: null,
        client_id: clients[0]?.client_id || "",
        job_title: "",
        location: "",
        employment_type: "Full Time",
        description: "",
        required_gender: "Any",
        max_age: "35",
        min_height: "155",
      });
    }
    setJobModalOpen(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();

    // Sumusunod sa exact columns ng `job_positions` table
    const payload = {
      client_id: jobForm.client_id,
      job_title: jobForm.job_title,
      location: jobForm.location,
      employment_type: jobForm.employment_type,
      required_gender: jobForm.required_gender || "Any",
      max_age: jobForm.max_age ? parseInt(jobForm.max_age) : null,
      min_height: jobForm.min_height ? parseInt(jobForm.min_height) : null,
    };

    if (isEditingJob) {
      const { error } = await supabase
        .from("job_positions")
        .update(payload)
        .eq("id", jobForm.id);

      if (!error) {
        if (jobForm.description) {
          localStorage.setItem(`job_desc_${jobForm.id}`, jobForm.description);
        }
        fetchData();
        setJobModalOpen(false);
      } else {
        alert("Error updating job: " + error.message);
      }
    } else {
      const { data, error } = await supabase
        .from("job_positions")
        .insert([payload])
        .select();

      if (!error) {
        if (data && data[0] && jobForm.description) {
          localStorage.setItem(`job_desc_${data[0].id}`, jobForm.description);
        }
        fetchData();
        setJobModalOpen(false);
      } else {
        alert("Error creating job: " + error.message);
      }
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job position?"))
      return;

    const { error } = await supabase
      .from("job_positions")
      .delete()
      .eq("id", id);

    if (!error) {
      localStorage.removeItem(`job_desc_${id}`);
      fetchData();
    } else {
      alert("Error deleting job: " + error.message);
    }
  };

  // ==========================================
  // CLIENT CRUD (Accurate Column Mapping)
  // ==========================================
  const handleOpenClientModal = (client = null) => {
    if (client) {
      setIsEditingClient(true);
      setClientForm({
        client_id: client.client_id,
        client_name: client.client_name || "",
        is_active: client.is_active !== false,
      });
    } else {
      setIsEditingClient(false);
      setClientForm({
        client_id: null,
        client_name: "",
        is_active: true,
      });
    }
    setClientModalOpen(true);
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();

    const payload = {
      client_name: clientForm.client_name,
      is_active: clientForm.is_active,
    };

    if (isEditingClient) {
      const { error } = await supabase
        .from("clients")
        .update(payload)
        .eq("client_id", clientForm.client_id);

      if (!error) {
        fetchData();
        setClientModalOpen(false);
      } else {
        alert("Error updating client: " + error.message);
      }
    } else {
      const { error } = await supabase.from("clients").insert([payload]);

      if (!error) {
        fetchData();
        setClientModalOpen(false);
      } else {
        alert("Error adding client: " + error.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fb] text-[#1e2b5e] font-sans antialiased p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2.5 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 text-gray-600 transition shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-[#1e2b5e]">
                Manage Clients & Job Listings
              </h1>
              <p className="text-xs text-gray-500">
                Configure client partners and publish criteria for OCR screening
              </p>
            </div>
          </div>

          <div className="flex bg-gray-200/80 p-1.5 rounded-2xl text-xs font-bold">
            <button
              onClick={() => setActiveTab("jobs")}
              className={`px-4 py-2 rounded-xl transition cursor-pointer ${
                activeTab === "jobs"
                  ? "bg-white text-[#1e2b5e] shadow-xs"
                  : "text-gray-500 hover:text-[#1e2b5e]"
              }`}
            >
              Job Openings ({jobs.length})
            </button>
            <button
              onClick={() => setActiveTab("clients")}
              className={`px-4 py-2 rounded-xl transition cursor-pointer ${
                activeTab === "clients"
                  ? "bg-white text-[#1e2b5e] shadow-xs"
                  : "text-gray-500 hover:text-[#1e2b5e]"
              }`}
            >
              Partner Clients ({clients.length})
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 1. JOBS LIST TAB                                          */}
        {/* ========================================================= */}
        {activeTab === "jobs" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-[#1e2b5e]">
                All Job Positions
              </h2>
              <button
                onClick={() => handleOpenJobModal()}
                className="bg-[#1e2b5e] hover:bg-[#151f42] text-white text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#f59e0b]" /> Add New Job
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12 text-xs text-gray-400">
                Loading jobs...
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 text-xs text-gray-500">
                No job positions created yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job) => {
                  const savedDesc = localStorage.getItem(`job_desc_${job.id}`);
                  return (
                    <div
                      key={job.id}
                      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#0f766e] bg-[#e6f4ea] px-2.5 py-0.5 rounded-md">
                              {job.clients?.client_name || "General Client"}
                            </span>
                            <h3 className="text-lg font-black text-[#1e2b5e] mt-1">
                              {job.job_title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleOpenJobModal(job)}
                              className="p-1.5 text-gray-400 hover:text-[#1e2b5e] hover:bg-gray-100 rounded-lg transition cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteJob(job.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#0f766e]" />{" "}
                            {job.location || "Pasig City"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />{" "}
                            {job.employment_type || "Full Time"}
                          </span>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs">
                          <div>
                            <span className="font-bold text-gray-400 text-[10px] uppercase">
                              Job Description:
                            </span>
                            <p className="text-gray-600 line-clamp-2 mt-0.5">
                              {savedDesc ||
                                "Standard role duties and operations."}
                            </p>
                          </div>
                          <div>
                            <span className="font-bold text-gray-400 text-[10px] uppercase">
                              Screening Criteria:
                            </span>
                            <p className="text-gray-600 font-semibold mt-0.5">
                              Max Age: {job.max_age || 35} yrs • Gender:{" "}
                              {job.required_gender || "Any"} • Min Height:{" "}
                              {job.min_height || 155} cm
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 2. CLIENTS TAB                                            */}
        {/* ========================================================= */}
        {activeTab === "clients" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-[#1e2b5e]">
                Partner Clients
              </h2>
              <button
                onClick={() => handleOpenClientModal()}
                className="bg-[#1e2b5e] hover:bg-[#151f42] text-white text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#f59e0b]" /> Add New Client
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-3 px-6">Client Name</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs">
                  {clients.map((client) => (
                    <tr
                      key={client.client_id}
                      className="hover:bg-gray-50/80 transition"
                    >
                      <td className="py-4 px-6 font-bold text-[#1e2b5e]">
                        {client.client_name}
                      </td>
                      <td className="py-4 px-6">
                        {client.is_active !== false ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#d1fae5] text-[#065f46]">
                            Active
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleOpenClientModal(client)}
                          className="p-1.5 text-gray-400 hover:text-[#1e2b5e] hover:bg-gray-100 rounded-lg transition cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 3. MODAL: CREATE / EDIT JOB                               */}
      {/* ========================================================= */}
      {jobModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 my-8">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-black text-lg text-[#1e2b5e]">
                  {isEditingJob ? "Edit Job Opening" : "Create New Job Opening"}
                </h3>
                <p className="text-[11px] text-gray-400">
                  Position details and OCR auto-screening rules
                </p>
              </div>
              <button
                onClick={() => setJobModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-4 text-xs">
              {/* Job Title & Client */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-500 uppercase text-[10px] block mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Grillman / Cashier"
                    value={jobForm.job_title}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, job_title: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-500 uppercase text-[10px] block mb-1">
                    Partner Client
                  </label>
                  <select
                    required
                    value={jobForm.client_id}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, client_id: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                  >
                    <option value="">Select a Client</option>
                    {clients.map((c) => (
                      <option key={c.client_id} value={c.client_id}>
                        {c.client_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Location & Employment Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-500 uppercase text-[10px] block mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Manggahan, Pasig City"
                    value={jobForm.location}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, location: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-500 uppercase text-[10px] block mb-1">
                    Employment Type
                  </label>
                  <select
                    value={jobForm.employment_type}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        employment_type: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                  >
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Contractual">Contractual</option>
                  </select>
                </div>
              </div>

              {/* Job Description (Stored Locally) */}
              <div>
                <label className="font-bold text-gray-500 uppercase text-[10px] block mb-1">
                  Job Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Daily duties and work responsibilities..."
                  value={jobForm.description}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                />
              </div>

              {/* OCR Criteria Panel (Exact Match sa Database Schema) */}
              <div className="bg-[#fbf8ef] p-4 rounded-2xl border border-amber-200/60 space-y-3">
                <div className="flex items-center gap-1.5 text-[#1e2b5e] font-bold">
                  <Sliders className="w-4 h-4 text-[#f59e0b]" />
                  <span className="text-[11px] uppercase tracking-wide">
                    OCR Screening Criteria
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Max Age */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-0.5">
                      Max Age
                    </label>
                    <input
                      type="number"
                      value={jobForm.max_age}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, max_age: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1e2b5e] text-xs font-semibold"
                    />
                  </div>

                  {/* Required Gender */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-0.5">
                      Required Gender
                    </label>
                    <select
                      value={jobForm.required_gender}
                      onChange={(e) =>
                        setJobForm({
                          ...jobForm,
                          required_gender: e.target.value,
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1e2b5e] text-xs font-semibold"
                    >
                      <option value="Any">Any</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  {/* Min Height */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-0.5">
                      Min Height (cm)
                    </label>
                    <input
                      type="number"
                      value={jobForm.min_height}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, min_height: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#1e2b5e] text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setJobModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1e2b5e] hover:bg-[#151f42] text-white font-bold transition shadow-md cursor-pointer"
                >
                  {isEditingJob ? "Save Changes" : "Create Job Opening"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. MODAL: CREATE / EDIT CLIENT                            */}
      {/* ========================================================= */}
      {clientModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h3 className="font-black text-lg text-[#1e2b5e]">
                {isEditingClient ? "Edit Partner Client" : "Add Partner Client"}
              </h3>
              <button
                onClick={() => setClientModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-gray-500 uppercase text-[10px] block mb-1">
                  Client Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Baliwag Lechon Manok"
                  value={clientForm.client_name}
                  onChange={(e) =>
                    setClientForm({
                      ...clientForm,
                      client_name: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1e2b5e]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="clientActive"
                  checked={clientForm.is_active}
                  onChange={(e) =>
                    setClientForm({
                      ...clientForm,
                      is_active: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded text-[#1e2b5e] focus:ring-[#1e2b5e]"
                />
                <label
                  htmlFor="clientActive"
                  className="font-bold text-gray-700 text-xs"
                >
                  Active Client (Show jobs publicly on website)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setClientModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1e2b5e] hover:bg-[#151f42] text-white font-bold transition shadow-md cursor-pointer"
                >
                  {isEditingClient ? "Save Client" : "Add Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
