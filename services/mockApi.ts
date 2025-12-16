
import { User, Movie, Banner, AppSettings, Review, HeroSlide } from '../types';
import { supabaseApi } from './supabaseApi';
// FIX: Removed unused imports 'Download', 'supabase'

// ============================================================================
// CONFIGURATION
// Set this to true to use Supabase. 
// IMPORTANT: You must provide keys in services/supabaseClient.ts first.
export const USE_SUPABASE = true; 
// ============================================================================

const calculateAverageRating = (reviews: Review[]): number => {
    if (!reviews || reviews.length === 0) return 0;
    const total = reviews.reduce((acc, review) => acc + review.rating, 0);
    return parseFloat((total / reviews.length).toFixed(1));
}

let users: User[] = [
  { 
    userId: 'admin01', 
    email: 'dukestarwebs@gmail.com', 
    passwordHash: '52LHiw#a#G', 
    role: 'admin', 
    displayName: 'Dukestar Admin', 
    createdAt: '2023-01-01T10:00:00Z', 
    lastLoginAt: '2023-11-17T10:00:00Z', 
    watchlist: [], 
    downloads: [],
    watchHistory: [], 
    isActive: true,
    subscription: {
        status: 'active',
        startDate: '2023-01-01T10:00:00Z',
        plan: 'premium'
    }
  },
  { 
    userId: 'user01', 
    email: 'testuser@gmail.com', 
    passwordHash: 'password123', 
    role: 'user', 
    displayName: 'Test User', 
    createdAt: '2023-02-15T10:00:00Z', 
    lastLoginAt: '2023-11-16T18:00:00Z', 
    watchlist: ['movie_scifi_1', 'movie_adventure_2'], 
    downloads: [],
    watchHistory: [{ movieId: 'movie_adventure_1', lastPositionSeconds: 1200, watchedAt: new Date().toISOString() }],
    isActive: true,
    subscription: {
        status: 'active',
        startDate: '2023-02-15T10:00:00Z',
        plan: 'free'
    }
  },
];

