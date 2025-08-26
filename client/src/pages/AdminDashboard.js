import React, { useEffect, useState } from 'react';
import UploadForm from '../components/UploadForm';
import { uploadDescriptors, uploadImage, listMarkers } from '../api';

export default function AdminDashboard(){
  const [markers, setMarkers] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(()=>{ if (token) listMarkers(token).then(setMarkers).catch(console.error); }, [token]);

  async function handleUpload(fd, useImage=false){
    try {
      const res = useImage ? await uploadImage(fd, token) : await uploadDescriptors(fd, token);
      alert(JSON.stringify(res));
      setMarkers(await listMarkers(token));
    } catch (e) { console.error(e); alert('upload failed'); }
  }

  return (
    <div style={{padding:20}}>
      <h2>Admin Dashboard</h2>
      <UploadForm onSubmit={handleUpload} />
      <hr/>
      <h3>Existing markers</h3>
      <ul>
        {markers.map(m => <li key={m._id}>{m.name} - {m.videoUrl}</li>)}
      </ul>
    </div>
  );
}
