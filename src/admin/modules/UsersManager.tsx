import React, { useCallback, useEffect, useState } from 'react';
import { UserPlus, Trash2, Pencil, Shield, ShieldCheck, Clock } from 'lucide-react';
import { api, formatDate, type AdminUser } from '../api';
import { Badge, Button, Field, inputCls, Modal, Toggle, ConfirmDialog, Spinner, EmptyState, useToast } from '../ui';

const emptyForm = { name: '', email: '', role: 'editor' as 'admin' | 'editor', password: '', active: true };

export const UsersManager: React.FC<{ currentUser: AdminUser }> = ({ currentUser }) => {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ items: AdminUser[] }>('/api/users');
      setItems(res.items);
    } catch (err: any) {
      toast(err?.message || 'دریافت کاربران ناموفق بود.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };
  const openEdit = (u: AdminUser) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, role: u.role, password: '', active: u.active !== false });
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const body: any = { name: form.name, role: form.role, active: form.active };
        if (form.password) body.password = form.password;
        const res = await api<{ item: AdminUser }>(`/api/users/${editing.id}`, { method: 'PATCH', body });
        setItems((prev) => prev.map((u) => (u.id === editing.id ? res.item : u)));
        toast('کاربر به‌روزرسانی شد.');
      } else {
        const res = await api<{ item: AdminUser }>('/api/users', { method: 'POST', body: form });
        setItems((prev) => [...prev, res.item]);
        toast('کاربر جدید ایجاد شد.');
      }
      setModalOpen(false);
    } catch (err: any) {
      toast(err?.message || 'ذخیره ناموفق بود.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/api/users/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast('کاربر حذف شد.');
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
          <h2 className="text-[16px] font-semibold text-[#0E1F2A]">کاربران پنل</h2>
          <p className="text-[12px] text-[#8395A4] mt-1">مدیر سیستم دسترسی کامل دارد؛ ویرایشگر فقط محتوا، رسانه و پیام‌ها را مدیریت می‌کند.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <UserPlus className="w-4 h-4" />
          کاربر جدید
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="w-6 h-6" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10">
          <EmptyState icon={<Shield className="w-5 h-5" />} title="کاربری وجود ندارد" />
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#0E1F2A]/10 divide-y divide-[#0E1F2A]/6 overflow-hidden">
          {items.map((u) => {
            const isSelf = u.id === currentUser.id;
            return (
              <div key={u.id} className="px-4 py-3 flex flex-wrap items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#102333] text-white flex items-center justify-center shrink-0 text-[13px] font-semibold">
                  {u.name.trim().slice(0, 1) || '؟'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-medium text-[#0E1F2A]">{u.name}</span>
                    {isSelf && <Badge tone="neutral">شما</Badge>}
                    {u.role === 'admin' ? (
                      <Badge tone="orange">
                        <ShieldCheck className="w-3 h-3" />
                        مدیر سیستم
                      </Badge>
                    ) : (
                      <Badge tone="blue">ویرایشگر</Badge>
                    )}
                    {u.active === false && <Badge tone="red">غیرفعال</Badge>}
                  </div>
                  <div className="text-[12px] text-[#8395A4] mt-1" dir="ltr">
                    {u.email}
                  </div>
                  <div className="text-[11px] text-[#8395A4] mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    آخرین ورود: {u.lastLoginAt ? formatDate(u.lastLoginAt) : 'هنوز وارد نشده'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button size="sm" onClick={() => openEdit(u)}>
                    <Pencil className="w-3.5 h-3.5" />
                    ویرایش
                  </Button>
                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(u)}
                      className="p-2 rounded-lg text-[#8395A4] hover:text-[#B42318] hover:bg-[#B42318]/5 transition-colors cursor-pointer"
                      title="حذف کاربر"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `ویرایش کاربر: ${editing.name}` : 'کاربر جدید'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              انصراف
            </Button>
            <Button variant="primary" onClick={save as any} loading={saving}>
              {editing ? 'ذخیره تغییرات' : 'ایجاد کاربر'}
            </Button>
          </>
        }
      >
        <form onSubmit={save} className="space-y-4">
          <Field label="نام و نام خانوادگی" required>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="ایمیل" required>
            <input
              type="email"
              dir="ltr"
              className={inputCls}
              value={form.email}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </Field>
          <Field label="نقش">
            <select className={inputCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as any })}>
              <option value="editor">ویرایشگر (محتوا، رسانه، پیام‌ها)</option>
              <option value="admin">مدیر سیستم (دسترسی کامل)</option>
            </select>
          </Field>
          <Field
            label={editing ? 'رمز عبور جدید (اختیاری)' : 'رمز عبور'}
            hint={editing ? 'برای تغییر رمز پر کنید؛ حداقل ۸ کاراکتر. در صورت خالی بودن، رمز فعلی حفظ می‌شود.' : 'حداقل ۸ کاراکتر'}
            required={!editing}
          >
            <input
              type="password"
              dir="ltr"
              className={inputCls}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!editing}
              autoComplete="new-password"
            />
          </Field>
          {editing && (
            <div className="flex items-center justify-between rounded-xl border border-[#0E1F2A]/10 px-3.5 py-2.5">
              <div>
                <div className="text-[13px] font-medium text-[#0E1F2A]">حساب فعال</div>
                <div className="text-[11px] text-[#8395A4]">کاربر غیرفعال نمی‌تواند وارد پنل شود.</div>
              </div>
              <Toggle checked={form.active} onChange={(v) => setForm({ ...form, active: v })} label="حساب فعال" />
            </div>
          )}
          <button type="submit" className="hidden" />
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف کاربر"
        message={`کاربر «${deleteTarget?.name || ''}» (${deleteTarget?.email || ''}) حذف می‌شود و نشست‌های فعال او بسته خواهد شد.`}
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};
