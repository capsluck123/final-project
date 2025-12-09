import React, { useEffect, useState } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const STATUS_OPTIONS = ['Pending', 'Reviewed', 'For Action', 'Resolved', 'Closed'];
const TYPE_OPTIONS = ['Incident', 'Maintenance', 'Community'];

function ManageReportsPage() {
  const [reports, setReports] = useState([]);
  const [filterType, setFilterType] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  useEffect(() => {
    const reportsRef = ref(database, 'reports');
    onValue(reportsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setReports(arr);
      } else {
        setReports([]);
      }
    });
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await update(ref(database, `reports/${id}`), { status });
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const filteredReports = filterType ? reports.filter(r => r.report_type === filterType) : reports;

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => navigate('/admin/appointments')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Appointments</button>
          <button onClick={() => navigate('/admin/announcements')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button onClick={() => navigate('/admin/services')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Reports</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 900, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2>Residents Reports</h2>
        <div style={{ marginBottom: 18 }}>
          <label>Filter by Type: </label>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ padding: 6, fontSize: 15 }}>
            <option value="">All</option>
            {TYPE_OPTIONS.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0', fontWeight: 'bold', textAlign: 'left', background: 'transparent' }}>
                <th style={{ padding: '12px 8px', width: '13%' }}>Type</th>
                <th style={{ padding: '12px 8px', width: '25%' }}>Location</th>
                <th style={{ padding: '12px 8px', width: '22%' }}>Date &amp; Time</th>
                <th style={{ padding: '12px 8px', width: '15%' }}>Status</th>
                <th style={{ padding: '12px 8px', width: '15%' }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map(report => (
                  <tr key={report.id} style={{ background: '#fff', borderRadius: '8px' }}>
                    <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.report_type}</td>
                    <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.location}</td>
                    <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.incident_datetime}</td>
                    <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{report.status}</td>
                    <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>
                      <select value={report.status} onChange={e => handleStatusChange(report.id, e.target.value)} style={{ padding: 4, fontSize: 15 }}>
                        {STATUS_OPTIONS.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#888' }}>No reports found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ManageReportsPage;
