import React, { useState } from 'react';
import {
  FolderOpen,
  Image as ImageIcon,
  Film,
  Upload,
  Search,
  Check,
  Copy,
  Trash2,
  ExternalLink,
  Plus,
  Tag,
  Filter,
  Sparkles,
  Layers,
} from 'lucide-react';

export interface MediaAsset {
  id: string;
  name: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  thumbnail: string;
  category: 'PRODUCT' | 'BANNER' | 'REEL' | 'LOGO';
  size: string;
  uploadedAt: string;
}

export const MediaLibrary: React.FC = () => {
  const [assets, setAssets] = useState<MediaAsset[]>([
    {
      id: 'media_1',
      name: 'صورة منتج - عروض الصيف العصرية.png',
      type: 'IMAGE',
      url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=80',
      category: 'PRODUCT',
      size: '1.4 MB',
      uploadedAt: '2026-08-01',
    },
    {
      id: 'media_2',
      name: 'بنر إعلاني - توصيل مجاني بغداد.jpg',
      type: 'IMAGE',
      url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80',
      category: 'BANNER',
      size: '2.1 MB',
      uploadedAt: '2026-08-03',
    },
    {
      id: 'media_3',
      name: 'فيديو ريلز - تجربة استخدام المنتج reel.mp4',
      type: 'VIDEO',
      url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=80',
      category: 'REEL',
      size: '14.2 MB',
      uploadedAt: '2026-08-04',
    },
    {
      id: 'media_4',
      name: 'شعار العلامة التجارية الرسمي high_res.png',
      type: 'IMAGE',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80',
      category: 'LOGO',
      size: '450 KB',
      uploadedAt: '2026-08-05',
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyUrl = (asset: MediaAsset) => {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAsset: MediaAsset = {
      id: `media_${Date.now()}`,
      name: files[0].name,
      type: files[0].type.includes('video') ? 'VIDEO' : 'IMAGE',
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&auto=format&fit=crop&q=80',
      category: 'PRODUCT',
      size: '1.8 MB',
      uploadedAt: new Date().toISOString().split('T')[0],
    };

    setAssets([newAsset, ...assets]);
  };

  const handleDelete = (id: string) => {
    setAssets(assets.filter((a) => a.id !== id));
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || asset.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-indigo-600" />
            مكتبة الوسائط المركزية للحملات الإعلانية (Central Media Library)
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            استعراض وإدارة جميع الصور والفيديوهات المستخدمة في إعلانات الحساب مع إمكانية الوصول السريع
          </p>
        </div>

        {/* Upload Button */}
        <label className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer shadow-sm">
          <Upload className="w-4 h-4" />
          <span>رفع ملفات وسائط جديدة</span>
          <input type="file" onChange={handleSimulateUpload} className="hidden" accept="image/*,video/*" />
        </label>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-bold">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الملف أو نوع الوسائط..."
            className="w-full bg-white border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-slate-900 outline-none focus:border-indigo-600"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
              selectedCategory === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            كافة الوسائط ({assets.length})
          </button>
          <button
            onClick={() => setSelectedCategory('PRODUCT')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
              selectedCategory === 'PRODUCT' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            صور المنتجات
          </button>
          <button
            onClick={() => setSelectedCategory('BANNER')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
              selectedCategory === 'BANNER' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            البنرات والعروض
          </button>
          <button
            onClick={() => setSelectedCategory('REEL')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
              selectedCategory === 'REEL' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            فيديوهات Reels
          </button>
        </div>
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredAssets.map((asset) => (
          <div key={asset.id} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden group hover:shadow-md transition space-y-2">
            <div className="relative aspect-video bg-slate-200 overflow-hidden">
              <img
                src={asset.thumbnail}
                alt={asset.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <span className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                {asset.type === 'VIDEO' ? <Film className="w-3 h-3 text-purple-400" /> : <ImageIcon className="w-3 h-3 text-blue-400" />}
                {asset.type === 'VIDEO' ? 'فيديو' : 'صورة'}
              </span>
            </div>

            <div className="p-3 space-y-2 text-xs">
              <span className="font-bold text-slate-900 line-clamp-1 block" title={asset.name}>
                {asset.name}
              </span>

              <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                <span>{asset.size}</span>
                <span>{asset.uploadedAt}</span>
              </div>

              <div className="flex items-center gap-1 pt-1 border-t border-slate-200">
                <button
                  onClick={() => handleCopyUrl(asset)}
                  className="flex-1 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 text-slate-800 font-bold py-1.5 rounded-lg transition text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copiedId === asset.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>نسخ الرابط</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDelete(asset.id)}
                  className="p-1.5 bg-white border border-slate-200 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                  title="حذف الملف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
