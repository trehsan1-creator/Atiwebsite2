import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronDown,
  KeyRound,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';
import { api, getToken, setToken, type AdminUser } from './api';
import { ToastProvider, Button, Field, inputCls, Modal, Spinner, Badge, useToast } from './ui';
import { CONTENT_GROUPS, ADMIN_MODULES, type GroupDef } from './schemas';
import { Login } from './Login';
import { SetupWizard } from './SetupWizard';
import { ContentEditor } from './ContentEditor';
import { Dashboard } from './modules/Dashboard';
import { MediaLibrary } from './modules/MediaLibrary';
import { MessagesInbox } from './modules/MessagesInbox';
import { UsersManager } from './modules/UsersManager';
import { ActivityLog } from './modules/ActivityLog';
import { mergeContent } from '../lib/content';
import { BrandLogo } from '../components/BrandLogo';

type ModuleId = string; // 'dashboard' | 'media' | 'messages' | 'users' | 'activity' | 'content:<group>'

const AdminShell: React.FC = () => {
  const { toast } = useToast();
  const [booting, setBooting] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [content, setContent] = useState<any>(null);
  const [active, setActive] = useState<ModuleId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: '', next: '' });
  const [pwdSaving, setPwdSaving] = useState(false);

  const isAdmin = user?.role === 'admin';

  const loadContent = useCallback(async () => {
    try {
      const res = await api<{ content: any }>('/api/content');
      setContent(mergeContent(res.content));
    } catch (err: any) {
      toast(err?.message || 'دریافت محتوای سایت ناموفق بود.', 'error');
    }
  }, [toast]);

  // boot: check first-run setup status, then validate stored token
  useEffect(() => {
    let activeMount = true;
    const init = async () => {
      try {
        const status = await api<{ needsSetup: boolean }>('/api/auth/setup-status', { token: null });
        if (!activeMount) return;
        if (status?.needsSetup) {
          setToken(null);
          setNeedsSetup(true);
          return;
        }
        setNeedsSetup(false);
      } catch {
        // Fallback cleanly to normal login flow if setup-status is unreachable
      }

      const token = getToken();
      if (!token) return;
      try {
        const res = await api<{ user: AdminUser }>('/api/auth/me');
        if (!activeMount) return;
        setUser(res.user);
        await loadContent();
      } catch {
        setToken(null);
      }
    };
    init().finally(() => {
      if (activeMount) setBooting(false);
    });
    return () => {
      activeMount = false;
    };
  }, [loadContent]);

  // global 401 handling
  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null);
      setUser(null);
      setContent(null);
    };
    window.addEventListener('cms-unauthorized', onUnauthorized);
    return () => window.removeEventListener('cms-unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    document.title = 'پنل مدیریت محتوا | آتی‌فرزام';
  }, []);

  const handleSetupComplete = async (_token: string, adminUser: AdminUser) => {
    setNeedsSetup(false);
    setUser(adminUser);
    setActive('dashboard');
    await loadContent();
    toast('حساب مدیر اصلی با موفقیت ایجاد شد و کلید راه‌اندازی باطل گردید.');
  };

  const handleLoggedIn = async (_token: string, loggedUser: AdminUser) => {
    setNeedsSetup(false);
    setUser(loggedUser);
    setActive('dashboard');
    await loadContent();
  };

  const logout = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      /* ignore */
    }
    setToken(null);
    setUser(null);
    setContent(null);
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSaving(true);
    try {
      await api('/api/auth/password', { method: 'POST', body: { currentPassword: pwdForm.current, newPassword: pwdForm.next } });
      toast('رمز عبور با موفقیت تغییر کرد.');
      setPwdOpen(false);
      setPwdForm({ current: '', next: '' });
    } catch (err: any) {
      toast(err?.message || 'تغییر رمز ناموفق بود.', 'error');
    } finally {
      setPwdSaving(false);
    }
  };

  const visibleContentGroups = useMemo(() => CONTENT_GROUPS.filter((g) => !g.adminOnly || isAdmin), [isAdmin]);
  const visibleModules = useMemo(() => ADMIN_MODULES.filter((m) => !m.adminOnly || isAdmin), [isAdmin]);

  const activeGroup: GroupDef | null = useMemo(() => {
    if (!active.startsWith('content:')) return null;
    const id = active.slice('content:'.length);
    return CONTENT_GROUPS.find((g) => g.id === id) || null;
  }, [active]);

  // guard: editor cannot stay on admin-only modules
  useEffect(() => {
    if (user && !isAdmin && (active === 'users' || active === 'content:settings')) setActive('dashboard');
  }, [user, isAdmin, active]);

  const activeLabel = useMemo(() => {
    if (activeGroup) return activeGroup.label;
    return visibleModules.find((m) => m.id === active)?.label || 'داشبورد';
  }, [active, activeGroup, visibleModules]);

  if (booting) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F3F5F8] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="w-6 h-6" />
          <span className="text-[12px] text-[#8395A4]">در حال بارگذاری پنل مدیریت...</span>
        </div>
      </div>
    );
  }

  if (needsSetup && !user) {
    return <SetupWizard onComplete={handleSetupComplete} />;
  }

  if (!user) {
    return <Login onSuccess={handleLoggedIn} />;
  }

  const NavButton: React.FC<{ id: ModuleId; icon: React.ElementType; label: string; badge?: number }> = ({ id, icon: Icon, label, badge }) => {
    const isActive = active === id;
    return (
      <button
        type="button"
        onClick={() => {
          setActive(id);
          setSidebarOpen(false);
        }}
        className={`w-full flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer text-start ${
          isActive ? 'bg-white/[0.10] text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
        }`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F26422]' : ''}`} strokeWidth={1.6} />
        <span className="flex-1 truncate">{label}</span>
        {typeof badge === 'number' && badge > 0 && (
          <span className="rounded-md bg-[#F26422] text-white text-[10px] font-medium px-1.5 py-0.5 tabular-nums">{badge}</span>
        )}
        {isActive && <span className="w-1 h-1 rounded-full bg-[#F26422]" />}
      </button>
    );
  };

  const SidebarContent = (
    <div className="h-full flex flex-col">
      <div className="px-4 pt-5 pb-4 border-b border-white/8">
        <BrandLogo variant="light" size="sm" animateOnHover={false} />
        <div className="mt-3 text-[11px] text-slate-400">پنل مدیریت محتوا</div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <div className="px-3 text-[10.5px] font-medium text-slate-500 mb-2">مدیریت</div>
          <div className="space-y-1">
            <NavButton id="dashboard" icon={LayoutDashboard} label="داشبورد" />
            {visibleModules
              .filter((m) => m.id !== 'dashboard')
              .map((m) => (
                <NavButton key={m.id} id={m.id} icon={m.icon} label={m.label} />
              ))}
          </div>
        </div>

        <div>
          <div className="px-3 text-[10.5px] font-medium text-slate-500 mb-2">محتوای صفحات</div>
          <div className="space-y-1">
            {visibleContentGroups
              .filter((g) => g.id !== 'settings')
              .map((g) => (
                <NavButton key={g.id} id={`content:${g.id}`} icon={g.icon} label={g.label} />
              ))}
          </div>
        </div>

        {isAdmin && (
          <div>
            <div className="px-3 text-[10.5px] font-medium text-slate-500 mb-2">سیستم</div>
            <div className="space-y-1">
              {visibleContentGroups
                .filter((g) => g.id === 'settings')
                .map((g) => (
                  <NavButton key={g.id} id={`content:${g.id}`} icon={g.icon} label={g.label} />
                ))}
            </div>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-white/8">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] border border-white/8 p-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#F26422] text-white flex items-center justify-center text-[12px] font-semibold shrink-0">
            {user.name.trim().slice(0, 1) || '؟'}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-medium text-white truncate">{user.name}</div>
            <div className="text-[10.5px] text-slate-400">{user.role === 'admin' ? 'مدیر سیستم' : 'ویرایشگر'}</div>
          </div>
          <button type="button" onClick={() => setPwdOpen(true)} title="تغییر رمز عبور" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer">
            <KeyRound className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={logout} title="خروج" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-[#F3F5F8] text-[#0E1F2A] flex">
      {/* desktop sidebar (right side in RTL) */}
      <aside className="hidden lg:flex w-[264px] shrink-0 bg-[#0E1F2A] text-white flex-col fixed inset-y-0 right-0 z-30">{SidebarContent}</aside>

      {/* mobile drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-[#06121B]/55" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute inset-y-0 right-0 w-[272px] bg-[#0E1F2A] text-white z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="بستن منو"
              className="absolute top-4 left-3 p-1.5 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* main column */}
      <div className="flex-1 lg:mr-[264px] min-w-0 flex flex-col min-h-screen">
        {/* topbar */}
        <header className="sticky top-0 z-30 bg-[#F3F5F8]/92 backdrop-blur border-b border-[#0E1F2A]/8">
          <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="باز کردن منو"
                className="lg:hidden p-2 rounded-lg text-[#526574] hover:bg-[#0E1F2A]/5 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <span className="text-[13px] text-[#8395A4] hidden sm:inline">پنل مدیریت</span>
              <span className="text-[#C3CCD6] hidden sm:inline">/</span>
              <span className="text-[14px] font-medium text-[#0E1F2A] truncate">{activeLabel}</span>
              {!isAdmin && <Badge tone="blue">دسترسی ویرایشگر</Badge>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12px] font-medium text-[#526574] hover:text-[#0E1F2A] hover:bg-[#0E1F2A]/5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">مشاهده سایت</span>
              </a>
              <span className="hidden sm:flex items-center gap-1.5 text-[12px] text-[#526574]">
                {isAdmin ? <ShieldCheck className="w-3.5 h-3.5 text-[#F26422]" /> : null}
                {user.name}
              </span>
            </div>
          </div>
        </header>

        {/* page content */}
        <main className="flex-1 px-4 sm:px-6 py-5 max-w-[1240px] w-full mx-auto">
          {active === 'dashboard' && <Dashboard user={user} onNavigate={setActive} />}
          {active === 'media' && <MediaLibrary />}
          {active === 'messages' && <MessagesInbox />}
          {active === 'users' && isAdmin && <UsersManager currentUser={user} />}
          {active === 'activity' && <ActivityLog />}
          {activeGroup &&
            (content ? (
              <ContentEditor key={activeGroup.id} group={activeGroup} content={content} onSaved={(c) => setContent(mergeContent(c))} />
            ) : (
              <div className="flex items-center justify-center py-20">
                <Spinner className="w-6 h-6" />
              </div>
            ))}
        </main>

        <footer className="px-4 sm:px-6 py-4 text-[11px] text-[#8395A4] flex flex-wrap items-center justify-between gap-2">
          <span>پنل مدیریت محتوای آتی‌فرزام — داده‌ها در <span className="font-mono" dir="ltr">data/db.json</span> ذخیره می‌شوند.</span>
          <span>نسخه ۱.۰ · پنل مدیریت محتوای آتی‌فرزام</span>
        </footer>
      </div>

      {/* change password modal */}
      <Modal
        open={pwdOpen}
        onClose={() => setPwdOpen(false)}
        title="تغییر رمز عبور"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPwdOpen(false)} disabled={pwdSaving}>
              انصراف
            </Button>
            <Button variant="primary" onClick={savePassword as any} loading={pwdSaving}>
              ذخیره رمز جدید
            </Button>
          </>
        }
      >
        <form onSubmit={savePassword} className="space-y-4">
          <Field label="رمز عبور فعلی" required>
            <input type="password" dir="ltr" className={inputCls} value={pwdForm.current} onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })} required autoComplete="current-password" />
          </Field>
          <Field label="رمز عبور جدید" hint="حداقل ۸ کاراکتر. سایر نشست‌های فعال شما بسته می‌شوند." required>
            <input type="password" dir="ltr" className={inputCls} value={pwdForm.next} onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })} required autoComplete="new-password" />
          </Field>
          <button type="submit" className="hidden" />
        </form>
      </Modal>
    </div>
  );
};

export const AdminApp: React.FC = () => (
  <ToastProvider>
    <AdminShell />
  </ToastProvider>
);
