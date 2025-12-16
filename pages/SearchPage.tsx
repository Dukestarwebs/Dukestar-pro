
import React, { useState, useEffect } from 'react';
import { api } from '../services/mockApi';
import { Movie } from '../types';
import MovieCard from '../components/MovieCard';
import { SearchIcon } from '../components/icons';

const SearchPage: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    api.getAllMovies().then(allMovies => {
      setMovies(allMovies);
      setFilteredMovies(allMovies);
      setLoading(false);
    });
    api.getSettings().then(settings => {
      setCategories(settings.categories);
    });
  }, []);

  useEffect(() => {
    let result = movies;

    if (selectedCategory) {
      result = result.filter(movie => movie.genres.includes(selectedCategory));
    }

    if (searchTerm) {
      result = result.filter(movie => movie.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    setFilteredMovies(result);
  }, [searchTerm, selectedCategory, movies]);

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(prev => (prev === category ? null : category));
  };
  
  return (
    <div className="bg-dukestar-black min-h-screen text-white">
      <div className="p-4 sticky top-[72px] z-10 bg-dukestar-black/95 backdrop-blur-sm border-b border-white/5">
        <div className="relative max-w-2xl mx-auto">
            <input 
                type="text"
                placeholder="Search by title..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 text-white p-3 pl-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-dukestar-red placeholder-gray-500"
                aria-label="Search for a movie"
            />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-4">
            {categories.map(category => (
                <button
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                    className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${
                        selectedCategory === category
                            ? 'bg-dukestar-red text-white'
                            : 'bg-gray-800 text-dukestar-light-gray hover:bg-gray-700'
                    }`}
                >
                    {category}
                </button>
            ))}
        </div>
      </div>

      <main className="p-4">
        {loading ? (
             <div className="text-center text-dukestar-light-gray mt-20">Loading movies...</div>
        ) : filteredMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredMovies.map(movie => (
                    <MovieCard key={movie.movieId} movie={movie} />
                ))}
            </div>
        ) : (
            <div className="text-center text-dukestar-light-gray mt-20">
                <h2 className="text-2xl font-bold">No movies found</h2>
                <p>Try adjusting your search or category filters.</p>
            </div>
        )}
      </main>
    </div>
  );
};

export default SearchPage;
