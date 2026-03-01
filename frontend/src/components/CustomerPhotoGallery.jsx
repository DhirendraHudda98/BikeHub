import React, { useState, useEffect } from 'react';
import { Camera, Heart, X, Upload, Loader, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { features } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function CustomerPhotoGallery({ bikeId }) {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (bikeId) {
      features.getBikePhotos(bikeId)
        .then(setPhotos)
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [bikeId]);

  const handleLike = async (photoId) => {
    if (!isAuthenticated) return;
    
    try {
      const result = await features.likePhoto(photoId);
      setPhotos(photos.map(p => 
        p._id === photoId 
          ? { ...p, likes: result.likes, liked: result.liked }
          : p
      ));
    } catch (err) {
      console.error('Failed to like photo:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <div className="text-center py-8 bg-slate-50 dark:bg-slate-800 rounded-lg">
        <Camera className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400">No customer photos yet</p>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
          Be the first to share your ride!
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg dark:text-white flex items-center gap-2">
          <Camera className="w-5 h-5" /> Customer Photos ({photos.length})
        </h3>
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {photos.map((photo) => (
          <div
            key={photo._id}
            className="relative group cursor-pointer rounded-lg overflow-hidden aspect-square"
            onClick={() => setSelectedPhoto(photo)}
          >
            <img
              src={photo.imageUrl}
              alt={photo.caption || 'Customer photo'}
              className="w-full h-full object-cover transition-transform group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all">
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-sm flex items-center gap-1">
                  <User className="w-3 h-3" /> {photo.user?.name || 'Anonymous'}
                </span>
                <span className="text-sm flex items-center gap-1">
                  <Heart className={`w-3 h-3 ${photo.liked ? 'fill-red-500 text-red-500' : ''}`} /> {photo.likes}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Photo Modal */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-4 right-4 text-white bg-white/20 p-2 rounded-full hover:bg-white/30"
          >
            <X className="w-6 h-6" />
          </button>

          <div 
            className="max-w-3xl w-full bg-white dark:bg-slate-800 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto.imageUrl}
              alt={selectedPhoto.caption}
              className="w-full max-h-[60vh] object-contain bg-black"
            />
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-medium dark:text-white">
                    {selectedPhoto.user?.name || 'Anonymous'}
                  </span>
                </div>
                <button
                  onClick={() => handleLike(selectedPhoto._id)}
                  className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                    selectedPhoto.liked 
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-600' 
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${selectedPhoto.liked ? 'fill-current' : ''}`} />
                  {selectedPhoto.likes}
                </button>
              </div>
              {selectedPhoto.caption && (
                <p className="text-slate-600 dark:text-slate-400">{selectedPhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Photo Upload Form
export function PhotoUploadForm({ bikeId, onSuccess }) {
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await features.uploadPhoto({ bikeId, imageUrl, caption });
      setImageUrl('');
      setCaption('');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to upload photo');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-2 rounded">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2 dark:text-slate-300">Image URL</label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/your-photo.jpg"
          className="w-full p-3 border dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 dark:text-slate-300">Caption (optional)</label>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Share your experience..."
          className="w-full p-3 border dark:border-slate-600 rounded-lg h-20 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
          maxLength={500}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <Loader className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <Upload className="w-5 h-5" /> Upload Photo
          </>
        )}
      </button>
    </form>
  );
}
