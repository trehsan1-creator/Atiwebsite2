import React, { useState, useEffect, useRef } from 'react';

interface SelectedElementInfo {
  tagName: string;
  id?: string;
  className: string;
  textContent: string;
  selector: string;
  rect: DOMRect;
}

export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const DevAnnotator: React.FC = () => {
  // If running inside a simulated iframe, never render DevAnnotator inside it
  if (typeof window !== 'undefined' && window.self !== window.top) {
    return null;
  }

  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [isLandscape, setIsLandscape] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);
  const [hoveredTag, setHoveredTag] = useState<string>('');
  const [selectedEl, setSelectedEl] = useState<SelectedElementInfo | null>(null);
  const [userPrompt, setUserPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const promptInputRef = useRef<HTMLTextAreaElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Keyboard shortcut listener (Alt + M for Mobile, Alt + T for Tablet, Alt + A for Annotator, Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape closes prompt modal OR returns from mobile/tablet to desktop OR cancels annotator
      if (e.key === 'Escape') {
        if (selectedEl) {
          setSelectedEl(null);
        } else if (isActive) {
          setIsActive(false);
          setHoveredRect(null);
        } else if (deviceMode !== 'desktop') {
          setDeviceMode('desktop');
        }
        return;
      }

      // Alt + M  OR  Ctrl + Shift + M -> Toggle Mobile Responsive Preview
      if (
        (e.altKey && e.code === 'KeyM') ||
        (e.ctrlKey && e.shiftKey && e.code === 'KeyM')
      ) {
        e.preventDefault();
        setDeviceMode((prev) => (prev === 'mobile' ? 'desktop' : 'mobile'));
        setIsLandscape(false);
        setIsActive(false);
        setSelectedEl(null);
        return;
      }

      // Alt + T  OR  Ctrl + Shift + T -> Toggle Tablet Preview
      if (
        (e.altKey && e.code === 'KeyT') ||
        (e.ctrlKey && e.shiftKey && e.code === 'KeyT')
      ) {
        e.preventDefault();
        setDeviceMode((prev) => (prev === 'tablet' ? 'desktop' : 'tablet'));
        setIsLandscape(false);
        setIsActive(false);
        setSelectedEl(null);
        return;
      }

      // Alt + R -> Rotate orientation when in mobile/tablet mode
      if (e.altKey && e.code === 'KeyR') {
        if (deviceMode !== 'desktop') {
          e.preventDefault();
          setIsLandscape((prev) => !prev);
        }
        return;
      }

      // Alt + A  OR  Ctrl + Shift + A -> Toggle Element Prompt Selector
      if (
        (e.altKey && e.code === 'KeyA') ||
        (e.ctrlKey && e.shiftKey && e.code === 'KeyA')
      ) {
        e.preventDefault();
        setIsActive((prev) => {
          const next = !prev;
          if (!next) {
            setSelectedEl(null);
            setHoveredRect(null);
          }
          return next;
        });
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, selectedEl, deviceMode]);

  // Inspect elements on mouseover and click when active
  useEffect(() => {
    if (!isActive || selectedEl) {
      setHoveredRect(null);
      return;
    }

    const attachListeners = (doc: Document, getOffset: () => { left: number; top: number }) => {
      const handleMouseOver = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target || target.closest('#dev-annotator-root')) return;

        const r = target.getBoundingClientRect();
        const offset = getOffset();
        setHoveredRect(new DOMRect(r.left + offset.left, r.top + offset.top, r.width, r.height));

        const tag = target.tagName.toLowerCase();
        const id = target.id ? `#${target.id}` : '';
        const cls =
          target.className && typeof target.className === 'string'
            ? '.' + target.className.split(' ').slice(0, 2).join('.')
            : '';
        setHoveredTag(`${tag}${id}${cls}`);
      };

      const handleClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target || target.closest('#dev-annotator-root')) return;

        e.preventDefault();
        e.stopPropagation();

        const r = target.getBoundingClientRect();
        const offset = getOffset();
        const text = (target.innerText || target.textContent || '').trim().slice(0, 100);
        const tag = target.tagName.toLowerCase();

        setSelectedEl({
          tagName: tag,
          id: target.id,
          className: typeof target.className === 'string' ? target.className : '',
          textContent: text,
          selector: `${tag}${target.id ? '#' + target.id : ''}`,
          rect: new DOMRect(r.left + offset.left, r.top + offset.top, r.width, r.height),
        });

        setUserPrompt('');
        setCopied(false);
        setTimeout(() => promptInputRef.current?.focus(), 120);
      };

      doc.addEventListener('mouseover', handleMouseOver, true);
      doc.addEventListener('click', handleClick, true);

      return () => {
        doc.removeEventListener('mouseover', handleMouseOver, true);
        doc.removeEventListener('click', handleClick, true);
      };
    };

    let cleanupMain: (() => void) | undefined;
    let cleanupIframe: (() => void) | undefined;

    if (deviceMode === 'desktop') {
      cleanupMain = attachListeners(document, () => ({ left: 0, top: 0 }));
    } else if (iframeRef.current) {
      const iframe = iframeRef.current;
      const iframeDoc = iframe.contentDocument;
      if (iframeDoc) {
        cleanupIframe = attachListeners(iframeDoc, () => {
          const rect = iframe.getBoundingClientRect();
          return { left: rect.left, top: rect.top };
        });
      }
    }

    return () => {
      if (cleanupMain) cleanupMain();
      if (cleanupIframe) cleanupIframe();
    };
  }, [isActive, selectedEl, deviceMode]);

  const handleCopyPrompt = () => {
    if (!selectedEl) return;
    const promptText = `[ویرایش المان ${selectedEl.tagName.toUpperCase()}]
محل المان: ${selectedEl.selector}
متن فعلی: "${selectedEl.textContent}"
دستور تغییر: ${userPrompt || 'لطفاً این بخش را بهبود دهید.'}`;

    navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setSelectedEl(null);
      setIsActive(false); // Deactivate selector after copying
    }, 1500);
  };

  // Device Frame Dimensions
  let frameWidth = '390px';
  let frameHeight = '844px';
  let deviceTitle = 'موبایل — iPhone 15 Pro (۳۹۰ × ۸۴۴)';

  if (deviceMode === 'mobile') {
    if (isLandscape) {
      frameWidth = '844px';
      frameHeight = '390px';
      deviceTitle = 'موبایل افقی — iPhone 15 Pro (۸۴۴ × ۳۹۰)';
    } else {
      frameWidth = '390px';
      frameHeight = '844px';
      deviceTitle = 'موبایل عمودی — iPhone 15 Pro (۳۹۰ × ۸۴۴)';
    }
  } else if (deviceMode === 'tablet') {
    if (isLandscape) {
      frameWidth = '1024px';
      frameHeight = '768px';
      deviceTitle = 'تبلت افقی — iPad (۱۰۲۴ × ۷۶۸)';
    } else {
      frameWidth = '768px';
      frameHeight = '1024px';
      deviceTitle = 'تبلت عمودی — iPad (۷۶۸ × ۱۰۲۴)';
    }
  }

  // If in standard desktop mode with no selector or modal open, render 0px visual footprint
  if (deviceMode === 'desktop' && !isActive && !selectedEl) {
    return null;
  }

  return (
    <div id="dev-annotator-root" className="pointer-events-auto select-none font-sans z-[9999990]" dir="rtl">
      {/* SIMULATED DEVICE PREVIEW OVERLAY (For Mobile & Tablet) */}
      {deviceMode !== 'desktop' && (
        <div className="fixed inset-0 z-[9999900] bg-[#071018]/95 backdrop-blur-xl flex flex-col items-center justify-start overflow-y-auto py-6 px-4">
          {/* Top Device Controls Bar */}
          <div className="w-full max-w-4xl flex items-center justify-between gap-4 mb-4 px-4 py-2.5 bg-[#102333]/95 border border-slate-700/80 rounded-2xl shadow-2xl text-white">
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {deviceMode === 'mobile' ? '📱' : '📟'}
              </span>
              <div>
                <h4 className="text-xs font-black text-slate-100 flex items-center gap-2">
                  <span>{deviceTitle}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-[#F26422] font-mono border border-orange-500/30">
                    Alt + M
                  </span>
                </h4>
                <p className="text-[10px] text-slate-400">
                  پیش‌نمایش زنده در ابعاد واقعی تلفن همراه با تفکیک مدیا کوئری‌ها
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Annotate inside mobile */}
              <button
                type="button"
                onClick={() => {
                  setIsActive(!isActive);
                  if (isActive) setSelectedEl(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#F26422] text-white shadow-md shadow-[#F26422]/30 ring-2 ring-[#F26422]/40'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
                title="حالت انتخاب المان (Alt + A)"
              >
                <span>{isActive ? '🎯' : '🔍'}</span>
                <span>{isActive ? 'لغو انتخاب' : 'Annotate'}</span>
              </button>

              {/* Rotate Button */}
              <button
                type="button"
                onClick={() => setIsLandscape(!isLandscape)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition cursor-pointer"
                title="چرخش افقی / عمودی (Alt + R)"
              >
                <span>🔄</span>
                <span>{isLandscape ? 'عمودی' : 'افقی'}</span>
              </button>

              {/* Refresh Frame Button */}
              <button
                type="button"
                onClick={() => {
                  if (iframeRef.current) {
                    iframeRef.current.src = iframeRef.current.src;
                  }
                }}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
                title="بارگذاری مجدد صفحه"
              >
                <span className="text-sm">↻</span>
              </button>

              {/* Close / Return to Desktop */}
              <button
                type="button"
                onClick={() => setDeviceMode('desktop')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-bold transition cursor-pointer border border-red-500/30"
                title="خروج از نمای موبایل (Esc یا Alt + M)"
              >
                <span>✕</span>
                <span>خروج (Esc)</span>
              </button>
            </div>
          </div>

          {/* Physical Phone / Tablet Mockup Shell */}
          <div
            className="relative transition-all duration-300 ease-out shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_0_12px_#1B2A38,0_0_0_14px_#273B4D] bg-[#0E1F2A] flex flex-col overflow-hidden shrink-0"
            style={{
              width: frameWidth,
              height: frameHeight,
              maxWidth: '100%',
              maxHeight: 'calc(100vh - 120px)',
              borderRadius: deviceMode === 'mobile' ? '46px' : '32px',
            }}
          >
            {/* Phone Top Notch / Dynamic Island */}
            {deviceMode === 'mobile' && !isLandscape && (
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-50 flex items-center justify-end px-2.5 pointer-events-none">
                <div className="w-2.5 h-2.5 rounded-full bg-[#1A2836] border border-slate-700" />
              </div>
            )}

            {/* The Real Mobile / Tablet Iframe */}
            <iframe
              ref={iframeRef}
              src={typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'}
              title="Mobile Responsive Preview"
              className="w-full h-full border-0 bg-[#EFF2F6]"
              style={{
                borderRadius: deviceMode === 'mobile' ? '44px' : '30px',
              }}
            />
          </div>
        </div>
      )}

      {/* Active Indicator Banner at Top (When in desktop annotator mode) */}
      {isActive && !selectedEl && deviceMode === 'desktop' && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 pointer-events-auto bg-[#102333]/95 border border-[#F26422] text-white px-4 py-2 rounded-full shadow-[0_10px_35px_rgba(242,100,34,0.35)] flex items-center gap-3 backdrop-blur-md text-xs font-bold transition-all z-[9999995]">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F26422]" />
          </span>
          <span>حالت انتخاب المان برای پرامپت فعال است (روی هر المان کلیک کنید)</span>
          <span className="text-white/20">|</span>
          <button
            type="button"
            onClick={() => setIsActive(false)}
            className="text-slate-300 hover:text-white px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer text-[11px]"
          >
            لغو (Esc یا Alt+A)
          </button>
        </div>
      )}

      {/* Hover Bounding Box */}
      {isActive && !selectedEl && hoveredRect && (
        <div
          style={{
            position: 'fixed',
            left: `${hoveredRect.left}px`,
            top: `${hoveredRect.top}px`,
            width: `${hoveredRect.width}px`,
            height: `${hoveredRect.height}px`,
          }}
          className="border-2 border-[#F26422] bg-[#F26422]/15 pointer-events-none rounded transition-all duration-75 shadow-[0_0_15px_rgba(242,100,34,0.5)] z-[9999998]"
        >
          <div className="absolute -top-7 right-0 bg-[#F26422] text-white text-[10px] font-mono px-2 py-0.5 rounded shadow whitespace-nowrap z-[9999998] pointer-events-none">
            {hoveredTag}
          </div>
        </div>
      )}

      {/* Annotation Prompt Popup Modal */}
      {selectedEl && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto z-[9999999]">
          <div className="bg-[#102333] border border-slate-700 text-white rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-1 px-2 rounded-lg bg-[#F26422]/20 text-[#F26422] text-xs font-black">
                  {selectedEl.tagName.toUpperCase()}
                </span>
                <span className="text-xs text-slate-300 font-mono">{selectedEl.selector}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEl(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded hover:bg-white/10 cursor-pointer"
              >
                ✕ بستن (Esc)
              </button>
            </div>

            {selectedEl.textContent && (
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 block text-[10px] mb-1">متن کنونی المان:</span>
                <p className="text-slate-200 line-clamp-2 italic font-mono text-[11px]">
                  "{selectedEl.textContent}"
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                تغییری که می‌خواهید روی این المان اعمال شود را بنویسید:
              </label>
              <textarea
                ref={promptInputRef}
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                placeholder="مثلاً: این متن رو حذف کن، یا رنگشو نارنجی کن..."
                className="w-full h-24 bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#F26422] transition"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedEl(null)}
                className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleCopyPrompt}
                disabled={copied}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-l from-[#F26422] to-[#FF7B3D] hover:from-[#e05515] hover:to-[#f26422] text-white shadow-lg shadow-[#F26422]/25 transition cursor-pointer"
              >
                <span>{copied ? '✓ کپی شد!' : '📋 کپی پرامپت برای چت'}</span>
              </button>
            </div>
            {copied && (
              <p className="text-[11px] text-emerald-400 text-center animate-fade-in font-bold">
                دستور کپی شد! اکنون آن را در چت Paste کنید تا فوراً اعمال شود.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
