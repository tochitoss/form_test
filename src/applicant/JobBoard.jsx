// src/JobBoard.jsx
import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Link } from 'react-router-dom';


export default function JobBoard() {
  const [jobs, setJobs] = useState([]);   // flattened list: each entry is one job + its client info
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // FETCH — pulls job_positions and joins in the related client's info.
  // The string inside select() tells Supabase to also grab fields from the
  // linked `clients` row via the client_id foreign key relationship.
  useEffect(() => {
    const fetchJobs = async () => {
      const { data, error } = await supabase
        .from('job_positions')
        .select(`
          id,
          job_title,
          location,
          employment_type,
          clients (
            client_name,
            client_logo,
            industry,
            is_active
          )
        `);

      if (error) {
        setErrorMsg(error.message);
      } else {
        // Only show jobs whose client partnership is still active
        setJobs((data || []).filter((job) => job.clients?.is_active));
      }
      setLoading(false);
    };

    fetchJobs();
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading open positions...</div>;
  if (errorMsg) return <div style={{ padding: '20px', color: 'red' }}>Error: {errorMsg}</div>;

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h2>Open Positions</h2>

      {jobs.length === 0 ? (
        <p>No open positions right now.</p>
      ) : (
        jobs.map((job) => (
          // JOB CARD — one card per open position, following the template:
          // "{Job Title} — {External Partner Name} | {Location} | {Employment Type}"
          <Link
          key={job.id}
            to={`/apply/${job.id}`}
            style={{
            border: '1px solid #ddd',
          borderRadius: '10px',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          textDecoration: 'none',
          color: 'inherit',
          cursor: 'pointer',
        }}
      >
            {/* Client logo — falls back to nothing if client_logo is empty */}
            {job.clients?.client_logo && (
              <img
                src={job.clients.client_logo}
                alt={`${job.clients.client_name} logo`}
                style={{ width: '48px', height: '48px', objectFit: 'contain' }}
              />
            )}

            <div>
              {/* The card title, built exactly from the template */}
              <p style={{ fontWeight: 600, margin: 0 }}>
                {job.job_title} — {job.clients?.client_name || 'Unknown Partner'} |{' '}
                {job.location || 'N/A'} | {job.employment_type || 'N/A'}
              </p>
              {/* Industry shown as a small subtext, not part of the template but useful context */}
              <p style={{ fontSize: '13px', color: '#777', margin: '4px 0 0' }}>
                {job.clients?.industry}
              </p>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}