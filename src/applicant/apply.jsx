// src/Apply.jsx
import { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Apply() {
  // Form field state — keys match the applicants table columns exactly,
  // so the object can be spread straight into the insert() call below
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    location: '',
    height: '',
    contact_number: '', // new field, matches the column just added via ALTER TABLE
    status: 'New' // default status for every new applicant
  });
  const [file, setFile] = useState(null);       // holds the selected resume/file object
  const [uploadStatus, setUploadStatus] = useState(''); // user-facing status text

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setUploadStatus('Please select a file.');

    setUploadStatus('Uploading...');

    // Prefix with a timestamp so two applicants uploading a file with the
    // same name (e.g. "resume.pdf") never overwrite each other in storage
    const filePath = `${Date.now()}_${file.name}`;

    // 1. Upload the file itself to the `resumes` storage bucket
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, file);

    if (uploadError) return setUploadStatus('File upload failed: ' + uploadError.message);

    // 2. Insert the form data + file reference into the `applicants` table.
    //    age/height are cast to integers since the DB columns expect INTEGER,
    //    while contact_number stays a string (TEXT) to preserve formatting
    //    like leading zeros or a "+" country code.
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
        file_path: filePath
      }]);

    if (dbError) {
      setUploadStatus('Data save failed: ' + dbError.message);
    } else {
      setUploadStatus('Application submitted successfully!');
      // Reset the form back to its initial empty state
      setFormData({ name: '', age: '', gender: '', location: '', height: '', contact_number: '', status: 'New' });
      setFile(null);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Job Application Form</h2>
      <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        {/* Name field */}
        <input
          type="text"
          placeholder="Full Name"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
          required
        />

        {/* Age field — numeric input, parsed to int on submit */}
        <input
          type="number"
          placeholder="Age"
          value={formData.age}
          onChange={e => setFormData({ ...formData, age: e.target.value })}
          required
        />

        {/* Gender dropdown */}
        <select
          value={formData.gender}
          onChange={e => setFormData({ ...formData, gender: e.target.value })}
          required
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        {/* Location field */}
        <input
          type="text"
          placeholder="Location (City, State)"
          value={formData.location}
          onChange={e => setFormData({ ...formData, location: e.target.value })}
          required
        />

        {/* Height field — numeric input, parsed to int on submit (assumes cm) */}
        <input
          type="number"
          placeholder="Height (in cm)"
          value={formData.height}
          onChange={e => setFormData({ ...formData, height: e.target.value })}
          required
        />

        {/* Contact number field — new. type="tel" gives mobile users a numeric
            keypad, but the value is still stored as plain text so formatting
            like "+" or leading zeros is preserved */}
        <input
          type="tel"
          placeholder="Contact Number"
          value={formData.contact_number}
          onChange={e => setFormData({ ...formData, contact_number: e.target.value })}
          required
        />

        {/* File upload — accepts pdf, docx, or any image type */}
        <input
          type="file"
          accept=".pdf,.docx,image/*"
          onChange={e => setFile(e.target.files[0])}
          required
        />

        <button type="submit">Submit Application</button>
      </form>
      <p>{uploadStatus}</p>
    </div>
  );
}
