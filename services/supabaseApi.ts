
import { supabase } from './supabaseClient';
import { User, Movie, Banner, AppSettings, HeroSlide } from '../types';
// FIX: Removed unused 'Review'

const calculateAverageRating = (reviews: any[]): number => {
    if (!reviews || reviews.length === 0) return 0;
    const total = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return parseFloat((total / reviews.length).toFixed(1));
};

const mapUser = (authData: any, profileData: any, watchlistData: any[]): User => {
    return {
        userId: authData.id,
        email: authData.email || '',
        role: profileData?.role || 'user',
        displayName: profileData?.display_name || authData.email?.split('@')[0],
        createdAt: authData.created_at,
        lastLoginAt: authData.last_sign_in_at || new Date().toISOString(),
        isActive: profileData?.is_active ?? true,
        watchlist: watchlistData.map(w => w.movie_id),
        downloads: [],
        watchHistory: [],
        subscription: {
            status: 'active',
            startDate: authData.created_at,
            plan: profileData?.subscription_plan || 'free' 
        }
    };
};

export const supabaseApi = {
    authenticate: async (email: string, pass: string): Promise<User | { error: string }> => {
        if (!supabase) return { error: "Supabase configuration missing." };
        
        const { data: { user }, error } = await supabase.auth.signInWithPassword({ email, password: pass });
        
        if (error) return { error: error.message };
        if (!user) return { error: "Authentication failed." };

        let { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (!profile) {
             profile = { role: 'user', display_name: user.email?.split('@')[0], is_active: true, subscription_plan: 'free' };
        }

        const { data: watchlist } = await supabase.from('watchlist').select('movie_id').eq('user_id', user.id);

        return mapUser(user, profile, watchlist || []);
    },

    signup: async (email: string, pass: string): Promise<User | { error: string }> => {
        if (!supabase) return { error: "Supabase not configured" };
        
        const { data: { user }, error } = await supabase.auth.signUp({ 
            email, 
            password: pass,
            options: {
                data: { 
                    display_name: email.split('@')[0],
                    subscription_plan: 'free'
                }
            }
        });

        if (error) return { error: error.message };
        if (!user) return { error: "Signup failed" };

        const now = new Date();

        return {
            userId: user.id,
            email: user.email || '',
            role: 'user',
            displayName: email.split('@')[0],
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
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
    },

    getUsers: async (): Promise<User[]> => {
        if (!supabase) return [];
        const { data: profiles } = await supabase.from('profiles').select('*');
        return (profiles || []).map((p: any) => ({
            userId: p.id,
            email: p.email, 
            displayName: p.display_name,
            role: p.role,
            createdAt: p.created_at,
            lastLoginAt: new Date().toISOString(),
            watchlist: [],
            downloads: [],
            watchHistory: [],
            isActive: p.is_active,
            subscription: {
                status: 'active',
                startDate: p.created_at,
                plan: p.subscription_plan || 'free'
            }
        }));
    },
    
    updateUserSubscription: async (userId: string, plan: 'free' | 'premium'): Promise<void> => {
        if (!supabase) return;
        const { data, error } = await supabase.from('profiles').update({ subscription_plan: plan }).eq('id', userId).select();
        
        if (error) throw new Error(`Database error: ${error.message}`);
        if (!data || data.length === 0) throw new Error("Update failed: User not found or permission denied. Please run the SQL to DISABLE ROW LEVEL SECURITY if you are the admin.");
    },

    getBanners: async (): Promise<Banner[]> => {
        if (!supabase) return [];
        const { data } = await supabase.from('banners').select('*');
        return (data || []).map((b: any) => ({
            bannerId: b.id,
            title: b.title,
            imageUrl: b.image_url,
            description: b.description,
            movieId: b.movie_id
        }));
    },

    addBanner: async (bannerData: Omit<Banner, 'bannerId'>): Promise<Banner> => {
        if (!supabase) throw new Error("No Supabase");
        const { data, error } = await supabase.from('banners').insert([{
            title: bannerData.title,
            image_url: bannerData.imageUrl,
            description: bannerData.description,
            movie_id: bannerData.movieId
        }]).select().single();
        
        if (error) throw error;
        return {
            bannerId: data.id,
            title: data.title,
            imageUrl: data.image_url,
            description: data.description,
            movieId: data.movie_id
        };
    },

    updateBanner: async (updatedBanner: Banner): Promise<Banner> => {
        if (!supabase) throw new Error("No Supabase");
        await supabase.from('banners').update({
            title: updatedBanner.title,
            image_url: updatedBanner.imageUrl,
            description: updatedBanner.description,
            movie_id: updatedBanner.movieId
        }).eq('id', updatedBanner.bannerId);
        return updatedBanner;
    },

    deleteBanner: async (bannerId: string): Promise<void> => {
        if (!supabase) return;
        await supabase.from('banners').delete().eq('id', bannerId);
    },

    getHeroSlides: async (): Promise<HeroSlide[]> => {
        if (!supabase) return [];
        const { data, error } = await supabase.from('hero_slides').select('*').order('created_at', { ascending: true });
        if (error) {
            console.error("Supabase error fetching slides:", error);
            return [];
        }
        return (data || []).map((s: any) => ({
            id: s.id,
            title: s.title,
            subtitle: s.subtitle,
            description: s.description,
            videoUrl: s.video_url,
            posterUrl: s.poster_url,
            isBrandSlide: s.is_brand_slide
        }));
    },

    addHeroSlide: async (slideData: Omit<HeroSlide, 'id'>): Promise<HeroSlide> => {
        if (!supabase) throw new Error("No Supabase");
        const { data, error } = await supabase.from('hero_slides').insert([{
            title: slideData.title,
            subtitle: slideData.subtitle,
            description: slideData.description,
            video_url: slideData.videoUrl,
            poster_url: slideData.posterUrl,
            is_brand_slide: slideData.isBrandSlide
        }]).select().single();
        
        if (error) throw error;
        return {
            id: data.id,
            title: data.title,
            subtitle: data.subtitle,
            description: data.description,
            videoUrl: data.video_url,
            posterUrl: data.poster_url,
            isBrandSlide: data.is_brand_slide
        };
    },

    updateHeroSlide: async (updatedSlide: HeroSlide): Promise<HeroSlide> => {
        if (!supabase) throw new Error("No Supabase");
        await supabase.from('hero_slides').update({
            title: updatedSlide.title,
            subtitle: updatedSlide.subtitle,
            description: updatedSlide.description,
            video_url: updatedSlide.videoUrl,
            poster_url: updatedSlide.posterUrl,
            is_brand_slide: updatedSlide.isBrandSlide
        }).eq('id', updatedSlide.id);
        return updatedSlide;
    },

    deleteHeroSlide: async (slideId: string): Promise<void> => {
        if (!supabase) return;
        await supabase.from('hero_slides').delete().eq('id', slideId);
    },

    getMovies: async (category: 'trending' | 'featured' | 'continue'): Promise<Movie[]> => {
        if (!supabase) return [];
        let query = supabase.from('movies').select('*, reviews(rating, comment, user_id, display_name, created_at)');
        if (category === 'featured') query = query.limit(5);
        
        const { data } = await query;
        if (!data) return [];

        return data.map((m: any) => ({
            movieId: m.id,
            title: m.title,
            genres: m.genres || [],
            thumbnailUrl: m.thumbnail_url,
            videoUrl: m.video_url,
            description: m.description,
            releaseYear: m.release_year,
            durationSeconds: m.duration_seconds,
            metadata: m.metadata || { cast: [], director: '' },
            reviews: (m.reviews || []).map((r: any) => ({
                reviewId: r.id || 'temp',
                userId: r.user_id,
                displayName: r.display_name,
                rating: r.rating,
                comment: r.comment,
                createdAt: r.created_at
            })),
            rating: calculateAverageRating(m.reviews || []),
            isActive: m.is_active,
            isPremium: m.is_premium 
        }));
    },

    getAllMovies: async (): Promise<Movie[]> => {
        if (!supabase) return [];
        const { data } = await supabase.from('movies').select('*, reviews(rating)');
        return (data || []).map((m: any) => ({
            movieId: m.id,
            title: m.title,
            genres: m.genres || [],
            thumbnailUrl: m.thumbnail_url,
            videoUrl: m.video_url,
            description: m.description,
            releaseYear: m.release_year,
            durationSeconds: m.duration_seconds,
            metadata: m.metadata || { cast: [], director: '' },
            reviews: [],
            rating: calculateAverageRating(m.reviews || []),
            isActive: m.is_active,
            isPremium: m.is_premium 
        }));
    },

    getMovieById: async (movieId: string): Promise<Movie | undefined> => {
        if (!supabase) return undefined;
        const { data: m } = await supabase.from('movies').select('*, reviews(*)').eq('id', movieId).single();
        if (!m) return undefined;

        return {
            movieId: m.id,
            title: m.title,
            genres: m.genres || [],
            thumbnailUrl: m.thumbnail_url,
            videoUrl: m.video_url,
            description: m.description,
            releaseYear: m.release_year,
            durationSeconds: m.duration_seconds,
            metadata: m.metadata || { cast: [], director: '' },
            reviews: (m.reviews || []).map((r: any) => ({
                reviewId: r.id,
                userId: r.user_id,
                displayName: r.display_name,
                rating: r.rating,
                comment: r.comment,
                createdAt: r.created_at
            })),
            rating: calculateAverageRating(m.reviews || []),
            isActive: m.is_active,
            isPremium: m.is_premium 
        };
    },

    addMovie: async (movieData: any): Promise<Movie> => {
        if (!supabase) throw new Error("No Supabase");
        
        const payload: any = {
            title: movieData.title,
            genres: movieData.genres,
            thumbnail_url: movieData.thumbnailUrl,
            video_url: movieData.videoUrl,
            description: movieData.description,
            release_year: movieData.releaseYear,
            duration_seconds: movieData.durationSeconds,
            metadata: movieData.metadata,
            is_active: true,
            is_premium: movieData.isPremium 
        };

        if (movieData.movieId) {
            payload.id = movieData.movieId;
        }

        const { data, error } = await supabase.from('movies').insert([payload]).select().single();

        if (error) throw error;
        
        return { 
            ...data, 
            movieId: data.id, 
            reviews: [], 
            rating: 0, 
            thumbnailUrl: data.thumbnail_url, 
            videoUrl: data.video_url, 
            releaseYear: data.release_year, 
            durationSeconds: data.duration_seconds,
            isPremium: data.is_premium 
        };
    },

    updateMovie: async (updatedMovie: Movie): Promise<Movie> => {
        if (!supabase) throw new Error("No Supabase");
        await supabase.from('movies').update({
            title: updatedMovie.title,
            genres: updatedMovie.genres,
            thumbnail_url: updatedMovie.thumbnailUrl,
            video_url: updatedMovie.videoUrl,
            description: updatedMovie.description,
            release_year: updatedMovie.releaseYear,
            duration_seconds: updatedMovie.durationSeconds,
            metadata: updatedMovie.metadata,
            is_active: updatedMovie.isActive,
            is_premium: updatedMovie.isPremium 
        }).eq('id', updatedMovie.movieId);
        return updatedMovie;
    },

    deleteMovie: async (movieId: string): Promise<void> => {
        if (!supabase) return;
        await supabase.from('movies').delete().eq('id', movieId);
    },

    addReview: async (movieId: string, userId: string, displayName: string, rating: number, comment: string): Promise<Movie> => {
        if (!supabase) throw new Error("No Supabase");
        const { error } = await supabase.from('reviews').upsert({
            movie_id: movieId,
            user_id: userId,
            display_name: displayName,
            rating,
            comment
        }, { onConflict: 'movie_id, user_id' });
        
        if (error) throw error;
        
        // Fetch the updated movie data to return
        const updatedMovie = await supabaseApi.getMovieById(movieId);
        if (!updatedMovie) throw new Error("Movie found but could not be retrieved after review.");
        return updatedMovie;
    },

    addToWatchlist: async (userId: string, movieId: string): Promise<User | null> => {
        if (!supabase) return null;
        await supabase.from('watchlist').insert({ user_id: userId, movie_id: movieId });
        return null;
    },

    removeFromWatchlist: async (userId: string, movieId: string): Promise<User | null> => {
        if (!supabase) return null;
        await supabase.from('watchlist').delete().eq('user_id', userId).eq('movie_id', movieId);
        return null;
    },

    // FIX: Unused params
    addDownload: async (_userId: string, _movieId: string): Promise<User | null> => Promise.resolve(null),
    removeDownload: async (_userId: string, _movieId: string): Promise<User | null> => Promise.resolve(null),

    getSettings: async (): Promise<AppSettings> => {
        if (!supabase) return { maintenanceMode: false, announcement: { message: '', isActive: false }, categories: [], paymentLink: '' };
        const { data } = await supabase.from('app_settings').select('*').single();
        if (!data) return { 
            maintenanceMode: false, 
            announcement: { message: '', isActive: false }, 
            categories: ['Sci-Fi', 'Series', 'Horror', 'Fantasy', 'Romance', 'Adventure', 'Cartoons', 'Comedy', 'Kids'],
            paymentLink: '' 
        };
        return {
            maintenanceMode: data.maintenance_mode,
            announcement: {
                message: data.announcement_message,
                isActive: data.announcement_active
            },
            categories: data.categories || ['Sci-Fi', 'Series', 'Horror', 'Fantasy', 'Romance', 'Adventure', 'Cartoons', 'Comedy', 'Kids'],
            paymentLink: data.payment_link || '' 
        };
    },

    updateSettings: async (newSettings: AppSettings): Promise<AppSettings> => {
        if (!supabase) return newSettings;
        const { data, error } = await supabase.from('app_settings').update({
            maintenance_mode: newSettings.maintenanceMode,
            announcement_message: newSettings.announcement.message,
            announcement_active: newSettings.announcement.isActive,
            categories: newSettings.categories,
            payment_link: newSettings.paymentLink 
        }).eq('id', 1).select();
        
        if (error) throw new Error(error.message);
        if (!data || data.length === 0) throw new Error("Update failed: Settings not found or permission denied (RLS). Ensure you have admin rights.");
        
        return newSettings;
    },

    updateDisplayName: async (userId: string, newDisplayName: string): Promise<User | null> => {
        if (!supabase) return null;
        await supabase.from('profiles').update({ display_name: newDisplayName }).eq('id', userId);
        return null;
    },
    
    // FIX: Unused params
    updateAdminPassword: async (_adminId: string, _currentPass: string, newPass: string): Promise<any> => {
        if (!supabase) return { error: "Not supported via API in Supabase mode. Use Supabase Dashboard." };
        const { error } = await supabase.auth.updateUser({ password: newPass });
        if (error) return { error: error.message };
        return { success: "Password updated" };
    },

    uploadFile: async (file: File, bucket: 'videos' | 'thumbnails'): Promise<string> => {
        if (!supabase) throw new Error("No Supabase");
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;
        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        return data.publicUrl;
    }
};
