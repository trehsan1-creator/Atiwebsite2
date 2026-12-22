import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Inbox, Search, Trash2, Phone, Mail, Building2, CheckCircle2, Archive, CircleDot, MessageSquare } from 'lucide-react';
import { api, formatDate } from '../api';
import { Badge, Button, inputCls, EmptyState, Spinner, Modal, ConfirmDialog, useToast } from '../ui';

interface MessageItem {
  id: string;
  type: 'demo' | 'contact' | 'newsletter';
  status: 'new' | 'read' | 'replied' | 'archived';
  name: string;
  org?: string;
  phone?: string;
  email?: string;
  message?: string;
  meta?: Record<string, any>;
  note?: string;
  createdAt: string;
}

const typeLabels: Record<string, string> = { demo: 'درخواست دمو', contact: 'تماس', newsletter: 'خبرنامه' };
const statusLabels: Record<string, string> = { new: 'جدید', read: 'خوانده‌شده', replied: 'پاسخ‌داده', archived: 'آرشیو' };
const statusTones: Record<string, 'orange' | 'blue' | 'green' | 'neutral'> = { new: 'orange', read: 'blue', replied: 'green', archived: 'neutral' };
const STATUSES: MessageItem['status'][] = ['new', 'read', 'replied', 'archived'];
const kindLabels: Record<string, string> = {
  'hw-sw': 'سخت‌افزار + نرم‌افزار سازمانی',
  sw: 'فقط نرم‌افزار MyFarzam',
  custom: 'توسعه اختصاصی و API',
  personal: 'کاربری شخصی',
};

