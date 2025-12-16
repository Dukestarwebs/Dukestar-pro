
import React, { useState, useEffect } from 'react';
import { Movie } from '../types';
import { CloseIcon } from './icons';
import { api } from '../services/mockApi';

interface MovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: Explicitly allow movieId to be optional string to prevent TS2345
  onSave: (movie: Omit<Movie, 'rating' | 'isActive' | 'reviews'> & { movieId?: string }) => Promise<void>;
  movie: Movie | null;
}

type MediaType = 'link' | 'upload';

const MovieModal: React.FC<MovieModalProps> = ({ isOpen, onClose, onSave, movie }) => {
  const [formData, setFormData] = useState({
    movieId: '',
    title: '',
    description: '',
    thumbnailUrl: '',
    videoUrl: '',
    category: 'Sci-Fi',
    isPremium: false
  });

  const [thumbnailType, setThumbnailType] = useState<MediaType>('link');
  const [videoType, setVideoType] = useState<MediaType>('link');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    api.getSettings().then(settings => {
        setCategories(settings.categories);
        // Default to first category if form data is empty
        if (!movie && settings.categories.length > 0) {
            setFormData(prev => ({ ...prev, category: settings.categories[0] }));
        }
    });
  }, [movie]);

  useEffect(() => {
    if (isOpen) {
        if (movie) {
            setFormData({
                movieId: movie.movieId,
                title: movie.title,
                description: movie.description,
                thumbnailUrl: movie.thumbnailUrl,
                videoUrl: movie.videoUrl,
                category: movie.genres && movie.genres.length > 0 ? movie.genres[0] : (categories[0] || 'Sci-Fi'),
                isPremium: movie.isPremium || false
            });
            setThumbnailType('link');
            setVideoType('link');
        } else {
            setFormData({
                movieId: '',
                title: '',
                description: '',
                thumbnailUrl: '',
                videoUrl: '',
                category: categories[0] || 'Sci-Fi',
                isPremium: false
            });
            setThumbnailType('link');
            setVideoType('link');
            setThumbnailFile(null);
            setVideoFile(null);
        }
    }
  }, [movie, isOpen, categories]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Auto-clean Movie ID (remove spaces, lowercase)
    if (name === 'movieId') {
         setFormData(prev => ({ ...prev, [name]: value.replace(/\s+/g, '-').toLowerCase() }));
    } else {
         setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData(prev => ({ ...prev, [e.target.name]: e.target.checked }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'thumbnail' | 'video') => {
      const file = e.target.files?.[0];
      if (file) {
          if (type === 'thumbnail') setThumbnailFile(file);
          else setVideoFile(file);
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    let finalThumbnailUrl = formData.thumbnailUrl;
    let finalVideoUrl = formData.videoUrl;

    try {
        if (thumbnailType === 'upload' && thumbnailFile) {
            finalThumbnailUrl = await api.uploadFile(thumbnailFile, 'thumbnails');
        }
        if (videoType === 'upload' && videoFile) {
            finalVideoUrl = await api.uploadFile(videoFile, 'videos');
        }

        const movieData = {
            movieId: formData.movieId.trim() || undefined, // Pass custom ID if present, otherwise undefined
            title: formData.title,
            description: formData.description,
            thumbnailUrl: finalThumbnailUrl,
            videoUrl: finalVideoUrl,
            // Default values for fields hidden from Admin UI
            releaseYear: new Date().getFullYear(),
            durationSeconds: 0,
            genres: [formData.category], // Use selected category
            metadata: {
                cast: [],
                director: 'Unknown',
            },
            isPremium: formData.isPremium
        };

        if (movie) {
            // Force cast to satisfy the intersection type if needed, though with the prop change it should be fine
            await onSave({ ...movie, ...movieData } as any);
        } else {
            await onSave(movieData);
        }
    } catch (error: any) {
        console.error("Error saving movie:", error);
        // Improved error message for duplicate IDs
        if (error.message?.includes('duplicate key') || error.code === '23505') {
             alert(`The Movie ID "${formData.movieId}" already exists. Please choose a different ID.`);
        } else {
             alert(`Failed to save movie: ${error.message || "Unknown error"}`);
        }
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-dukestar-dark-brown p-6 md:p-8 rounded-lg shadow-2xl w-full max-w-2xl relative text-white max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-dukestar-light-gray hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold mb-6 text-center">{movie ? 'Edit Movie' : 'Add New Movie'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Custom ID Input - Only show when adding new movie or if ID exists but is editable (optional) */}
          {!movie && (
              <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                <label className="block text-dukestar-light-gray mb-2 font-bold" htmlFor="movieId">Custom Movie ID (Required)</label>
                <input
                  type="text"
                  id="movieId"
                  name="movieId"
                  value={formData.movieId}
                  onChange={handleChange}
                  placeholder="e.g. action-hero-2024"
                  className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red font-mono text-sm"
                  required
                />
                <p className="text-xs text-gray-400 mt-1">
                    Create a unique ID for this movie. Spaces will be replaced with hyphens automatically.
                </p>
              </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-dukestar-light-gray mb-2" htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                  required
                />
              </div>

              <div>
                <label className="block text-dukestar-light-gray mb-2" htmlFor="category">Category</label>
                <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red text-white"
                >
                    {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
              </div>
          </div>

          <div>
            <label className="block text-dukestar-light-gray mb-2" htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
              required
            ></textarea>
          </div>

          <div className="flex items-center p-4 bg-yellow-900/20 rounded border border-yellow-700/50">
                <input
                    type="checkbox"
                    id="isPremium"
                    name="isPremium"
                    checked={formData.isPremium}
                    onChange={handleCheckboxChange}
                    className="w-5 h-5 text-dukestar-red rounded focus:ring-dukestar-red bg-gray-700 border-gray-600"
                />
                <label htmlFor="isPremium" className="ml-3 text-white font-semibold">
                    Premium Content (Paid Only)
                </label>
          </div>

          {/* Thumbnail Section */}
          <div className="bg-gray-800 p-4 rounded-lg">
              <label className="block text-white font-bold mb-2">Thumbnail</label>
              <div className="flex space-x-4 mb-3 text-sm">
                  <label className="flex items-center cursor-pointer">
                      <input 
                        type="radio" 
                        name="thumbnailType" 
                        checked={thumbnailType === 'link'} 
                        onChange={() => setThumbnailType('link')}
                        className="mr-2"
                      />
                      Use URL
                  </label>
                  <label className="flex items-center cursor-pointer">
                      <input 
                        type="radio" 
                        name="thumbnailType" 
                        checked={thumbnailType === 'upload'} 
                        onChange={() => setThumbnailType('upload')}
                        className="mr-2"
                      />
                      Upload File
                  </label>
              </div>
              
              {thumbnailType === 'link' ? (
                 <input
                    type="url"
                    name="thumbnailUrl"
                    value={formData.thumbnailUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                    required={!movie && !thumbnailFile}
                 />
              ) : (
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'thumbnail')}
                    className="w-full text-gray-400"
                    required={!movie && !formData.thumbnailUrl}
                  />
              )}
          </div>

          {/* Video Section */}
          <div className="bg-gray-800 p-4 rounded-lg">
              <label className="block text-white font-bold mb-2">Video Source</label>
              <div className="flex space-x-4 mb-3 text-sm">
                  <label className="flex items-center cursor-pointer">
                      <input 
                        type="radio" 
                        name="videoType" 
                        checked={videoType === 'link'} 
                        onChange={() => setVideoType('link')}
                        className="mr-2"
                      />
                      Use URL
                  </label>
                  <label className="flex items-center cursor-pointer">
                      <input 
                        type="radio" 
                        name="videoType" 
                        checked={videoType === 'upload'} 
                        onChange={() => setVideoType('upload')}
                        className="mr-2"
                      />
                      Upload File
                  </label>
              </div>
              
              {videoType === 'link' ? (
                 <input
                    type="url"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/movie.mp4"
                    className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                    required={!movie && !videoFile}
                 />
              ) : (
                  <input 
                    type="file" 
                    accept="video/*"
                    onChange={(e) => handleFileChange(e, 'video')}
                    className="w-full text-gray-400"
                    required={!movie && !formData.videoUrl}
                  />
              )}
          </div>

          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="bg-gray-600 text-white font-semibold py-2 px-6 rounded hover:bg-gray-500 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="bg-dukestar-red text-white font-semibold py-2 px-6 rounded hover:bg-dukestar-deep-red transition-colors disabled:opacity-50 flex items-center"
            >
              {isUploading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
              ) : (
                  'Save Movie'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MovieModal;
