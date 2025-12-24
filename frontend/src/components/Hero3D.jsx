import React, { useState, useEffect, useRef } from 'react';
import { Github, Linkedin, Instagram, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';

const Hero3D = ({ profileData }) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const containerRef = useRef(null);

  // Auto-rotation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setRotation((prev) => (prev + 0.5) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Mouse parallax effect
  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setMousePosition({ x: x * 20, y: y * 20 });
    }
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a1a] to-[#0a0a0a] overflow-hidden flex items-center justify-center"
    >
      {/* 3D Image Scene */}
      <div className="absolute inset-0 perspective-1000">
        <div
          className="absolute inset-0 preserve-3d"
          style={{
            transform: `rotateX(${mousePosition.y * 0.5}deg) rotateY(${mousePosition.x * 0.5}deg)`
          }}
        >
          {/* 3D Rotating Carousel of Images */}
          {profileData.images.map((image, index) => {
            const angle = (360 / profileData.images.length) * index + rotation;
            const radius = 400;
            const x = Math.sin((angle * Math.PI) / 180) * radius;
            const z = Math.cos((angle * Math.PI) / 180) * radius;
            
            return (
              <div
                key={index}
                className="absolute top-1/2 left-1/2 w-64 h-80 -ml-32 -mt-40 preserve-3d"
                style={{
                  transform: `translate3d(${x}px, 0, ${z}px) rotateY(${angle}deg)`,
                  opacity: z > -200 ? 1 : 0.3,
                  transition: 'opacity 0.5s ease'
                }}
              >
                <div className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl border border-gray-800">
                  <img
                    src={image}
                    alt={`Faizan Khan ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="space-y-6">
          {/* Name and Title */}
          <div className="space-y-2">
            <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tight">
              {profileData.name}
            </h1>
            <p className="text-2xl md:text-3xl text-gray-400 font-light">
              {profileData.title}
            </p>
            <p className="text-lg text-gray-500">
              {profileData.experience} of Experience
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center justify-center gap-4 pt-6">
            <a
              href={profileData.socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-gray-900/50 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 transition-all duration-300 group"
            >
              <Github className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
            </a>
            <a
              href={profileData.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-gray-900/50 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 transition-all duration-300 group"
            >
              <Linkedin className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
            </a>
            <a
              href={profileData.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-gray-900/50 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 transition-all duration-300 group"
            >
              <Instagram className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
            </a>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center justify-center gap-4 pt-8">
            <Button
              onClick={() => scrollToSection('projects')}
              size="lg"
              className="bg-white text-black hover:bg-gray-200 px-8 py-6 text-lg font-medium"
            >
              View My Work
            </Button>
            <Button
              onClick={() => scrollToSection('contact')}
              size="lg"
              variant="outline"
              className="border-gray-700 text-white hover:bg-gray-900 px-8 py-6 text-lg font-medium"
            >
              Get In Touch
            </Button>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <ChevronDown className="w-8 h-8 text-gray-600" />
      </div>

      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000,transparent)]" />
    </div>
  );
};

export default Hero3D;