export const MessagesInbox: React.FC = () => {
  const [items, setItems] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | MessageItem['status']>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | MessageItem['type']>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<MessageItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MessageItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ items: MessageItem[] }>('/api/messages');
      setItems(res.items);
    } catch (err: any) {
      toast(err?.message || 'دریافت پیام‌ها ناموفق بود.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length, new: 0, read: 0, replied: 0, archived: 0 };
    for (const m of items) c[m.status] = (c[m.status] || 0) + 1;
    return c;
  }, [items]);

  const filtered = items.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (typeFilter !== 'all' && m.type !== typeFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return [m.name, m.org, m.email, m.phone, m.message].some((v) => (v || '').toLowerCase().includes(q));
    }
    return true;
  });

  const patchStatus = async (msg: MessageItem, status: MessageItem['status']) => {
    try {
      const res = await api<{ item: MessageItem }>(`/api/messages/${msg.id}`, { method: 'PATCH', body: { status } });
      setItems((prev) => prev.map((m) => (m.id === msg.id ? res.item : m)));
      setSelected((prev) => (prev && prev.id === msg.id ? res.item : prev));
    } catch (err: any) {
      toast(err?.message || 'تغییر وضعیت ناموفق بود.', 'error');
    }
  };

  const openMessage = (msg: MessageItem) => {
    setSelected(msg);
    if (msg.status === 'new') patchStatus(msg, 'read');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/api/messages/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      toast('پیام حذف شد.');
    } catch (err: any) {
      toast(err?.message || 'حذف ناموفق بود.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#0E1F2A]">صندوق پیام‌ها</h2>
          <p className="text-[12px] text-[#8395A4] mt-1">درخواست‌های دمو، پیام‌های فرم تماس و ایمیل‌های خبرنامه</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو در نام، ایمیل، متن..." className={`${inputCls} pr-9 w-[240px]`} />
        </div>
      </div>

      {/* status tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', ...STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12px] font-medium border transition-colors cursor-pointer ${
              statusFilter === st ? 'bg-[#102333] text-white border-[#102333]' : 'bg-white text-[#526574] border-[#0E1F2A]/10 hover:border-[#0E1F2A]/25'
            }`}
          >
            {st === 'all' ? 'همه' : statusLabels[st]}
            <span className={`rounded-md px-1.5 text-[11px] tabular-nums ${statusFilter === st ? 'bg-white/15' : 'bg-[#0E1F2A]/6'}`}>{counts[st] || 0}</span>
          </button>
        ))}
        <div className="flex-1" />
        <select className={`${inputCls} !w-auto`} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as any)}>
          <option value="all">همه انواع</option>
          <option value="demo">درخواست دمو</option>
          <option value="contact">تماس</option>
          <option value="newsletter">خبرنامه</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="w-6 h-6" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10">
          <EmptyState
            icon={<Inbox className="w-5 h-5" />}
            title={items.length === 0 ? 'هنوز پیامی دریافت نشده' : 'پیامی با این فیلترها پیدا نشد'}
            description="پیام‌های ثبت‌شده از فرم تماس، درخواست دمو و خبرنامه فوتر اینجا نمایش داده می‌شوند."
          />
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10 divide-y divide-[#0E1F2A]/6 overflow-hidden">
          {filtered.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => openMessage(m)}
              className="w-full text-start px-4 py-3 flex items-start gap-3 hover:bg-[#F7F9FB] transition-colors cursor-pointer"
            >
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${m.status === 'new' ? 'bg-[#F26422]/10 text-[#F26422]' : 'bg-[#F1F4F8] text-[#526574]'}`}>
                <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-medium text-[#0E1F2A]">{m.name}</span>
                  <Badge tone="neutral">{typeLabels[m.type] || m.type}</Badge>
                  {m.org && <span className="text-[11px] text-[#8395A4]">{m.org}</span>}
                </div>
                <div className="text-[12px] text-[#526574] mt-1 line-clamp-1">{m.message || m.email || '—'}</div>
                <div className="text-[11px] text-[#8395A4] mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5" dir="ltr">
                  {m.phone && <span>{m.phone}</span>}
                  {m.email && <span>{m.email}</span>}
                  <span>{formatDate(m.createdAt)}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <Badge tone={statusTones[m.status] || 'neutral'}>{statusLabels[m.status] || m.status}</Badge>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(m);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation();
                      setDeleteTarget(m);
                    }
                  }}
                  className="p-1 rounded-md text-[#C3CCD6] hover:text-[#B42318] hover:bg-[#B42318]/5 cursor-pointer"
                  title="حذف پیام"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `پیام از ${selected.name}` : ''}
        wide
        footer={
          selected && (
            <>
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(selected)}>
                <Trash2 className="w-3.5 h-3.5" />
                حذف
              </Button>
              <div className="flex-1" />
              {STATUSES.map((st) => (
                <Button key={st} size="sm" variant={selected.status === st ? 'dark' : 'secondary'} onClick={() => patchStatus(selected, st)}>
                  {st === 'replied' ? <CheckCircle2 className="w-3.5 h-3.5" /> : st === 'archived' ? <Archive className="w-3.5 h-3.5" /> : <CircleDot className="w-3.5 h-3.5" />}
                  {statusLabels[st]}
                </Button>
              ))}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="orange">{typeLabels[selected.type] || selected.type}</Badge>
              <Badge tone={statusTones[selected.status] || 'neutral'}>{statusLabels[selected.status] || selected.status}</Badge>
              <span className="text-[12px] text-[#8395A4]">{formatDate(selected.createdAt)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoRow icon={<Inbox className="w-3.5 h-3.5" />} label="نام" value={selected.name} />
              {selected.org && <InfoRow icon={<Building2 className="w-3.5 h-3.5" />} label="سازمان" value={selected.org} />}
              {selected.phone && (
                <InfoRow icon={<Phone className="w-3.5 h-3.5" />} label="تلفن" value={selected.phone} ltr href={`tel:${selected.phone}`} />
              )}
              {selected.email && (
                <InfoRow icon={<Mail className="w-3.5 h-3.5" />} label="ایمیل" value={selected.email} ltr href={`mailto:${selected.email}`} />
              )}
            </div>

            {selected.message && (
              <div>
                <div className="text-[12px] font-medium text-[#0E1F2A] mb-1.5">متن پیام / توضیحات</div>
                <div className="rounded-xl bg-[#F7F9FB] border border-[#0E1F2A]/8 p-3.5 text-[13px] text-[#0E1F2A] leading-7 whitespace-pre-wrap">
                  {selected.message}
                </div>
              </div>
            )}

            {selected.meta && Object.keys(selected.meta).length > 0 && (
              <div>
                <div className="text-[12px] font-medium text-[#0E1F2A] mb-1.5">اطلاعات تکمیلی فرم</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(selected.meta).map(([key, value]) => {
                    if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) return null;
                    const labels: Record<string, string> = { kind: 'نوع درخواست', fleetScale: 'مقیاس ناوگان', sensors: 'سنسورها', model: 'مدل انتخابی' };
                    const shown =
                      key === 'kind'
                        ? kindLabels[String(value)] || String(value)
                        : Array.isArray(value)
                          ? value.join('، ')
                          : String(value);
                    return (
                      <div key={key} className="rounded-lg bg-[#F1F4F8] border border-[#0E1F2A]/8 px-3 py-1.5 text-[12px] text-[#0E1F2A]">
                        <span className="text-[#8395A4]">{labels[key] || key}: </span>
                        {shown}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف پیام"
        message={`پیام «${deleteTarget?.name || ''}» برای همیشه حذف می‌شود.`}
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string; ltr?: boolean; href?: string }> = ({ icon, label, value, ltr, href }) => (
  <div className="rounded-xl border border-[#0E1F2A]/8 bg-white px-3 py-2.5 flex items-center gap-2.5">
    <span className="w-7 h-7 rounded-lg bg-[#F1F4F8] text-[#526574] flex items-center justify-center shrink-0">{icon}</span>
    <div className="min-w-0">
      <div className="text-[11px] text-[#8395A4]">{label}</div>
      {href ? (
        <a href={href} dir={ltr ? 'ltr' : undefined} className="block text-[13px] font-medium text-[#0E1F2A] truncate hover:text-[#F26422]">
          {value}
        </a>
      ) : (
        <div dir={ltr ? 'ltr' : undefined} className="text-[13px] font-medium text-[#0E1F2A] truncate">
          {value}
        </div>
      )}
    </div>
  </div>
);
