import React, { useState, useEffect } from 'react';
import { ref, push, onValue } from 'firebase/database';
import { auth, database } from '../firebase';
import { useNavigate } from 'react-router-dom';

import { signOut } from 'firebase/auth';

function SubmitReportPage() {
  const [reportType, setReportType] = useState('');
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [incidentTime, setIncidentTime] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [userReports, setUserReports] = useState([]);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const reportsRef = ref(database, 'reports');
    onValue(reportsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data)
          .filter(([id, val]) => val.resident_id === user.uid)
          .map(([id, val]) => ({ id, ...val }));
        setUserReports(arr);
      } else {
        setUserReports([]);
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const user = auth.currentUser;
    if (!user) {
      setStatusMsg('User not logged in.');
      return;
    }
    if (!reportType || !location || !incidentDate || !incidentTime) {
      setStatusMsg('Please fill all fields.');
      return;
    }
    try {
      const reportsRef = ref(database, 'reports');
      await push(reportsRef, {
        resident_id: user.uid,
        report_type: reportType,
        location,
        incident_datetime: `${incidentDate} ${incidentTime}`,
        status: 'Pending',
        submitted_at: Date.now()
      });
      setStatusMsg('Report submitted!');
      setReportType('');
      setLocation('');
      setIncidentDate('');
      setIncidentTime('');
    } catch (err) {
      setStatusMsg('Failed to submit report.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => navigate('/resident/book')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button onClick={() => navigate('/resident/announcements')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Report</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 500, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2>Submit Report</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label>Report Type:</label><br />
            <select value={reportType} onChange={e => setReportType(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }}>
              <option value="Select Type">Please Select...</option>
              <option value="Incident">Incident Report</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Community">Community Concern</option>
            </select>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Location:</label><br />
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Date of Incident:</label><br />
            <input type="date" value={incidentDate} onChange={e => setIncidentDate(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Time of Incident:</label><br />
            <input type="time" value={incidentTime} onChange={e => setIncidentTime(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: 10, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 16 }}>Submit Report</button>
          {statusMsg && <div style={{ marginTop: 12, color: statusMsg.includes('failed') ? 'red' : 'green' }}>{statusMsg}</div>}
        </form>
      </div>
      {/* User Reports Section */}
      <div style={{ maxWidth: 500, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h3 style={{ marginBottom: 16 }}>My Reports</h3>
        <div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 12px', minWidth: '500px', boxShadow: 'none' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e0e0e0', fontWeight: 'bold', textAlign: 'left', background: 'transparent' }}>
                    <th style={{ padding: '14px 10px', width: '15%' }}>Type</th>
                    <th style={{ padding: '14px 10px', width: '35%' }}>Location</th>
                    <th style={{ padding: '14px 10px', width: '30%' }}>Date &amp; Time</th>
                    <th style={{ padding: '14px 10px', width: '20%' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {userReports && userReports.length > 0 ? (
                    userReports.map((report, idx) => (
                      <tr key={idx} style={{ background: '#fff', borderRadius: '8px' }}>
                        <td style={{ padding: '14px 10px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.report_type}</td>
                        <td style={{ padding: '14px 10px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.location}</td>
                        <td style={{ padding: '14px 10px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.incident_datetime}</td>
                        <td style={{ padding: '14px 10px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.status}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#ffffffff' }}>No reports found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
        </div>
      </div>
    </div>
  );
}

export default SubmitReportPage;
