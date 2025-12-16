
import React, { useEffect, useState } from 'react';
import { CloseIcon, CheckIcon } from './icons';
import { api } from '../services/mockApi';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
    const [paymentLink, setPaymentLink] = useState('');

    useEffect(() => {
        api.getSettings().then(settings => {
            setPaymentLink(settings.paymentLink || '');
        });
    }, [isOpen]);

    if (!isOpen) return null;

    const handleUpgradeClick = () => {
        if (paymentLink) {
            window.open(paymentLink, '_blank');
        } else {
            alert("Payment link is not configured. Please contact support.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dukestar-dark-brown rounded-2xl shadow-2xl w-full max-w-lg relative text-white p-8 animate-fade-in-up border border-dukestar-red/30">
                <button onClick={onClose} className="absolute top-4 right-4 text-dukestar-light-gray hover:text-white p-2 bg-black/20 rounded-full">
                    <CloseIcon className="w-5 h-5" />
                </button>

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-2">Upgrade to Premium</h2>
                    <p className="text-dukestar-light-gray">Unlock the full cinema experience.</p>
                </div>

                <div className="bg-black/40 rounded-xl p-6 border border-white/10 mb-8">
                    <div className="flex justify-between items-baseline mb-4">
                        <span className="text-2xl font-bold">Premium Pass</span>
                    </div>
                    <ul className="space-y-3 mb-6">
                        <li className="flex items-center text-sm text-gray-300">
                            <CheckIcon className="w-5 h-5 text-green-400 mr-3" />
                            Access to all Premium movies & series
                        </li>
                        <li className="flex items-center text-sm text-gray-300">
                            <CheckIcon className="w-5 h-5 text-green-400 mr-3" />
                            4K Ultra HD Streaming
                        </li>
                        <li className="flex items-center text-sm text-gray-300">
                            <CheckIcon className="w-5 h-5 text-green-400 mr-3" />
                            No Ads
                        </li>
                        <li className="flex items-center text-sm text-gray-300">
                            <CheckIcon className="w-5 h-5 text-green-400 mr-3" />
                            Early access to new releases
                        </li>
                    </ul>
                </div>

                <button 
                    onClick={handleUpgradeClick}
                    className="w-full bg-dukestar-red hover:bg-dukestar-deep-red text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-dukestar-red/20 text-lg flex items-center justify-center"
                >
                    Pay with Stella
                </button>
                <div className="mt-6 bg-yellow-900/30 p-4 rounded text-xs text-center border border-yellow-700/30">
                    <p className="font-bold text-yellow-500 mb-1">IMPORTANT:</p>
                    <p className="text-gray-400">
                        After completing payment, please allow up to 24 hours for account activation. 
                        Your status will update automatically once verified by an admin.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UpgradeModal;
