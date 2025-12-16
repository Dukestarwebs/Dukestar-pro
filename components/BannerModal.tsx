import React, { useState, useEffect } from 'react';
import { Banner } from '../types';
import { CloseIcon } from './icons';

interface BannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (banner: Omit<Banner, 'bannerId'> | Banner) => void;
  banner: Banner | null;
}

const BannerModal: React.FC<BannerModalProps> = ({ isOpen, onClose, onSave, banner }) => {
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    description: '',
    movieId: ''
  });

  useEffect(() => {
    if (banner) {
      setFormData({
        title: banner.title,
        imageUrl: banner.imageUrl,
        description: banner.description,
        movieId: banner.movieId
      });
    } else {
      setFormData({
        title: '',
        imageUrl: '',
        description: '',
        movieId: ''
      });
    }
  }, [banner, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (banner) {
        onSave({ ...banner, ...formData });
    } else {
        onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-dukestar-dark-brown p-8 rounded-lg shadow-2xl w-full max-w-lg relative text-white">
        <button onClick={onClose} className="absolute top-4 right-4 text-dukestar-light-gray hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold mb-6 text-center">{banner ? 'Edit Banner' : 'Add New Banner'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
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
          <div className="mb-4">
            <label className="block text-dukestar-light-gray mb-2" htmlFor="imageUrl">Image URL</label>
            <input
              type="url"
              id="imageUrl"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
              required
            />
          </div>
          <div className="mb-4">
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
          <div className="mb-6">
            <label className="block text-dukestar-light-gray mb-2" htmlFor="movieId">Associated Movie ID</label>
            <input
              type="text"
              id="movieId"
              name="movieId"
              value={formData.movieId}
              onChange={handleChange}
              className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
              required
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-600 text-white font-semibold py-2 px-6 rounded hover:bg-gray-500 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-dukestar-red text-white font-semibold py-2 px-6 rounded hover:bg-dukestar-deep-red transition-colors"
            >
              Save Banner
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BannerModal;