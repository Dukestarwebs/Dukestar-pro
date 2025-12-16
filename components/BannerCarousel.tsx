import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Banner } from '../types';
import { PlayIcon } from './icons';

interface BannerCarouselProps {
  banners: Banner[];
}

const BannerCarousel: React.FC<BannerCarouselProps> = ({ banners }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners || banners.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full h-[60vh] overflow-hidden">
      {banners.map((banner, index) => (
        <div
          key={banner.bannerId}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
        >
          <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-dukestar-black via-transparent to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-8 md:p-16 text-white max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">{banner.title}</h2>
            <p className="text-lg text-dukestar-light-gray mb-6">{banner.description}</p>
            <Link 
              to={`/watch/${banner.movieId}`}
              className="flex items-center bg-dukestar-red text-white font-bold py-3 px-6 rounded-md hover:bg-dukestar-deep-red transition-all duration-300"
            >
              <PlayIcon className="w-6 h-6 mr-2" />
              Watch Now
            </Link>
          </div>
        </div>
      ))}
       <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
            {banners.map((_, index) => (
                <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`h-2 w-2 rounded-full transition-colors ${index === currentIndex ? 'bg-dukestar-red' : 'bg-gray-500'}`}
                    aria-label={`Go to slide ${index + 1}`}
                />
            ))}
        </div>
    </div>
  );
};

export default BannerCarousel;
