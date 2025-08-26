import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';

export default function AdminLogin(){
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const nav = useNavigate();

  async function doLogin(e){
    e.preventDefault();
    const res = await login(user, pass);
    if (res.token) {
      localStorage.setItem('token', res.token);
      nav('/admin/dashboard');
    } else alert('login failed');
  }

  return (
    <div style={{padding:20}}>
      <h2>Admin Login</h2>
      <form onSubmit={doLogin}>
        <div><input placeholder="username" value={user} onChange={e=>setUser(e.target.value)} /></div>
        <div><input placeholder="password" type="password" value={pass} onChange={e=>setPass(e.target.value)} /></div>
        <button>Login</button>
      </form>
    </div>
  );
}
