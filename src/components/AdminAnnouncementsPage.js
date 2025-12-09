import React, { useState } from 'react';
import { ref, push } from 'firebase/database';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function AdminAnnouncementsPage() {
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementMsg, setAnnouncementMsg] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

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

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', background: '#1976d2', color: '#fff' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => navigate('/admin/appointments')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Appointments</button>
          <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Announcements</button>
          <button onClick={() => navigate('/admin/services')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer', marginRight: 16 }}>Services</button>
          <button onClick={() => navigate('/admin/reports')} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 500, fontSize: 17, cursor: 'pointer' }}>Reports</button>
        </div>
        <button onClick={handleLogout} style={{ background: '#100c62ff', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 16px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Logout</button>
      </header>
      <div style={{ maxWidth: 500, margin: '32px auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2>Post Announcement</h2>
        <form onSubmit={handleAddAnnouncement} style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 12 }}>
            <input type="text" placeholder="Title" value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <textarea placeholder="Content" value={announcementContent} onChange={e => setAnnouncementContent(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16, minHeight: 80 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 16 }}>Post Announcement</button>
        </form>
        {announcementMsg && <div style={{ color: announcementMsg.includes('Failed') ? 'red' : 'green', marginBottom: 16 }}>{announcementMsg}</div>}
      </div>
    </div>
  );
}

export default AdminAnnouncementsPage;
