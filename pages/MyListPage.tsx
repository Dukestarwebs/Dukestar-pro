
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockApi';
import { Movie } from '../types';
import MovieCard from '../components/MovieCard';

const MyListPage: React.FC = () => {
  const { user } = useAuth();
  const [watchlistMovies, setWatchlistMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.watchlist && user.watchlist.length > 0) {
      api.getAllMovies().then(allMovies => {
        const movies = allMovies.filter(movie => user.watchlist.includes(movie.movieId));
        setWatchlistMovies(movies);
        setLoading(false);
      });
    } else {
      setLoading(false);
      setWatchlistMovies([]);
    }
  }, [user?.watchlist]);

  return (
    <div className="bg-dukestar-black min-h-screen text-white p-4">
      <main className="p-4">
        <h2 className="text-2xl font-bold mb-6 text-dukestar-light-gray">My Watchlist</h2>
        {loading ? (
          <div className="text-center text-dukestar-light-gray mt-20">Loading...</div>
        ) : watchlistMovies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {watchlistMovies.map(movie => (
              <MovieCard key={movie.movieId} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="text-center text-dukestar-light-gray mt-20">
            <h2 className="text-2xl font-bold">Your list is empty</h2>
            <p>Add movies to your list to see them here.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default MyListPage;
