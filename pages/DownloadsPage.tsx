
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockApi';
import { Movie, Download as DownloadType } from '../types';
import { PlayIcon } from '../components/icons';

const formatTimeLeft = (expiryDate: string) => {
    const now = new Date();
    const expires = new Date(expiryDate);
    const diff = expires.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
        return `Expires in ${hours}h ${minutes}m`;
    }
    return `Expires in ${minutes}m`;
};


const DownloadsPage: React.FC = () => {
    const { user, deleteDownload, downloadMovie } = useAuth();
    const [movies, setMovies] = useState<Movie[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        api.getAllMovies().then(setMovies);
    }, []);

    if (!user) return null;

    const downloadedMovies = user.downloads
        .map(download => {
            const movie = movies.find(m => m.movieId === download.movieId);
            return movie ? { download, movie } : null;
        })
        .filter(Boolean) as { download: DownloadType; movie: Movie }[];
    
    const activeDownloads = downloadedMovies.filter(item => new Date(item.download.expiresAt) > new Date());
    const expiredDownloads = downloadedMovies.filter(item => new Date(item.download.expiresAt) <= new Date());

    return (
        <div className="bg-dukestar-black min-h-screen text-white">
            <header className="p-4 bg-dukestar-dark-brown">
                <h1 className="text-2xl font-bold text-center text-dukestar-light-gray">My Downloads</h1>
            </header>
            <main className="p-4 space-y-8">
                <p className="text-center text-dukestar-light-gray text-sm">
                    Movies you download will be available here for 48 hours for offline viewing.
                </p>
                
                <div>
                    <h2 className="text-xl font-semibold text-dukestar-red mb-4">Active Downloads</h2>
                    {activeDownloads.length > 0 ? (
                        <div className="space-y-4">
                            {activeDownloads.map(({ download, movie }) => (
                                <div key={movie.movieId} className="flex items-center bg-dukestar-dark-brown p-3 rounded-lg">
                                    <img src={movie.thumbnailUrl} alt={movie.title} className="w-16 h-24 object-cover rounded mr-4" />
                                    <div className="flex-grow">
                                        <h3 className="font-bold">{movie.title}</h3>
                                        <p className="text-sm text-green-400">{formatTimeLeft(download.expiresAt)}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button 
                                            onClick={() => navigate(`/watch/${movie.movieId}`)}
                                            className="p-2 rounded-full bg-dukestar-red hover:bg-dukestar-deep-red transition-colors"
                                            aria-label={`Play ${movie.title}`}
                                        >
                                            <PlayIcon className="w-6 h-6"/>
                                        </button>
                                        <button 
                                            onClick={() => deleteDownload(movie.movieId)} 
                                            className="text-gray-400 hover:text-white"
                                            aria-label={`Delete ${movie.title} from downloads`}
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-dukestar-light-gray text-center">No active downloads.</p>
                    )}
                </div>

                 <div>
                    <h2 className="text-xl font-semibold text-dukestar-red mb-4">Expired</h2>
                     {expiredDownloads.length > 0 ? (
                        <div className="space-y-4">
                            {expiredDownloads.map(({ download, movie }) => (
                                <div key={movie.movieId} className="flex items-center bg-dukestar-dark-brown p-3 rounded-lg opacity-50">
                                    <img src={movie.thumbnailUrl} alt={movie.title} className="w-16 h-24 object-cover rounded mr-4" />
                                    <div className="flex-grow">
                                        <h3 className="font-bold">{movie.title}</h3>
                                        <p className="text-sm text-red-400">Expired</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => downloadMovie(movie.movieId)} className="text-sm bg-gray-600 px-3 py-1 rounded hover:bg-gray-500">Re-download</button>
                                        <button 
                                            onClick={() => deleteDownload(movie.movieId)} 
                                            className="text-gray-400 hover:text-white"
                                            aria-label={`Delete ${movie.title} from downloads`}
                                        >
                                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                     ) : (
                        <p className="text-dukestar-light-gray text-center">No expired downloads.</p>
                     )}
                </div>

            </main>
        </div>
    );
};

export default DownloadsPage;
