import React, { useState } from 'react';
import { extractKeyVisual } from '../lib/gemini';
import { saveImage } from '../lib/indexedDB';
import { Loader2, Upload, Image as ImageIcon, Download, Edit3, ZoomIn, ZoomOut } from 'lucide-react';
import { ImagePopup } from './ImagePopup';

const ASPECT_RATIOS = [
  '1:1', '2:3', '3:2', '4:3', '3:4', '4:1', '1:4', '8:1', '1:8', '9:16', '16:9', '21:9'
];

const IMAGE_SIZES = [
  { label: '2K', value: '2K' },
  { label: '4K', value: '4K' }
];

export function ExtractKeyVisual({ onEdit }: { onEdit: (img: string) => void }) {
  const [sourceImage, setSourceImage] = useState<{ base64: string, mimeType: string } | null>(null);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [imageSize, setImageSize] = useState('2K');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [showPopup, setShowPopup] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSourceImage({
          base64: event.target?.result as string,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage) {
      setError('Vui lòng tải lên hình ảnh cần trích xuất.');
      return;
    }

    setIsGenerating(true);
    setError('');
    setZoom(1);
    
    try {
      const result = await extractKeyVisual({
        originalImageBase64: sourceImage.base64,
        originalImageMimeType: sourceImage.mimeType,
        aspectRatio,
        imageSize,
      });
      
      setGeneratedImage(result);
      // Auto save to library
      await saveImage({
        url: result,
        type: 'image',
        aspectRatio,
        theme: `Extracted to ${aspectRatio}`
      });
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi trích xuất ảnh.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Form Section */}
      <div className="w-full lg:w-1/3 space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-[#003366] mb-4">Trích xuất & Tạo</h2>
        <p className="text-sm text-gray-600 mb-4">
          Tải lên một bức ảnh bất kỳ. AI sẽ tự động phân tích, xóa bỏ các chi tiết thừa (chữ, người, vật thể) và tái tạo lại Key Visual cốt lõi theo tỷ lệ bạn chọn.
        </p>
        
        {/* Source Image */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Ảnh gốc</label>
          <div className="flex items-center gap-2">
            <label className="cursor-pointer flex flex-col items-center justify-center gap-2 w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#003366] hover:bg-blue-50 transition-colors text-sm text-gray-600">
              <Upload size={24} className="text-gray-400" />
              <span>{sourceImage ? 'Đã chọn ảnh' : 'Tải lên ảnh cần trích xuất'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
          {sourceImage && (
            <div className="mt-2 text-center">
              <img src={sourceImage.base64} alt="Source" className="max-h-32 mx-auto rounded shadow-sm" />
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Tỷ lệ mới</label>
            <select 
              value={aspectRatio} 
              onChange={(e) => setAspectRatio(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
            >
              {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Chất lượng</label>
            <select 
              value={imageSize} 
              onChange={(e) => setImageSize(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
            >
              {IMAGE_SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={isGenerating || !sourceImage}
          className="w-full py-3.5 bg-[#003366] hover:bg-[#002244] text-white rounded-xl font-semibold shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isGenerating ? <Loader2 className="animate-spin" /> : <ImageIcon size={20} />}
          {isGenerating ? 'Đang xử lý...' : 'Trích xuất Key Visual'}
        </button>
        
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {/* Preview Section */}
      <div className="w-full lg:w-2/3 flex flex-col bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden min-h-[500px]">
        <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center">
          <h3 className="font-medium text-gray-800">Bản xem trước</h3>
          {generatedImage && (
            <div className="flex gap-2">
              <button 
                onClick={() => setZoom(z => Math.min(z + 0.25, 3))}
                className="p-2 text-gray-600 hover:text-[#003366] hover:bg-blue-50 rounded-lg transition-colors"
                title="Phóng to"
              >
                <ZoomIn size={20} />
              </button>
              <button 
                onClick={() => setZoom(z => Math.max(z - 0.25, 0.5))}
                className="p-2 text-gray-600 hover:text-[#003366] hover:bg-blue-50 rounded-lg transition-colors"
                title="Thu nhỏ"
              >
                <ZoomOut size={20} />
              </button>
              <div className="w-px h-6 bg-gray-300 my-auto mx-1"></div>
              <button 
                onClick={() => onEdit(generatedImage)}
                className="p-2 text-gray-600 hover:text-[#003366] hover:bg-blue-50 rounded-lg transition-colors"
                title="Chỉnh sửa (Inpaint)"
              >
                <Edit3 size={20} />
              </button>
              <a 
                href={generatedImage} 
                download="misa-key-visual-extracted.png"
                className="p-2 text-gray-600 hover:text-[#003366] hover:bg-blue-50 rounded-lg transition-colors"
                title="Tải về"
              >
                <Download size={20} />
              </a>
            </div>
          )}
        </div>
        <div className="flex-1 p-6 flex items-center justify-center bg-gray-100/50 overflow-auto">
          {isGenerating ? (
            <div className="flex flex-col items-center gap-4 text-gray-400">
              <Loader2 size={48} className="animate-spin text-[#003366]" />
              <p>AI đang phân tích, dọn dẹp và tái tạo hình ảnh...</p>
            </div>
          ) : generatedImage ? (
            <div className="transition-transform duration-200 origin-center cursor-pointer hover:opacity-95" style={{ transform: `scale(${zoom})` }} onClick={() => setShowPopup(true)}>
              <img 
                src={generatedImage} 
                alt="Generated Key Visual" 
                className="max-w-full max-h-[70vh] object-contain rounded shadow-sm"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 text-gray-400">
              <ImageIcon size={64} className="opacity-20" />
              <p>Chưa có hình ảnh nào được tạo</p>
            </div>
          )}
        </div>
      </div>

      {showPopup && generatedImage && (
        <ImagePopup 
          imageUrl={generatedImage} 
          onClose={() => setShowPopup(false)} 
          onEdit={onEdit} 
        />
      )}
    </div>
  );
}
