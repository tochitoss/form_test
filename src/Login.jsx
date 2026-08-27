// src/Login.jsx
import { useState } from 'react';
import { supabase } from './supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) setError(error.message);
    else navigate('/dashboard');
  };

  return (
    <div className="cf-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Serif:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        /* PAGE BACKGROUND — , centers the card */
        .cf-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #efebf5;
          font-family: 'Inter', sans-serif;
          padding: 32px;
          box-sizing: border-box;
        }
        .cf-root * { box-sizing: border-box; }

        /* WRAPPER — holds the folder tab + card together as one unit */
        .cf-wrapper {
          position: relative;
          width: 100%;
          max-width: 380px;
        }

        /* FOLDER TAB — the signature element: a small tab peeking above the card,
           like a labeled tab on a manila folder */
        .cf-tab {
          position: absolute;
          top: -22px;
          left: 28px;
          background: #F0A322;
          color: #131f5c;
          font-family: 'Adamina', serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.08em;
          padding: 6px 14px;
          border-radius: 6px 6px 0 0;
        }

        /* CARD — the main panel holding the form */
        .cf-card {
          background: #2C326F;
          border: 1px solid #2a2d36;
          border-radius: 4px 14px 14px 14px;
          padding: 40px 36px 32px;
          box-shadow: 0 24px 60px -20px rgba(0,0,0,0.55);
        }

        /* HEADLINE — case-file style serif, restrained use */
        .cf-title {
          font-family: 'Serif', adamina;
          font-weight: 600;
          font-size: 28px;
          color: #f0ede6;
          margin: 0 0 6px;
        }

        /* SUBTEXT — one line of context under the headline */
        .cf-sub {
          font-family: 'Inter', sans-serif;
          font-size: 11.5px;
          color: #f9be5e;
          margin: 0 0 28px;
        }

        /* FIELD — label + input grouping */
        .cf-field {
          margin-bottom: 16px;
        }

        .cf-label {
          display: block;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #abb2c4;
          margin-bottom: 6px;
        }

        /* INPUT — shared styling for email + password */
        .cf-input {
          width: 100%;
          background: #F5F6FF;
          border: 1px solid #2a2d36;
          border-radius: 8px;
          padding: 11px 13px;
          font-size: 14px;
          color: #030200;
          font-family: 'Inter', sans-serif;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .cf-input::placeholder { color: #4e525d; }
        .cf-input:focus {
          border-color: #d9a441;
          box-shadow: 0 0 0 3px rgba(217,164,65,0.15);
        }

        /* ERROR — muted stamp-red, only place that color is used */
        .cf-error {
          margin: 0 0 16px;
          font-size: 12.5px;
          color: #e08672;
          font-family: 'Inter', sans-serif;
        }

        /* SUBMIT BUTTON — amber fill, ink text */
        .cf-submit {
          width: 100%;
          margin-top: 6px;
          background: #d9a441;
          border: none;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 14.5px;
          font-weight: 600;
          color: #14151a;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          transition: opacity 0.12s ease, transform 0.12s ease;
        }
        .cf-submit:hover { opacity: 0.92; }
        .cf-submit:active { transform: translateY(1px); }
        .cf-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .cf-submit:focus-visible {
          outline: 2px solid #f0ede6;
          outline-offset: 2px;
        }

        /* RESPONSIVE — tighter padding on small screens */
        @media (max-width: 480px) {
          .cf-card { padding: 32px 24px 26px; }
          .cf-tab { left: 20px; }
        }
      `}</style>

      <div className="cf-wrapper">
        <div className="cf-tab">CASE FILE ACCESS</div>
        <div className="cf-card">
          <h3 className="cf-title">Admin sign-in</h3>
          <p className="cf-sub">Enter your credentials to view applicant records.</p>
          <br />

          <form onSubmit={handleLogin} noValidate>
            {error && <p className="cf-error" role="alert">{error}</p>}

            <div className="cf-field">
              <label className="cf-label" htmlFor="cf-email">Email</label>
              <input
                id="cf-email"
                type="email"
                className="cf-input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="cf-field">
              <label className="cf-label" htmlFor="cf-password">Password</label>
              <input
                id="cf-password"
                type="password"
                className="cf-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="cf-submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}