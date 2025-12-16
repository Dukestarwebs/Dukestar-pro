import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-black border-t border-white/10 py-10 px-6 md:px-12 mt-auto w-full z-10 relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-gray-500 text-sm flex flex-col md:flex-row gap-2 md:gap-4 items-center text-center md:text-left">
                 <span>&copy; {new Date().getFullYear()} Dukestar Net Movies. All rights reserved.</span>
                 <span className="hidden md:inline text-gray-700">|</span>
                 <span>Powered by <span className="text-dukestar-red font-bold hover:text-white transition-colors cursor-default">Dukestar Developers.</span></span>
            </div>
            <div className="flex gap-6 text-sm font-medium">
                <Link to="/info/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
                <Link to="/info/terms" className="text-gray-400 hover:text-white transition-colors">Terms of Use</Link>
                <Link to="/info/contact" className="text-gray-400 hover:text-white transition-colors">Contact Us</Link>
            </div>
        </div>
      </footer>
  );
};

export default Footer;
