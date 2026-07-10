import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, Download, Edit3 } from 'lucide-react';

interface ImagePopupProps {
  imageUrl: string;
  onClose: () => void;
  onEdit: (img: string) => void;
}

export function ImagePopup({ imageUrl, onClose, onEdit }: ImagePopupProps) {
  const [zoom, setZoom] = useState(1);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <button 
          onClick={() => setZoom(z => Math.min(z + 0.25, 3))} 
          className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-md transition-colors"
          title="Phóng to"
        >
          <ZoomIn size={20} />
        </button>
        <button 
          onClick={() => setZoom(z => Math.max(z - 0.25, 0.5))} 
          className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-md transition-colors"
          title="Thu nhỏ"
        >
          <ZoomOut size={20} />
        </button>
        <button 
          onClick={() => { onEdit(imageUrl); onClose(); }} 
          className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-md transition-colors"
          title="Chỉnh sửa (Inpaint)"
        >
          <Edit3 size={20} />
        </button>
        <a 
          href={imageUrl} 
          download="misa-key-visual.png" 
          className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-md transition-colors"
          title="Tải về"
        >
          <Download size={20} />
        </a>
        <div className="w-px h-6 bg-white/20 my-auto mx-1"></div>
        <button 
          onClick={onClose} 
          className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg backdrop-blur-md transition-colors"
          title="Đóng"
        >
          <X size={20} />
        </button>
      </div>
      <div className="overflow-auto max-w-full max-h-full p-4 flex items-center justify-center hide-scrollbar w-full h-full">
        <div className="transition-transform duration-200 origin-center flex items-center justify-center" style={{ transform: `scale(${zoom})` }}>
          <img 
            src={imageUrl} 
            alt="Popup" 
            className="max-w-none shadow-2xl rounded-sm" 
            style={{ maxHeight: '90vh', objectFit: 'contain' }} 
          />
        </div>
      </div>
    </div>
  );
}
