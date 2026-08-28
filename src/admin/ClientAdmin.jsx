// src/admin/ClientAdmin.jsx
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate, Link } from "react-router-dom";

export default function ClientAdmin() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Form state for adding a new client
  const [clientForm, setClientForm] = useState({
    client_name: "",
    client_logo: "",
    industry: "",
  });

  // Form state for adding a new job position na may CRITERIA fields
  const [jobForm, setJobForm] = useState({
    client_id: "",
    job_title: "",
    location: "",
    employment_type: "",
    required_gender: "Any",
    max_age: "",
    min_height: "",
  });

  // Edit draft state na may CRITERIA fields
  const [editingJobId, setEditingJobId] = useState(null);
  const [editJobDraft, setEditJobDraft] = useState({
    job_title: "",
    location: "",
    employment_type: "",
    required_gender: "Any",
    max_age: "",
    min_height: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const checkUserAndFetch = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }
      await fetchClients();
      setLoading(false);
    };
    checkUserAndFetch();
  }, [navigate]);

  // Kukunin ang clients kasama ang bagong criteria columns ng job_positions
  const fetchClients = async () => {
    const { data, error } = await supabase
      .from("clients")
      .select("*, job_positions (*)")
      .order("created_at", { ascending: false });

    if (error) setErrorMsg(error.message);
    else setClients(data || []);
  };

  // ----- CLIENT ACTIONS -----
  const handleAddClient = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from("clients").insert([clientForm]);
    if (error) {
      alert("Could not add client: " + error.message);
    } else {
      setClientForm({ client_name: "", client_logo: "", industry: "" });
      fetchClients();
    }
  };

  const handleToggleActive = async (client) => {
    const { error } = await supabase
      .from("clients")
      .update({ is_active: !client.is_active })
      .eq("client_id", client.client_id);

    if (error) alert("Could not update client: " + error.message);
    else fetchClients();
  };

  // ----- JOB POSITION ACTIONS -----
  const handleAddJob = async (e) => {
    e.preventDefault();
    if (!jobForm.client_id) return alert("Select a client first.");

    const payload = {
      client_id: jobForm.client_id,
      job_title: jobForm.job_title,
      location: jobForm.location,
      employment_type: jobForm.employment_type,
      required_gender:
        jobForm.required_gender === "Any" ? null : jobForm.required_gender,
      max_age: jobForm.max_age ? parseInt(jobForm.max_age) : null,
      min_height: jobForm.min_height ? parseInt(jobForm.min_height) : null,
    };

    const { error } = await supabase.from("job_positions").insert([payload]);
    if (error) {
      alert("Could not add job position: " + error.message);
    } else {
      setJobForm({
        client_id: "",
        job_title: "",
        location: "",
        employment_type: "",
        required_gender: "Any",
        max_age: "",
        min_height: "",
      });
      fetchClients();
    }
  };

  const startEditJob = (job) => {
    setEditingJobId(job.id);
    setEditJobDraft({
      job_title: job.job_title || "",
      location: job.location || "",
      employment_type: job.employment_type || "",
      required_gender: job.required_gender || "Any",
      max_age: job.max_age || "",
      min_height: job.min_height || "",
    });
  };

  const cancelEditJob = () => {
    setEditingJobId(null);
    setEditJobDraft({
      job_title: "",
      location: "",
      employment_type: "",
      required_gender: "Any",
      max_age: "",
      min_height: "",
    });
  };

  const saveEditJob = async (jobId) => {
    const payload = {
      job_title: editJobDraft.job_title,
      location: editJobDraft.location,
      employment_type: editJobDraft.employment_type,
      required_gender:
        editJobDraft.required_gender === "Any"
          ? null
          : editJobDraft.required_gender,
      max_age: editJobDraft.max_age ? parseInt(editJobDraft.max_age) : null,
      min_height: editJobDraft.min_height
        ? parseInt(editJobDraft.min_height)
        : null,
    };

    const { error } = await supabase
      .from("job_positions")
      .update(payload)
      .eq("id", jobId);

    if (error) {
      alert("Could not update job: " + error.message);
    } else {
      cancelEditJob();
      fetchClients();
    }
  };

  const handleDeleteJob = async (jobId) => {
    const { error } = await supabase
      .from("job_positions")
      .delete()
      .eq("id", jobId);
    if (error) alert("Could not delete job position: " + error.message);
    else fetchClients();
  };

  if (loading) return <div style={{ padding: "20px" }}>Loading...</div>;

  return (
    <div style={{ padding: "20px" }}>
      <Link to="/dashboard">← Back to Applicant Screening</Link>
      <h2>Manage Clients & Job Postings</h2>
      {errorMsg && <p style={{ color: "red" }}>{errorMsg}</p>}

      {/* ADD CLIENT FORM */}
      <h3>Add a Client</h3>
      <form
        onSubmit={handleAddClient}
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "24px",
        }}
      >
        <input
          placeholder="Client Name"
          value={clientForm.client_name}
          onChange={(e) =>
            setClientForm({ ...clientForm, client_name: e.target.value })
          }
          required
        />
        <input
          placeholder="Logo URL"
          value={clientForm.client_logo}
          onChange={(e) =>
            setClientForm({ ...clientForm, client_logo: e.target.value })
          }
        />
        <input
          placeholder="Industry"
          value={clientForm.industry}
          onChange={(e) =>
            setClientForm({ ...clientForm, industry: e.target.value })
          }
        />
        <button type="submit">Add Client</button>
      </form>

      {/* ADD JOB POSITION FORM */}
      <h3>Add a Job Position & Criteria</h3>
      <form
        onSubmit={handleAddJob}
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "24px",
          alignItems: "center",
        }}
      >
        <select
          value={jobForm.client_id}
          onChange={(e) =>
            setJobForm({ ...jobForm, client_id: e.target.value })
          }
          required
        >
          <option value="">Select Client</option>
          {clients.map((c) => (
            <option key={c.client_id} value={c.client_id}>
              {c.client_name}
            </option>
          ))}
        </select>
        <input
          placeholder="Job Title"
          value={jobForm.job_title}
          onChange={(e) =>
            setJobForm({ ...jobForm, job_title: e.target.value })
          }
          required
        />
        <input
          placeholder="Location (e.g. Pasig City)"
          value={jobForm.location}
          onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
        />
        <input
          placeholder="Employment Type"
          value={jobForm.employment_type}
          onChange={(e) =>
            setJobForm({ ...jobForm, employment_type: e.target.value })
          }
        />

        {/* Screening Criteria Inputs */}
        <select
          value={jobForm.required_gender}
          onChange={(e) =>
            setJobForm({ ...jobForm, required_gender: e.target.value })
          }
        >
          <option value="Any">Gender: Any</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
        </select>

        <input
          type="number"
          placeholder="Max Age"
          style={{ width: "85px" }}
          value={jobForm.max_age}
          onChange={(e) => setJobForm({ ...jobForm, max_age: e.target.value })}
        />

        <input
          type="number"
          placeholder="Min Height (cm)"
          style={{ width: "120px" }}
          value={jobForm.min_height}
          onChange={(e) =>
            setJobForm({ ...jobForm, min_height: e.target.value })
          }
        />

        <button type="submit">Add Job</button>
      </form>

      {/* CLIENT LIST */}
      <h3>Clients</h3>
      {clients.map((client) => (
        <div
          key={client.client_id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "12px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>{client.client_name}</strong> ({client.industry || "N/A"}) —{" "}
            <span style={{ color: client.is_active ? "green" : "gray" }}>
              {client.is_active ? "Active" : "Inactive"}
            </span>
            <button onClick={() => handleToggleActive(client)}>
              {client.is_active ? "Deactivate" : "Activate"}
            </button>
          </div>

          <ul style={{ marginTop: "10px" }}>
            {(client.job_positions || []).map((job) =>
              editingJobId === job.id ? (
                // EDIT MODE
                <li
                  key={job.id}
                  style={{
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    alignItems: "center",
                    margin: "8px 0",
                  }}
                >
                  <input
                    value={editJobDraft.job_title}
                    onChange={(e) =>
                      setEditJobDraft({
                        ...editJobDraft,
                        job_title: e.target.value,
                      })
                    }
                    placeholder="Job Title"
                  />
                  <input
                    value={editJobDraft.location}
                    onChange={(e) =>
                      setEditJobDraft({
                        ...editJobDraft,
                        location: e.target.value,
                      })
                    }
                    placeholder="Location"
                  />
                  <input
                    value={editJobDraft.employment_type}
                    onChange={(e) =>
                      setEditJobDraft({
                        ...editJobDraft,
                        employment_type: e.target.value,
                      })
                    }
                    placeholder="Employment Type"
                  />
                  <select
                    value={editJobDraft.required_gender}
                    onChange={(e) =>
                      setEditJobDraft({
                        ...editJobDraft,
                        required_gender: e.target.value,
                      })
                    }
                  >
                    <option value="Any">Any</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                  <input
                    type="number"
                    style={{ width: "70px" }}
                    placeholder="Max Age"
                    value={editJobDraft.max_age}
                    onChange={(e) =>
                      setEditJobDraft({
                        ...editJobDraft,
                        max_age: e.target.value,
                      })
                    }
                  />
                  <input
                    type="number"
                    style={{ width: "90px" }}
                    placeholder="Min Height"
                    value={editJobDraft.min_height}
                    onChange={(e) =>
                      setEditJobDraft({
                        ...editJobDraft,
                        min_height: e.target.value,
                      })
                    }
                  />
                  <button onClick={() => saveEditJob(job.id)}>Save</button>
                  <button onClick={cancelEditJob}>Cancel</button>
                </li>
              ) : (
                // DISPLAY MODE
                <li key={job.id} style={{ marginBottom: "6px" }}>
                  <strong>{job.job_title}</strong> — {job.location || "N/A"} |{" "}
                  {job.employment_type || "N/A"}
                  <span
                    style={{
                      color: "#0369a1",
                      marginLeft: "8px",
                      fontSize: "0.9em",
                    }}
                  >
                    [Req: Gender: {job.required_gender || "Any"} | Max Age:{" "}
                    {job.max_age || "None"} | Min Height:{" "}
                    {job.min_height ? `${job.min_height}cm` : "None"}]
                  </span>{" "}
                  <button onClick={() => startEditJob(job)}>Edit</button>{" "}
                  <button
                    onClick={() => handleDeleteJob(job.id)}
                    style={{ color: "red" }}
                  >
                    Delete
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
