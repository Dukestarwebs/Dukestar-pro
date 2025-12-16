
import React, { useState, useEffect } from 'react';
import { HeroSlide } from '../types';
import { CloseIcon } from './icons';

interface HeroSlideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (slide: Omit<HeroSlide, 'id'> | HeroSlide) => void;
  slide: HeroSlide | null;
}

const HeroSlideModal: React.FC<HeroSlideModalProps> = ({ isOpen, onClose, onSave, slide }) => {
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    videoUrl: '',
    posterUrl: '',
    isBrandSlide: false
  });

  useEffect(() => {
    if (slide) {
      setFormData({
        title: slide.title,
        subtitle: slide.subtitle,
        description: slide.description,
        videoUrl: slide.videoUrl,
        posterUrl: slide.posterUrl,
        isBrandSlide: slide.isBrandSlide
      });
    } else {
      setFormData({
        title: '',
        subtitle: '',
        description: '',
        videoUrl: '',
        posterUrl: '',
        isBrandSlide: false
      });
    }
  }, [slide, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // FIX: Removed unused 'type' variable
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, checked } = e.target;
      setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (slide) {
        onSave({ ...slide, ...formData });
    } else {
        onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-dukestar-dark-brown p-8 rounded-lg shadow-2xl w-full max-w-lg relative text-white max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-dukestar-light-gray hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold mb-6 text-center">{slide ? 'Edit Slide' : 'Add New Slide'}</h2>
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
            <p className="text-xs text-gray-500 mt-1">If 'Is Brand Slide' is checked, this will be ignored or partially used.</p>
          </div>
          <div className="mb-4">
            <label className="block text-dukestar-light-gray mb-2" htmlFor="subtitle">Subtitle</label>
            <input
              type="text"
              id="subtitle"
              name="subtitle"
              value={formData.subtitle}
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
           <div className="mb-4">
            <label className="block text-dukestar-light-gray mb-2" htmlFor="videoUrl">Video URL (MP4)</label>
            <input
              type="url"
              id="videoUrl"
              name="videoUrl"
              value={formData.videoUrl}
              onChange={handleChange}
              className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-dukestar-light-gray mb-2" htmlFor="posterUrl">Poster Image URL</label>
            <input
              type="url"
              id="posterUrl"
              name="posterUrl"
              value={formData.posterUrl}
              onChange={handleChange}
              className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
              required
            />
          </div>
          
          <div className="mb-6 flex items-center">
              <input
                type="checkbox"
                id="isBrandSlide"
                name="isBrandSlide"
                checked={formData.isBrandSlide}
                onChange={handleCheckboxChange}
                className="w-5 h-5 text-dukestar-red rounded focus:ring-dukestar-red bg-gray-700 border-gray-600"
              />
              <label htmlFor="isBrandSlide" className="ml-2 text-white">
                  Is Brand Slide? (Stylized "Unleash the Cinema" text)
              </label>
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
              Save Slide
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HeroSlideModal;
