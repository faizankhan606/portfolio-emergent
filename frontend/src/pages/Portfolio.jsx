import React, { useState, useEffect } from 'react';
import Hero3D from '../components/Hero3D';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Github, Linkedin, Instagram, Mail, MapPin, Phone, ExternalLink, Code2, Database, Server } from 'lucide-react';
import { profileData as mockProfile, skills as mockSkills, projects as mockProjects } from '../utils/mock';
import { getProfile, getImages, getSkills, getProjects } from '../utils/api';
import { useToast } from '../hooks/use-toast';

const Portfolio = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  // Portfolio data – fetched from backend, falling back to mock data
  const [profileData, setProfileData] = useState(mockProfile);
  const [skills, setSkills] = useState(mockSkills);
  const [projects, setProjects] = useState(mockProjects);

  useEffect(() => {
    // Fetch profile
    getProfile()
      .then((data) => {
        if (data && data.name) {
          setProfileData((prev) => ({
            ...prev,
            name: data.name || prev.name,
            title: data.title || prev.title,
            experience: data.experience || prev.experience,
            bio: data.bio || prev.bio,
            email: data.email || prev.email,
            phone: data.phone || prev.phone,
            location: data.location || prev.location,
            socialLinks: {
              github: data.github || prev.socialLinks.github,
              linkedin: data.linkedin || prev.socialLinks.linkedin,
              instagram: data.instagram || prev.socialLinks.instagram,
            },
          }));
        }
      })
      .catch(() => {});

    // Fetch uploaded images for the 3D carousel
    getImages()
      .then((imgs) => {
        if (imgs && imgs.length > 0) {
          setProfileData((prev) => ({ ...prev, images: imgs.map((img) => img.url) }));
        }
      })
      .catch(() => {});

    // Fetch skills
    getSkills()
      .then((data) => { if (data && data.length > 0) setSkills(data); })
      .catch(() => {});

    // Fetch projects
    getProjects()
      .then((data) => { if (data && data.length > 0) setProjects(data); })
      .catch(() => {});
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Mock form submission
    toast({
      title: "Message Sent!",
      description: "Thank you for reaching out. I'll get back to you soon.",
    });
    setFormData({ name: '', email: '', message: '' });
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Frontend':
        return <Code2 className="w-5 h-5" />;
      case 'Backend':
        return <Server className="w-5 h-5" />;
      case 'Database':
        return <Database className="w-5 h-5" />;
      default:
        return <Code2 className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      {/* Hero Section */}
      <Hero3D profileData={profileData} />

      {/* About Section */}
      <section id="about" className="py-24 px-6 bg-[#0a0a0a]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-white mb-4">About Me</h2>
            <div className="w-20 h-1 bg-white mx-auto" />
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p className="text-lg text-gray-300 leading-relaxed">
                {profileData.bio}
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-400">
                  <Mail className="w-5 h-5" />
                  <span>{profileData.email}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-400">
                  <Phone className="w-5 h-5" />
                  <span>{profileData.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-400">
                  <MapPin className="w-5 h-5" />
                  <span>{profileData.location}</span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <a
                  href={profileData.socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 transition-all"
                >
                  <Github className="w-5 h-5 text-gray-400" />
                </a>
                <a
                  href={profileData.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 transition-all"
                >
                  <Linkedin className="w-5 h-5 text-gray-400" />
                </a>
                <a
                  href={profileData.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 transition-all"
                >
                  <Instagram className="w-5 h-5 text-gray-400" />
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden border-2 border-gray-800 shadow-2xl">
                <img
                  src={profileData.images[0]}
                  alt="Faizan Khan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-white/5 rounded-2xl -z-10" />
              <div className="absolute -top-6 -left-6 w-48 h-48 bg-white/5 rounded-2xl -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="py-24 px-6 bg-[#1a1a1a]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-white mb-4">Skills & Expertise</h2>
            <div className="w-20 h-1 bg-white mx-auto" />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map((skill) => (
              <Card key={skill.id} className="bg-[#0a0a0a] border-gray-800 hover:border-gray-700 transition-all duration-300 group hover:transform hover:scale-105">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {getCategoryIcon(skill.category)}
                      <CardTitle className="text-white text-xl">{skill.name}</CardTitle>
                    </div>
                    <Badge variant="outline" className="border-gray-700 text-gray-400">
                      {skill.category}
                    </Badge>
                  </div>
                  <CardDescription className="text-gray-400">
                    {skill.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Proficiency</span>
                      <span className="text-white font-medium">{skill.level}%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-white h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="py-24 px-6 bg-[#0a0a0a]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-white mb-4">Featured Projects</h2>
            <div className="w-20 h-1 bg-white mx-auto" />
            <p className="text-gray-400 mt-6 max-w-2xl mx-auto">
              A collection of projects showcasing my skills in full-stack development
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project) => (
              <Card key={project.id} className="bg-[#1a1a1a] border-gray-800 overflow-hidden group hover:border-gray-700 transition-all duration-300">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] to-transparent" />
                  <Badge className="absolute top-4 right-4 bg-white text-black">
                    {project.status}
                  </Badge>
                </div>
                
                <CardHeader>
                  <CardTitle className="text-white text-2xl group-hover:text-gray-300 transition-colors">
                    {project.title}
                  </CardTitle>
                  <CardDescription className="text-gray-400 text-base">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech, index) => (
                      <Badge key={index} variant="outline" className="border-gray-700 text-gray-300">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-gray-700 text-white hover:bg-gray-800 flex-1"
                      onClick={() => toast({ title: "Demo link coming soon!" })}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Live Demo
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-gray-700 text-white hover:bg-gray-800 flex-1"
                      onClick={() => toast({ title: "GitHub link coming soon!" })}
                    >
                      <Github className="w-4 h-4 mr-2" />
                      Source Code
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-6 bg-[#1a1a1a]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-white mb-4">Get In Touch</h2>
            <div className="w-20 h-1 bg-white mx-auto" />
            <p className="text-gray-400 mt-6">
              Have a project in mind? Let's work together to create something amazing.
            </p>
          </div>

          <Card className="bg-[#0a0a0a] border-gray-800">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Your Name</label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    required
                    className="bg-[#1a1a1a] border-gray-800 text-white focus:border-gray-600"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Email Address</label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    required
                    className="bg-[#1a1a1a] border-gray-800 text-white focus:border-gray-600"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Message</label>
                  <Textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell me about your project..."
                    required
                    rows={6}
                    className="bg-[#1a1a1a] border-gray-800 text-white focus:border-gray-600 resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-white text-black hover:bg-gray-200 text-lg font-medium"
                >
                  Send Message
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-[#0a0a0a] border-t border-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-bold text-white mb-2">{profileData.name}</h3>
              <p className="text-gray-500">{profileData.title}</p>
            </div>

            <div className="flex gap-4">
              <a
                href={profileData.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 transition-all"
              >
                <Github className="w-5 h-5 text-gray-400" />
              </a>
              <a
                href={profileData.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 transition-all"
              >
                <Linkedin className="w-5 h-5 text-gray-400" />
              </a>
              <a
                href={profileData.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 transition-all"
              >
                <Instagram className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-900 text-center">
            <p className="text-gray-600">
              © {new Date().getFullYear()} {profileData.name}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Portfolio;