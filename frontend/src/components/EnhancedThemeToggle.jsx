import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Laptop, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function EnhancedThemeToggle() {
  const { isDark, setThemeMode, theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [themeMode, setLocalThemeMode] = useState(localStorage.getItem('themeMode') || theme);

  const handleThemeChange = (mode) => {
    setLocalThemeMode(mode);
    localStorage.setItem('themeMode', mode);
    setThemeMode(mode);
    setIsOpen(false);
  };

  const themeOptions = [
    { id: 'light', icon: Sun, label: 'Light', description: 'Always bright' },
    { id: 'dark', icon: Moon, label: 'Dark', description: 'Always dark' },
    { id: 'system', icon: Laptop, label: 'System', description: 'Match your device' },
  ];

  return (
    <div className="relative">
      {/* Main Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 ${
          isDark
            ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700'
            : 'bg-slate-100 text-amber-500 hover:bg-slate-200'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Theme settings"
      >
        {isDark ? <Moon size={20} /> : <Sun size={20} />}
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className={`absolute top-12 right-0 w-64 rounded-xl shadow-xl border backdrop-blur-xl z-50 ${
              isDark
                ? 'bg-slate-800/95 border-slate-700'
                : 'bg-white/95 border-slate-200'
            }`}
          >
            {/* Theme Selection */}
            <div className="p-4">
              <p className={`text-xs font-semibold uppercase tracking-wider mb-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Theme Mode
              </p>
              <div className="grid grid-cols-3 gap-2">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = themeMode === option.id;

                  return (
                    <motion.button
                      key={option.id}
                      onClick={() => handleThemeChange(option.id)}
                      className={`flex flex-col items-center gap-1.5 px-3 py-3 rounded-lg transition-all relative ${
                        isSelected
                          ? isDark
                            ? 'bg-amber-600 text-white'
                            : 'bg-amber-100 text-amber-700'
                          : isDark
                          ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Icon size={20} />
                      <span className="text-xs font-semibold">{option.label}</span>
                      {isSelected && (
                        <Check size={14} className="absolute top-1 right-1" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
