const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5050';

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ username, password }) });
  return res.json();
}

export async function uploadDescriptors(formData, token) {
  const res = await fetch(`${API_BASE}/api/markers/upload-descriptors`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData });
  return res.json();
}

export async function uploadImage(formData, token) {
  const res = await fetch(`${API_BASE}/api/markers/upload-image`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData });
  return res.json();
}

export async function getMarker(name) {
  const res = await fetch(`${API_BASE}/api/markers/map/${name}`);
  return res.json();
}

export async function listMarkers(token) {
  const res = await fetch(`${API_BASE}/api/markers`, { headers: { Authorization: `Bearer ${token}` } });
  return res.json();
}
