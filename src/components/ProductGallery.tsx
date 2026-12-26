import { useRef, useState, type KeyboardEvent, type SyntheticEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { ProductGalleryImage } from '../lib/products';

const faNumber = new Intl.NumberFormat('fa-IR');
const controlClass = 'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/80 bg-white/95 text-[#102333] shadow-sm transition-colors hover:text-[#D95114] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F26422] cursor-pointer';

export function ProductGallery({ images, fallback }: { images: ProductGalleryImage[]; fallback: ProductGalleryImage }) {
  const slides = images.length ? images : [fallback];
  const [index, setIndex] = useState(0);
  const current = Math.min(index, slides.length - 1);
  const image = slides[current];
  const multiple = slides.length > 1;
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const alt = image.alt || image.caption || fallback.alt || 'تصویر محصول';
  const count = `${faNumber.format(current + 1)} از ${faNumber.format(slides.length)}`;

  function move(direction: number) {
    setIndex((previous) => (Math.min(previous, slides.length - 1) + direction + slides.length) % slides.length);
  }

  function handleKeys(event: KeyboardEvent) {
    if (!multiple) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? 1 : -1);
    }
  }

  function handleSwipe(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!multiple || !start || !end) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }

  function restoreImage(event: SyntheticEvent<HTMLImageElement>) {
    if (event.currentTarget.getAttribute('src') !== fallback.src) event.currentTarget.src = fallback.src;
  }

  return (
    <section className="min-w-0 rounded-[26px] border border-white/50 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.54)_0%,rgba(239,243,247,0.48)_68%,rgba(220,229,237,0.44)_100%)] backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(10,22,30,0.35)] p-2.5 sm:p-3.5" aria-label="گالری تصاویر محصول" onKeyDown={handleKeys}>
      <div
        className="relative grid aspect-[4/3] sm:aspect-[16/10] place-items-center overflow-hidden rounded-[19px] touch-pan-y"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={handleSwipe}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <img key={image.src} src={image.src} alt={alt} onError={restoreImage} className="absolute inset-0 h-full w-full object-contain p-[10%] drop-shadow-[0_16px_22px_rgba(16,35,51,0.2)]" />
        <button type="button" aria-label="بزرگ‌نمایی تصویر" className={`${controlClass} absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3`} onClick={() => dialog.current?.showModal()}>
          <Maximize2 size={17} aria-hidden="true" />
        </button>
        {multiple && (
          <>
            <button type="button" aria-label="تصویر قبلی" onClick={() => move(-1)} className={`${controlClass} absolute right-2.5 top-1/2 -translate-y-1/2`}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <button type="button" aria-label="تصویر بعدی" onClick={() => move(1)} className={`${controlClass} absolute left-2.5 top-1/2 -translate-y-1/2`}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <span className="absolute bottom-3 left-3 rounded-full bg-[#102333] px-3 py-1 text-[11px] font-bold text-white" aria-live="polite">
              {count}
            </span>
          </>
        )}
      </div>
      {multiple && (
        <div className="mt-2.5 flex justify-center gap-2 overflow-x-auto px-1 pb-1 pt-0.5" role="group" aria-label="تصاویر بندانگشتی">
          {slides.map((slide, i) => (
            <button
              key={`${slide.src}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              aria-current={i === current ? 'true' : undefined}
              aria-label={`نمایش تصویر ${faNumber.format(i + 1)}${slide.caption ? `، ${slide.caption}` : ''}`}
              className={`h-14 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-white/90 p-0.5 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102333] ${i === current ? 'border-[#F26422] shadow-sm' : 'border-[#102333]/10 opacity-75 hover:opacity-100'}`}
            >
              <img src={slide.src} alt="" loading="lazy" decoding="async" onError={restoreImage} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label="نمای بزرگ تصویر محصول" className="fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,900px)] max-w-none overflow-auto rounded-3xl bg-[#F4F7FA] p-3 text-[#102333] shadow-2xl backdrop:bg-[#07111A]/85 sm:p-5" onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="flex items-center justify-between gap-3">
          <button type="button" autoFocus aria-label="بستن تصویر" onClick={() => dialog.current?.close()} className={controlClass}>
            <X size={20} aria-hidden="true" />
          </button>
          {multiple && <span className="text-sm font-bold" aria-live="polite">{count}</span>}
        </div>
        <img key={image.src} src={image.src} alt={alt} decoding="async" onError={restoreImage} className="mx-auto my-2 max-h-[65dvh] min-h-0 w-full object-contain" />
        {image.caption && <p className="text-center text-sm text-[#526574]">{image.caption}</p>}
        {multiple && (
          <div className="mt-3 flex justify-center gap-3">
            <button type="button" aria-label="تصویر قبلی" onClick={() => move(-1)} className={controlClass}><ChevronRight size={20} aria-hidden="true" /></button>
            <button type="button" aria-label="تصویر بعدی" onClick={() => move(1)} className={controlClass}><ChevronLeft size={20} aria-hidden="true" /></button>
          </div>
        )}
      </dialog>
    </section>
  );
}
