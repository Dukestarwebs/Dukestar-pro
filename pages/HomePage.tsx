
import React, { useEffect, useState } from 'react';
import { api } from '../services/mockApi';
import { Banner, Movie, AppSettings } from '../types';
import BannerCarousel from '../components/BannerCarousel';
import MovieRow from '../components/MovieRow';
import { CloseIcon } from '../components/icons';

const HomePage: React.FC = () => {
  // FIX: Removed unused user variable
  const [banners, setBanners] = useState<Banner[]>([]);
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [continueWatching, setContinueWatching] = useState<Movie[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  
  useEffect(() => {
    api.getBanners().then(setBanners);
    api.getAllMovies().then(setAllMovies);
    api.getMovies('continue').then(setContinueWatching);
    api.getSettings().then(appSettings => {
        setSettings(appSettings);
        setCategories(appSettings.categories);
        if (appSettings.announcement.isActive && appSettings.announcement.message) {
            const hasSeen = sessionStorage.getItem('seenAnnouncement');
            if (!hasSeen) {
                setShowAnnouncement(true);
            }
        }
    });
  }, []);

  const handleDismissAnnouncement = () => {
      setShowAnnouncement(false);
      sessionStorage.setItem('seenAnnouncement', 'true');
  }

  return (
    <div className="bg-dukestar-black min-h-screen text-white pb-20">
      {showAnnouncement && settings && (
        <div className="relative bg-dukestar-red/90 text-white p-4 text-center z-20">
            <p>{settings.announcement.message}</p>
            <button
                onClick={handleDismissAnnouncement}
                className="absolute top-1/2 -translate-y-1/2 right-4 text-white hover:bg-black/20 rounded-full p-1"
                aria-label="Dismiss announcement"
            >
                <CloseIcon className="w-5 h-5" />
            </button>
        </div>
      )}
      
      <main>
        {banners.length > 0 && <BannerCarousel banners={banners} />}
        
        <div className="px-4 md:px-10 lg:px-16 space-y-12 mt-8">
            {continueWatching.length > 0 && <MovieRow title="Continue Watching" movies={continueWatching} />}
            {categories.map(category => {
              const categoryMovies = allMovies.filter(movie => movie.genres.includes(category));
              if (categoryMovies.length > 0) {
                return <MovieRow key={category} title={category} movies={categoryMovies} />;
              }
              return null;
            })}
        </div>
      </main>
    </div>
  );
};

export default HomePage;
