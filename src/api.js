const BASE = import.meta.env.VITE_API_URL || "/api";

export async function fetchPosts() {
  const res = await fetch(`${BASE}/posts`);
  return res.json();
}

export async function uploadPost(formData) {
  const res = await fetch(`${BASE}/posts`, { method: "POST", body: formData });
  return res.json();
}

export async function generateCaption(filename, niche) {
  const res = await fetch(`${BASE}/caption`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename, niche }),
  });
  return res.json();
}

export async function updatePost(id, data) {
  const res = await fetch(`${BASE}/posts/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deletePost(id) {
  const res = await fetch(`${BASE}/posts/${id}`, { method: "DELETE" });
  return res.json();
}

export async function postNow(id) {
  const res = await fetch(`${BASE}/posts/${id}/post-now`, { method: "POST" });
  return res.json();
}

export async function fetchLogs() {
  const res = await fetch(`${BASE}/logs`);
  return res.json();
}
