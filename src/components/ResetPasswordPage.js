import React, { useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!email) {
      setMsg('Please enter your email address.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setMsg('Password reset email sent! Check your inbox.');
    } catch (err) {
      setMsg('Failed to send reset email.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div style={{ maxWidth: 400, width: '100%', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2>Reset Password</h2>
        <form onSubmit={handleReset}>
          <div style={{ marginBottom: 12 }}>
            <label>Email address:</label><br />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: 10, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 17 }}>Send reset link</button>
          {msg && <div style={{ color: msg.includes('sent') ? 'green' : 'red', marginTop: 12 }}>{msg}</div>}
        </form>
        <button onClick={() => navigate('/login')} style={{ marginTop: 20, background: 'none', border: 'none', color: '#1877f2', textDecoration: 'underline', cursor: 'pointer', fontSize: 15 }}>Back to Login</button>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
