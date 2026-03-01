import React, { useState, useRef, useEffect } from 'react';
import { RotateCw, Play, Pause, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';

export default function Product360View({ 
  images = [], 
  productName = 'Product',
  autoRotate = false,
  autoRotateSpeed = 100 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoRotate);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState(0);
  const containerRef = useRef(null);
  const intervalRef = useRef(null);

  // If no 360 images provided, generate placeholder frames
  const frames = images.length > 0 ? images : Array.from({ length: 36 }, (_, i) => null);
  const totalFrames = frames.length;

  // Preload images
  useEffect(() => {
    if (images.length === 0) {
      setIsLoading(false);
      return;
    }

    let loaded = 0;
    images.forEach(src => {
      const img = new Image();
      img.onload = () => {
        loaded++;
        setLoadedImages(loaded);
        if (loaded === images.length) {
          setIsLoading(false);
        }
      };
      img.onerror = () => {
        loaded++;
        setLoadedImages(loaded);
        if (loaded === images.length) {
          setIsLoading(false);
        }
      };
      img.src = src;
    });
  }, [images]);

  // Auto-rotate functionality
  useEffect(() => {
    if (isPlaying && !isDragging) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % totalFrames);
      }, autoRotateSpeed);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, isDragging, totalFrames, autoRotateSpeed]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setIsPlaying(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const diff = e.clientX - startX;
    const sensitivity = 5; // pixels per frame
    
    if (Math.abs(diff) >= sensitivity) {
      const framesToMove = Math.floor(diff / sensitivity);
      setCurrentIndex(prev => {
        let newIndex = prev - framesToMove;
        while (newIndex < 0) newIndex += totalFrames;
        return newIndex % totalFrames;
      });
      setStartX(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
    setIsPlaying(false);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    
    const diff = e.touches[0].clientX - startX;
    const sensitivity = 5;
    
    if (Math.abs(diff) >= sensitivity) {
      const framesToMove = Math.floor(diff / sensitivity);
      setCurrentIndex(prev => {
        let newIndex = prev - framesToMove;
        while (newIndex < 0) newIndex += totalFrames;
        return newIndex % totalFrames;
      });
      setStartX(e.touches[0].clientX);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const goToPrev = () => {
    setCurrentIndex(prev => (prev - 1 + totalFrames) % totalFrames);
    setIsPlaying(false);
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev + 1) % totalFrames);
    setIsPlaying(false);
  };

  const toggleAutoRotate = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
    >
      {/* Loading Overlay */}
      {isLoading && images.length > 0 && (
        <div className="absolute inset-0 z-10 bg-white/80 dark:bg-slate-900/80 flex flex-col items-center justify-center">
          <div className="relative w-16 h-16">
            <RotateCw className="w-16 h-16 text-blue-600 animate-spin" />
          </div>
          <p className="mt-4 text-slate-600 dark:text-slate-300 font-medium">
            Loading 360° View...
          </p>
          <div className="mt-2 w-48 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(loadedImages / images.length) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {loadedImages} / {images.length} frames
          </p>
        </div>
      )}

      {/* Main View Area */}
      <div
        className={`relative aspect-square ${isFullscreen ? 'h-full w-full flex items-center justify-center' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        {/* Image or Placeholder */}
        {frames[currentIndex] ? (
          <img
            src={frames[currentIndex]}
            alt={`${productName} - View ${currentIndex + 1}`}
            className={`w-full h-full object-contain pointer-events-none select-none ${
              isFullscreen ? 'max-h-[80vh]' : ''
            }`}
            draggable="false"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
            <RotateCw className="w-20 h-20 mb-4" />
            <p className="text-lg font-medium">360° View</p>
            <p className="text-sm mt-1">Drag to rotate</p>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded">
                Frame {currentIndex + 1} of {totalFrames}
              </span>
            </div>
          </div>
        )}

        {/* 360 Badge */}
        <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
          <RotateCw className={`w-4 h-4 ${isPlaying ? 'animate-spin' : ''}`} />
          360°
        </div>

        {/* Drag Hint */}
        {!isDragging && !isPlaying && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-full text-sm flex items-center gap-2 animate-pulse">
            <ChevronLeft className="w-4 h-4" />
            Drag to rotate
            <ChevronRight className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full">
        {/* Previous Frame */}
        <button
          onClick={goToPrev}
          className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
          title="Previous frame"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Play/Pause */}
        <button
          onClick={toggleAutoRotate}
          className={`p-2 rounded-full transition-colors ${
            isPlaying 
              ? 'bg-blue-600 text-white' 
              : 'text-white hover:bg-white/20'
          }`}
          title={isPlaying ? 'Pause rotation' : 'Auto rotate'}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>

        {/* Next Frame */}
        <button
          onClick={goToNext}
          className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
          title="Next frame"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-white/30 mx-1" />

        {/* Progress Indicator */}
        <div className="text-white text-sm font-medium min-w-[60px] text-center">
          {currentIndex + 1} / {totalFrames}
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-white/30 mx-1" />

        {/* Fullscreen */}
        <button
          onClick={toggleFullscreen}
          className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/30">
        <div 
          className="h-full bg-blue-600 transition-all duration-100"
          style={{ width: `${((currentIndex + 1) / totalFrames) * 100}%` }}
        />
      </div>
    </div>
  );
}
