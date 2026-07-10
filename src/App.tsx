/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { CreateKeyVisual } from './components/CreateKeyVisual';
import { ResizeKeyVisual } from './components/ResizeKeyVisual';
import { ExtractKeyVisual } from './components/ExtractKeyVisual';
import { Library } from './components/Library';
import { ImageEditor } from './components/ImageEditor';
import { ImagePlus, Library as LibraryIcon, Maximize, Scissors } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'create' | 'resize' | 'extract' | 'library'>('create');
  const [editingImage, setEditingImage] = useState<string | null>(null);

  if (editingImage) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <Header />
        <ImageEditor imageUrl={editingImage} onBack={() => setEditingImage(null)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />
      
      {/* Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-[64px] z-40">
        <div className="max-w-7xl mx-auto px-6 flex overflow-x-auto hide-scrollbar">
          <button 
            onClick={() => setActiveTab('create')}
            className={`flex items-center gap-2 py-4 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'create' ? 'border-[#003366] text-[#003366]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <ImagePlus size={18} /> Tạo mới Key Visual
          </button>
          <button 
            onClick={() => setActiveTab('resize')}
            className={`flex items-center gap-2 py-4 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'resize' ? 'border-[#003366] text-[#003366]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Maximize size={18} /> Resize Key Visual
          </button>
          <button 
            onClick={() => setActiveTab('extract')}
            className={`flex items-center gap-2 py-4 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'extract' ? 'border-[#003366] text-[#003366]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Scissors size={18} /> Trích xuất & Tạo
          </button>
          <button 
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 py-4 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'library' ? 'border-[#003366] text-[#003366]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <LibraryIcon size={18} /> Thư viện
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'create' && <CreateKeyVisual onEdit={setEditingImage} />}
        {activeTab === 'resize' && <ResizeKeyVisual onEdit={setEditingImage} />}
        {activeTab === 'extract' && <ExtractKeyVisual onEdit={setEditingImage} />}
        {activeTab === 'library' && <Library onEdit={setEditingImage} />}
      </main>
    </div>
  );
}
