
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import UpgradeModal from '../components/UpgradeModal';

const ProfilePage: React.FC = () => {
  const { user, logout, updateDisplayName } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  useEffect(() => {
    setDisplayName(user?.displayName || '');
  }, [user?.displayName]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setDisplayName(user?.displayName || ''); 
  };

  const handleSave = async () => {
    if (!user || displayName.trim() === '') return;
    setIsSaving(true);
    await updateDisplayName(displayName);
    setIsSaving(false);
    setIsEditing(false);
  };

  const isPremium = user?.subscription?.plan === 'premium';

  return (
    <div className="bg-dukestar-black min-h-screen text-white">
      <main className="p-4 md:p-8">
        <div className="max-w-md mx-auto bg-dukestar-dark-brown p-6 rounded-lg shadow-xl">
            <div className="text-center mb-6">
                <div className="w-24 h-24 rounded-full bg-dukestar-red mx-auto flex items-center justify-center text-4xl font-bold shadow-lg">
                    {displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                </div>
            </div>
            <div className="space-y-6">
                <div className="border-b border-gray-700 pb-4">
                    <h3 className="text-dukestar-light-gray text-sm mb-2 uppercase font-bold tracking-wider">Account Details</h3>
                    <div className="mb-4">
                        <label className="text-sm text-dukestar-light-gray block">Display Name</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="w-full mt-1 p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                            />
                        ) : (
                            <p className="text-lg font-medium">{displayName}</p>
                        )}
                    </div>
                     <div>
                        <label className="text-sm text-dukestar-light-gray block">Email</label>
                        <p className="text-lg text-gray-300">{user?.email}</p>
                    </div>
                </div>

                <div className="border-b border-gray-700 pb-4">
                     <h3 className="text-dukestar-light-gray text-sm mb-3 uppercase font-bold tracking-wider">Subscription</h3>
                     <div className="flex justify-between items-center bg-gray-800 p-3 rounded-md border border-gray-700">
                        <div>
                            <p className={`text-xl font-bold capitalize ${isPremium ? 'text-yellow-400' : 'text-gray-300'}`}>
                                {isPremium ? 'Premium Plan' : 'Free Plan'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                {isPremium ? 'Unlimited Access' : 'Standard Access'}
                            </p>
                        </div>
                        <div className={`px-2 py-1 rounded uppercase font-bold text-xs ${isPremium ? 'bg-yellow-900/40 text-yellow-400 border border-yellow-500/20' : 'bg-gray-700 text-gray-400'}`}>
                            {isPremium ? 'PRO' : 'FREE'}
                        </div>
                     </div>
                     
                     {!isPremium && (
                         <button 
                            onClick={() => setIsUpgradeModalOpen(true)}
                            className="w-full mt-4 bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black font-bold py-2 rounded shadow-lg transition-all"
                         >
                             Upgrade to Premium
                         </button>
                     )}
                </div>

                 <div>
                    <label className="text-sm text-dukestar-light-gray block">Member Since</label>
                    <p className="text-gray-400">{new Date(user?.createdAt || '').toLocaleDateString()}</p>
                </div>
            </div>

            {isEditing ? (
                <div className="flex justify-end space-x-4 mt-8">
                    <button
                        onClick={handleCancel}
                        className="bg-gray-600 text-white font-semibold py-2 px-4 rounded hover:bg-gray-500 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-dukestar-red text-white font-semibold py-2 px-4 rounded hover:bg-dukestar-deep-red transition-colors disabled:bg-gray-500"
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleEdit}
                    className="w-full mt-8 bg-blue-600 text-white font-semibold py-3 rounded hover:bg-blue-500 transition-colors"
                >
                    Edit Profile
                </button>
            )}
            <button
                onClick={logout}
                className="w-full mt-4 bg-transparent border border-gray-600 text-gray-400 font-semibold py-3 rounded hover:bg-gray-700 hover:text-white transition-colors"
            >
                Logout
            </button>
        </div>
        <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} />
      </main>
    </div>
  );
};

export default ProfilePage;
