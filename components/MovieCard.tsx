
import React from 'react';
import { Link } from 'react-router-dom';
import { Movie } from '../types';
import { PlayIcon } from './icons';

interface MovieCardProps {
  movie: Movie;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  return (
    <Link to={`/watch/${movie.movieId}`} aria-label={`Play ${movie.title}`} className="block w-full h-full">
      <div className="group relative w-full h-full">
        {/* Thumbnail Container */}
        <div className="relative w-full h-72 rounded-lg overflow-hidden shadow-lg transform transition-transform duration-300 group-hover:scale-105 group-hover:shadow-dukestar-red/50">
            <img src={movie.thumbnailUrl} alt={movie.title} className="w-full h-full object-cover" />
            
            {/* Premium Badge */}
            {movie.isPremium && (
                <div className="absolute top-2 right-2 bg-yellow-500 text-black text-[10px] font-extrabold px-2 py-1 rounded shadow-md z-10 tracking-wider">
                    PAID
                </div>
            )}

            {/* Hover Overlay with Play Icon */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center">
                <PlayIcon className="w-16 h-16 text-white opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300" />
            </div>
        </div>

        {/* Title Below Image */}
        <div className="mt-3 px-1">
          <h3 className="text-white text-sm font-medium truncate group-hover:text-dukestar-red transition-colors">{movie.title}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{movie.releaseYear} • {movie.genres[0]}</p>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
