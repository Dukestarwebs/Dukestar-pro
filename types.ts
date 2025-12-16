
export type SubscriptionTier = 'free' | 'premium';

export interface Download {
  movieId: string;
  downloadedAt: string;
  expiresAt: string;
}

export interface User {
  userId: string;
  email: string;
  passwordHash?: string;
  displayName?: string;
  role: 'user' | 'admin';
  createdAt: string;
  lastLoginAt: string;
  watchlist: string[];
  downloads: Download[];
  watchHistory: { movieId: string; lastPositionSeconds: number; watchedAt: string }[];
  isActive: boolean;
  subscription: {
      status: 'active' | 'cancelled';
      startDate: string;
      plan: SubscriptionTier; 
      nextBillingDate?: string;
  };
}

export interface Review {
  reviewId: string;
  userId: string;
  displayName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface Movie {
  movieId: string;
  title: string;
  genres: string[];
  thumbnailUrl: string;
  videoUrl: string;
  description: string;
  releaseYear: number;
  durationSeconds: number;
  metadata: {
    cast: string[];
    director: string;
  };
  rating: number;
  reviews: Review[];
  isActive: boolean;
  isPremium?: boolean; // Restored
}

export interface Banner {
  bannerId: string;
  title: string;
  imageUrl: string;
  description: string;
  movieId: string;
  movie?: Movie;
}

export interface HeroSlide {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    videoUrl: string;
    posterUrl: string;
    isBrandSlide: boolean;
}

export interface AppSettings {
  maintenanceMode: boolean;
  announcement: {
    message: string;
    isActive: boolean;
  };
  categories: string[];
  paymentLink?: string; // Restored
}
