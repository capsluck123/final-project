import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, database } from '../firebase';


function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userId = userCredential.user.uid;

      const userRef = ref(database, `users/${userId}`);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        const userData = snapshot.val();
        switch (userData.role) {
          case 'admin':
            navigate('/admin');
            break;
          case 'resident':
            navigate('/resident/book');
            break;
          default:
            setError('Unknown role.');
        }
      } else {
        setError('User data not found.');
      }
    } catch (err) {
      setError('Login failed. Please check your credentials.');
    }
  };


  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="login-container" style={{ maxWidth: 400, width: '100%', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24, fontWeight: 600, letterSpacing: 1 }}>Login</h2>
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="email" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Email:</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="password" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Password:</label>
            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: 10, fontSize: 16 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: 10, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 18 }}>Log In</button>
          <div style={{ textAlign: 'left', marginTop: 8 }}>
            <button
              type="button"
              onClick={() => navigate('/reset-password')}
              style={{ background: 'none', border: 'none', color: '#1976d2', textDecoration: 'underline', fontSize: 15, fontWeight: 500, cursor: 'pointer', padding: 0 }}
            >
              Forgot password?
            </button>
          </div>
          {error && <div style={{ color: 'red', marginTop: 12 }}>{error}</div>}
        </form>
        <hr style={{ margin: '24px 0' }} />
        <div style={{ textAlign: 'center' }}>
          <button type="button" onClick={() => navigate('/signup/client')} style={{ background: '#a9b8c9ff', color: '#000000ff', fontSize: 17, border: 'none', borderRadius: 6, padding: '12px 0', width: '80%', marginBottom: 8, cursor: 'pointer' }}>Create new account</button>
          <div style={{ marginTop: 12 }}>
            <span>Are you an admin? </span>
            <Link to="/signup/admin" style={{ color: '#1976d2', fontWeight: 500 }}>Sign up here.</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
