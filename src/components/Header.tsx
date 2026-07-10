import React from 'react';

export function Header() {
  return (
    <header className="bg-[#003366] text-white py-4 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between w-full">
        <div className="flex items-center gap-4">
          <img 
            src="https://www.misa.vn/wp-content/uploads/2025/12/logo_MISA_white_background.jpg" 
            alt="MISA Logo" 
            className="h-8 bg-white rounded px-2"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-xl font-semibold tracking-wide">Key Visual Creator</h1>
        </div>
      </div>
    </header>
  );
}
