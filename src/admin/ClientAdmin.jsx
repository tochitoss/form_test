// src/ClientAdmin.jsx
import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate, Link } from 'react-router-dom';

export default function ClientAdmin() {
  const [clients, setClients] = useState([]); // clients, each with its job_positions nested inside
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Form state for adding a new client
  const [clientForm, setClientForm] = useState({ client_name: '', client_logo: '', industry: '' });

  // Form state for adding a new job position — tracks which client it belongs to
  const [jobForm, setJobForm] = useState({ client_id: '', job_title: '', location: '', employment_type: '' });

  // Tracks which job row is currently being edited (null = none), and holds its draft values
  const [editingJobId, setEditingJobId] = useState(null);
  const [editJobDraft, setEditJobDraft] = useState({ job_title: '', location: '', employment_type: '' });

  const navigate = useNavigate();

  // ROUTE GUARD + DATA LOAD — same pattern as Dashboard.jsx
  useEffect(() => {
    const checkUserAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }
      await fetchClients();
      setLoading(false);
    };
    checkUserAndFetch();
  }, [navigate]);

  // Pulls every client along with its related job_positions rows in one query
  const fetchClients = async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*, job_positions (id, job_title, location, employment_type)')
      .order('created_at', { ascending: false });

    if (error) setErrorMsg(error.message);
    else setClients(data || []);
  };

  // ----- CLIENT ACTIONS -----

  // ADD CLIENT — inserts a new row into `clients`, then refreshes the list
  const handleAddClient = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('clients').insert([clientForm]);
    if (error) {
      alert('Could not add client: ' + error.message);
    } else {
      setClientForm({ client_name: '', client_logo: '', industry: '' });
      fetchClients();
    }
  };

  // TOGGLE ACTIVE — flips is_active for a client (soft on/off instead of deleting)
  const handleToggleActive = async (client) => {
    const { error } = await supabase
      .from('clients')
      .update({ is_active: !client.is_active })
      .eq('client_id', client.client_id);

    if (error) alert('Could not update client: ' + error.message);
    else fetchClients();
  };

  // ----- JOB POSITION ACTIONS -----

  // ADD JOB POSITION — inserts a row into `job_positions`, linked to the selected client
  const handleAddJob = async (e) => {
    e.preventDefault();
    if (!jobForm.client_id) return alert('Select a client first.');

    const { error } = await supabase.from('job_positions').insert([jobForm]);
    if (error) {
      alert('Could not add job position: ' + error.message);
    } else {
      setJobForm({ client_id: '', job_title: '', location: '', employment_type: '' });
      fetchClients();
    }
  };

  // START EDIT — copies the job's current values into the draft state,
  // and marks this job's id as "being edited" so its row swaps to input fields
  const startEditJob = (job) => {
    setEditingJobId(job.id);
    setEditJobDraft({
      job_title: job.job_title,
      location: job.location || '',
      employment_type: job.employment_type || '',
    });
  };

  // CANCEL EDIT — discards the draft and returns the row to plain display
  const cancelEditJob = () => {
    setEditingJobId(null);
    setEditJobDraft({ job_title: '', location: '', employment_type: '' });
  };

  // SAVE EDIT — updates the job_positions row with the edited draft values
  const saveEditJob = async (jobId) => {
    const { error } = await supabase
      .from('job_positions')
      .update(editJobDraft)
      .eq('id', jobId);

    if (error) {
      alert('Could not update job: ' + error.message);
    } else {
      cancelEditJob();
      fetchClients();
    }
  };

  // DELETE JOB POSITION
  const handleDeleteJob = async (jobId) => {
    const { error } = await supabase.from('job_positions').delete().eq('id', jobId);
    if (error) alert('Could not delete job position: ' + error.message);
    else fetchClients();
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <Link to="/dashboard">← Back to Applicant Screening</Link>
      <h2>Manage Clients & Job Postings</h2>
      {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}

      {/* ADD CLIENT FORM */}
      <h3>Add a Client</h3>
      <form onSubmit={handleAddClient} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <input
          placeholder="Client Name"
          value={clientForm.client_name}
          onChange={(e) => setClientForm({ ...clientForm, client_name: e.target.value })}
          required
        />
        <input
          placeholder="Logo URL"
          value={clientForm.client_logo}
          onChange={(e) => setClientForm({ ...clientForm, client_logo: e.target.value })}
        />
        <input
          placeholder="Industry"
          value={clientForm.industry}
          onChange={(e) => setClientForm({ ...clientForm, industry: e.target.value })}
        />
        <button type="submit">Add Client</button>
      </form>

      {/* ADD JOB POSITION FORM */}
      <h3>Add a Job Position</h3>
      <form onSubmit={handleAddJob} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <select
          value={jobForm.client_id}
          onChange={(e) => setJobForm({ ...jobForm, client_id: e.target.value })}
          required
        >
          <option value="">Select Client</option>
          {clients.map((c) => (
            <option key={c.client_id} value={c.client_id}>{c.client_name}</option>
          ))}
        </select>
        <input
          placeholder="Job Title"
          value={jobForm.job_title}
          onChange={(e) => setJobForm({ ...jobForm, job_title: e.target.value })}
          required
        />
        <input
          placeholder="Location"
          value={jobForm.location}
          onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
        />
        <input
          placeholder="Employment Type"
          value={jobForm.employment_type}
          onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })}
        />
        <button type="submit">Add Job</button>
      </form>

      {/* CLIENT LIST — each with its job positions nested underneath */}
      <h3>Clients</h3>
      {clients.map((client) => (
        <div key={client.client_id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{client.client_name}</strong> ({client.industry || 'N/A'}) —{' '}
            <span style={{ color: client.is_active ? 'green' : 'gray' }}>
              {client.is_active ? 'Active' : 'Inactive'}
            </span>
            <button onClick={() => handleToggleActive(client)}>
              {client.is_active ? 'Deactivate' : 'Activate'}
            </button>
          </div>

          <ul>
            {(client.job_positions || []).map((job) =>
              editingJobId === job.id ? (
                // EDIT MODE — this row swaps to inline input fields with Save/Cancel
                <li key={job.id} style={{ display: 'flex', gap: '6px', alignItems: 'center', margin: '6px 0' }}>
                  <input
                    value={editJobDraft.job_title}
                    onChange={(e) => setEditJobDraft({ ...editJobDraft, job_title: e.target.value })}
                    placeholder="Job Title"
                  />
                  <input
                    value={editJobDraft.location}
                    onChange={(e) => setEditJobDraft({ ...editJobDraft, location: e.target.value })}
                    placeholder="Location"
                  />
                  <input
                    value={editJobDraft.employment_type}
                    onChange={(e) => setEditJobDraft({ ...editJobDraft, employment_type: e.target.value })}
                    placeholder="Employment Type"
                  />
                  <button onClick={() => saveEditJob(job.id)}>Save</button>
                  <button onClick={cancelEditJob}>Cancel</button>
                </li>
              ) : (
                // DISPLAY MODE — normal read-only row with Edit/Delete buttons
                <li key={job.id}>
                  {job.job_title} — {job.location || 'N/A'} | {job.employment_type || 'N/A'}{' '}
                  <button onClick={() => startEditJob(job)}>Edit</button>{' '}
                  <button onClick={() => handleDeleteJob(job.id)} style={{ color: 'red' }}>Delete</button>
                </li>
              )
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}