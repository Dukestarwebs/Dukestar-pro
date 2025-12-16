
import React from 'react';
import { Movie } from '../types';
import MovieCard from './MovieCard';

interface MovieRowProps {
  title: string;
  movies: Movie[];
}

const MovieRow: React.FC<MovieRowProps> = ({ title, movies }) => {
  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-4 text-dukestar-light-gray">{title}</h2>
      <div className="flex overflow-x-auto space-x-4 pb-4 -mx-4 px-4 scrollbar-thin scrollbar-thumb-dukestar-red scrollbar-track-dukestar-dark-brown">
        {movies.map((movie) => (
          <div key={movie.movieId} className="flex-shrink-0 w-48">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MovieRow;
