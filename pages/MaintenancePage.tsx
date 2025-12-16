import React from 'react';

const MaintenancePage: React.FC = () => {
  return (
    <div className="bg-dukestar-black h-screen w-screen flex flex-col items-center justify-center text-center p-4">
      <h1 className="text-4xl md:text-5xl font-bold text-dukestar-red mb-4">Under Maintenance</h1>
      <p className="text-lg md:text-xl text-dukestar-light-gray max-w-lg">
        We're currently performing scheduled maintenance. We should be back online shortly. Thank you for your patience!
      </p>
    </div>
  );
};

export default MaintenancePage;
