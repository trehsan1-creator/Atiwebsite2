import React, { useCallback, useEffect, useState } from 'react';
import {
  Inbox,
  Image as ImageIcon,
  Users,
  Layers,
  Cpu,
  FileSpreadsheet,
  HardDrive,
  ArrowLeft,
  Pencil,
  Plus,
  Clock,
} from 'lucide-react';
import { api, formatBytes, formatDate, type AdminUser } from '../api';
import { Badge, Spinner } from '../ui';

interface Stats {
  messages: { total: number; new: number; demo: number; newsletter: number };
  media: number;
  users: number;
  heroSlides: number;
  hardwareModels: number;
  reports: number;
  updatedAt: string;
  storageBytes: number;
}

interface MessageItem {
  id: string;
  type: string;
  status: string;
  name: string;
  org?: string;
  phone?: string;
  email?: string;
  message?: string;
  createdAt: string;
}

const typeLabels: Record<string, string> = { demo: 'درخواست دمو', contact: 'تماس', newsletter: 'خبرنامه' };
const statusLabels: Record<string, string> = { new: 'جدید', read: 'خوانده‌شده', replied: 'پاسخ‌داده', archived: 'آرشیو' };
const statusTones: Record<string, 'orange' | 'blue' | 'green' | 'neutral'> = { new: 'orange', read: 'blue', replied: 'green', archived: 'neutral' };

export const Dashboard: React.FC<{ user: AdminUser; onNavigate: (id: string) => void }> = ({ user, onNavigate }) => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, m, a] = await Promise.all([
        api<Stats>('/api/stats'),
        api<{ items: MessageItem[] }>('/api/messages'),
        api<{ items: any[] }>('/api/activity?limit=6'),
      ]);
      setStats(s);
      setMessages(m.items.slice(0, 5));
      setActivity(a.items);
    } catch {
      /* handled globally */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner className="w-6 h-6" />
      </div>
    );
  }

  const cards = [
    { label: 'پیام جدید', value: stats.messages.new, hint: `از ${stats.messages.total} پیام`, icon: Inbox, accent: true, target: 'messages' },
    { label: 'اسلایدهای هیرو', value: stats.heroSlides, hint: 'صفحه اصلی', icon: Layers, target: 'content:home' },
    { label: 'مدل‌های سخت‌افزار', value: stats.hardwareModels, hint: 'کاتالوگ ردیاب‌ها', icon: Cpu, target: 'content:hardware' },
    { label: 'گزارش‌های تحلیلی', value: stats.reports, hint: 'نرم‌افزار MyFarzam', icon: FileSpreadsheet, target: 'content:software' },
    { label: 'فایل‌های رسانه', value: stats.media, hint: formatBytes(stats.storageBytes), icon: ImageIcon, target: 'media' },
    { label: 'کاربران پنل', value: stats.users, hint: 'ادمین و ویرایشگر', icon: Users, target: 'users' },
  ];

  return (
    <div className="space-y-6">
      {/* welcome */}
      <div className="rounded-2xl bg-[#102333] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] text-slate-400">پنل مدیریت محتوای آتی‌فرزام</div>
          <h1 className="text-[20px] font-semibold mt-1">سلام، {user.name}</h1>
          <p className="text-[13px] text-slate-300 mt-1.5">
            آخرین به‌روزرسانی محتوا: {formatDate(stats.updatedAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('content:home')}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F26422] hover:bg-[#D95114] text-white text-[13px] font-medium px-4 py-2 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            ویرایش صفحه اصلی
          </button>
          <button
            type="button"
            onClick={() => onNavigate('media')}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-white/[0.08] hover:bg-white/[0.14] text-white text-[13px] font-medium px-4 py-2 border border-white/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            آپلود رسانه
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigate(c.target)}
            className="text-start rounded-2xl bg-white border border-[#0E1F2A]/10 p-4 hover:border-[#F26422]/50 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${c.accent ? 'bg-[#F26422] text-white' : 'bg-[#F1F4F8] text-[#526574]'}`}>
                <c.icon className="w-4 h-4" strokeWidth={1.5} />
              </span>
              <ArrowLeft className="w-4 h-4 text-[#C3CCD6] group-hover:text-[#F26422] transition-colors" />
            </div>
            <div className="mt-3 text-[24px] font-semibold text-[#0E1F2A] tabular-nums leading-none">{c.value}</div>
            <div className="mt-1.5 text-[12px] font-medium text-[#0E1F2A]">{c.label}</div>
            <div className="text-[11px] text-[#8395A4] mt-0.5">{c.hint}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* recent messages */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#0E1F2A]/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-semibold text-[#0E1F2A]">آخرین پیام‌ها</h3>
            <button type="button" onClick={() => onNavigate('messages')} className="text-[12px] font-medium text-[#F26422] hover:text-[#D95114] cursor-pointer">
              مشاهده همه
            </button>
          </div>
          {messages.length === 0 ? (
            <p className="text-[12px] text-[#8395A4] py-6 text-center">هنوز پیامی ثبت نشده است. فرم‌های تماس و خبرنامه سایت اینجا نمایش داده می‌شوند.</p>
          ) : (
            <ul className="divide-y divide-[#0E1F2A]/6">
              {messages.map((m) => (
                <li key={m.id} className="py-2.5 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#F1F4F8] text-[#526574] flex items-center justify-center shrink-0">
                    <Inbox className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-[#0E1F2A] truncate">{m.name}</div>
                    <div className="text-[11px] text-[#8395A4] truncate">
                      {typeLabels[m.type] || m.type} · {formatDate(m.createdAt)}
                    </div>
                  </div>
                  <Badge tone={statusTones[m.status] || 'neutral'}>{statusLabels[m.status] || m.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* recent activity */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#0E1F2A]/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] font-semibold text-[#0E1F2A]">فعالیت‌های اخیر</h3>
            <button type="button" onClick={() => onNavigate('activity')} className="text-[12px] font-medium text-[#F26422] hover:text-[#D95114] cursor-pointer">
              گزارش کامل
            </button>
          </div>
          {activity.length === 0 ? (
            <p className="text-[12px] text-[#8395A4] py-6 text-center">فعالیتی ثبت نشده است.</p>
          ) : (
            <ul className="space-y-3">
              {activity.map((a) => (
                <li key={a.id} className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#F1F4F8] text-[#526574] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] text-[#0E1F2A] leading-5">{a.summary}</div>
                    <div className="text-[11px] text-[#8395A4] mt-0.5">
                      {a.userName} · {formatDate(a.at)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
