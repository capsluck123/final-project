import React, { useEffect, useState } from 'react';
import { ref, onValue, push, remove } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function ManageServicesPage() {
  const [services, setServices] = useState([]);
  const [serviceName, setServiceName] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');
  const [serviceMsg, setServiceMsg] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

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
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => navigate('/admin/appointments')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Appointments</button>
          <button onClick={() => navigate('/admin/announcements')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button onClick={() => navigate('/admin/services')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button onClick={() => navigate('/admin/reports')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Reports</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 600, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2>Manage Services</h2>
        <form onSubmit={handleAddService} style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 12 }}>
            <input type="text" placeholder="Service Name" value={serviceName} onChange={e => setServiceName(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <input type="text" placeholder="Description" value={serviceDesc} onChange={e => setServiceDesc(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 16 }}>Add Service</button>
        </form>
        {serviceMsg && <div style={{ color: serviceMsg.includes('Failed') ? 'red' : 'green', marginBottom: 16 }}>{serviceMsg}</div>}
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {services.map(service => (
              <div key={service.id} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', padding: '8px 0' }}>
                <div style={{ flex: 1, fontWeight: 500 }}>{service.service_name}</div>
                <div style={{ flex: 2 }}>{service.description}</div>
                <button
                  onClick={async () => {
                    if (window.confirm('Are you sure you want to delete this service?')) {
                      await remove(ref(database, `services/${service.id}`));
                    }
                  }}
                  style={{ marginLeft: 16, background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 18px', fontWeight: 500, fontSize: 15 }}
                >Delete</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManageServicesPage;
