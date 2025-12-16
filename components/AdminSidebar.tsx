
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { DashboardIcon, MovieIcon, UsersIcon, LogoutIcon, MenuIcon, CloseIcon, BannerIcon, SettingsIcon, GlobeIcon } from './icons';

interface AdminSidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  activeView: string;
  setActiveView: (view: 'dashboard' | 'movies' | 'banners' | 'users' | 'settings' | 'landing') => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, setIsOpen, activeView, setActiveView }) => {
    const { logout, user } = useAuth();
    
    const navItems = [
        { icon: <DashboardIcon className="w-5 h-5 mr-3" />, label: 'Dashboard', view: 'dashboard' },
        { icon: <GlobeIcon className="w-5 h-5 mr-3" />, label: 'Landing Page', view: 'landing' },
        { icon: <UsersIcon className="w-5 h-5 mr-3" />, label: 'User Management', view: 'users' },
        { icon: <MovieIcon className="w-5 h-5 mr-3" />, label: 'Movie Management', view: 'movies' },
        { icon: <BannerIcon className="w-5 h-5 mr-3" />, label: 'Banner Management', view: 'banners' },
        { icon: <SettingsIcon className="w-5 h-5 mr-3" />, label: 'App Settings', view: 'settings' },
    ];

    return (
        <>
            {/* Backdrop for mobile */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    aria-hidden="true"
                ></div>
            )}

            <div className={`fixed top-0 left-0 h-full bg-dukestar-dark-brown text-white w-64 transform transition-transform duration-300 ease-in-out z-30 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h1 className="text-xl font-bold text-dukestar-red">Admin Panel</h1>
                    <button onClick={() => setIsOpen(false)} className="text-dukestar-light-gray hover:text-white">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
                <nav className="mt-6 flex-grow">
                    {navItems.map(item => (
                        <button
                            key={item.label}
                            onClick={() => setActiveView(item.view as any)}
                            className={`flex items-center w-full text-left py-3 px-4 transition-colors ${activeView === item.view ? 'bg-dukestar-red text-white' : 'hover:bg-dukestar-deep-red/50'}`}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
                     <div className="text-sm text-dukestar-light-gray mb-2">{user?.email}</div>
                    <button onClick={logout} className="flex items-center w-full text-left py-2 px-2 rounded hover:bg-dukestar-deep-red/50">
                        <LogoutIcon className="w-5 h-5 mr-3" />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
            {!isOpen && (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="fixed top-4 left-4 text-white bg-dukestar-dark-brown p-2 rounded-md z-40 hover:bg-dukestar-deep-red"
                >
                    <MenuIcon className="w-6 h-6" />
                </button>
            )}
        </>
    );
};

export default AdminSidebar;
