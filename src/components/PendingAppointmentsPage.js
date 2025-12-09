import React, { useEffect, useState } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function PendingAppointmentsPage() {
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [approvedAppointments, setApprovedAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [residents, setResidents] = useState({});
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  useEffect(() => {
    const appointmentsRef = ref(database, 'appointments');
    onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setPendingAppointments(arr.filter(app => app.status === 'pending'));
        setApprovedAppointments(arr.filter(app => app.status === 'approved'));
      } else {
        setPendingAppointments([]);
        setApprovedAppointments([]);
      }
    });
  }, []);

  useEffect(() => {
    const servicesRef = ref(database, 'services');
    onValue(servicesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setServices(arr);
      } else {
        setServices([]);
      }
    });
  }, []);

  useEffect(() => {
    const usersRef = ref(database, 'users');
    onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setResidents(data);
      } else {
        setResidents({});
      }
    });
  }, []);

  const handleStatus = async (id, status) => {
    try {
      const appointmentRef = ref(database, `appointments/${id}`);
      await update(appointmentRef, { status });
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Appointments</button>
          <button onClick={() => navigate('/admin/announcements')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button onClick={() => navigate('/admin/services')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button onClick={() => navigate('/admin/reports')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Reports</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 700, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2>Pending Appointments</h2>
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 2fr 2fr', fontWeight: 600, fontSize: 15, marginBottom: 8 }}>
            <div>Name</div>
            <div>Service</div>
            <div>Date &amp; Time</div>
            <div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pendingAppointments.map(app => {
            const service = services.find(s => s.id === app.service_id);
            const resident = residents[app.resident_id];
            return (
              <div key={app.id} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', padding: '8px 0' }}>
                <div style={{ flex: 1, fontWeight: 500 }}>{resident ? resident.full_name : app.resident_id}</div>
                <div style={{ flex: 1 }}>{service ? service.service_name : app.service_id}</div>
                <div style={{ flex: 1 }}>{app.date_time}</div>
                <button onClick={() => handleStatus(app.id, 'approved')} style={{ marginLeft: 16, background: '#388e3c', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 18px', fontWeight: 500, fontSize: 15 }}>Approve</button>
                <button onClick={() => handleStatus(app.id, 'rejected')} style={{ marginLeft: 8, background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 18px', fontWeight: 500, fontSize: 15 }}>Reject</button>
              </div>
            );
          })}
          </div>
        </div>
        <h2>Approved Appointments</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', minWidth: '500px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0', fontWeight: 'bold', textAlign: 'left', background: 'transparent' }}>
                <th style={{ padding: '12px 8px', width: '33%' }}>Name</th>
                <th style={{ padding: '12px 8px', width: '33%' }}>Service</th>
                <th style={{ padding: '12px 8px', width: '34%' }}>Date &amp; Time</th>
              </tr>
            </thead>
            <tbody>
              {approvedAppointments.length > 0 ? (
                approvedAppointments.map(app => {
                  const service = services.find(s => s.id === app.service_id);
                  const resident = residents[app.resident_id];
                  return (
                    <tr key={app.id} style={{ background: '#fff', borderRadius: '8px' }}>
                      <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{resident ? resident.full_name : app.resident_id}</td>
                      <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{service ? service.service_name : app.service_id}</td>
                      <td style={{ padding: '12px 8px', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>{app.date_time}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#888' }}>No approved appointments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default PendingAppointmentsPage;
