
import React, { useState, useEffect, useRef } from 'react';
import AuthModal from '../components/AuthModal';
import { ChevronRightIcon, GlobeIcon, TvIcon, ShieldCheckIcon, PlayIcon, SmileIcon, LayersIcon, PlusIcon, MinusIcon, CheckIcon } from '../components/icons';
import { api } from '../services/mockApi';
import { HeroSlide, Movie } from '../types';
import { Logo } from '../components/Logo';
import Footer from '../components/Footer';

const DEFAULT_SLIDES: HeroSlide[] = [
    {
        id: 'brand-intro',
        title: 'Unleash the Cinema.',
        subtitle: 'The Future of Streaming',
        description: 'Dive into a universe of hand-picked movies, award-winning series, and exclusive originals. No contracts. Just entertainment.',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        posterUrl: 'https://picsum.photos/seed/hero1/1920/1080',
        isBrandSlide: true
    }
];

const FAQS = [
    { question: "Is Dukestar Net Movies really free?", answer: "Yes! You can stream our entire library of movies and TV shows without paying a single cent. We are supported by our community and partners." },
    { question: "Do I need to register to watch?", answer: "Registration is free and optional for browsing, but creating an account lets you save your watchlist, rate movies, and sync your history across devices." },
    { question: "What devices can I watch on?", answer: "Dukestar Net Movies works on your phone, tablet, laptop, and most smart TVs via a web browser. We are optimized for every screen." },
    { question: "How often is new content added?", answer: "We add new titles every week, ranging from classic cinema to the latest indie hits and exclusive originals." },
];

const StatsCounter: React.FC<{ end: number; label: string; suffix?: string; prefix?: string }> = ({ end, label, suffix = '', prefix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !hasAnimated) {
                    setHasAnimated(true);
                    let start = 0;
                    const duration = 2000;
                    const increment = end / (duration / 16);
                    const timer = setInterval(() => {
                        start += increment;
                        if (start >= end) {
                            setCount(end);
                            clearInterval(timer);
                        } else {
                            setCount(Math.floor(start));
                        }
                    }, 16);
                }
            },
            { threshold: 0.5 }
        );

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [end, hasAnimated]);

    return (
        <div ref={ref} className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:border-dukestar-red/50 transition-all duration-500 hover:-translate-y-2">
            <div className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mb-2">
                {prefix}{count}{suffix}
            </div>
            <div className="text-gray-400 font-medium tracking-wide uppercase text-sm">{label}</div>
        </div>
    );
};

const LandingPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'login' | 'signup'>('login');
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  
  // FIX: Unused navigate removed
  
  const openModal = (type: 'login' | 'signup') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const toggleFaq = (index: number) => {
      setOpenFaqIndex(openFaqIndex === index ? null : index);
  }

  useEffect(() => {
      setLoading(true);

      const fetchData = async () => {
        try {
            // Fetch Hero Slides
            const slidesData = await api.getHeroSlides();
            const brandSlide = slidesData?.find(s => s.isBrandSlide);
            if (brandSlide) {
                setSlides([brandSlide]);
            } else {
                setSlides(DEFAULT_SLIDES);
            }

            // Fetch Trending Movies for List
            const moviesData = await api.getMovies('trending');
            setTrendingMovies(moviesData);

        } catch (err) {
            console.error("Failed to fetch landing page data:", err);
            setSlides(DEFAULT_SLIDES);
        } finally {
            setLoading(false);
        }
      };

      fetchData();
  }, []);

  if (loading) {
       return (
           <div className="bg-black h-screen w-screen flex items-center justify-center">
               <div className="w-12 h-12 border-4 border-dukestar-red border-t-transparent rounded-full animate-spin"></div>
           </div>
       );
  }

  const currentSlide = slides.length > 0 ? slides[0] : DEFAULT_SLIDES[0];
  
  // Duplicate movies to create seamless infinite scroll
  const marqueeMovies = trendingMovies.length > 0 ? [...trendingMovies, ...trendingMovies] : [];

  return (
    <div className="bg-black text-white overflow-x-hidden font-sans selection:bg-dukestar-red selection:text-white flex flex-col min-h-screen">
      
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50 px-6 py-6 md:px-12 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        <Logo />
        <div className="flex gap-4">
             <button 
                onClick={() => openModal('login')}
                className="px-6 py-2.5 text-sm font-bold text-white bg-white/10 hover:bg-white/20 border border-white/10 transition-all rounded-full backdrop-blur-md"
            >
                Log In
            </button>
        </div>
      </nav>

      <div className="flex-grow">
        {/* Hero */}
        <div className="relative h-screen w-full flex items-center overflow-hidden">
            <div className="absolute inset-0 w-full h-full">
                <div className="absolute inset-0 bg-black z-0" />
                <video 
                    key={currentSlide.videoUrl} 
                    autoPlay 
                    muted 
                    loop 
                    playsInline 
                    className="w-full h-full object-cover opacity-60 scale-105"
                    poster={currentSlide.posterUrl}
                >
                    <source src={currentSlide.videoUrl} type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40 z-10"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent z-10"></div>
            </div>

            <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 w-full pt-20">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs md:text-sm tracking-wide font-medium text-white backdrop-blur-md">
                        <span className="w-2 h-2 rounded-full bg-dukestar-red animate-pulse"></span>
                        {currentSlide.subtitle}
                    </div>

                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-6 leading-[0.9] drop-shadow-2xl">
                        {currentSlide.isBrandSlide ? (
                            <>
                                Unleash the <br/>
                                <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">Cinema.</span>
                            </>
                        ) : (
                            currentSlide.title
                        )}
                    </h1>
                    
                    <p className="text-lg md:text-2xl text-gray-200 mb-8 max-w-2xl font-light leading-relaxed drop-shadow-md">
                        {currentSlide.description}
                    </p>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <button 
                            onClick={() => openModal('signup')}
                            className="w-full sm:w-auto px-8 py-4 bg-dukestar-red hover:bg-dukestar-deep-red text-white text-lg font-bold rounded-lg transition-all shadow-lg shadow-dukestar-red/30 flex items-center justify-center group"
                        >
                            {currentSlide.isBrandSlide ? 'Start Watching' : 'Play Now'}
                            {currentSlide.isBrandSlide ? (
                                <ChevronRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            ) : (
                                <PlayIcon className="w-5 h-5 ml-2 fill-current" />
                            )}
                        </button>
                    </div>
                    <p className="mt-4 text-sm text-gray-400 font-medium">Free to watch. No credit card required.</p>
                </div>
            </div>
        </div>

        {/* Trending Movies (Moving Marquee) */}
        <div className="relative z-20 bg-black pb-20 pt-10 overflow-hidden">
            <div className="text-left px-6 md:px-12 mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="w-1 h-6 bg-dukestar-red rounded-full"></span>
                    Trending Now
                </h3>
            </div>
            
            {/* Marquee Container */}
            <div className="w-full overflow-hidden mask-linear-gradient">
                <div className="flex gap-6 animate-marquee whitespace-nowrap hover:pause px-6">
                    {marqueeMovies.length > 0 ? marqueeMovies.map((movie, index) => (
                        <div 
                            key={`${movie.movieId}-${index}`} 
                            className="flex-shrink-0 w-40 md:w-48 group cursor-pointer inline-block whitespace-normal" 
                            onClick={() => openModal('signup')}
                        >
                            <div className="relative w-full h-60 md:h-72 rounded-xl overflow-hidden border border-white/10 shadow-2xl transform transition-transform duration-300 group-hover:scale-105 group-hover:shadow-dukestar-red/40">
                                <img src={movie.thumbnailUrl} alt={movie.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                                {/* Play Icon on Hover */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="w-12 h-12 rounded-full bg-dukestar-red/90 flex items-center justify-center">
                                        <PlayIcon className="w-6 h-6 text-white ml-0.5" />
                                    </div>
                                </div>
                            </div>
                            {/* Title Below Image */}
                            <div className="mt-3">
                                <p className="text-sm md:text-base font-bold text-white truncate group-hover:text-dukestar-red transition-colors">{movie.title}</p>
                                <p className="text-xs text-gray-500">{movie.genres[0]} • {movie.releaseYear}</p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-gray-500 italic px-6">No trending movies available right now.</p>
                    )}
                </div>
            </div>
        </div>

        {/* WOW Stats Section */}
        <section className="py-20 relative overflow-hidden bg-zinc-950">
            {/* Animated Background Mesh */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-spin-slow bg-[conic-gradient(from_0deg,transparent_0_340deg,rgba(229,9,20,0.3)_360deg)] rounded-full blur-3xl"></div>
            </div>
            
            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <StatsCounter end={5000} label="Movies & Episodes" suffix="+" />
                    <StatsCounter end={0} label="Hidden Fees" prefix="$" />
                    <StatsCounter end={100} label="Free Forever" suffix="%" />
                    <StatsCounter end={4} label="Resolution" suffix="K Ultra HD" />
                </div>
            </div>
        </section>

        {/* Why Watch - Features Grid */}
        <section className="py-24 bg-black border-t border-white/5 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-dukestar-red/50 to-transparent"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-dukestar-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
                <h2 className="text-3xl md:text-5xl font-black mb-4 text-center">Experience the Difference</h2>
                <p className="text-gray-400 text-center mb-16 max-w-2xl mx-auto">We've built a platform designed for true movie lovers. High quality, zero cost, and available everywhere.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:border-dukestar-red/50 transition-all group hover:-translate-y-2 duration-300">
                        <div className="w-14 h-14 bg-dukestar-red/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-dukestar-red/20 transition-colors">
                            <TvIcon className="w-7 h-7 text-dukestar-red" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">Cinema on Your TV</h3>
                        <p className="text-gray-400 leading-relaxed text-sm">Experience movies as they were meant to be seen. Stream directly on Smart TVs, Playstation, Xbox, Chromecast, and Apple TV.</p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:border-dukestar-red/50 transition-all group hover:-translate-y-2 duration-300">
                        <div className="w-14 h-14 bg-dukestar-red/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-dukestar-red/20 transition-colors">
                            <GlobeIcon className="w-7 h-7 text-dukestar-red" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">Watch Everywhere</h3>
                        <p className="text-gray-400 leading-relaxed text-sm">Commuting? Traveling? Take your library with you. Works seamlessly on your phone, tablet, and laptop browser.</p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:border-dukestar-red/50 transition-all group hover:-translate-y-2 duration-300">
                        <div className="w-14 h-14 bg-dukestar-red/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-dukestar-red/20 transition-colors">
                            <ShieldCheckIcon className="w-7 h-7 text-dukestar-red" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">Forever Free</h3>
                        <p className="text-gray-400 leading-relaxed text-sm">Put your wallet away. No subscriptions, no hidden fees, and no credit cards required to sign up. Just pure entertainment.</p>
                    </div>

                    {/* Feature 4 */}
                    <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:border-dukestar-red/50 transition-all group hover:-translate-y-2 duration-300">
                        <div className="w-14 h-14 bg-dukestar-red/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-dukestar-red/20 transition-colors">
                            <LayersIcon className="w-7 h-7 text-dukestar-red" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">Curated Collections</h3>
                        <p className="text-gray-400 leading-relaxed text-sm">Don't scroll endlessly. Our experts curate collections for every mood, from "Late Night Horrors" to "Sunday Morning Cartoons".</p>
                    </div>

                    {/* Feature 5 */}
                    <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:border-dukestar-red/50 transition-all group hover:-translate-y-2 duration-300 lg:col-span-2 overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-20">
                            <SmileIcon className="w-40 h-40 text-white transform rotate-12" />
                        </div>
                        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                            <div className="flex-1">
                                <div className="w-14 h-14 bg-dukestar-red/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-dukestar-red/20 transition-colors">
                                    <SmileIcon className="w-7 h-7 text-dukestar-red" />
                                </div>
                                <h3 className="text-2xl font-bold mb-3">Profiles for Kids</h3>
                                <p className="text-gray-400 leading-relaxed text-sm">
                                    Create a safe space for your children. Send them on adventures with their favorite characters in a space made just for them—free with your membership. Parental controls included.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Explore Genres Section */}
        <section className="py-24 bg-black relative">
            <div className="max-w-7xl mx-auto px-6 md:px-12">
                <div className="flex justify-between items-end mb-12">
                    <h2 className="text-3xl md:text-5xl font-black">Something for Everyone</h2>
                    <div className="hidden md:block h-px flex-grow bg-white/10 ml-8 mb-4"></div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* FIX: Removed unused idx */}
                    {['Sci-Fi', 'Horror', 'Action', 'Romance', 'Comedy', 'Documentary', 'Kids', 'Drama'].map((genre) => (
                        <div 
                            key={genre} 
                            className="relative h-32 md:h-40 bg-zinc-900 rounded-xl overflow-hidden group cursor-pointer border border-white/5 hover:border-dukestar-red transition-all"
                            onClick={() => openModal('signup')}
                        >
                            <img 
                                src={`https://picsum.photos/seed/${genre}/400/300`} 
                                alt={genre} 
                                className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700 ease-out" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                            <span className="absolute bottom-4 left-4 font-bold text-xl md:text-2xl group-hover:text-dukestar-red transition-colors">{genre}</span>
                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0 duration-300">
                                <CheckIcon className="w-5 h-5 text-dukestar-red" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 bg-zinc-950 border-t border-white/10">
            <div className="max-w-4xl mx-auto px-6 md:px-12">
                <h2 className="text-3xl md:text-5xl font-black mb-12 text-center">Frequently Asked Questions</h2>
                <div className="space-y-4">
                    {FAQS.map((faq, index) => (
                        <div key={index} className="bg-black/50 border border-white/10 rounded-lg overflow-hidden hover:border-white/20 transition-colors">
                            <button 
                                className="w-full flex justify-between items-center p-6 text-left hover:bg-white/5 transition-colors focus:outline-none"
                                onClick={() => toggleFaq(index)}
                            >
                                <span className="text-lg md:text-xl font-medium">{faq.question}</span>
                                {openFaqIndex === index ? <MinusIcon className="w-6 h-6 text-dukestar-red" /> : <PlusIcon className="w-6 h-6" />}
                            </button>
                            <div 
                                className={`transition-all duration-300 ease-in-out overflow-hidden ${openFaqIndex === index ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
                            >
                                <p className="p-6 pt-0 text-gray-400 leading-relaxed border-t border-white/5 mx-6 mt-2">
                                    {faq.answer}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 bg-gradient-to-r from-dukestar-deep-red to-dukestar-red text-center px-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="max-w-3xl mx-auto relative z-10">
                <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">Ready to start watching?</h2>
                <p className="text-white/90 text-xl mb-10 font-light">Join thousands of users streaming the best entertainment for free.</p>
                <button 
                    onClick={() => openModal('signup')}
                    className="px-12 py-5 bg-black hover:bg-gray-900 text-white text-xl font-bold rounded-full transition-all shadow-2xl hover:shadow-black/50 hover:-translate-y-1"
                >
                    Create Free Account
                </button>
            </div>
        </section>
      </div>

      <Footer />

      <AuthModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialType={modalType} />
      
      <style>{`
        .animate-fade-in-up {
            animation: fadeInUp 1s ease-out forwards;
        }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
        }
        .animate-marquee {
            animation: marquee 40s linear infinite;
        }
        .pause:hover, .hover\\:pause:hover {
            animation-play-state: paused;
        }
        /* Fade mask for edges */
        .mask-linear-gradient {
            mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
            -webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
        }
        .animate-spin-slow {
            animation: spin 15s linear infinite;
        }
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;