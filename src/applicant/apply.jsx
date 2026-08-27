// src/Apply.jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom'; // reads the :jobId part of the URL
import { supabase } from '../supabaseClient';

export default function Apply() {
  const { jobId } = useParams(); // undefined if visiting /apply directly with no job selected
  const [jobInfo, setJobInfo] = useState(null); // holds the job title + client name to display above the form

  const [formData, setFormData] = useState({
    name: '', age: '', gender: '', location: '', height: '', contact_number: '', status: 'Null'
  });
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  // Look up the job's title/client so the applicant sees what they're applying for
  useEffect(() => {
    if (!jobId) return;

    const fetchJob = async () => {
      const { data, error } = await supabase
        .from('job_positions')
        .select('job_title, clients ( client_name )')
        .eq('id', jobId)
        .single(); // expect exactly one row back, not an array

      if (!error) setJobInfo(data);
    };

    fetchJob();
  }, [jobId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setUploadStatus('Please select a file.');

    setUploadStatus('Uploading...');
    const filePath = `${Date.now()}_${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, file);

    if (uploadError) return setUploadStatus('File upload failed: ' + uploadError.message);

    const { error: dbError } = await supabase
      .from('applicants')
      .insert([{
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender,
        location: formData.location,
        height: parseInt(formData.height),
        contact_number: formData.contact_number,
        status: formData.status,
        file_path: filePath,
        job_position_id: jobId || null, // ties this application to the job that was clicked, if any
      }]);

    if (dbError) {
      setUploadStatus('Data save failed: ' + dbError.message);
    } else {
      setUploadStatus('Application submitted successfully!');
      setFormData({ name: '', age: '', gender: '', location: '', height: '', contact_number: '', status: 'Null' });
      setFile(null);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Job Application Form</h2>

      {/* Shows which specific job this application is for, if one was selected from JobBoard */}
      {jobInfo && (
        <p style={{ color: '#555' }}>
          Applying for: <strong>{jobInfo.job_title}</strong> at {jobInfo.clients?.client_name}
        </p>
      )}

      <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        <input type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
        <input type="number" placeholder="Age" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} required />
        <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} required>
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <input type="text" placeholder="Location (City, State)" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required />
        <input type="number" placeholder="Height (in cm)" value={formData.height} onChange={e => setFormData({ ...formData, height: e.target.value })} required />
        <input type="tel" placeholder="Contact Number" value={formData.contact_number} onChange={e => setFormData({ ...formData, contact_number: e.target.value })} required />
        <input type="file" accept=".pdf,.docx,image/*" onChange={e => setFile(e.target.files[0])} required />
        <button type="submit">Submit Application</button>
      </form>
      <p>{uploadStatus}</p>
    </div>
  );
}
