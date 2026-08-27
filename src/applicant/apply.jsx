// src/Dashboard.jsx
import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) navigate('/login');
    });

    const checkAndFetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from('applicants')
        .select('*, job_positions ( job_title )');
        
      if (!isMounted) return;

      if (error) {
        setErrorMsg(error.message);
      } else {
        setApplicants(data || []);
      }
      setLoading(false);
    };

    checkAndFetchData();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const handleViewFile = async (filePath) => {
    if (!filePath) return;

    const { data, error } = await supabase.storage
      .from('resumes')
      .createSignedUrl(filePath, 60);

    if (error) {
      alert(`Could not open file: ${error.message}`);
      return;
    }

    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async (app) => {
    const confirmed = window.confirm(
      `Delete ${app.name || 'this applicant'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(app.id);

    if (app.file_path) {
      const { error: storageError } = await supabase.storage
        .from('resumes')
        .remove([app.file_path]);

      if (storageError) {
        alert(`Could not delete file: ${storageError.message}`);
        setDeletingId(null);
        return;
      }
    }

    const { error: dbError, count } = await supabase
      .from('applicants')
      .delete({ count: 'exact' })
      .eq('id', app.id);

    if (dbError) {
      alert(`Could not delete applicant: ${dbError.message}`);
    } else if (count === 0) {
      alert('Delete failed. Verify that the DELETE policy is enabled on the applicants table.');
    } else {
      setApplicants((prev) => prev.filter((item) => item.id !== app.id));
    }

    setDeletingId(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading applicant data...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      {/* Top Header / Navigation Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/jobs" style={{ padding: '8px 12px', background: '#f0f0f0', borderRadius: '4px', textDecoration: 'none', color: '#333' }}>
            🌐 View Public Job Board
          </Link>
          <Link to="/clients" style={{ padding: '8px 12px', background: '#0070f3', color: '#fff', borderRadius: '4px', textDecoration: 'none' }}>
            ⚙️ Manage Clients & Jobs
          </Link>
        </div>
        <button onClick={handleLogout} style={{ padding: '8px 16px', cursor: 'pointer' }}>
          Logout
        </button>
      </div>

      <h2>Applicant Screening</h2>

      {errorMsg && <p style={{ color: 'red' }}>Error loading data: {errorMsg}</p>}

      <table border="1" cellPadding="10" style={{ width: '100%', textAlign: 'left', marginTop: '10px', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Location</th>
            <th>Height (cm)</th>
            <th>Applied For</th>
            <th>Contact#</th>
            <th>Status</th>
            <th>Resume / File</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {applicants.length === 0 ? (
            <tr>
              <td colSpan="9" style={{ textAlign: 'center' }}>No applicants found.</td>
            </tr>
          ) : (
            applicants.map((app) => (
              <tr key={app.id}>
                <td>{app.name || 'N/A'}</td>
                <td>{app.age || 'N/A'}</td>
                <td>{app.gender || 'N/A'}</td>
                <td>{app.location || 'N/A'}</td>
                <td>{app.height || 'N/A'}</td>
                <td>{app.job_positions?.job_title || 'General / N/A'}</td>
                <td>{app.contact_number || 'N/A'}</td>
                <td>{app.status || 'N/A'}</td>
                <td>
                   {app.file_path ? (
                    <button
                      onClick={() => handleViewFile(app.file_path)}
                      style={{ cursor: 'pointer' }}
                    >
                      View File
                    </button>
                  ) : (
                    'No File'
                  )}
                </td>
                <td>
                  <button
                    onClick={() => handleDelete(app)}
                    disabled={deletingId === app.id}
                    style={{ cursor: 'pointer', color: 'red' }}
                  >
                    {deletingId === app.id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}