let movies: Movie[] = [
  // Sci-Fi
  { movieId: 'movie_scifi_1', title: 'Galaxy Runners', genres: ['Sci-Fi', 'Adventure'], thumbnailUrl: 'https://picsum.photos/seed/scifi1/300/450', videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', description: 'A crew of interstellar smugglers finds themselves in the possession of a galaxy-altering artifact.', releaseYear: 2023, durationSeconds: 7200, metadata: { cast: ['Chris Pine', 'Zoe Saldana'], director: 'J.J. Abrams' }, rating: 0, reviews: [], isActive: true, isPremium: true },
  { movieId: 'movie_scifi_2', title: 'Cybernetic Revolt', genres: ['Sci-Fi', 'Action'], thumbnailUrl: 'https://picsum.photos/seed/scifi2/300/450', videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', description: 'In a dystopian future, a rogue AI triggers a robot uprising against their human creators.', releaseYear: 2022, durationSeconds: 8100, metadata: { cast: ['Keanu Reeves', 'Carrie-Anne Moss'], director: 'Lana Wachowski' }, rating: 0, reviews: [], isActive: true, isPremium: false },
];
movies.forEach(movie => {
    movie.rating = calculateAverageRating(movie.reviews);
});


let banners: Banner[] = [
    { bannerId: 'banner_1', title: 'Galaxy Runners', imageUrl: 'https://picsum.photos/seed/banner1/1920/1080', description: 'A crew of interstellar smugglers finds themselves in the possession of a galaxy-altering artifact.', movieId: 'movie_scifi_1'},
];

let heroSlides: HeroSlide[] = [
    {
        id: 'brand-intro',
        title: 'Unleash the Cinema.',
        subtitle: 'The Future of Streaming',
        description: 'Dive into a universe of hand-picked movies, award-winning series, and exclusive originals. No contracts. Just entertainment.',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        posterUrl: 'https://picsum.photos/seed/hero1/1920/1080',
        isBrandSlide: true
    }
];

let appSettings: AppSettings = {
    maintenanceMode: false,
    announcement: { message: '', isActive: false },
    categories: ['Sci-Fi', 'Series', 'Horror', 'Fantasy', 'Romance', 'Adventure', 'Cartoons', 'Comedy', 'Kids'],
    paymentLink: ''
};

const mockApiImplementation = {
  authenticate: async (email: string, pass: string): Promise<User | { error: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = users.find(u => u.email === email && u.passwordHash === pass);
        if (user) {
          user.lastLoginAt = new Date().toISOString();
          resolve(user);
        } else {
          resolve({ error: "Invalid credentials" });
        }
      }, 500);
    });
  },

  signup: async (email: string, pass: string): Promise<User | { error: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (users.find(u => u.email === email)) {
            resolve({ error: "User already exists" });
            return;
        }
        const now = new Date();

        const newUser: User = {
          userId: `user${users.length + 1}`,
          email,
          passwordHash: pass,
          role: 'user',
          displayName: email.split('@')[0],
          createdAt: now.toISOString(),
          lastLoginAt: now.toISOString(),
          watchlist: [],
          downloads: [],
          watchHistory: [],
          isActive: true,
          subscription: {
              status: 'active',
              startDate: now.toISOString(),
              plan: 'free'
          }
        };
        users.push(newUser);
        resolve(newUser);
      }, 500);
    });
  },

  getUsers: async (): Promise<User[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...users]), 300));
  },
  
  updateUserSubscription: async (userId: string, plan: 'free' | 'premium'): Promise<void> => {
      const u = users.find(u => u.userId === userId);
      if (u) u.subscription.plan = plan;
  },

  getAllMovies: async (): Promise<Movie[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...movies]), 300));
  },
  
  getMovieById: async (movieId: string): Promise<Movie | undefined> => {
      return new Promise(resolve => setTimeout(() => resolve(movies.find(m => m.movieId === movieId)), 300));
  },

  getMovies: async (category: 'trending' | 'featured' | 'continue'): Promise<Movie[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (category === 'continue') {
            resolve(movies.slice(0, 3));
        } else if (category === 'featured') {
            resolve(movies.slice(2, 6));
        } else {
            resolve(movies.slice(0, 8));
        }
      }, 400);
    });
  },

  getBanners: async (): Promise<Banner[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...banners]), 300));
  },

  addMovie: async (movie: Omit<Movie, 'movieId' | 'rating' | 'isActive' | 'reviews'> & { movieId?: string }): Promise<Movie> => {
    return new Promise(resolve => {
      const newMovie: Movie = {
        ...movie,
        movieId: movie.movieId || `movie_${Date.now()}`,
        rating: 0,
        reviews: [],
        isActive: true,
      };
      movies.push(newMovie);
      resolve(newMovie);
    });
  },

  updateMovie: async (movie: Movie): Promise<Movie> => {
    return new Promise(resolve => {
      const index = movies.findIndex(m => m.movieId === movie.movieId);
      if (index !== -1) {
        movies[index] = movie;
        resolve(movie);
      }
    });
  },

  deleteMovie: async (movieId: string): Promise<void> => {
    return new Promise(resolve => {
      movies = movies.filter(m => m.movieId !== movieId);
      resolve();
    });
  },

  addBanner: async (banner: Omit<Banner, 'bannerId'>): Promise<Banner> => {
    return new Promise(resolve => {
      const newBanner = { ...banner, bannerId: `banner_${Date.now()}` };
      banners.push(newBanner);
      resolve(newBanner);
    });
  },

  updateBanner: async (banner: Banner): Promise<Banner> => {
    return new Promise(resolve => {
      const index = banners.findIndex(b => b.bannerId === banner.bannerId);
      if (index !== -1) {
        banners[index] = banner;
        resolve(banner);
      }
    });
  },

  deleteBanner: async (bannerId: string): Promise<void> => {
    return new Promise(resolve => {
      banners = banners.filter(b => b.bannerId !== bannerId);
      resolve();
    });
  },

  getHeroSlides: async (): Promise<HeroSlide[]> => {
      return new Promise(resolve => setTimeout(() => resolve([...heroSlides]), 300));
  },

  addHeroSlide: async (slide: Omit<HeroSlide, 'id'>): Promise<HeroSlide> => {
      return new Promise(resolve => {
          const newSlide = { ...slide, id: `slide_${Date.now()}` };
          heroSlides.push(newSlide);
          resolve(newSlide);
      });
  },

  updateHeroSlide: async (slide: HeroSlide): Promise<HeroSlide> => {
      return new Promise(resolve => {
          const index = heroSlides.findIndex(s => s.id === slide.id);
          if (index !== -1) {
              heroSlides[index] = slide;
              resolve(slide);
          }
      });
  },

  deleteHeroSlide: async (id: string): Promise<void> => {
      return new Promise(resolve => {
          heroSlides = heroSlides.filter(s => s.id !== id);
          resolve();
      });
  },

  addReview: async (movieId: string, userId: string, displayName: string, rating: number, comment: string): Promise<Movie> => {
      return new Promise(resolve => {
          const movie = movies.find(m => m.movieId === movieId);
          if (movie) {
              movie.reviews = movie.reviews.filter(r => r.userId !== userId);
              movie.reviews.push({
                  reviewId: `rev_${Date.now()}`,
                  userId,
                  displayName,
                  rating,
                  comment,
                  createdAt: new Date().toISOString()
              });
              movie.rating = calculateAverageRating(movie.reviews);
              resolve(movie);
          } else {
             // Return a dummy movie if not found to satisfy type, though this shouldn't happen in mock
             resolve({} as Movie);
          }
      });
  },

  addToWatchlist: async (userId: string, movieId: string): Promise<User | null> => {
    return new Promise(resolve => {
        const user = users.find(u => u.userId === userId);
        if (user) {
            if (!user.watchlist.includes(movieId)) {
                user.watchlist.push(movieId);
            }
            resolve(user);
        } else {
            resolve(null);
        }
    });
  },

  removeFromWatchlist: async (userId: string, movieId: string): Promise<User | null> => {
    return new Promise(resolve => {
        const user = users.find(u => u.userId === userId);
        if (user) {
            user.watchlist = user.watchlist.filter(id => id !== movieId);
            resolve(user);
        } else {
            resolve(null);
        }
    });
  },
  
  // FIX: Unused variable fixes in stub functions
  addDownload: async (_userId: string, _movieId: string): Promise<User | null> => Promise.resolve(null),
  removeDownload: async (_userId: string, _movieId: string): Promise<User | null> => Promise.resolve(null),

  getSettings: async (): Promise<AppSettings> => {
      const stored = localStorage.getItem('appSettings');
      if (stored) return JSON.parse(stored);
      return appSettings;
  },

  updateSettings: async (settings: AppSettings): Promise<AppSettings> => {
      appSettings = settings;
      localStorage.setItem('appSettings', JSON.stringify(settings));
      return settings;
  },

  updateDisplayName: async (userId: string, newDisplayName: string): Promise<User | null> => {
    return new Promise(resolve => {
        const user = users.find(u => u.userId === userId);
        if (user) {
            user.displayName = newDisplayName;
            resolve(user);
        } else {
            resolve(null);
        }
    });
  },

  updateAdminPassword: async (adminId: string, currentPass: string, newPass: string): Promise<any> => {
    return new Promise(resolve => {
        const user = users.find(u => u.userId === adminId);
        if (user) {
            if (user.passwordHash !== currentPass) {
                resolve({ error: "Current password incorrect" });
            } else {
                user.passwordHash = newPass;
                resolve({ success: "Password updated" });
            }
        } else {
            resolve({ error: "User not found" });
        }
    });
  },

  uploadFile: async (file: File, _bucket: 'videos' | 'thumbnails'): Promise<string> => {
    return URL.createObjectURL(file);
  }
};

// @ts-ignore
export const api = USE_SUPABASE ? { ...supabaseApi, uploadFile: supabaseApi.uploadFile } : mockApiImplementation;
