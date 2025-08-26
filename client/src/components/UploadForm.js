import React, { useState } from 'react';

export default function UploadForm({ onSubmit }){
  const [name, setName] = useState('');
  const [video, setVideo] = useState(null);
  const [descriptors, setDescriptors] = useState([]);
  const [image, setImage] = useState(null);

  return (
    <div>
      <h3>Upload descriptors + video (recommended)</h3>
      <form onSubmit={async (e)=>{ e.preventDefault(); const fd = new FormData(); fd.append('name', name); if (video) fd.append('video', video); descriptors.forEach(f=>fd.append('descriptors', f)); onSubmit(fd); }}>
        <div><input placeholder="marker name" value={name} onChange={e=>setName(e.target.value)} required/></div>
        <div><input type="file" accept="video/*" onChange={e=>setVideo(e.target.files[0])} required/></div>
        <div><input type="file" accept=".fset,.fset3,.iset,.patt" multiple onChange={e=>setDescriptors([...e.target.files])} required/></div>
        <button>Upload descriptors</button>
      </form>

      <hr/>
      {/* <h3>Or: upload image + video (server-side generator - optional)</h3>
      <form onSubmit={async (e)=>{ e.preventDefault(); const fd = new FormData(); fd.append('name', name); if (video) fd.append('video', video); if (image) fd.append('image', image); onSubmit(fd, true); }}>
        <div><input placeholder="marker name" value={name} onChange={e=>setName(e.target.value)} required/></div>
        <div><input type="file" accept="image/*" onChange={e=>setImage(e.target.files[0])} /></div>
        <div><input type="file" accept="video/*" onChange={e=>setVideo(e.target.files[0])} required/></div>
        <button>Upload image + video</button>
      </form> */}
    </div>
  );
}
