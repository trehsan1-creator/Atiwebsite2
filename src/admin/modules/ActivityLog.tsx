import React, { useCallback, useEffect, useState } from 'react';
import { Activity, LogIn, Pencil, Plus, Trash2, Clock } from 'lucide-react';
import { api, formatDate } from '../api';
import { Spinner, EmptyState, Badge } from '../ui';

const actionMeta: Record<string, { label: string; tone: 'green' | 'blue' | 'red' | 'orange' | 'neutral'; icon: React.ReactNode }> = {
  login: { label: 'ورود', tone: 'neutral', icon: <LogIn className="w-3.5 h-3.5" /> },
  create: { label: 'ایجاد', tone: 'green', icon: <Plus className="w-3.5 h-3.5" /> },
  update: { label: 'ویرایش', tone: 'blue', icon: <Pencil className="w-3.5 h-3.5" /> },
  delete: { label: 'حذف', tone: 'red', icon: <Trash2 className="w-3.5 h-3.5" /> },
};

export const ActivityLog: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ items: any[] }>('/api/activity?limit=150');
      setItems(res.items);
    } catch {
      /* handled globally */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner className="w-6 h-6" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[16px] font-semibold text-[#0E1F2A]">گزارش فعالیت‌ها</h2>
        <p className="text-[12px] text-[#8395A4] mt-1">آخرین ۱۵۰ رویداد ثبت‌شده در پنل مدیریت (ورود، ویرایش محتوا، آپلود و حذف رسانه، پیام‌ها و کاربران)</p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10">
          <EmptyState icon={<Activity className="w-5 h-5" />} title="هنوز فعالیتی ثبت نشده است" />
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10 divide-y divide-[#0E1F2A]/6 overflow-hidden">
          {items.map((a) => {
            const meta = actionMeta[a.action] || actionMeta.update;
            return (
              <div key={a.id} className="px-4 py-3 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#F1F4F8] text-[#526574] flex items-center justify-center shrink-0 mt-0.5">{meta.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] text-[#0E1F2A] leading-6">{a.summary}</div>
                  <div className="text-[11px] text-[#8395A4] mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <span>{a.userName}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(a.at)}
                    </span>
                  </div>
                </div>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
