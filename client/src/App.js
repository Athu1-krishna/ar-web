import React from 'react';
import { Link } from 'react-router-dom';

export default function App(){
  return (
    <div style={{padding:20}}>
      <h1>AR Video Ad (Viewer)</h1>
      <p>To view a marker, navigate to <code>/viewer/&lt;marker-name&gt;</code>. Example: <a href="/viewer/my-marker">/viewer/my-marker</a></p>
      <p>Admin: <a href="/admin">Admin Login</a></p>
    </div>
  );
}
