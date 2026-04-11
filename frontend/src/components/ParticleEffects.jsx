import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function ParticleEffects({ type = 'snow' }) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();
  const particlesRef = useRef([]);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);

    // Initialize particles
    const initParticles = () => {
      particlesRef.current = [];
      const particleCount = type === 'heavy-snow' ? 200 : type === 'snow' ? 100 : 50;

      for (let i = 0; i < particleCount; i++) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height - height,
          vx: (Math.random() - 0.5) * 2,
          vy: Math.random() * 1 + (type === 'heavy-snow' ? 2 : 1),
          radius: Math.random() * 1.5 + 0.5,
          opacity: Math.random() * 0.5 + 0.3,
          wind: Math.random() * 0.5,
        });
      }
    };

    initParticles();

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Background fade effect
      ctx.fillStyle = `rgba(${isDark ? '15, 23, 42' : '255, 255, 255'}, 0.02)`;
      ctx.fillRect(0, 0, width, height);

      const particles = particlesRef.current;

      particles.forEach((particle) => {
        // Update position
        particle.x += particle.vx + particle.wind * Math.sin(Date.now() / 1000 + particle.y);
        particle.y += particle.vy;

        // Wind effect
        particle.wind = Math.sin(Date.now() / 2000 + particle.x / 100) * 0.5;

        // Wrap around edges
        if (particle.x > width + 10) particle.x = -10;
        if (particle.x < -10) particle.x = width + 10;
        if (particle.y > height) {
          particle.y = -10;
          particle.x = Math.random() * width;
        }

        // Draw particle
        ctx.fillStyle = `rgba(${isDark ? '147, 197, 253' : '59, 130, 246'}, ${particle.opacity})`;
        ctx.beginPath();

        if (type === 'heavy-snow' || type === 'snow') {
          // Snowflake-like effect
          ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        } else if (type === 'rain') {
          // Rain streak effect
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(particle.x - 2, particle.y + 10);
          ctx.lineWidth = particle.radius;
        } else {
          // Default particles
          ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        }

        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [type, isDark]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: type === 'heavy-snow' ? 0.8 : type === 'snow' ? 0.6 : 0.3 }}
    />
  );
}
