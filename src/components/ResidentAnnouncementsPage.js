import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function ResidentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  useEffect(() => {
    const announcementsRef = ref(database, 'announcements');
    onValue(announcementsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = Object.entries(data)
          .map(([id, val]) => ({ id, ...val }))
          .sort((a, b) => b.timestamp - a.timestamp);
        setAnnouncements(arr);
      } else {
        setAnnouncements([]);
      }
    });
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => navigate('/resident/book')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button onClick={() => navigate('/resident/report')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Report</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 600, margin: '32px auto', background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: 24 }}>
        <h2 style={{ marginBottom: 24, color: '#1976d2' }}>Announcements</h2>
        {announcements.length === 0 ? (
          <div style={{ color: '#888', textAlign: 'center' }}>No announcements yet.</div>
        ) : (
          announcements.map(a => (
            <div key={a.id} style={{ marginBottom: 28, borderBottom: '1px solid #eee', paddingBottom: 18 }}>
              <h3 style={{ margin: 0, color: '#1565c0' }}>{a.title}</h3>
              <div style={{ color: '#444', margin: '8px 0 0 0', whiteSpace: 'pre-line' }}>{a.content}</div>
              <div style={{ color: '#888', fontSize: 13, marginTop: 6 }}>{new Date(a.timestamp).toLocaleString()}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ResidentAnnouncementsPage;
