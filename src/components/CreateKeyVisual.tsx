import React, { useState, useEffect, useRef } from 'react';
import { generateKeyVisual } from '../lib/gemini';
import { saveImage, saveSettings, getSettings } from '../lib/indexedDB';
import { Loader2, Upload, Image as ImageIcon, Download, Edit3, ZoomIn, ZoomOut, Library as LibraryIcon, X } from 'lucide-react';
import { ImagePopup } from './ImagePopup';
import { LibrarySelector } from './LibrarySelector';

const TOPICS = [
  'Công nghệ',
  'Tài chính kế toán',
  'Kinh doanh',
  'Tăng trưởng',
  'Hợp tác',
  'Thể thao',
  'Gameshow',
  'Teambuilding',
  'Nghỉ mát',
  'Tết nguyên đán',
  'Year end party',
  'Giáng sinh',
  'Vinh danh khen thưởng',
  'Khung ảnh vinh danh nhân viên xuất sắc',
  'Khung ảnh tập thể xuất sắc',
  'Tùy chỉnh'
];

const SPORTS = [
  'Bóng đá', 'Pickleball', 'Cầu lông', 'Tennis', 'Bơi', 'Điền kinh', 'Chạy marathone', 'Thể thao hỗn hợp', 'Khác'
];

const HONOR_DETAILS = [
  'Bóng bay', 'Pháo hoa', 'Ruy băng', 'Cup', 'Đèn spotlight', 'Nền sao'
];

const TONES = [
  'Tự động',
  'Đỏ',
  'Đỏ - trắng',
  'Đỏ - vàng gold',
  'Gradient Cam - tím',
  'Gradient xanh navy - tím - vàng gold',
  'Gradient xanh navy - xanh dương',
  'Gradient xanh navy - xanh lá cây - vàng gold',
  'Rực rỡ',
  'Tím',
  'Tím - vàng gold',
  'Trắng',
  'Tươi sáng',
  'Xanh công nghệ',
  'Tùy chỉnh'
];

const MOTIFS = [
  'Tự động',
  'Nhẹ nhàng',
  'Công nghệ',
  'AI',
  'Robot',
  'Hoa sen',
  'Trống đồng',
  'Đường lượn sóng công nghệ',
  'Tùy chỉnh'
];

const ASPECT_RATIOS = [
  '1:1', '2:3', '3:2', '4:3', '3:4', '4:1', '1:4', '8:1', '1:8', '9:16', '16:9', '21:9'
];

const IMAGE_SIZES = [
  { label: '2K', value: '2K' },
  { label: '4K', value: '4K' }
];

function getLunarAnimal(year: number) {
  const animals = ['Thân (Khỉ)', 'Dậu (Gà)', 'Tuất (Chó)', 'Hợi (Lợn)', 'Tý (Chuột)', 'Sửu (Trâu)', 'Dần (Hổ)', 'Mão (Mèo)', 'Thìn (Rồng)', 'Tỵ (Rắn)', 'Ngọ (Ngựa)', 'Mùi (Dê)'];
  return animals[year % 12];
}

