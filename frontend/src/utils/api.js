import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
});

// ── Images ──────────────────────────────────────────────────────────────────

export const getImages = () => api.get('/images').then((r) => r.data);

export const uploadImage = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/images/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
};

export const deleteImage = (imageId) =>
  api.delete(`/images/${imageId}`).then((r) => r.data);

// ── Profile ──────────────────────────────────────────────────────────────────

export const getProfile = () => api.get('/portfolio/profile').then((r) => r.data);

export const updateProfile = (profile) =>
  api.put('/portfolio/profile', profile).then((r) => r.data);

// ── Skills ───────────────────────────────────────────────────────────────────

export const getSkills = () => api.get('/portfolio/skills').then((r) => r.data);

export const createSkill = (skill) =>
  api.post('/portfolio/skills', skill).then((r) => r.data);

export const updateSkill = (id, skill) =>
  api.put(`/portfolio/skills/${id}`, skill).then((r) => r.data);

export const deleteSkill = (id) =>
  api.delete(`/portfolio/skills/${id}`).then((r) => r.data);

// ── Projects ─────────────────────────────────────────────────────────────────

export const getProjects = () => api.get('/portfolio/projects').then((r) => r.data);

export const createProject = (project) =>
  api.post('/portfolio/projects', project).then((r) => r.data);

export const updateProject = (id, project) =>
  api.put(`/portfolio/projects/${id}`, project).then((r) => r.data);

export const deleteProject = (id) =>
  api.delete(`/portfolio/projects/${id}`).then((r) => r.data);
