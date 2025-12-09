import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { auth, database } from '../firebase';
import { useNavigate } from 'react-router-dom';


function AdminSignUp() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const ACCESS_CODE = 'A4My29MKL;fP';

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (accessCode !== ACCESS_CODE) {
      setError('Invalid access code.');
      return;
    }
    try {

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const userId = userCredential.user.uid;

      await set(ref(database, `users/${userId}`), {
        username: email,
        full_name: fullName,
        role: role,
      });
      setSuccess('Admin sign up successful!');
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('admin');
      setAccessCode('');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError('Sign up failed. Email may already be in use.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="signup-container" style={{ maxWidth: 400, width: '100%', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
      <h2>Admin Sign Up</h2>
  <form onSubmit={handleSignUp}>
        <div style={{ marginBottom: 12 }}>
          <label>Full Name:</label><br />
          <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Email:</label><br />
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Password:</label><br />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
        </div>
        {/* Role selection removed: only admin role is available */}
        <div style={{ marginBottom: 12 }}>
          <label>Access Code:</label><br />
          <input type="password" value={accessCode} onChange={e => setAccessCode(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} placeholder="Enter access code" />
        </div>
        <button type="submit" style={{ width: '100%', padding: 10, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4 }}>Sign Up</button>
        {error && <div style={{ color: 'red', marginTop: 12 }}>{error}</div>}
        {success && <div style={{ color: 'green', marginTop: 12 }}>{success}</div>}
      </form>
      </div>
    </div>
  );
}

export default AdminSignUp;