export function CreateKeyVisual({ onEdit }: { onEdit: (img: string) => void }) {
  const [topic, setTopic] = useState('Công nghệ');
  const [customTopic, setCustomTopic] = useState('');
  const [sport, setSport] = useState('Bóng đá');
  const [customSport, setCustomSport] = useState('');
  const [lunarYear, setLunarYear] = useState(new Date().getFullYear() + 1);
  const [honorDetails, setHonorDetails] = useState<string[]>([]);
  const [frameNum, setFrameNum] = useState(1);
  const [framePosition, setFramePosition] = useState('Trái');
  const [teamFramePosition, setTeamFramePosition] = useState('Chính giữa');
  const [additionalReq, setAdditionalReq] = useState('');
  
  const [tone, setTone] = useState('Tự động');
  const [customTone, setCustomTone] = useState('');
  
  const [motifType, setMotifType] = useState('Tự động');
  const [motifReq, setMotifReq] = useState('');
  const [motifImage, setMotifImage] = useState<{ base64: string, mimeType: string } | null>(null);
  const [referenceImage, setReferenceImage] = useState<{ base64: string, mimeType: string } | null>(null);
  
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [imageSize, setImageSize] = useState('2K');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [showPopup, setShowPopup] = useState(false);
  const [showLibrarySelector, setShowLibrarySelector] = useState(false);

  useEffect(() => {
    getSettings().then(settings => {
      if (settings) {
        if (settings.topic) setTopic(settings.topic);
        if (settings.tone) setTone(settings.tone);
        if (settings.aspectRatio) setAspectRatio(settings.aspectRatio);
        if (settings.imageSize) setImageSize(settings.imageSize);
      }
    });
  }, []);

  const handleSaveSettings = () => {
    saveSettings({ topic, tone, aspectRatio, imageSize });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<{ base64: string, mimeType: string } | null>>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setter({
          base64: event.target?.result as string,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectFromLibrary = (url: string) => {
    // Extract mime type from data URL
    const mimeTypeMatch = url.match(/^data:([^;]+);/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';
    
    setReferenceImage({
      base64: url,
      mimeType
    });
    setShowLibrarySelector(false);
  };

  const buildThemeString = () => {
    let finalTopic = topic;
    if (topic === 'Tùy chỉnh') finalTopic = customTopic;
    if (topic === 'Thể thao') {
      finalTopic = `Thể thao - ${sport === 'Khác' ? customSport : sport}`;
    }
    if (topic === 'Tết nguyên đán') {
      finalTopic = `Tết nguyên đán năm ${lunarYear} (Năm con ${getLunarAnimal(lunarYear)})`;
    }
    if (topic === 'Vinh danh khen thưởng') {
      finalTopic = `Vinh danh khen thưởng. Phần nền có các họa tiết pháo hoa, line ánh sáng, bling bling lấp lánh để vinh danh`;
      if (honorDetails.length > 0) {
        finalTopic += `. Bao gồm các chi tiết bổ trợ: ${honorDetails.join(', ')}`;
      }
    }
    if (topic === 'Khung ảnh vinh danh nhân viên xuất sắc') {
      let layout = '';
      if (frameNum === 1) {
        layout = framePosition === 'Trái' ? '1 empty photo frame positioned on the left 1/3 of the image' : '1 empty photo frame positioned on the right 1/3 of the image';
      } else {
        layout = `${frameNum} empty photo frames grouped together and perfectly centered in the middle of the image`;
      }
      finalTopic = `Employee recognition background showcasing ${layout}. The frames should be elegant, empty placeholders (solid color or transparent) designed for users to insert real photos later. The areas surrounding the frames must feature subtle, refined glowing light effects, bling bling, golden accents, stars, and celebratory fireworks to honor the subjects, ensuring the frames remain the absolute focal point. Do NOT draw people or faces inside the frames.`;
    }
    if (topic === 'Khung ảnh tập thể xuất sắc') {
      const layoutMap = {
        'Trái': 'positioned on the left side (occupying 1/2 to 2/3 of the total width)',
        'Phải': 'positioned on the right side (occupying 1/2 to 2/3 of the total width)',
        'Chính giữa': 'perfectly centered (occupying 1/2 to 2/3 of the total width)'
      };
      const layout = `1 large empty photo frame for a group photo, ${layoutMap[teamFramePosition as keyof typeof layoutMap]}`;
      finalTopic = `Excellent Team Recognition background showcasing ${layout}. The frame should be a subtle, ethereal, soft glowing boundary (not a heavy, rigid frame) designed as a placeholder for users to insert a real team photo later. The areas surrounding the frame must feature gentle, elegant glowing light effects, bling bling, golden accents, stars, subtle cups, and celebratory fireworks to honor the team, ensuring the frame remains the absolute focal point. Do NOT draw people or faces inside the frame.`;
    }
    return `${finalTopic}. ${additionalReq}`;
  };

  const buildLayoutInstruction = () => {
    if (topic === 'Khung ảnh vinh danh nhân viên xuất sắc') {
      if (frameNum === 1) {
        if (framePosition === 'Trái') {
          return `3. STRICT LAYOUT: Position exactly ONE empty, elegant placeholder photo frame prominently on the LEFT 1/3 of the image canvas.
4. NEGATIVE SPACE: The RIGHT 2/3 of the image MUST remain completely clean and empty (featuring only soft background gradients or subtle effects) to allow the user to add typography later.`;
        } else {
          return `3. STRICT LAYOUT: Position exactly ONE empty, elegant placeholder photo frame prominently on the RIGHT 1/3 of the image canvas.
4. NEGATIVE SPACE: The LEFT 2/3 of the image MUST remain completely clean and empty (featuring only soft background gradients or subtle effects) to allow the user to add typography later.`;
        }
      } else {
         return `3. STRICT LAYOUT: Create a centered composition with precisely ${frameNum} empty, elegant placeholder photo frames grouped symmetrically in the middle of the canvas.
4. NEGATIVE SPACE: The areas surrounding the frame group must balance the visual weight and provide enough clean space for typography.`;
      }
    }
    if (topic === 'Khung ảnh tập thể xuất sắc') {
      if (teamFramePosition === 'Trái') {
        return `3. STRICT LAYOUT: Position exactly ONE large empty placeholder team photo frame (spanning 1/2 to 2/3 of the total width) prominently on the LEFT side of the image canvas.
4. NEGATIVE SPACE: The remaining space on the RIGHT MUST remain completely clean (featuring only soft background gradients or subtle ghosted patterns) to allow the user to add typography later.`;
      } else if (teamFramePosition === 'Phải') {
        return `3. STRICT LAYOUT: Position exactly ONE large empty placeholder team photo frame (spanning 1/2 to 2/3 of the total width) prominently on the RIGHT side of the image canvas.
4. NEGATIVE SPACE: The remaining space on the LEFT MUST remain completely clean (featuring only soft background gradients or subtle ghosted patterns) to allow the user to add typography later.`;
      } else {
        return `3. STRICT LAYOUT: Position exactly ONE large empty placeholder team photo frame (spanning 1/2 to 2/3 of the total width) perfectly CENTERED in the middle of the image canvas.
4. NEGATIVE SPACE: The surrounding areas MUST remain sufficiently clean and balanced (featuring only soft background gradients or subtle ghosted patterns) for typography.`;
      }
    }
    return undefined;
  };

  const buildToneString = () => {
    if (tone === 'Tùy chỉnh') return customTone;
    if (tone === 'Tự động') return 'phù hợp với chủ đề';
    return tone;
  };

  const buildMotifString = () => {
    if (motifType === 'Tùy chỉnh') return motifReq;
    if (motifType === 'Tự động') return '';
    if (motifType === 'AI') return 'AI (không dùng hình ảnh bộ não mà dùng vi mạch và chip AI)';
    if (motifType === 'Đường lượn sóng công nghệ') return 'Đường lượn sóng công nghệ (giống kiểu data visualize)';
    return motifType;
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    setZoom(1);
    handleSaveSettings();
    
    try {
      const result = await generateKeyVisual({
        theme: buildThemeString(),
        tone: buildToneString(),
        motifRequirements: buildMotifString(),
        layoutInstruction: buildLayoutInstruction(),
        aspectRatio,
        imageSize,
        motifImageBase64: motifImage?.base64,
        motifImageMimeType: motifImage?.mimeType,
        referenceImageBase64: referenceImage?.base64,
        referenceImageMimeType: referenceImage?.mimeType
      });
      
      setGeneratedImage(result);
      // Auto save to library
      await saveImage({
        url: result,
        type: 'image',
        aspectRatio,
        theme: buildThemeString()
      });
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi tạo ảnh.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Form Section */}
      <div className="w-full lg:w-1/3 space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-[#003366] mb-4">Tạo mới Key Visual</h2>
        
        {/* Topic */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Chủ đề</label>
          <select 
            value={topic} 
            onChange={(e) => setTopic(e.target.value)}
            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-transparent outline-none transition-all"
          >
            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          
          {topic === 'Tùy chỉnh' && (
            <input 
              type="text" 
              placeholder="Nhập chủ đề của bạn..." 
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              className="w-full p-2.5 mt-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
            />
          )}
          
          {topic === 'Thể thao' && (
            <div className="mt-2 space-y-2">
              <select 
                value={sport} 
                onChange={(e) => setSport(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
              >
                {SPORTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {sport === 'Khác' && (
                <input 
                  type="text" 
                  placeholder="Nhập môn thể thao..." 
                  value={customSport}
                  onChange={(e) => setCustomSport(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
                />
              )}
            </div>
          )}
          
          {topic === 'Tết nguyên đán' && (
            <div className="mt-2">
              <label className="block text-xs text-gray-500 mb-1">Năm (Dương lịch)</label>
              <input 
                type="number" 
                value={lunarYear}
                onChange={(e) => setLunarYear(parseInt(e.target.value) || new Date().getFullYear())}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
              />
              <p className="text-xs text-[#003366] mt-1 font-medium">Năm âm lịch: {getLunarAnimal(lunarYear)}</p>
            </div>
          )}

          {topic === 'Vinh danh khen thưởng' && (
            <div className="mt-3 space-y-2">
              <label className="block text-xs text-gray-500 mb-1">Chi tiết bổ trợ (có thể chọn nhiều)</label>
              <div className="grid grid-cols-2 gap-2">
                {HONOR_DETAILS.map(detail => (
                  <label key={detail} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={honorDetails.includes(detail)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setHonorDetails([...honorDetails, detail]);
                        } else {
                          setHonorDetails(honorDetails.filter(d => d !== detail));
                        }
                      }}
                      className="rounded border-gray-300 text-[#003366] focus:ring-[#003366]"
                    />
                    {detail}
                  </label>
                ))}
              </div>
            </div>
          )}

          {topic === 'Khung ảnh vinh danh nhân viên xuất sắc' && (
            <div className="mt-3 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs text-gray-500">Số lượng khung ảnh</label>
                <select 
                  value={frameNum} 
                  onChange={(e) => setFrameNum(parseInt(e.target.value))}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
                >
                  {[1, 2, 3, 4, 5].map(num => <option key={num} value={num}>{num} khung</option>)}
                </select>
              </div>
              
              {frameNum === 1 && (
                <div className="space-y-1">
                  <label className="block text-xs text-gray-500">Vị trí khung ảnh</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="framePosition" 
                        value="Trái" 
                        checked={framePosition === 'Trái'} 
                        onChange={(e) => setFramePosition(e.target.value)}
                        className="text-[#003366] focus:ring-[#003366]"
                      />
                      <span className="text-sm">Bên Trái</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="framePosition" 
                        value="Phải" 
                        checked={framePosition === 'Phải'} 
                        onChange={(e) => setFramePosition(e.target.value)}
                        className="text-[#003366] focus:ring-[#003366]"
                      />
                      <span className="text-sm">Bên Phải</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {topic === 'Khung ảnh tập thể xuất sắc' && (
            <div className="mt-3 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs text-gray-500">Vị trí khung ảnh tập thể</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="teamFramePosition" 
                      value="Trái" 
                      checked={teamFramePosition === 'Trái'} 
                      onChange={(e) => setTeamFramePosition(e.target.value)}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    <span className="text-sm">Bên Trái</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="teamFramePosition" 
                      value="Chính giữa" 
                      checked={teamFramePosition === 'Chính giữa'} 
                      onChange={(e) => setTeamFramePosition(e.target.value)}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    <span className="text-sm">Chính Giữa</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="teamFramePosition" 
                      value="Phải" 
                      checked={teamFramePosition === 'Phải'} 
                      onChange={(e) => setTeamFramePosition(e.target.value)}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    <span className="text-sm">Bên Phải</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Additional Requirements */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Yêu cầu bổ trợ</label>
          <textarea 
            placeholder="Ví dụ: Có con chim bồ câu bay lượn..."
            value={additionalReq}
            onChange={(e) => setAdditionalReq(e.target.value)}
            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none min-h-[80px]"
          />
        </div>

        {/* Tone */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Tone màu</label>
          <select 
            value={tone} 
            onChange={(e) => setTone(e.target.value)}
            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
          >
            {TONES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          {tone === 'Tùy chỉnh' && (
            <input 
              type="text" 
              placeholder="Nhập tone màu của bạn..." 
              value={customTone}
              onChange={(e) => setCustomTone(e.target.value)}
              className="w-full p-2.5 mt-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
            />
          )}
        </div>

        {/* Motif */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Họa tiết</label>
          <select 
            value={motifType} 
            onChange={(e) => setMotifType(e.target.value)}
            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none"
          >
            {MOTIFS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          {motifType === 'Tùy chỉnh' && (
            <textarea 
              placeholder="Mô tả họa tiết mong muốn..."
              value={motifReq}
              onChange={(e) => setMotifReq(e.target.value)}
              className="w-full p-2.5 mt-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#003366] outline-none min-h-[80px]"
            />
          )}
          <div className="flex items-center gap-2 mt-2">
            <label className="cursor-pointer flex items-center justify-center gap-2 flex-1 p-2.5 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#003366] hover:bg-blue-50 transition-colors text-sm text-gray-600">
              <Upload size={18} />
              <span className="truncate">{motifImage ? 'Đã chọn ảnh họa tiết' : 'Tải lên ảnh họa tiết'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, setMotifImage)} />
            </label>
            {motifImage && (
              <button 
                onClick={() => setMotifImage(null)}
                className="p-2.5 text-red-500 hover:bg-red-50 border border-gray-200 rounded-lg transition-colors shrink-0"
                title="Xóa ảnh họa tiết"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Reference Image */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Ảnh tham chiếu (Tùy chọn)</label>
          <p className="text-xs text-gray-500 mb-2">AI sẽ bắt chước tone màu và họa tiết của ảnh này.</p>
          <div className="flex items-center gap-2">
            <label className="cursor-pointer flex-1 flex items-center justify-center gap-2 p-2.5 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#003366] hover:bg-blue-50 transition-colors text-sm text-gray-600">
              <Upload size={18} />
              <span className="truncate">{referenceImage ? 'Đã chọn ảnh' : 'Tải lên'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, setReferenceImage)} />
            </label>
            <button 
              onClick={() => setShowLibrarySelector(true)}
              className="flex-1 flex items-center justify-center gap-2 p-2.5 border-2 border-gray-200 rounded-lg hover:border-[#003366] hover:bg-blue-50 transition-colors text-sm text-gray-600"
            >
              <LibraryIcon size={18} />
              <span>Thư viện</span>
            </button>
            {referenceImage && (
              <button 
                onClick={() => setReferenceImage(null)}
                className="p-2.5 text-red-500 hover:bg-red-50 border border-gray-200 rounded-lg transition-colors shrink-0"
                title="Xóa ảnh tham chiếu"
              >
                <X size={18} />
              </button>
            )}
          </div>
          {referenceImage && (
            <div className="mt-2 text-center">
              <img src={referenceImage.base64} alt="Reference" className="max-h-24 mx-auto rounded shadow-sm" />
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Tỷ lệ</label>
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
          disabled={isGenerating}
          className="w-full py-3.5 bg-[#003366] hover:bg-[#002244] text-white rounded-xl font-semibold shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isGenerating ? <Loader2 className="animate-spin" /> : <ImageIcon size={20} />}
          {isGenerating ? 'Đang tạo Key Visual...' : 'Tạo Key Visual'}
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
                download="misa-key-visual.png"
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
              <p>AI đang sáng tạo tác phẩm của bạn...</p>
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

      {showLibrarySelector && (
        <LibrarySelector 
          onSelect={handleSelectFromLibrary} 
          onClose={() => setShowLibrarySelector(false)} 
        />
      )}
    </div>
  );
}
