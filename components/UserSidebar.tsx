
import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, SearchIcon, ListIcon, ProfileIcon, LogoutIcon, CloseIcon } from './icons';
import { useAuth } from '../context/AuthContext';

interface UserSidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const UserSidebar: React.FC<UserSidebarProps> = ({ isOpen, setIsOpen }) => {
    const { logout, user } = useAuth();

    const navItems = [
        { to: "/home", icon: <HomeIcon className="w-6 h-6 mr-3" />, label: "Home" },
        { to: "/search", icon: <SearchIcon className="w-6 h-6 mr-3" />, label: "Search" },
        { to: "/my-list", icon: <ListIcon className="w-6 h-6 mr-3" />, label: "My List" },
        { to: "/profile", icon: <ProfileIcon className="w-6 h-6 mr-3" />, label: "Profile" },
    ];

    return (
        <>
            {/* Backdrop for mobile */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 bg-black/80 z-40"
                    aria-hidden="true"
                ></div>
            )}

            <div className={`fixed top-0 left-0 h-full bg-dukestar-dark-brown border-r border-gray-800 text-white w-64 transform transition-transform duration-300 ease-in-out z-50 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex justify-between items-center p-6 border-b border-gray-700">
                    <h1 className="text-xl font-bold text-dukestar-red">Dukestar</h1>
                    <button onClick={() => setIsOpen(false)} className="text-dukestar-light-gray hover:text-white">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                <nav className="mt-6">
                    {navItems.map(item => (
                        <NavLink
                            key={item.label}
                            to={item.to}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center w-full text-left py-4 px-6 transition-colors border-l-4 ${isActive ? 'bg-dukestar-red/10 border-dukestar-red text-white' : 'border-transparent text-dukestar-light-gray hover:bg-white/5 hover:text-white'}`
                            }
                        >
                            {item.icon}
                            <span className="font-medium text-lg">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="absolute bottom-0 w-full p-6 border-t border-gray-700">
                     <div className="flex items-center mb-4">
                         <div className="w-8 h-8 rounded-full bg-dukestar-red flex items-center justify-center font-bold text-sm mr-3">
                             {user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                         </div>
                         <div className="text-sm truncate max-w-[120px]">
                             <p className="font-semibold text-white">{user?.displayName || 'User'}</p>
                             <p className="text-xs text-gray-400">{user?.email}</p>
                         </div>
                     </div>
                    <button onClick={logout} className="flex items-center w-full text-left py-2 px-2 rounded hover:bg-red-900/30 text-red-400 hover:text-red-300 transition-colors">
                        <LogoutIcon className="w-5 h-5 mr-3" />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default UserSidebar;
