import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Search, Check, Loader2 } from 'lucide-react';
import { Modal, Button, inputCls, EmptyState, useToast } from './ui';
import { api, fileToBase64, formatBytes, formatDate } from './api';

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mime: string;
  size: number;
  alt: string;
  createdAt: string;
  uploadedBy?: string;
}

export async function uploadMediaFile(file: File, alt = ''): Promise<MediaItem> {
  const data = await fileToBase64(file);
  const res = await api<{ item: MediaItem }>('/api/media', {
    method: 'POST',
    body: { filename: file.name, mime: file.type, data, alt },
  });
  return res.item;
}

export const MediaPicker: React.FC<{
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}> = ({ open, onClose, onSelect }) => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ items: MediaItem[] }>('/api/media');
      setItems(res.items);
    } catch (err: any) {
      toast(err?.message || 'دریافت رسانه‌ها ناموفق بود.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const item = await uploadMediaFile(file);
        setItems((prev) => [item, ...prev]);
      }
      toast('فایل با موفقیت آپلود شد.');
    } catch (err: any) {
      toast(err?.message || 'آپلود ناموفق بود.', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const filtered = items.filter((m) =>
    !query.trim() ? true : (m.originalName + ' ' + m.alt).toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <Modal open={open} onClose={onClose} title="انتخاب تصویر از کتابخانه رسانه" wide>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در نام فایل یا متن جایگزین..."
            className={`${inputCls} pr-9`}
          />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <Button variant="primary" onClick={() => fileRef.current?.click()} loading={uploading}>
          <Upload className="w-4 h-4" />
          آپلود تصویر جدید
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-5 h-5 animate-spin text-[#F26422]" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-5 h-5" />}
          title="رسانه‌ای پیدا نشد"
          description="تصویر موردنظر را آپلود کنید (PNG، JPG، WEBP، SVG تا ۸ مگابایت)."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.url);
                onClose();
              }}
              className="group text-start rounded-xl border border-[#0E1F2A]/10 bg-white overflow-hidden hover:border-[#F26422] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26422]/40"
            >
              <div className="relative aspect-[4/3] bg-[#F1F4F8] flex items-center justify-center overflow-hidden">
                <img src={item.url} alt={item.alt || item.originalName} className="w-full h-full object-contain" loading="lazy" />
                <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-md bg-[#F26422] text-white items-center justify-center hidden group-hover:flex">
                  <Check className="w-3 h-3" />
                </span>
              </div>
              <div className="px-2.5 py-2">
                <div className="text-[11px] font-medium text-[#0E1F2A] truncate" dir="ltr">
                  {item.originalName}
                </div>
                <div className="text-[10px] text-[#8395A4] mt-0.5 flex items-center justify-between gap-1">
                  <span dir="ltr">{formatBytes(item.size)}</span>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
};
