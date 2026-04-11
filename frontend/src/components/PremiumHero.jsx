import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, ArrowRight, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function PremiumHero({ onTestRide }) {
  const { isDark } = useTheme();
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animationFrameRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef(null);

  // Enhanced snow particle system - Always enabled
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight * 0.8;

    // Initialize snow particles
    if (particlesRef.current.length === 0) {
      particlesRef.current = Array.from({ length: 40 }, (_, i) => ({
        id: i,
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        vx: (Math.random() - 0.5) * 1.2,
        vy: Math.random() * 1.5 + 0.5,
        radius: Math.random() * 2.5 + 0.5,
        opacity: Math.random() * 0.6 + 0.3,
        wobble: Math.random() * Math.PI * 2,
      }));
    }

    const animate = () => {
      ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((particle) => {
        particle.y += particle.vy;
        particle.wobble += 0.02;
        particle.x += Math.sin(particle.wobble) * 0.3;
        particle.vx = Math.sin(Date.now() * 0.001) * 0.5;
        particle.x += particle.vx;

        if (particle.y > canvas.height) {
          particle.y = -10;
          particle.x = Math.random() * canvas.width;
        }

        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;

        // Draw snowflake
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();

        // Add sparkle
        ctx.fillStyle = `rgba(147, 197, 253, ${particle.opacity * 0.6})`;
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const x = particle.x + Math.cos(angle) * particle.radius * 1.5;
          const y = particle.y + Math.sin(angle) * particle.radius * 1.5;
          ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
        }
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    const resizeHandler = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight * 0.8;
    };

    window.addEventListener('resize', resizeHandler);
    animate();

    return () => {
      window.removeEventListener('resize', resizeHandler);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isDark]);

  // 3D rotation effect on mouse move
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!imageContainerRef.current) return;
      
      const rect = imageContainerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const rotateX = (y - rect.height / 2) / 10;
      const rotateY = (x - rect.width / 2) / -10;
      
      setRotation({ x: rotateX, y: rotateY });
    };

    const handleMouseLeave = () => {
      setRotation({ x: 0, y: 0 });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);


  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  };

  return (
    <section className={`relative min-h-screen overflow-hidden transition-colors duration-300 ${
      isDark ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' : 'bg-gradient-to-br from-amber-50 via-orange-50 to-slate-50'
    }`}>
      {/* Animated Canvas Background with Snow */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-60" />

      {/* Gradient Orbs */}
      <motion.div
        className="absolute w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-15"
        animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        style={{ top: '10%', left: '5%' }}
      />
      <motion.div
        className="absolute w-96 h-96 bg-cyan-500 rounded-full blur-3xl opacity-10"
        animate={{ x: [0, -100, 0], y: [0, -50, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        style={{ bottom: '5%', right: '5%' }}
      />

      {/* Main Content */}
      <div className="relative z-20 h-screen flex items-center">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center h-full py-20">
            {/* Left Content */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col justify-center space-y-8"
            >
              {/* Enhanced Tagline */}
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 w-fit">
                <span className={`inline-block w-2 h-2 rounded-full animate-pulse ${isDark ? 'bg-blue-400' : 'bg-blue-600'}`} />
                <p className={`text-sm font-semibold tracking-widest ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>
                  UNLEASH YOUR RIDING POTENTIAL
                </p>
              </motion.div>

              {/* Enhanced Main Title */}
              <motion.div variants={itemVariants}>
                <h1 className={`text-5xl sm:text-6xl md:text-7xl font-black leading-tight mb-4 ${
                  isDark 
                    ? 'bg-gradient-to-r from-blue-300 via-cyan-300 to-blue-200 bg-clip-text text-transparent' 
                    : 'bg-gradient-to-r from-blue-600 via-blue-700 to-slate-800 bg-clip-text text-transparent'
                }`}>
                  Conquer Every Road
                </h1>
                <h2 className={`text-4xl sm:text-5xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                  Every Ride, Every Dream
                </h2>
                <p className={`text-lg mt-3 ${isDark ? 'text-blue-300' : 'text-blue-600'} font-semibold`}>
                  Experience Performance Engineered for Perfection
                </p>
              </motion.div>

              {/* Enhanced Description */}
              <motion.p variants={itemVariants} className={`text-lg leading-relaxed max-w-lg ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}>
                From thundering superbikes to nimble urban riders, discover motorcycles engineered for performance, comfort, and unforgettable adventures. Every bike tells a story. What's yours?
              </motion.p>

              {/* Enhanced Trust Badges */}
              <motion.div variants={itemVariants} className="flex flex-wrap gap-3 pt-4">
                {[
                  { icon: '⚡', text: '500+ Premium Bikes', color: 'from-blue-500 to-cyan-500' },
                  { icon: '👥', text: '50k+ Happy Riders', color: 'from-purple-500 to-pink-500' },
                  { icon: '🛡️', text: '100% Authentic', color: 'from-green-500 to-emerald-500' },
                ].map((badge, i) => (
                  <motion.div 
                    key={i} 
                    className={`flex items-center gap-2 px-4 py-3 rounded-full ${
                      isDark 
                        ? 'bg-white/10 border border-white/20' 
                        : 'bg-white/40 border border-white/60'
                    } backdrop-blur-sm`}
                    whileHover={{ scale: 1.05, y: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="text-xl">{badge.icon}</span>
                    <span className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                      {badge.text}
                    </span>
                  </motion.div>
                ))}
              </motion.div>

              {/* Enhanced CTA Buttons */}
              <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 pt-8">
                <Link
                  to="/bikes"
                  className={`inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 group ${
                    isDark
                      ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white hover:shadow-2xl hover:shadow-blue-500/50 hover:scale-105'
                      : 'bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white hover:shadow-2xl hover:shadow-blue-500/30 hover:scale-105'
                  }`}
                >
                  Explore Bikes
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <motion.button
                  onClick={onTestRide}
                  className={`inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-lg border-2 transition-all duration-300 backdrop-blur-sm ${
                    isDark
                      ? 'border-blue-400 text-blue-300 hover:bg-blue-400/20 hover:scale-105'
                      : 'border-blue-600 text-blue-600 hover:bg-blue-600/15 hover:scale-105'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Phone className="w-5 h-5" />
                  Book Test Ride
                </motion.button>
              </motion.div>

              {/* Snow Toggle - REMOVED, snow always enabled */}

              {/* Scroll Indicator */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col items-center gap-2 pt-8 opacity-60"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Scroll to explore
                </span>
                <ChevronDown className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              </motion.div>
            </motion.div>

            {/* Right Content - 3D Product Image */}
            <motion.div
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
              className="relative h-full flex items-center justify-center perspective"
            >
              {/* Floating Rings */}
              <motion.div
                className="absolute inset-0 opacity-20"
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              >
                <div className={`w-full h-full rounded-full border-2 ${
                  isDark ? 'border-blue-500/30' : 'border-blue-400/30'
                }`} />
              </motion.div>

              <motion.div
                className="absolute inset-12 opacity-10"
                animate={{ rotate: -360 }}
                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              >
                <div className={`w-full h-full rounded-full border-2 ${
                  isDark ? 'border-cyan-500/30' : 'border-cyan-400/30'
                }`} />
              </motion.div>

              {/* 3D Rotating Hero Image */}
              <motion.div
                ref={imageContainerRef}
                className="relative"
                animate={{ y: [0, -30, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  perspective: '1000px',
                }}
              >
                <motion.div
                  style={{
                    rotateX: rotation.x,
                    rotateY: rotation.y,
                    transformStyle: 'preserve-3d',
                  }}
                  transition={{
                    rotateX: { type: 'spring', stiffness: 100, damping: 20 },
                    rotateY: { type: 'spring', stiffness: 100, damping: 20 },
                  }}
                >
                  <div className={`absolute inset-0 rounded-2xl blur-3xl opacity-40 ${
                    isDark ? 'bg-gradient-to-r from-blue-600 to-cyan-600' : 'bg-gradient-to-r from-blue-400 to-cyan-400'
                  }`} />
                  
                  <img
                    src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=700&q=80"
                    alt="Premium Superbike"
                    className="relative w-full h-auto max-w-md object-cover rounded-2xl shadow-2xl"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=700&q=80';
                    }}
                  />
                </motion.div>
              </motion.div>

              {/* Enhanced Floating Stats */}
              <motion.div
                className={`absolute bottom-10 left-10 px-6 py-4 rounded-xl backdrop-blur-md border ${
                  isDark
                    ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-400/30'
                    : 'bg-gradient-to-br from-amber-300/30 to-orange-300/30 border-amber-400/50'
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className={`text-3xl font-black ${isDark ? 'bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent' : 'bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent'}`}>
                  ₹156,000
                </div>
                <div className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  Starting Price
                </div>
              </motion.div>

              <motion.div
                className={`absolute top-10 right-10 px-6 py-4 rounded-xl backdrop-blur-md border ${
                  isDark
                    ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-400/30'
                    : 'bg-gradient-to-br from-green-300/30 to-emerald-300/30 border-green-400/50'
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.9 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className={`text-sm font-bold ${isDark ? 'text-green-300' : 'text-green-600'}`}>
                  ✓ Zero-Cost EMI
                </div>
                <div className={`text-xs font-semibold ${isDark ? 'text-green-200/70' : 'text-green-600/70'}`}>
                  Up to 24 Months
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Gradient */}
      <div className={`absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t ${
        isDark 
          ? 'from-slate-900 via-slate-900/50 to-transparent' 
          : 'from-slate-50 via-slate-50/50 to-transparent'
      } pointer-events-none`} />
    </section>
  );
}
