
import React, { useEffect, useState } from 'react';
import { ref, onValue, update, push } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {

  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementMsg, setAnnouncementMsg] = useState('');

  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [residents, setResidents] = useState({});
  const [serviceName, setServiceName] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');
  const [serviceMsg, setServiceMsg] = useState('');

  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    setAnnouncementMsg('');
    if (!announcementTitle || !announcementContent) {
      setAnnouncementMsg('Title and content required.');
      return;
    }
    try {
      const announcementsRef = ref(database, 'announcements');
      await push(announcementsRef, {
        title: announcementTitle,
        content: announcementContent,
        timestamp: Date.now(),
      });
      setAnnouncementMsg('Announcement posted!');
      setAnnouncementTitle('');
      setAnnouncementContent('');
    } catch (err) {
      setAnnouncementMsg('Failed to post announcement.');
    }
  };

  useEffect(() => {
    const appointmentsRef = ref(database, 'appointments');
    onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data)
          .filter(([id, val]) => val.status === 'pending')
          .map(([id, val]) => ({ id, ...val }));
        setAppointments(arr);
      } else {
        setAppointments([]);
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

  const handleAddService = async (e) => {
    e.preventDefault();
    setServiceMsg('');
    if (!serviceName) {
      setServiceMsg('Service name required.');
      return;
    }
    try {
      const servicesRef = ref(database, 'services');
      await push(servicesRef, {
        service_name: serviceName,
        description: serviceDesc
      });
      setServiceMsg('Service added!');
      setServiceName('');
      setServiceDesc('');
    } catch (err) {
      setServiceMsg('Failed to add service.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div style={{ maxWidth: 700, width: '100%', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
      <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      <h2>Pending Appointments</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #ccc', padding: 6 }}>Resident</th>
            <th style={{ border: '1px solid #ccc', padding: 6 }}>Service</th>
            <th style={{ border: '1px solid #ccc', padding: 6 }}>Date & Time</th>
            <th style={{ border: '1px solid #ccc', padding: 6 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map(app => {
            const service = services.find(s => s.id === app.service_id);
            const resident = residents[app.resident_id];
            return (
              <tr key={app.id}>
                <td style={{ border: '1px solid #ccc', padding: 6 }}>{resident ? resident.full_name : app.resident_id}</td>
                <td style={{ border: '1px solid #ccc', padding: 6 }}>{service ? service.service_name : app.service_id}</td>
                <td style={{ border: '1px solid #ccc', padding: 6 }}>{app.date_time}</td>
                <td style={{ border: '1px solid #ccc', padding: 6 }}>
                  <button onClick={() => handleStatus(app.id, 'approved')} style={{ marginRight: 8, background: '#388e3c', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 10px' }}>Approve</button>
                  <button onClick={() => handleStatus(app.id, 'cancelled')} style={{ background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 10px' }}>Cancel</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2 style={{ marginTop: 40 }}>Post Announcement</h2>
      <form onSubmit={handleAddAnnouncement} style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 12 }}>
          <input type="text" placeholder="Title" value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <textarea placeholder="Content" value={announcementContent} onChange={e => setAnnouncementContent(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16, minHeight: 80 }} />
        </div>
        <button type="submit" style={{ width: '100%', padding: '10px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 16 }}>Announcement</button>
      </form>
      {announcementMsg && <div style={{ color: announcementMsg.includes('Failed') ? 'red' : 'green', marginBottom: 16 }}>{announcementMsg}</div>}

      <h2 style={{ marginTop: 40 }}>Services</h2>
      <form onSubmit={handleAddService} style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 12 }}>
          <input type="text" placeholder="Service Name" value={serviceName} onChange={e => setServiceName(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <input type="text" placeholder="Description (optional)" value={serviceDesc} onChange={e => setServiceDesc(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <button type="submit" style={{ width: '100%', padding: '10px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 16 }}>Add Service</button>
      </form>
      {serviceMsg && <div style={{ color: serviceMsg.includes('Failed') ? 'red' : 'green', marginBottom: 16 }}>{serviceMsg}</div>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #ccc', padding: 6 }}>Service Name</th>
            <th style={{ border: '1px solid #ccc', padding: 6 }}>Description</th>
          </tr>
        </thead>
        <tbody>
          {services.map(service => (
            <tr key={service.id}>
              <td style={{ border: '1px solid #ccc', padding: 6 }}>{service.service_name}</td>
              <td style={{ border: '1px solid #ccc', padding: 6 }}>{service.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

export default AdminDashboard;