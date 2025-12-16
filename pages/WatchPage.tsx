
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockApi';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import { PlusIcon, CheckIcon, LockIcon } from '../components/icons';
import Footer from '../components/Footer';
import UpgradeModal from '../components/UpgradeModal';

const WatchPage: React.FC = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const { user, addToWatchlist, removeFromWatchlist } = useAuth();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const isInWatchlist = user?.watchlist?.includes(movieId || '') || false;
  const isPremiumUser = user?.subscription?.plan === 'premium';
  
  // Logic to determine if user can watch
  const canWatch = !movie?.isPremium || isPremiumUser || user?.role === 'admin';

  const fetchMovie = () => {
     if (!movieId) {
      setError('Movie ID is missing.');
      setLoading(false);
      return;
    }

    setLoading(true);
    api.getMovieById(movieId)
      .then(movieData => {
        if (movieData) {
          setMovie(movieData);
          const existingReview = movieData.reviews.find(r => r.userId === user?.userId);
          if (existingReview) {
              setUserRating(existingReview.rating);
              setUserComment(existingReview.comment);
          }
        } else {
          setError('Movie not found.');
        }
      })
      .catch(() => {
        setError('Failed to load movie data.');
      })
      .finally(() => {
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchMovie();
  }, [movieId, user?.userId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movieId || !user || userRating === 0) return;

    setIsSubmitting(true);
    try {
        await api.addReview(movieId, user.userId, user.displayName || user.email, userRating, userComment);
        fetchMovie(); 
    } catch(err) {
        console.error("Failed to submit review", err);
        alert("There was an error submitting your review.");
    } finally {
        setIsSubmitting(false);
    }
  }
  
  const handleWatchlistToggle = () => {
    if (!movieId) return;
    if (isInWatchlist) {
        removeFromWatchlist(movieId);
    } else {
        addToWatchlist(movieId);
    }
  }

  if (loading && !movie) {
    return <div className="bg-dukestar-black h-screen w-screen flex items-center justify-center text-white">Loading player...</div>;
  }

  if (error) {
    return (
      <div className="bg-dukestar-black h-screen w-screen flex flex-col items-center justify-center text-white p-4">
        <p className="text-dukestar-red text-xl mb-4 text-center">{error}</p>
        <button onClick={() => navigate('/home')} className="bg-dukestar-red text-white py-2 px-6 rounded hover:bg-dukestar-deep-red transition-colors">
          Go Home
        </button>
      </div>
    );
  }

  if (!movie) return null;
  
  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="bg-dukestar-black min-h-screen text-white flex flex-col">
        {/* PLAYER */}
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            {canWatch ? (
                <video
                    className="absolute top-0 left-0 w-full h-full object-contain"
                    src={movie.videoUrl}
                    controls
                    controlsList="nodownload"
                    autoPlay
                    playsInline
                >
                    Your browser does not support the video tag.
                </video>
            ) : (
                // Locked Content Overlay
                <div className="absolute top-0 left-0 w-full h-full bg-gray-900 flex flex-col items-center justify-center z-10">
                    <img src={movie.thumbnailUrl} alt={movie.title} className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
                    <div className="relative z-20 text-center p-8 bg-black/80 rounded-xl border border-dukestar-red/30 backdrop-blur-md max-w-md mx-4">
                        <div className="bg-dukestar-red w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <LockIcon className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Premium Content</h2>
                        <p className="text-gray-300 mb-6">This movie is available exclusively for Premium members.</p>
                        <button 
                            onClick={() => setIsUpgradeModalOpen(true)}
                            className="w-full bg-dukestar-red text-white font-bold py-3 rounded-lg hover:bg-dukestar-deep-red transition-colors shadow-lg shadow-dukestar-red/20"
                        >
                            Upgrade to Watch
                        </button>
                    </div>
                </div>
            )}

            <header className="absolute top-0 left-0 right-0 z-50 p-4 flex items-center bg-gradient-to-b from-black/70 to-transparent pointer-events-none">
                <button 
                    onClick={() => navigate('/home')} 
                    className="text-white hover:text-dukestar-red transition-colors pointer-events-auto p-2 rounded-full bg-black/20 hover:bg-black/40" 
                    aria-label="Go back to home"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>
                <h1 className="text-white text-xl ml-4 font-semibold truncate shadow-black drop-shadow-md">{movie.title}</h1>
            </header>
        </div>

        <main className="p-4 md:p-8 max-w-5xl mx-auto flex-grow">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <div className="flex flex-wrap items-center gap-4 mb-4">
                        <h1 className="text-3xl md:text-4xl font-bold">{movie.title}</h1>
                        <div className="flex items-center gap-4">
                          <button 
                              onClick={handleWatchlistToggle}
                              className="flex items-center space-x-2 bg-dukestar-dark-brown/80 border border-gray-600 text-white font-semibold py-2 px-4 rounded hover:bg-gray-700 transition-colors"
                          >
                              {isInWatchlist ? <CheckIcon className="w-5 h-5 text-green-400" /> : <PlusIcon className="w-5 h-5" />}
                              <span>My List</span>
                          </button>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4 text-dukestar-light-gray mb-4">
                        <StarRating rating={movie.rating} />
                        <span className="font-bold text-lg text-white">{movie.rating.toFixed(1)}</span>
                        <span>{movie.releaseYear}</span>
                        <span>{formatDuration(movie.durationSeconds)}</span>
                        {movie.isPremium && (
                            <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-0.5 rounded">PREMIUM</span>
                        )}
                    </div>

                    <p className="mb-6">{movie.description}</p>
                    
                    <div className="text-sm">
                        <p className="mb-2"><span className="font-semibold text-dukestar-light-gray">Genres:</span> {movie.genres.join(', ')}</p>
                        <p className="mb-2"><span className="font-semibold text-dukestar-light-gray">Cast:</span> {movie.metadata.cast.join(', ')}</p>
                    </div>
                </div>

                <div className="md:col-span-3 border-t border-gray-800 pt-8 mt-8">
                    <h2 className="text-2xl font-bold mb-4">Ratings & Reviews</h2>

                    <form onSubmit={handleReviewSubmit} className="bg-dukestar-dark-brown p-4 rounded-lg mb-8">
                        <h3 className="text-lg font-semibold mb-2">Leave your review</h3>
                        <div className="mb-4">
                            <label className="block text-sm text-dukestar-light-gray mb-2">Your Rating</label>
                            <StarRating rating={userRating} onRatingChange={setUserRating} interactive={true} />
                        </div>
                        <textarea
                            value={userComment}
                            onChange={(e) => setUserComment(e.target.value)}
                            rows={3}
                            placeholder="Share your thoughts..."
                            className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                        ></textarea>
                        <button 
                            type="submit"
                            disabled={isSubmitting || userRating === 0}
                            className="mt-2 bg-dukestar-red text-white font-semibold py-2 px-4 rounded hover:bg-dukestar-deep-red transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Review'}
                        </button>
                    </form>
                    
                    <div className="space-y-6">
                        {movie.reviews.length > 0 ? movie.reviews.map(review => (
                            <div key={review.reviewId} className="border-b border-gray-800 pb-4">
                                <div className="flex items-center mb-2">
                                    <div className="w-8 h-8 rounded-full bg-dukestar-red flex items-center justify-center font-bold text-sm mr-3">
                                        {review.displayName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold">{review.displayName}</p>
                                        <p className="text-xs text-dukestar-light-gray">{new Date(review.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <StarRating rating={review.rating} />
                                <p className="mt-2 text-dukestar-light-gray">{review.comment}</p>
                            </div>
                        )) : (
                            <p className="text-dukestar-light-gray">Be the first to leave a review!</p>
                        )}
                    </div>
                </div>
            </div>
        </main>
        <Footer />
        <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} />
    </div>
  );
};

export default WatchPage;
