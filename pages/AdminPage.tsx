
import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { Movie, Banner, User, AppSettings, HeroSlide } from '../types';
import { api } from '../services/mockApi';
import BannerModal from '../components/BannerModal';
import MovieModal from '../components/MovieModal';
import HeroSlideModal from '../components/HeroSlideModal';
import { UsersIcon, MovieIcon, BannerIcon, GlobeIcon, CloseIcon, PlusIcon } from '../components/icons';
import { useAuth } from '../context/AuthContext';

type AdminView = 'dashboard' | 'movies' | 'banners' | 'users' | 'settings' | 'landing';

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: number | string; subtext?: string }> = ({ icon, title, value, subtext }) => (
    <div className="bg-dukestar-dark-brown p-6 rounded-lg shadow-lg flex items-center">
        <div className="bg-gray-800 p-3 rounded-full mr-4">
            {icon}
        </div>
        <div>
            <p className="text-sm text-dukestar-light-gray">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
            {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
    </div>
);

const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  
  const [movies, setMovies] = useState<Movie[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    maintenanceMode: false,
    announcement: { message: '', isActive: false },
    categories: [],
    paymentLink: ''
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const [isMovieModalOpen, setIsMovieModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  
  const [isHeroSlideModalOpen, setIsHeroSlideModalOpen] = useState(false);
  const [editingHeroSlide, setEditingHeroSlide] = useState<HeroSlide | null>(null);

  // User Management State
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordChangeStatus, setPasswordChangeStatus] = useState<{ message?: string; error?: string } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const fetchMovies = () => api.getAllMovies().then(setMovies).catch(err => console.error("Failed to fetch movies", err));
  const fetchBanners = () => api.getBanners().then(setBanners).catch(err => console.error("Failed to fetch banners", err));
  const fetchHeroSlides = () => api.getHeroSlides().then(setHeroSlides).catch(err => console.error("Failed to fetch slides", err));
  const fetchUsers = () => api.getUsers().then(users => {
    setUsers(users);
    return users;
  }).catch(err => {
      console.error("Failed to fetch users", err);
      return [];
  });
  const fetchSettings = () => api.getSettings().then(setSettings).catch(err => console.error("Failed to fetch settings", err));

  useEffect(() => {
    fetchMovies();
    fetchBanners();
    fetchHeroSlides();
    fetchUsers();
    fetchSettings();
  }, []);

  // Banner Handlers
  const handleAddBanner = () => {
    setEditingBanner(null);
    setIsBannerModalOpen(true);
  };
  const handleEditBanner = (banner: Banner) => {
    setEditingBanner(banner);
    setIsBannerModalOpen(true);
  };
  const handleDeleteBanner = async (bannerId: string) => {
    const originalBanners = banners;
    setBanners(currentBanners => currentBanners.filter(b => b.bannerId !== bannerId));
    try {
      await api.deleteBanner(bannerId);
    } catch (error) {
      console.error("Failed to delete banner:", error);
      alert("Could not delete the banner. Reverting changes.");
      setBanners(originalBanners);
    }
  };
  const handleSaveBanner = async (bannerData: Omit<Banner, 'bannerId'> | Banner) => {
    if ('bannerId' in bannerData) {
      await api.updateBanner(bannerData);
    } else {
      await api.addBanner(bannerData);
    }
    fetchBanners();
    setIsBannerModalOpen(false);
  };

  // Movie Handlers
  const handleAddMovie = () => {
    setEditingMovie(null);
    setIsMovieModalOpen(true);
  };
  const handleEditMovie = (movie: Movie) => {
    setEditingMovie(movie);
    setIsMovieModalOpen(true);
  };
  const handleDeleteMovie = async (movieId: string) => {
    const originalMovies = movies;
    setMovies(currentMovies => currentMovies.filter(m => m.movieId !== movieId));
    try {
      await api.deleteMovie(movieId);
    } catch (error) {
      console.error("Failed to delete movie:", error);
      alert("Could not delete the movie. Reverting changes.");
      setMovies(originalMovies);
    }
  };
  const handleSaveMovie = async (movieData: Omit<Movie, 'rating' | 'isActive' | 'reviews'> | Movie) => {
    if ('isActive' in movieData) {
      await api.updateMovie(movieData as Movie);
    } else {
      await api.addMovie(movieData);
    }
    fetchMovies();
    setIsMovieModalOpen(false);
  };
  
  // Hero Slide Handlers
  const handleAddHeroSlide = () => {
      setEditingHeroSlide(null);
      setIsHeroSlideModalOpen(true);
  };
  const handleEditHeroSlide = (slide: HeroSlide) => {
      setEditingHeroSlide(slide);
      setIsHeroSlideModalOpen(true);
  };
  const handleDeleteHeroSlide = async (slideId: string) => {
      const originalSlides = heroSlides;
      setHeroSlides(prev => prev.filter(s => s.id !== slideId));
      try {
          await api.deleteHeroSlide(slideId);
      } catch (error) {
          console.error("Failed to delete slide:", error);
          alert("Could not delete slide. Reverting.");
          setHeroSlides(originalSlides);
      }
  };
  const handleSaveHeroSlide = async (slideData: Omit<HeroSlide, 'id'> | HeroSlide) => {
      if ('id' in slideData) {
          await api.updateHeroSlide(slideData);
      } else {
          await api.addHeroSlide(slideData);
      }
      fetchHeroSlides();
      setIsHeroSlideModalOpen(false);
  };

  // User Handlers
  const handleTogglePremium = async (userId: string, currentPlan: string) => {
      const newPlan = currentPlan === 'premium' ? 'free' : 'premium';
      setUpdatingUserId(userId);
      
      try {
          await api.updateUserSubscription(userId, newPlan as 'free' | 'premium');
          // Update local state on success
          setUsers(prev => prev.map(u => u.userId === userId ? { ...u, subscription: { ...u.subscription, plan: newPlan as any } } : u));
      } catch(err: any) {
          console.error("Update subscription error:", err);
          alert(`Failed to update user subscription: ${err.message || 'Unknown error'}`);
      } finally {
          setUpdatingUserId(null);
      }
  };

  // Settings Handlers
  const handleSettingsChange = (
    field: keyof AppSettings | 'announcementMessage' | 'announcementStatus' | 'paymentLink',
    value: boolean | string | string[]
  ) => {
    if (field === 'announcementMessage') {
        setSettings(prev => ({
            ...prev,
            announcement: { ...prev.announcement, message: value as string },
        }));
    } else if (field === 'announcementStatus') {
        setSettings(prev => ({
            ...prev,
            announcement: { ...prev.announcement, isActive: value as boolean },
        }));
    } else if (field === 'maintenanceMode') {
        setSettings(prev => ({ ...prev, maintenanceMode: value as boolean }));
    } else if (field === 'paymentLink') {
        setSettings(prev => ({ ...prev, paymentLink: value as string }));
    } else if (field === 'categories') {
         setSettings(prev => ({ ...prev, categories: value as string[] }));
    }
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !settings.categories.includes(newCategory.trim())) {
      setSettings(prev => ({
        ...prev,
        categories: [...prev.categories, newCategory.trim()]
      }));
      setNewCategory('');
    }
  };

  const handleDeleteCategory = (category: string) => {
    setSettings(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c !== category)
    }));
  };

  const handleSaveSettings = async () => {
      setIsSavingSettings(true);
      try {
          await api.updateSettings(settings);
          alert('Settings saved successfully!');
          fetchSettings();
      } catch (err: any) {
          console.error("Save settings error:", err);
          alert(`Failed to save settings: ${err.message || 'Unknown error'}`);
      } finally {
          setIsSavingSettings(false);
      }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (newPassword !== confirmNewPassword) {
        setPasswordChangeStatus({ error: 'New passwords do not match.' });
        return;
    }
    if (!currentPassword || !newPassword) {
        setPasswordChangeStatus({ error: 'All fields are required.' });
        return;
    }

    setIsChangingPassword(true);
    setPasswordChangeStatus(null);

    const result = await api.updateAdminPassword(user.userId, currentPassword, newPassword);

    if (result.success) {
        setPasswordChangeStatus({ message: result.success });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
    } else {
        setPasswordChangeStatus({ error: result.error || 'An unknown error occurred.' });
    }
    
    setIsChangingPassword(false);
};


  return (
    <div className="flex h-screen bg-dukestar-black text-white">
      <AdminSidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setSidebarOpen} 
        activeView={activeView}
        setActiveView={setActiveView}
      />
      <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        <main className="p-4 md:p-8 overflow-y-auto h-full">
          {activeView === 'dashboard' && (
            <>
              <h1 className="text-2xl md:text-3xl font-bold text-dukestar-light-gray mb-6">Dashboard Overview</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard icon={<UsersIcon className="w-8 h-8 text-dukestar-red" />} title="Total Users" value={users.length} />
                <StatCard icon={<MovieIcon className="w-8 h-8 text-dukestar-red" />} title="Total Movies" value={movies.length} />
                <StatCard icon={<BannerIcon className="w-8 h-8 text-dukestar-red" />} title="Total Banners" value={banners.length} />
                <StatCard icon={<GlobeIcon className="w-8 h-8 text-dukestar-red" />} title="Landing Slides" value={heroSlides.length} />
              </div>
            </>
          )}

          {activeView === 'landing' && (
              <>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-dukestar-light-gray">Landing Page Management</h1>
                    <button onClick={handleAddHeroSlide} className="bg-dukestar-red text-white font-semibold py-2 px-4 rounded hover:bg-dukestar-deep-red transition-colors">Add Slide</button>
                </div>
                <p className="mb-6 text-gray-400 text-sm">Manage the video slides displayed on the landing page hero section.</p>

                {/* Mobile View */}
                <div className="md:hidden space-y-4">
                    {heroSlides.map(slide => (
                        <div key={slide.id} className="bg-dukestar-dark-brown p-4 rounded-lg shadow-lg space-y-3">
                            <div className="relative h-24 w-full">
                                <img src={slide.posterUrl} alt={slide.title} className="w-full h-full object-cover rounded" />
                                {slide.isBrandSlide && <span className="absolute top-1 right-1 bg-dukestar-red text-xs text-white px-2 py-1 rounded">Brand Slide</span>}
                            </div>
                            <div>
                                <h3 className="font-bold text-white">{slide.title}</h3>
                                <p className="text-xs text-gray-400">{slide.subtitle}</p>
                            </div>
                             <div className="flex justify-end space-x-3 border-t border-gray-700 pt-3">
                                <button onClick={() => handleEditHeroSlide(slide)} className="text-blue-400 hover:text-blue-300 font-semibold">Edit</button>
                                <button onClick={() => handleDeleteHeroSlide(slide.id)} className="text-dukestar-red hover:text-dukestar-deep-red font-semibold">Delete</button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Desktop View */}
                <div className="hidden md:block bg-dukestar-dark-brown p-6 rounded-lg shadow-lg">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-3">Poster</th>
                                    <th className="p-3">Title</th>
                                    <th className="p-3">Subtitle</th>
                                    <th className="p-3">Type</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {heroSlides.map(slide => (
                                    <tr key={slide.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                        <td className="p-3"><img src={slide.posterUrl} alt={slide.title} className="w-24 h-14 object-cover rounded" /></td>
                                        <td className="p-3 font-semibold">{slide.title}</td>
                                        <td className="p-3 text-dukestar-light-gray text-sm">{slide.subtitle}</td>
                                        <td className="p-3">
                                            {slide.isBrandSlide ? 
                                                <span className="bg-dukestar-red/20 text-dukestar-red px-2 py-1 rounded text-xs font-bold">Brand Intro</span> : 
                                                <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs">Standard</span>
                                            }
                                        </td>
                                        <td className="p-3">
                                            <div className="flex space-x-4">
                                                <button onClick={() => handleEditHeroSlide(slide)} className="text-blue-400 hover:text-blue-300">Edit</button>
                                                <button onClick={() => handleDeleteHeroSlide(slide.id)} className="text-dukestar-red hover:text-dukestar-deep-red">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
              </>
          )}

          {activeView === 'movies' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-dukestar-light-gray">Movie Management</h1>
                <button onClick={handleAddMovie} className="bg-dukestar-red text-white font-semibold py-2 px-4 rounded hover:bg-dukestar-deep-red transition-colors">
                  Add Movie
                </button>
              </div>
              
              {/* Mobile View */}
              <div className="md:hidden space-y-4">
                {movies.map(movie => (
                  <div key={movie.movieId} className="bg-dukestar-dark-brown p-4 rounded-lg shadow-lg space-y-3">
                    <div className="flex space-x-4">
                      <img src={movie.thumbnailUrl} alt={movie.title} className="w-20 h-28 object-cover rounded flex-shrink-0" />
                      <div className="flex-grow">
                        <h3 className="font-bold text-white">{movie.title} <span className="text-sm font-normal text-dukestar-light-gray">({movie.releaseYear})</span></h3>
                        <p className="text-xs text-dukestar-light-gray">{movie.genres.join(', ')}</p>
                        <p className="text-xs text-gray-400 mt-1 select-all font-mono">ID: {movie.movieId}</p>
                        <div className="flex flex-col gap-1 mt-2">
                             <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold w-fit ${movie.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                              {movie.isActive ? 'Active' : 'Inactive'}
                            </span>
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold w-fit ${movie.isPremium ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-400'}`}>
                              {movie.isPremium ? 'Premium' : 'Free'}
                            </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 border-t border-gray-700 pt-3">
                      <button onClick={() => handleEditMovie(movie)} className="text-blue-400 hover:text-blue-300 font-semibold">Edit</button>
                      <button onClick={() => handleDeleteMovie(movie.movieId)} className="text-dukestar-red hover:text-dukestar-deep-red font-semibold">Delete</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden md:block bg-dukestar-dark-brown p-6 rounded-lg shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="border-b border-gray-700">
                      <tr>
                        <th className="p-3">Thumbnail</th>
                        <th className="p-3">Title</th>
                        <th className="p-3">Genres</th>
                        <th className="p-3">ID (Copy for Banners)</th>
                        <th className="p-3">Access</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movies.map(movie => (
                        <tr key={movie.movieId} className="border-b border-gray-800 hover:bg-gray-800/50">
                          <td className="p-3"><img src={movie.thumbnailUrl} alt={movie.title} className="w-12 h-16 object-cover rounded" /></td>
                          <td className="p-3 font-semibold">{movie.title}</td>
                          <td className="p-3 text-dukestar-light-gray text-sm">{movie.genres.join(', ')}</td>
                          <td className="p-3 text-xs text-gray-500 font-mono select-all">{movie.movieId}</td>
                           <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${movie.isPremium ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-400'}`}>{movie.isPremium ? 'Premium' : 'Free'}</span>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${movie.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{movie.isActive ? 'Active' : 'Inactive'}</span>
                          </td>
                          <td className="p-3">
                            <div className="flex space-x-4">
                              <button onClick={() => handleEditMovie(movie)} className="text-blue-400 hover:text-blue-300">Edit</button>
                              <button onClick={() => handleDeleteMovie(movie.movieId)} className="text-dukestar-red hover:text-dukestar-deep-red">Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeView === 'banners' && (
             <>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-dukestar-light-gray">Banner Management</h1>
                <button onClick={handleAddBanner} className="bg-dukestar-red text-white font-semibold py-2 px-4 rounded hover:bg-dukestar-deep-red transition-colors">Add Banner</button>
              </div>

              {/* Mobile View */}
              <div className="md:hidden space-y-4">
                {banners.map(banner => (
                    <div key={banner.bannerId} className="bg-dukestar-dark-brown p-4 rounded-lg shadow-lg space-y-3">
                        <img src={banner.imageUrl} alt={banner.title} className="w-full h-24 object-cover rounded" />
                        <div>
                            <h3 className="font-bold text-white">{banner.title}</h3>
                            <p className="text-sm text-dukestar-light-gray truncate">{banner.description}</p>
                            <p className="text-xs text-gray-500 mt-1">Movie ID: {banner.movieId}</p>
                        </div>
                        <div className="flex justify-end space-x-3 border-t border-gray-700 pt-3">
                            <button onClick={() => handleEditBanner(banner)} className="text-blue-400 hover:text-blue-300 font-semibold">Edit</button>
                            <button onClick={() => handleDeleteBanner(banner.bannerId)} className="text-dukestar-red hover:text-dukestar-deep-red font-semibold">Delete</button>
                        </div>
                    </div>
                ))}
              </div>
              
              {/* Desktop View */}
              <div className="hidden md:block bg-dukestar-dark-brown p-6 rounded-lg shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="border-b border-gray-700">
                      <tr>
                        <th className="p-3">Image</th>
                        <th className="p-3">Title</th>
                        <th className="p-3">Description</th>
                        <th className="p-3">Movie ID</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {banners.map(banner => (
                        <tr key={banner.bannerId} className="border-b border-gray-800 hover:bg-gray-800/50">
                          <td className="p-3"><img src={banner.imageUrl} alt={banner.title} className="w-24 h-12 object-cover rounded" /></td>
                          <td className="p-3 font-semibold">{banner.title}</td>
                          <td className="p-3 text-dukestar-light-gray max-w-sm truncate">{banner.description}</td>
                          <td className="p-3 text-dukestar-light-gray">{banner.movieId}</td>
                          <td className="p-3">
                            <div className="flex space-x-4">
                              <button onClick={() => handleEditBanner(banner)} className="text-blue-400 hover:text-blue-300">Edit</button>
                              <button onClick={() => handleDeleteBanner(banner.bannerId)} className="text-dukestar-red hover:text-dukestar-deep-red">Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeView === 'users' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-dukestar-light-gray">User Management</h1>
              </div>
              <p className="mb-4 text-sm text-yellow-400 bg-yellow-900/20 p-2 rounded">
                  Note: Payment verification is manual. Use the "Toggle Premium" button below after confirming payment in your Stella Dashboard.
              </p>

              {/* Mobile View */}
              <div className="md:hidden space-y-4">
                {users.map(user => (
                  <div key={user.userId} className="bg-dukestar-dark-brown p-4 rounded-lg shadow-lg space-y-3">
                    <div>
                      <h3 className="font-bold text-white">{user.displayName || user.email.split('@')[0]}</h3>
                      <p className="text-sm text-dukestar-light-gray">{user.email}</p>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-400 border-t border-gray-700 pt-3">
                      <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                       <span className={`px-2 py-1 rounded-full font-semibold ${user.subscription?.plan === 'premium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-400'}`}>
                        {user.subscription?.plan?.toUpperCase()}
                      </span>
                    </div>
                     <button 
                        onClick={() => handleTogglePremium(user.userId, user.subscription.plan)}
                        disabled={updatingUserId === user.userId}
                        className="w-full mt-2 bg-blue-600/20 text-blue-400 py-2 rounded hover:bg-blue-600/40 disabled:opacity-50"
                     >
                         {updatingUserId === user.userId ? 'Processing...' : (user.subscription.plan === 'premium' ? 'Revoke Premium' : 'Grant Premium')}
                     </button>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden md:block bg-dukestar-dark-brown p-6 rounded-lg shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="border-b border-gray-700">
                      <tr>
                        <th className="p-3">User</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Date Joined</th>
                        <th className="p-3">Plan</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.userId} className="border-b border-gray-800 hover:bg-gray-800/50">
                          <td className="p-3 font-semibold">{user.displayName || user.email.split('@')[0]}</td>
                          <td className="p-3 text-dukestar-light-gray">{user.email}</td>
                          <td className="p-3 text-dukestar-light-gray">{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.subscription?.plan === 'premium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-400'}`}>
                                {user.subscription?.plan?.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3">
                             <button 
                                onClick={() => handleTogglePremium(user.userId, user.subscription.plan)}
                                disabled={updatingUserId === user.userId}
                                className={`text-xs font-bold px-3 py-1 rounded min-w-[100px] flex justify-center ${user.subscription?.plan === 'premium' ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50' : 'bg-green-900/30 text-green-400 hover:bg-green-900/50'} disabled:opacity-50 disabled:cursor-wait`}
                             >
                                 {updatingUserId === user.userId ? (
                                    <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                 ) : (
                                     user.subscription.plan === 'premium' ? 'Revoke Premium' : 'Grant Premium'
                                 )}
                             </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeView === 'settings' && (
            <>
                <h1 className="text-2xl md:text-3xl font-bold text-dukestar-light-gray mb-6">App Settings</h1>
                <div className="bg-dukestar-dark-brown p-6 rounded-lg shadow-lg space-y-8 max-w-2xl">
                    {/* Maintenance Mode */}
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Maintenance Mode</h2>
                        <p className="text-sm text-dukestar-light-gray mb-4">
                            When enabled, users will see a maintenance page and won't be able to access the app. Admins can still access this panel.
                        </p>
                        <label htmlFor="maintenance-toggle" className="flex items-center cursor-pointer">
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    id="maintenance-toggle"
                                    className="sr-only"
                                    checked={settings.maintenanceMode}
                                    onChange={(e) => handleSettingsChange('maintenanceMode', e.target.checked)}
                                />
                                <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition ${settings.maintenanceMode ? 'transform translate-x-full bg-dukestar-red' : ''}`}></div>
                            </div>
                            <div className="ml-3 text-white font-medium">
                                {settings.maintenanceMode ? 'Enabled' : 'Disabled'}
                            </div>
                        </label>
                    </div>

                    {/* Announcement Banner */}
                    <div>
                        <h2 className="text-xl font-semibold mb-2">User Announcement</h2>
                        <p className="text-sm text-dukestar-light-gray mb-4">
                            Display a banner with a message to all users on the home page.
                        </p>
                        <div className="space-y-4">
                            <label htmlFor="announcement-toggle" className="flex items-center cursor-pointer">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        id="announcement-toggle"
                                        className="sr-only"
                                        checked={settings.announcement.isActive}
                                        onChange={(e) => handleSettingsChange('announcementStatus', e.target.checked)}
                                    />
                                    <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                                    <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition ${settings.announcement.isActive ? 'transform translate-x-full bg-dukestar-red' : ''}`}></div>
                                </div>
                                <div className="ml-3 text-white font-medium">
                                    {settings.announcement.isActive ? 'Active' : 'Inactive'}
                                </div>
                            </label>
                            
                            <div>
                                <label htmlFor="announcement-message" className="block text-dukestar-light-gray mb-2 text-sm">Announcement Message</label>
                                <textarea
                                    id="announcement-message"
                                    rows={3}
                                    className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                                    value={settings.announcement.message}
                                    onChange={(e) => handleSettingsChange('announcementMessage', e.target.value)}
                                    placeholder="e.g., We'll be down for scheduled maintenance on Sunday at 2 AM."
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    {/* Payment Link Integration */}
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Stella Payment Integration</h2>
                        <p className="text-sm text-dukestar-light-gray mb-4">
                            Paste your Stella Payment Link below. Users who click "Upgrade" will be redirected here.
                        </p>
                        <div>
                            <label htmlFor="paymentLink" className="block text-dukestar-light-gray mb-2 text-sm">Payment Link URL</label>
                            <input
                                type="url"
                                id="paymentLink"
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                                value={settings.paymentLink || ''}
                                onChange={(e) => handleSettingsChange('paymentLink', e.target.value)}
                                placeholder="https://stella.pay/..."
                            />
                        </div>
                    </div>

                    {/* Category Management */}
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Category Management</h2>
                        <p className="text-sm text-dukestar-light-gray mb-4">
                            Add or remove movie categories available in the app.
                        </p>
                        
                        <div className="flex gap-2 mb-4">
                            <input
                                type="text"
                                value={newCategory}
                                onChange={(e) => setNewCategory(e.target.value)}
                                placeholder="New Category (e.g. Documentary)"
                                className="flex-grow p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                            />
                            <button
                                onClick={handleAddCategory}
                                className="bg-dukestar-red p-2 rounded hover:bg-dukestar-deep-red transition-colors"
                            >
                                <PlusIcon className="w-6 h-6 text-white" />
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {settings.categories.map((category) => (
                                <div key={category} className="flex items-center bg-gray-700 px-3 py-1 rounded-full text-sm border border-gray-600">
                                    <span className="mr-2">{category}</span>
                                    <button onClick={() => handleDeleteCategory(category)} className="text-gray-400 hover:text-red-400">
                                        <CloseIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-700">
                        <button
                            onClick={handleSaveSettings}
                            disabled={isSavingSettings}
                            className="bg-dukestar-red text-white font-semibold py-2 px-6 rounded hover:bg-dukestar-deep-red transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                        >
                            {isSavingSettings ? 'Saving...' : 'Save App Settings'}
                        </button>
                    </div>
                </div>

                <div className="bg-dukestar-dark-brown p-6 rounded-lg shadow-lg max-w-2xl mt-8">
                    <h2 className="text-xl font-semibold mb-2">Change Admin Password</h2>
                    <p className="text-sm text-dukestar-light-gray mb-4">
                        Update the login password for your admin account.
                    </p>
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                        <div>
                            <label htmlFor="current-password" className="block text-dukestar-light-gray mb-2 text-sm">Current Password</label>
                            <input
                                type="password"
                                id="current-password"
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="new-password" className="block text-dukestar-light-gray mb-2 text-sm">New Password</label>
                            <input
                                type="password"
                                id="new-password"
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="confirm-new-password" className="block text-dukestar-light-gray mb-2 text-sm">Confirm New Password</label>
                            <input
                                type="password"
                                id="confirm-new-password"
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-700 mt-4">
                            {passwordChangeStatus?.error && <p className="text-red-400 text-sm flex-grow">{passwordChangeStatus.error}</p>}
                            {passwordChangeStatus?.message && <p className="text-green-400 text-sm flex-grow">{passwordChangeStatus.message}</p>}
                            <button
                                type="submit"
                                disabled={isChangingPassword}
                                className="bg-blue-600 text-white font-semibold py-2 px-6 rounded hover:bg-blue-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                            >
                                {isChangingPassword ? 'Changing...' : 'Change Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </>
          )}

        </main>
      </div>
      <BannerModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        onSave={handleSaveBanner}
        banner={editingBanner}
      />
      <MovieModal
        isOpen={isMovieModalOpen}
        onClose={() => setIsMovieModalOpen(false)}
        onSave={handleSaveMovie}
        movie={editingMovie}
      />
      <HeroSlideModal
        isOpen={isHeroSlideModalOpen}
        onClose={() => setIsHeroSlideModalOpen(false)}
        onSave={handleSaveHeroSlide}
        slide={editingHeroSlide}
      />
    </div>
  );
};

export default AdminPage;
