// src/applicant/apply.jsx
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Apply() {
  const { jobId } = useParams();
  const [jobInfo, setJobInfo] = useState(null);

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
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!jobId) return;

    const fetchJob = async () => {
      const { data, error } = await supabase
        .from("job_positions")
        .select("*, clients ( client_name )")
        .eq("id", jobId)
        .single();

      if (!error) setJobInfo(data);
    };

    fetchJob();
  }, [jobId]);

  // AUTO-FILL LANG PAGKAPILI NG RESUME
  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setLoading(true);
    setMessage("Reading resume information...");

    const ocrData = new FormData();
    ocrData.append("file", selectedFile);

    try {
      const response = await fetch("http://localhost:5000/api/scan", {
        method: "POST",
        body: ocrData,
      });

      const resJson = await response.json();

      if (response.ok && resJson.data) {
        const d = resJson.data;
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
        setMessage(
          "Resume scanned! Please fill up or review missing details below.",
        );
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed to auto-fill. Please type your details manually.");
    } finally {
      setLoading(false);
    }
  };

  // FINAL SUBMISSION AT EVALUATION SA BACKEND
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setMessage("Please upload your resume file.");

    setLoading(true);
    setMessage("Submitting your application...");

    const submitData = new FormData();
    submitData.append("file", file);
    if (jobId) submitData.append("job_id", jobId);
    submitData.append("name", formData.name);
    submitData.append("age", formData.age);
    submitData.append("gender", formData.gender);
    submitData.append("location", formData.location);
    submitData.append("height", formData.height);
    submitData.append("contact_number", formData.contact_number);
    submitData.append("file_hash", fileHash);

    try {
      const response = await fetch("http://localhost:5000/api/apply", {
        method: "POST",
        body: submitData,
      });

      const resJson = await response.json();

      if (response.ok) {
        // Generic success message para sa applicant
        setMessage(
          "Application submitted successfully! We have received your details.",
        );
        setFormData({
          name: "",
          age: "",
          gender: "",
          location: "",
          height: "",
          contact_number: "",
        });
        setFile(null);
        setFileHash("");
      } else {
        setMessage(
          "Failed to submit application: " + (resJson.error || "Unknown error"),
        );
      }
    } catch (err) {
      console.error(err);
      setMessage("Error connecting to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "450px",
        margin: "0 auto",
        fontFamily: "sans-serif",
      }}
    >
      <h2>Job Application Form</h2>

      {jobInfo && (
        <div
          style={{
            background: "#f1f5f9",
            padding: "12px",
            borderRadius: "6px",
            marginBottom: "16px",
          }}
        >
          <p style={{ margin: 0 }}>
            Position: <strong>{jobInfo.job_title}</strong>
          </p>
          <p style={{ margin: "4px 0 0 0", color: "#475569" }}>
            Company: <strong>{jobInfo.clients?.client_name}</strong> | Location:{" "}
            {jobInfo.location || "N/A"}
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <div>
          <label
            style={{
              fontWeight: "bold",
              display: "block",
              marginBottom: "6px",
            }}
          >
            Upload Resume (PDF / Image):
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={handleFileChange}
            disabled={loading}
            required
          />
        </div>

        <div>
          <label style={{ fontSize: "0.9em", color: "#334155" }}>
            Full Name:
          </label>
          <input
            type="text"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            placeholder="Juan Dela Cruz"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: "0.9em", color: "#334155" }}>Age:</label>
            <input
              type="number"
              style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
              placeholder="e.g. 24"
              value={formData.age}
              onChange={(e) =>
                setFormData({ ...formData, age: e.target.value })
              }
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: "0.9em", color: "#334155" }}>
              Gender:
            </label>
            <select
              style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
              value={formData.gender}
              onChange={(e) =>
                setFormData({ ...formData, gender: e.target.value })
              }
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ fontSize: "0.9em", color: "#334155" }}>
            Home Location / Address:
          </label>
          <input
            type="text"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            placeholder="e.g. Pasig City"
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
            required
          />
        </div>

        <div>
          <label style={{ fontSize: "0.9em", color: "#334155" }}>
            Height (in cm):
          </label>
          <input
            type="number"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            placeholder="e.g. 165"
            value={formData.height}
            onChange={(e) =>
              setFormData({ ...formData, height: e.target.value })
            }
            required
          />
        </div>

        <div>
          <label style={{ fontSize: "0.9em", color: "#334155" }}>
            Contact Number:
          </label>
          <input
            type="tel"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            placeholder="e.g. 09171234567"
            value={formData.contact_number}
            onChange={(e) =>
              setFormData({ ...formData, contact_number: e.target.value })
            }
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "1em",
            fontWeight: "bold",
            cursor: loading ? "not-allowed" : "pointer",
            marginTop: "8px",
          }}
        >
          {loading ? "Processing..." : "Submit Application"}
        </button>
      </form>

      {message && (
        <div
          style={{
            marginTop: "16px",
            padding: "12px",
            background: "#e0f2fe",
            color: "#0369a1",
            borderRadius: "4px",
            fontSize: "0.95em",
          }}
        >
          {message}
        </div>
      )}
    </div>
  );
}
