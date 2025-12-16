
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CloseIcon, HomeIcon } from '../components/icons';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const InfoPage: React.FC = () => {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const handleClose = () => {
    // Navigate based on auth state
    if (user) {
        navigate('/home');
    } else {
        navigate('/');
    }
  };

  const content: Record<string, { title: string; text: React.ReactNode }> = {
    about: {
        title: 'About Us',
        text: (
            <>
                <p className="mb-4">Dukestar Net Movies is a premier streaming service dedicated to bringing you the best in global cinema and television. Founded in 2023, our mission is to make high-quality entertainment accessible to everyone, everywhere.</p>
                <p>We believe in the power of stories to connect people. Whether it's a gripping sci-fi adventure or a heartwarming romance, we curate our library to ensure there's something for every mood and every viewer.</p>
            </>
        )
    },
    terms: {
        title: 'Terms of Service',
        text: (
            <>
                <p className="mb-4">By accessing Dukestar Net Movies, you agree to be bound by these Terms of Service.</p>
                <h3 className="text-xl font-bold mt-4 mb-2">1. Account Usage</h3>
                <p className="mb-2">You are responsible for maintaining the confidentiality of your account and password.</p>
                <h3 className="text-xl font-bold mt-4 mb-2">2. Content</h3>
                <p className="mb-2">All content provided on this platform is for personal, non-commercial use only.</p>
            </>
        )
    },
    privacy: {
        title: 'Privacy Policy',
        text: (
            <>
                <p className="mb-4">Your privacy is important to us. This policy outlines how we collect, use, and protect your data.</p>
                <h3 className="text-xl font-bold mt-4 mb-2">Data Collection</h3>
                <p className="mb-2">We collect basic user information such as email addresses to provide our service.</p>
            </>
        )
    },
    contact: {
        title: 'Contact Us',
        text: (
            <>
                <p className="mb-4">We'd love to hear from you. For support inquiries, please email us at support@dukestarnetmovies.com.</p>
                <p>For business partnerships, please contact business@dukestarnetmovies.com.</p>
            </>
        )
    },
    help: {
        title: 'Help Center',
        text: (
            <>
                <h3 className="text-xl font-bold mt-4 mb-2">How do I reset my password?</h3>
                <p className="mb-4">Currently, please contact support to reset your password.</p>
                <h3 className="text-xl font-bold mt-4 mb-2">Where can I watch?</h3>
                <p>You can watch on any modern web browser on desktop or mobile.</p>
            </>
        )
    }
  };

  // Fallback for unknown pages
  const pageContent = content[pageId || ''] || {
    title: 'Page Not Found',
    text: <p>The requested information page could not be found.</p>
  };

  return (
    <div className="bg-dukestar-black min-h-screen text-white flex flex-col">
        {/* Navigation Bar */}
        <nav className="p-6 flex justify-between items-center bg-dukestar-dark-brown/80 backdrop-blur-md sticky top-0 z-50 border-b border-white/5">
            <button 
                className="text-xl md:text-2xl font-bold text-dukestar-red cursor-pointer hover:text-white transition-colors" 
                onClick={handleClose}
            >
                Dukestar Net Movies
            </button>
            
            <div className="flex items-center gap-4">
                {/* Explicit Back to Home Button for Logged In Users */}
                {!loading && user && (
                    <button 
                        onClick={() => navigate('/home')} 
                        className="flex items-center gap-2 bg-dukestar-red hover:bg-dukestar-deep-red text-white px-5 py-2 rounded-full transition-all shadow-lg hover:shadow-dukestar-red/20 font-medium"
                    >
                        <HomeIcon className="w-5 h-5" />
                        <span>Back to Home</span>
                    </button>
                )}
                
                {/* Close 'X' Button */}
                <button 
                    onClick={handleClose} 
                    className="group relative p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all z-50 cursor-pointer"
                    aria-label="Close"
                    title="Close"
                >
                    <CloseIcon className="w-6 h-6 text-gray-300 group-hover:text-white pointer-events-none" />
                </button>
            </div>
        </nav>
        
        <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl font-black mb-8 text-center text-dukestar-light-gray">{pageContent.title}</h1>
            <div className="bg-zinc-900/80 p-8 rounded-2xl border border-white/10 text-gray-300 leading-relaxed text-lg shadow-2xl backdrop-blur-sm">
                {pageContent.text}
            </div>
            
            <div className="mt-12 text-center">
                 <button 
                    onClick={handleClose} 
                    className="text-dukestar-red hover:text-white underline underline-offset-4 decoration-2 font-bold text-lg"
                 >
                    {user ? "Return to Dashboard" : "Back to Home"}
                </button>
            </div>
        </main>

        <Footer />
        
        <style>{`
            .animate-fade-in-up {
                animation: fadeInUp 0.5s ease-out forwards;
            }
            @keyframes fadeInUp {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `}</style>
    </div>
  );
};

export default InfoPage;
