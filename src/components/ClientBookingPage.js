import React, { useEffect, useState } from 'react';
import { ref, push, onValue } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function ResidentBookingPage() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [appointments, setAppointments] = useState([]);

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
    const user = auth.currentUser;
    if (!user) return;
    const appointmentsRef = ref(database, 'appointments');
    onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data)
          .filter(([id, val]) => val.resident_id === user.uid)
          .map(([id, val]) => ({ id, ...val }));
        setAppointments(arr);
      } else {
        setAppointments([]);
      }
    });
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const user = auth.currentUser;
    if (!user) {
      setStatusMsg('User not logged in.');
      return;
    }
    if (!serviceId || !date || !time) {
      setStatusMsg('Please fill all fields.');
      return;
    }
    try {

      const appointmentsRef = ref(database, 'appointments');
      await push(appointmentsRef, {
        resident_id: user.uid,
        service_id: serviceId,
        date_time: `${date} ${time}`,
        status: 'pending',
      });
      setStatusMsg('Appointment booked!');
      setServiceId('');
      setDate('');
      setTime('');
    } catch (err) {
      setStatusMsg('Booking failed.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button onClick={() => navigate('/resident/announcements')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button onClick={() => navigate('/resident/report')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Report</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 500, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
      <h2>Book an Appointment</h2>
      <form onSubmit={handleBook}>
        <div style={{ marginBottom: 12 }}>
          <label>Service:</label><br />
          <select value={serviceId} onChange={e => setServiceId(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }}>
            <option value="">Select a service</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.service_name}</option>
            ))}
          </select>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Date:</label><br />
          <input type="date" value={date} onChange={e => setDate(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Time:</label><br />
          <input type="time" value={time} onChange={e => setTime(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <button type="submit" style={{ width: '100%', padding: 10, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 16 }}>Book</button>
        {statusMsg && <div style={{ marginTop: 12, color: statusMsg.includes('failed') ? 'red' : 'green' }}>{statusMsg}</div>}
      </form>
      <h3 style={{ marginTop: 32 }}>My Appointments</h3>
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', fontWeight: 600, fontSize: 15, marginBottom: 8 }}>
          <div>Service</div>
          <div>Date &amp; Time</div>
          <div>Status</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {appointments.map(app => {
            const service = services.find(s => s.id === app.service_id);
            return (
              <div key={app.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', alignItems: 'center', borderBottom: '1px solid #eee', padding: '8px 0' }}>
                <div>{service ? service.service_name : app.service_id}</div>
                <div>{app.date_time}</div>
                <div>{app.status}</div>
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
}

export default ResidentBookingPage;
