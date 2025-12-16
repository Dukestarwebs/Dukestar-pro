
import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, SearchIcon, ListIcon, ProfileIcon } from './icons';

const NavItem: React.FC<{ to: string, icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <NavLink 
    to={to}
    className={({ isActive }) => 
      `flex flex-col items-center justify-center space-y-1 w-full ${isActive ? 'text-dukestar-red' : 'text-dukestar-light-gray'} hover:text-white transition-colors`
    }
  >
    {icon}
    <span className="text-xs">{label}</span>
  </NavLink>
);

const BottomNav: React.FC = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-dukestar-dark-brown p-2 border-t border-gray-800 flex justify-around items-center md:hidden z-20">
      <NavItem to="/home" icon={<HomeIcon className="w-6 h-6" />} label="Home" />
      <NavItem to="/search" icon={<SearchIcon className="w-6 h-6" />} label="Search" />
      <NavItem to="/my-list" icon={<ListIcon className="w-6 h-6" />} label="My List" />
      <NavItem to="/profile" icon={<ProfileIcon className="w-6 h-6" />} label="Profile" />
    </nav>
  );
};

export default BottomNav;
