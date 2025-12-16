import React from 'react';
import { PlayIcon } from './icons';

export const Logo: React.FC<{ className?: string }> = ({ className = "" }) => (
    <div className={`flex items-center gap-2 md:gap-3 ${className}`}>
        <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-dukestar-red to-dukestar-deep-red rounded-lg md:rounded-xl flex items-center justify-center shadow-lg shadow-dukestar-red/40 transform hover:scale-105 transition-transform">
            <PlayIcon className="w-4 h-4 md:w-6 md:h-6 text-white fill-current ml-0.5" />
        </div>
        <div className="flex flex-col select-none">
            <span className="text-lg md:text-xl font-black tracking-tighter text-white leading-none drop-shadow-md">DUKESTAR</span>
            <span className="text-[0.5rem] md:text-[0.6rem] font-bold tracking-[0.2em] text-dukestar-red uppercase drop-shadow-sm">Net Movies</span>
        </div>
    </div>
);
