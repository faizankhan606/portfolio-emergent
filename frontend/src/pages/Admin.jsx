import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import {
  Upload,
  Trash2,
  Plus,
  Save,
  Image as ImageIcon,
  User,
  Code2,
  FolderOpen,
  Loader2,
  X,
} from 'lucide-react';
import {
  getImages,
  uploadImage,
  deleteImage,
  getProfile,
  updateProfile,
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../utils/api';
import { useToast } from '../hooks/use-toast';

// ── Helpers ──────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
];

// ── Admin Page ────────────────────────────────────────────────────────────────

const Admin = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('images');

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">Portfolio Admin</h1>
          <a href="/" className="text-gray-400 hover:text-white text-sm transition-colors">
            ← View Portfolio
          </a>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-800 pb-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-white text-white'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        {activeTab === 'images' && <ImagesTab toast={toast} />}
        {activeTab === 'profile' && <ProfileTab toast={toast} />}
        {activeTab === 'skills' && <SkillsTab toast={toast} />}
        {activeTab === 'projects' && <ProjectsTab toast={toast} />}
      </div>
    </div>
  );
};

// ── Images Tab ────────────────────────────────────────────────────────────────

const ImagesTab = ({ toast }) => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchImages = async () => {
    try {
      const data = await getImages();
      setImages(data);
    } catch {
      toast({ title: 'Error', description: 'Failed to load images', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchImages(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        await uploadImage(file);
      }
      toast({ title: 'Uploaded!', description: `${files.length} image(s) uploaded successfully.` });
      await fetchImages();
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Upload failed';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (imageId) => {
    try {
      await deleteImage(imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      toast({ title: 'Deleted', description: 'Image removed.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to delete image', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card className="bg-[#1a1a1a] border-gray-800">
        <CardContent className="p-6">
          <div
            className="border-2 border-dashed border-gray-700 rounded-xl p-10 text-center cursor-pointer hover:border-gray-500 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                <p className="text-gray-400">Uploading…</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="w-10 h-10 text-gray-500" />
                <p className="text-gray-300 font-medium">Click to upload images</p>
                <p className="text-gray-500 text-sm">JPG, PNG, GIF, WEBP — max 10 MB each</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </CardContent>
      </Card>

      {/* Image Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
        </div>
      ) : images.length === 0 ? (
        <p className="text-center text-gray-500 py-12">No images uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-square rounded-xl overflow-hidden border border-gray-800">
              <img src={img.url} alt={img.filename} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(img.id)}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-xs text-gray-300 truncate">{img.filename}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Profile Tab ───────────────────────────────────────────────────────────────

const ProfileTab = ({ toast }) => {
  const defaultProfile = {
    name: '', title: '', experience: '', bio: '',
    email: '', phone: '', location: '', github: '', linkedin: '', instagram: '',
  };
  const [profile, setProfile] = useState(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch(() => toast({ title: 'Error', description: 'Failed to load profile', variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(profile);
      toast({ title: 'Saved!', description: 'Profile updated successfully.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to save profile', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-500" /></div>;

  const field = (label, name, multiline = false) => (
    <div className="space-y-1" key={name}>
      <label className="text-sm font-medium text-gray-300">{label}</label>
      {multiline ? (
        <Textarea
          name={name}
          value={profile[name] || ''}
          onChange={handleChange}
          rows={4}
          className="bg-[#0a0a0a] border-gray-700 text-white resize-none"
        />
      ) : (
        <Input
          name={name}
          value={profile[name] || ''}
          onChange={handleChange}
          className="bg-[#0a0a0a] border-gray-700 text-white"
        />
      )}
    </div>
  );

  return (
    <Card className="bg-[#1a1a1a] border-gray-800">
      <CardContent className="p-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          {field('Full Name', 'name')}
          {field('Title', 'title')}
          {field('Experience', 'experience')}
          {field('Location', 'location')}
          {field('Email', 'email')}
          {field('Phone', 'phone')}
        </div>
        {field('Bio', 'bio', true)}
        <div className="grid md:grid-cols-3 gap-4">
          {field('GitHub URL', 'github')}
          {field('LinkedIn URL', 'linkedin')}
          {field('Instagram URL', 'instagram')}
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-white text-black hover:bg-gray-200">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Profile
        </Button>
      </CardContent>
    </Card>
  );
};

// ── Skills Tab ────────────────────────────────────────────────────────────────

const emptySkill = { name: '', category: 'Frontend', level: 80, description: '' };
const CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'Other'];

const SkillsTab = ({ toast }) => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptySkill);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchSkills = () => getSkills().then(setSkills).catch(() => toast({ title: 'Error', description: 'Failed to load skills', variant: 'destructive' })).finally(() => setLoading(false));
  useEffect(() => { fetchSkills(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.name === 'level' ? Number(e.target.value) : e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateSkill(editingId, form);
        setSkills((prev) => prev.map((s) => (s.id === editingId ? updated : s)));
      } else {
        const created = await createSkill(form);
        setSkills((prev) => [...prev, created]);
      }
      toast({ title: 'Saved!', description: `Skill ${editingId ? 'updated' : 'added'}.` });
      setForm(emptySkill);
      setEditingId(null);
    } catch {
      toast({ title: 'Error', description: 'Failed to save skill', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteSkill(id);
      setSkills((prev) => prev.filter((s) => s.id !== id));
      toast({ title: 'Deleted' });
    } catch {
      toast({ title: 'Error', description: 'Failed to delete skill', variant: 'destructive' });
    }
  };

  const startEdit = (skill) => {
    setForm({ name: skill.name, category: skill.category, level: skill.level, description: skill.description });
    setEditingId(skill.id);
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      <Card className="bg-[#1a1a1a] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-lg">{editingId ? 'Edit Skill' : 'Add Skill'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Skill Name</label>
              <Input name="name" value={form.name} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="e.g. React" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full rounded-md border border-gray-700 bg-[#0a0a0a] text-white px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-600">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Level: {form.level}%</label>
              <input type="range" name="level" min="0" max="100" value={form.level} onChange={handleChange} className="w-full accent-white" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Description</label>
              <Input name="description" value={form.description} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="Short description" />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving || !form.name} className="bg-white text-black hover:bg-gray-200">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              {editingId ? 'Update' : 'Add Skill'}
            </Button>
            {editingId && (
              <Button variant="outline" className="border-gray-700 text-white hover:bg-gray-800" onClick={() => { setForm(emptySkill); setEditingId(null); }}>
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-gray-500" /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {skills.map((skill) => (
            <Card key={skill.id} className="bg-[#1a1a1a] border-gray-800">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-white">{skill.name}</span>
                    <Badge variant="outline" className="border-gray-700 text-gray-400 text-xs">{skill.category}</Badge>
                  </div>
                  <p className="text-gray-500 text-xs truncate">{skill.description}</p>
                  <div className="mt-2 w-full bg-gray-800 rounded-full h-1.5">
                    <div className="bg-white h-full rounded-full" style={{ width: `${skill.level}%` }} />
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="outline" className="border-gray-700 text-white hover:bg-gray-800" onClick={() => startEdit(skill)}>Edit</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(skill.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Projects Tab ──────────────────────────────────────────────────────────────

const emptyProject = { title: '', description: '', technologies: '', image: '', github: '#', demo: '#', status: 'Completed' };
const STATUS_OPTIONS = ['Completed', 'In Progress', 'Planned'];

const ProjectsTab = ({ toast }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyProject);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchProjects = () => getProjects().then(setProjects).catch(() => toast({ title: 'Error', description: 'Failed to load projects', variant: 'destructive' })).finally(() => setLoading(false));
  useEffect(() => { fetchProjects(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toPayload = (f) => ({
    ...f,
    technologies: f.technologies.split(',').map((t) => t.trim()).filter(Boolean),
  });

  const fromProject = (p) => ({
    ...p,
    technologies: Array.isArray(p.technologies) ? p.technologies.join(', ') : p.technologies,
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateProject(editingId, toPayload(form));
        setProjects((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      } else {
        const created = await createProject(toPayload(form));
        setProjects((prev) => [...prev, created]);
      }
      toast({ title: 'Saved!', description: `Project ${editingId ? 'updated' : 'added'}.` });
      setForm(emptyProject);
      setEditingId(null);
    } catch {
      toast({ title: 'Error', description: 'Failed to save project', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast({ title: 'Deleted' });
    } catch {
      toast({ title: 'Error', description: 'Failed to delete project', variant: 'destructive' });
    }
  };

  const startEdit = (project) => {
    setForm(fromProject(project));
    setEditingId(project.id);
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      <Card className="bg-[#1a1a1a] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-lg">{editingId ? 'Edit Project' : 'Add Project'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Title</label>
              <Input name="title" value={form.title} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="Project name" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-md border border-gray-700 bg-[#0a0a0a] text-white px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-600">
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-sm font-medium text-gray-300">Description</label>
              <Textarea name="description" value={form.description} onChange={handleChange} rows={3} className="bg-[#0a0a0a] border-gray-700 text-white resize-none" placeholder="Project description" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Technologies (comma separated)</label>
              <Input name="technologies" value={form.technologies} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="React, Node.js, MongoDB" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Image URL</label>
              <Input name="image" value={form.image} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="https://..." />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">GitHub URL</label>
              <Input name="github" value={form.github} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="https://github.com/..." />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Demo URL</label>
              <Input name="demo" value={form.demo} onChange={handleChange} className="bg-[#0a0a0a] border-gray-700 text-white" placeholder="https://..." />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving || !form.title} className="bg-white text-black hover:bg-gray-200">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              {editingId ? 'Update' : 'Add Project'}
            </Button>
            {editingId && (
              <Button variant="outline" className="border-gray-700 text-white hover:bg-gray-800" onClick={() => { setForm(emptyProject); setEditingId(null); }}>
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-gray-500" /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <Card key={proj.id} className="bg-[#1a1a1a] border-gray-800 overflow-hidden">
              {proj.image && (
                <div className="h-32 overflow-hidden">
                  <img src={proj.image} alt={proj.title} className="w-full h-full object-cover" />
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-white truncate">{proj.title}</span>
                      <Badge className="bg-white text-black text-xs shrink-0">{proj.status}</Badge>
                    </div>
                    <p className="text-gray-500 text-xs line-clamp-2">{proj.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {proj.technologies.map((t, i) => (
                        <Badge key={i} variant="outline" className="border-gray-700 text-gray-400 text-xs">{t}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="outline" className="border-gray-700 text-white hover:bg-gray-800" onClick={() => startEdit(proj)}>Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(proj.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;
