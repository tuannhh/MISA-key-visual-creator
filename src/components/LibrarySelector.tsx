import React, { useState, useEffect } from 'react';
import { getImages } from '../lib/indexedDB';
import { X, Loader2 } from 'lucide-react';

interface LibrarySelectorProps {
  onSelect: (url: string) => void;
  onClose: () => void;
}

export function LibrarySelector({ onSelect, onClose }: LibrarySelectorProps) {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getImages().then(data => {
      setImages(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 lg:p-8">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-full flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-[#003366]">Chọn ảnh từ thư viện</h3>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="animate-spin text-[#003366]" size={32} />
            </div>
          ) : images.length === 0 ? (
            <div className="text-center text-gray-500 py-10">Thư viện trống</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map(img => (
                <div 
                  key={img.id} 
                  onClick={() => onSelect(img.url)} 
                  className="group relative aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 cursor-pointer hover:border-[#003366] hover:ring-2 hover:ring-[#003366]/30 transition-all"
                >
                  <img src={img.url} alt={img.theme} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 bg-white/90 text-[#003366] px-3 py-1.5 rounded-md text-sm font-medium transition-opacity shadow-sm">
                      Chọn ảnh này
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
