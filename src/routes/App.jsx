// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Apply from '../applicant/apply';
import Login from '../Login';
import Dashboard from '../admin/Dashboard';
import ClientAdmin from '../admin/ClientAdmin';
import JobBoard from '../applicant/JobBoard';

function App() {
  return (
    <Router>
      <nav style={{ padding: '10px', background: '#eee', marginBottom: '20px' }}>
        <Link to="/jobs" style={{ marginRight: '15px' }}>Apply</Link>
        <Link to="/login" style={{ marginRight: '15px' }}>Admin Login</Link>
        <Link to="/dashboard" style={{ marginRight: '15px' }}>Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/apply" element={<Apply />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<ClientAdmin />} />
        <Route path="/jobs" element={<JobBoard />} />
        <Route path="/apply/:jobId" element={<Apply />} />
      </Routes>
    </Router>
  );
}

export default App;