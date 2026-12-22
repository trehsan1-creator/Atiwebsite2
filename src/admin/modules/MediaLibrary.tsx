import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Search, Copy, Trash2, Check, Image as ImageIcon, FileText, HardDrive } from 'lucide-react';
import { api, formatBytes, formatDate } from '../api';
import { Button, inputCls, EmptyState, Spinner, ConfirmDialog, useToast, Badge } from '../ui';
import { uploadMediaFile, type MediaItem } from '../MediaPicker';

export const MediaLibrary: React.FC = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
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
    load();
  }, [load]);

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

  const saveAlt = async (item: MediaItem) => {
    const draft = altDrafts[item.id];
    if (draft === undefined || draft === item.alt) return;
    try {
      const res = await api<{ item: MediaItem }>(`/api/media/${item.id}`, { method: 'PATCH', body: { alt: draft } });
      setItems((prev) => prev.map((m) => (m.id === item.id ? res.item : m)));
      toast('متن جایگزین ذخیره شد.');
    } catch (err: any) {
      toast(err?.message || 'ذخیره ناموفق بود.', 'error');
    }
  };

  const copyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((c) => (c === item.id ? null : c)), 1500);
    } catch {
      toast('کپی نشد؛ آدرس را دستی بردارید: ' + item.url, 'info');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/api/media/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      toast('رسانه حذف شد.');
      setDeleteTarget(null);
    } catch (err: any) {
      toast(err?.message || 'حذف ناموفق بود.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = items.filter((m) =>
    !query.trim() ? true : (m.originalName + ' ' + m.alt).toLowerCase().includes(query.trim().toLowerCase())
  );
  const totalBytes = items.reduce((s, m) => s + (m.size || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#0E1F2A]">کتابخانه رسانه</h2>
          <p className="text-[12px] text-[#8395A4] mt-1">
            {items.length} فایل · {formatBytes(totalBytes)} — تصاویر آپلودی در <span className="font-mono" dir="ltr">/uploads</span> ذخیره می‌شوند.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو..." className={`${inputCls} pr-9 w-[200px]`} />
          </div>
          <input ref={fileRef} type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <Button variant="primary" onClick={() => fileRef.current?.click()} loading={uploading}>
            <Upload className="w-4 h-4" />
            آپلود فایل
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="w-6 h-6" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10">
          <EmptyState
            icon={<ImageIcon className="w-5 h-5" />}
            title={items.length === 0 ? 'هنوز فایلی آپلود نشده' : 'نتیجه‌ای پیدا نشد'}
            description="تصاویر PNG، JPG، WEBP، SVG، AVIF و PDF تا ۸ مگابایت را می‌توانید آپلود کنید."
            action={
              <Button variant="primary" onClick={() => fileRef.current?.click()} loading={uploading}>
                <Upload className="w-4 h-4" />
                انتخاب فایل
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => {
            const isPdf = item.mime === 'application/pdf';
            return (
              <div key={item.id} className="rounded-2xl bg-white border border-[#0E1F2A]/10 overflow-hidden flex flex-col">
                <div className="relative aspect-[4/3] bg-[#F1F4F8] flex items-center justify-center overflow-hidden">
                  {isPdf ? (
                    <FileText className="w-10 h-10 text-[#8395A4]" />
                  ) : (
                    <img src={item.url} alt={item.alt || item.originalName} className="w-full h-full object-contain" loading="lazy" />
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge tone="neutral" className="bg-white/90">
                      <HardDrive className="w-3 h-3" />
                      {formatBytes(item.size)}
                    </Badge>
                  </div>
                </div>
                <div className="p-3 space-y-2 flex-1 flex flex-col">
                  <div className="text-[12px] font-medium text-[#0E1F2A] truncate" dir="ltr" title={item.originalName}>
                    {item.originalName}
                  </div>
                  <div className="text-[11px] text-[#8395A4] flex items-center justify-between gap-2">
                    <span>{formatDate(item.createdAt)}</span>
                    <span className="truncate">{item.uploadedBy || ''}</span>
                  </div>
                  <input
                    className={`${inputCls} !text-[12px] !py-1.5`}
                    placeholder="متن جایگزین (alt)"
                    value={altDrafts[item.id] ?? item.alt}
                    onChange={(e) => setAltDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    onBlur={() => saveAlt(item)}
                  />
                  <div className="flex items-center gap-1.5 pt-1 mt-auto">
                    <Button size="sm" onClick={() => copyUrl(item)} className="flex-1">
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === item.id ? 'کپی شد' : 'کپی آدرس'}
                    </Button>
                    <a href={item.url} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg text-[#8395A4] hover:text-[#0E1F2A] hover:bg-[#0E1F2A]/5 transition-colors" title="باز کردن فایل">
                      <ImageIcon className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-lg text-[#8395A4] hover:text-[#B42318] hover:bg-[#B42318]/5 transition-colors cursor-pointer"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف فایل رسانه"
        message={`فایل «${deleteTarget?.originalName || ''}» برای همیشه حذف می‌شود. اگر جایی در سایت استفاده شده باشد، تصویر مربوطه نمایش داده نخواهد شد.`}
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};
