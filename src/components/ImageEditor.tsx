import React, { useState, useRef, useEffect } from 'react';
import { inpaintImage } from '../lib/gemini';
import { saveImage } from '../lib/indexedDB';
import { Loader2, Eraser, PenTool, Download, ArrowLeft, Save } from 'lucide-react';

export function ImageEditor({ imageUrl, onBack }: { imageUrl: string, onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState<'brush' | 'eraser'>('brush');
  const [brushSize, setBrushSize] = useState(20);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Load image to canvas size
  useEffect(() => {
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      if (canvasRef.current && containerRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        // Calculate aspect ratio fit
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight;
        const imgRatio = img.width / img.height;
        const containerRatio = containerWidth / containerHeight;
        
        let drawWidth = containerWidth;
        let drawHeight = containerHeight;
        
        if (imgRatio > containerRatio) {
          drawHeight = containerWidth / imgRatio;
        } else {
          drawWidth = containerHeight * imgRatio;
        }
        
        canvas.width = drawWidth;
        canvas.height = drawHeight;
        
        if (ctx) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        }
      }
    };
  }, [imageUrl]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.beginPath();
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineWidth = brushSize;
    
    if (mode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)'; // Semi-transparent red for mask
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleApply = async () => {
    if (!prompt) {
      setError('Vui lòng nhập yêu cầu chỉnh sửa.');
      return;
    }
    
    setIsProcessing(true);
    setError('');
    
    try {
      // Get mask data
      const maskBase64 = canvasRef.current?.toDataURL('image/png');
      
      const result = await inpaintImage({
        originalImageBase64: imageUrl,
        originalImageMimeType: 'image/png',
        maskImageBase64: maskBase64,
        maskImageMimeType: 'image/png',
        prompt: prompt
      });
      
      setResultImage(result);
      
      // Auto save
      await saveImage({
        url: result,
        type: 'image',
        aspectRatio: 'custom',
        theme: `Edited: ${prompt}`
      });
      
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi chỉnh sửa.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-lg font-semibold text-[#003366]">Chỉnh sửa Key Visual (Inpaint)</h2>
        </div>
        
        {resultImage && (
          <a 
            href={resultImage} 
            download="misa-kv-edited.png"
            className="flex items-center gap-2 px-4 py-2 bg-[#003366] text-white rounded-lg hover:bg-[#002244] transition-colors text-sm font-medium"
          >
            <Download size={16} /> Tải về
          </a>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Toolbar */}
        <div className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col gap-6 overflow-y-auto">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Công cụ</label>
            <div className="flex gap-2">
              <button 
                onClick={() => setMode('brush')}
                className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors ${mode === 'brush' ? 'bg-blue-100 text-[#003366]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                <PenTool size={16} /> Cọ vẽ
              </button>
              <button 
                onClick={() => setMode('eraser')}
                className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors ${mode === 'eraser' ? 'bg-blue-100 text-[#003366]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                <Eraser size={16} /> Tẩy
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Kích thước cọ: {brushSize}px</label>
            <input 
              type="range" 
              min="5" 
              max="100" 
              value={brushSize} 
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-full accent-[#003366]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Yêu cầu chỉnh sửa</label>
            <textarea 
              placeholder="Mô tả thay đổi cho vùng đã chọn..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none min-h-[100px] text-sm"
            />
          </div>

          <button 
            onClick={handleApply}
            disabled={isProcessing}
            className="w-full py-3 bg-[#003366] hover:bg-[#002244] text-white rounded-xl font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-auto"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            {isProcessing ? 'Đang xử lý...' : 'Áp dụng'}
          </button>
          
          {error && <p className="text-red-500 text-xs">{error}</p>}
        </div>

        {/* Canvas Area */}
        <div className="flex-1 p-6 flex items-center justify-center bg-gray-200/50 overflow-hidden relative" ref={containerRef}>
          {resultImage ? (
            <img 
              src={resultImage} 
              alt="Result" 
              className="max-w-full max-h-full object-contain shadow-lg rounded"
            />
          ) : (
            <div className="relative shadow-lg rounded overflow-hidden" style={{ width: canvasRef.current?.width, height: canvasRef.current?.height }}>
              <img 
                src={imageUrl} 
                alt="Original" 
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseUp={stopDrawing}
                onMouseOut={stopDrawing}
                onMouseMove={draw}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
                className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
