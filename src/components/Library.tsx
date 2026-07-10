import React, { useEffect, useState } from 'react';
import { getImages, deleteImage, SavedImage } from '../lib/indexedDB';
import { Trash2, Download, Edit3, Eye } from 'lucide-react';
import { ImagePopup } from './ImagePopup';

export function Library({ onEdit }: { onEdit: (img: string) => void }) {
  const [images, setImages] = useState<SavedImage[]>([]);
  const [selectedImageForPopup, setSelectedImageForPopup] = useState<string | null>(null);

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    const imgs = await getImages();
    setImages(imgs);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa ảnh này?')) {
      await deleteImage(id);
      loadImages();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h2 className="text-2xl font-bold text-[#003366] mb-6">Thư viện của bạn</h2>
      
      {images.length === 0 ? (
        <div className="text-center py-20 text-gray-500 bg-gray-50 rounded-2xl border border-gray-200">
          <p>Thư viện trống. Hãy tạo Key Visual đầu tiên của bạn!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {images.map(img => (
            <div key={img.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group">
              <div className="relative aspect-square bg-gray-100">
                <img 
                  src={img.url} 
                  alt={img.theme} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button 
                    onClick={() => setSelectedImageForPopup(img.url)}
                    className="p-2 bg-white text-gray-800 rounded-full hover:bg-blue-50 transition-colors"
                    title="Xem lớn"
                  >
                    <Eye size={18} />
                  </button>
                  <button 
                    onClick={() => onEdit(img.url)}
                    className="p-2 bg-white text-gray-800 rounded-full hover:bg-blue-50 transition-colors"
                    title="Chỉnh sửa"
                  >
                    <Edit3 size={18} />
                  </button>
                  <a 
                    href={img.url} 
                    download={`misa-kv-${img.id}.png`}
                    className="p-2 bg-white text-gray-800 rounded-full hover:bg-blue-50 transition-colors"
                    title="Tải về"
                  >
                    <Download size={18} />
                  </a>
                  <button 
                    onClick={() => handleDelete(img.id)}
                    className="p-2 bg-white text-red-600 rounded-full hover:bg-red-50 transition-colors"
                    title="Xóa"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm font-medium text-gray-800 truncate" title={img.theme}>{img.theme}</p>
                <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                  <span>{img.aspectRatio}</span>
                  <span>{new Date(img.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedImageForPopup && (
        <ImagePopup 
          imageUrl={selectedImageForPopup} 
          onClose={() => setSelectedImageForPopup(null)} 
          onEdit={onEdit} 
        />
      )}
    </div>
  );
}
