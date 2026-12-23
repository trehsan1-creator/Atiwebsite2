import React, { useEffect, useRef } from 'react';

export const MilestonesRoadmapSection: React.FC = () => {
  const stageRef = useRef<HTMLElement>(null);
  const baseRef = useRef<SVGPathElement>(null);
  const litRef = useRef<SVGPathElement>(null);
  const mpRef = useRef<SVGPathElement>(null);
  const maskRef = useRef<SVGMaskElement>(null);
  const orbRef = useRef<SVGCircleElement>(null);
  const nodesRef = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const rows = Array.from(stage.querySelectorAll<HTMLElement>('.scale-row'));
    const base = baseRef.current;
    const lit = litRef.current;
    const mp = mpRef.current;
    const mask = maskRef.current;
    const orb = orbRef.current;
    const nodes = nodesRef.current;
    const svg = svgRef.current;

    if (!base || !lit || !mp || !mask || !orb || !nodes || !svg) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pts: Array<{ x: number; y: number }> = [];
    let nl: number[] = [];
    let len = 1;
    const done: Record<number, boolean> = {};

    function fmt(v: number, decimals: number) {
      return v.toLocaleString('fa-IR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    }

    function counters() {
      rows.forEach((r, i) => {
        const n = r.querySelector<HTMLElement>('.scale-n');
        const valEl = n?.querySelector<HTMLElement>('.scale-val');
        if (n && valEl && n.dataset.c && !reduce && !done[i]) {
          const decimals = Number(n.dataset.decimals || '0');
          valEl.textContent = fmt(0, decimals);
        }
      });
    }

    function count(i: number) {
      const n = rows[i]?.querySelector<HTMLElement>('.scale-n');
      const valEl = n?.querySelector<HTMLElement>('.scale-val');
      if (!n || !valEl || !n.dataset.c) return;
      const to = Number(n.dataset.c);
      const decimals = Number(n.dataset.decimals || '0');
      const t0 = performance.now();

      function f(t: number) {
        const p = Math.min((t - t0) / 1100, 1);
        const e = 1 - Math.pow(1 - p, 3);
        const v = decimals > 0 ? to * e : Math.round(to * e);
        if (valEl) {
          valEl.textContent = fmt(p >= 1 ? to : v, decimals);
        }
        if (p < 1) requestAnimationFrame(f);
      }
      if (reduce) return;
      requestAnimationFrame(f);
    }

    function layout() {
      if (!stage || !svg || !mask || !base || !lit || !mp || !nodes) return;
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (W === 0 || H === 0) return;
      const m = W < 700;
      const xLeft = m ? 0.11 : 0.26;
      const xRight = m ? 0.89 : 0.74;

      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      mask.setAttribute('x', '-50');
      mask.setAttribute('y', '-50');
      mask.setAttribute('width', String(W + 100));
      mask.setAttribute('height', String(H + 100));

      pts = rows.map((r, i) => ({
        x: W * (i % 2 ? xLeft : xRight),
        y: r.offsetTop + r.offsetHeight / 2,
      }));

      if (pts.length === 0) return;

      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const my = (a.y + b.y) / 2;
        d += ` C ${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
      }

      base.setAttribute('d', d);
      lit.setAttribute('d', d);
      mp.setAttribute('d', d);

      len = mp.getTotalLength();
      mp.style.strokeDasharray = String(len);

      nl = [];
      let lo = 0;
      pts.forEach((p) => {
        let a = lo;
        let b = len;
        for (let k = 0; k < 26; k++) {
          const mid = (a + b) / 2;
          if (mp.getPointAtLength(mid).y < p.y) a = mid;
          else b = mid;
        }
        lo = (a + b) / 2;
        nl.push(lo);
      });

      nodes.innerHTML = pts
        .map(
          (p) =>
            `<circle cx="${p.x}" cy="${p.y}" r="7" fill="var(--bg)" stroke="var(--cyan)" stroke-width="2"/>`
        )
        .join('');

      update();
    }

    function update() {
      if (!stage || !mp || !orb || len <= 1 || pts.length === 0) return;
      const n = pts.length - 1;
      if (n < 1 || nl.length <= n) return;

      const rect = stage.getBoundingClientRect();
      const viewFocus = window.innerHeight * 0.55;
      const head = viewFocus - rect.top;

      let L = nl[0];
      if (head <= pts[0].y) {
        L = nl[0];
      } else if (head >= pts[n].y) {
        L = nl[n];
      } else {
        let i = 0;
        while (i < n - 1 && head >= pts[i + 1].y) i++;
        L = nl[i] + (nl[i + 1] - nl[i]) * ((head - pts[i].y) / (pts[i + 1].y - pts[i].y));
      }

      mp.style.strokeDashoffset = String(len - L);
      try {
        const pt = mp.getPointAtLength(L);
        orb.setAttribute('cx', String(pt.x));
        orb.setAttribute('cy', String(pt.y));
      } catch (e) {
        // fallback
      }

      orb.style.opacity = head > pts[0].y - 120 && head < pts[n].y + 120 ? '1' : '0';

      rows.forEach((r, i) => {
        if (!pts[i]) return;
        const on = reduce || head > pts[i].y - 30;
        if (on && !r.classList.contains('on')) {
          r.classList.add('on');
          if (!done[i]) {
            done[i] = true;
            count(i);
          }
        } else if (!on && r.classList.contains('on')) {
          r.classList.remove('on');
        }
        if (nodes && nodes.children[i]) {
          nodes.children[i].setAttribute('fill', on ? 'var(--cyan)' : 'var(--bg)');
        }
      });
    }

    counters();
    layout();

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', layout);

    const timer1 = setTimeout(layout, 150);
    const timer2 = setTimeout(layout, 600);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(layout);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', layout);
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <section
      id="milestones-roadmap"
      aria-label="آتی فرزام؛ دقتی که ارتباط می‌سازد"
      className="scale-showcase relative my-8 select-none"
      style={{ direction: 'ltr' }}
    >
      <style>{`
        .scale-showcase {
          --bg: #102333;
          --bg2: #173149;
          --ink: #eaf9ff;
          --mute: #8fb0c2;
          --cyan: #ff7a1a;
          --rib: rgba(255, 122, 26, 0.16);
          background:
            radial-gradient(900px 600px at 88% 4%, rgba(255, 122, 26, 0.30), transparent 70%),
            radial-gradient(800px 700px at 2% 58%, rgba(255, 122, 26, 0.16), transparent 70%),
            linear-gradient(180deg, transparent 60%, rgba(255, 122, 26, 0.22) 100%),
            #102333;
          color: var(--ink);
          font-family: 'Peyda', Tahoma, system-ui, sans-serif;
          overflow-x: hidden;
          border-radius: 34px;
          border: 1px solid rgba(255, 122, 26, 0.22);
          box-shadow: 0 20px 45px -12px rgba(16, 35, 51, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }
        .scale-showcase[data-theme="light"] {
          --bg: #fff7f0;
          --bg2: #ffd9b8;
          --ink: #2b1204;
          --mute: #8a5a3b;
          --cyan: #e5620a;
          --rib: rgba(229, 98, 10, 0.18);
          background:
            radial-gradient(900px 600px at 88% 4%, rgba(229, 98, 10, 0.20), transparent 70%),
            radial-gradient(800px 700px at 2% 58%, rgba(229, 98, 10, 0.12), transparent 70%),
            linear-gradient(180deg, transparent 60%, rgba(229, 98, 10, 0.16) 100%),
            #fff7f0;
          border-color: rgba(229, 98, 10, 0.25);
        }
        .scale-showcase[data-theme="dark"] {
          --bg: #102333;
          --bg2: #173149;
          --ink: #eaf9ff;
          --mute: #8fb0c2;
          --cyan: #ff7a1a;
          --rib: rgba(255, 122, 26, 0.16);
        }
        .scale-showcase header {
          direction: rtl;
          max-width: 1100px;
          margin: 0 auto;
          padding: 6vh 24px 2vh;
          text-align: right;
        }
        .scale-showcase header p {
          margin: 0 0 6px;
          color: var(--mute);
          font-size: 15px;
          font-weight: 400;
        }
        .scale-showcase header h1 {
          margin: 0;
          font-family: 'Peyda', Tahoma, system-ui, sans-serif;
          font-weight: 300;
          font-size: clamp(18px, 2.2vw, 26px);
          line-height: 1.4;
        }
        .scale-showcase header h1 b {
          font-weight: 700;
          color: var(--cyan);
        }
        .scale-showcase #scale-stage {
          position: relative;
          max-width: 1100px;
          margin: 0 auto;
        }
        .scale-showcase svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
        }
        .scale-showcase .scale-row {
          position: relative;
          min-height: 40vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 0 24px;
        }
        .scale-showcase .scale-row.a {
          padding-right: calc(100% - 62%);
          text-align: right;
          align-items: flex-end;
        }
        .scale-showcase .scale-row.b {
          padding-left: 38%;
          align-items: flex-start;
          text-align: left;
        }
        .scale-showcase .scale-n,
        .scale-showcase .scale-l {
          direction: rtl;
        }
        .scale-showcase .scale-n {
          font-family: 'Peyda', Tahoma, system-ui, sans-serif;
          font-weight: 200;
          font-size: clamp(52px, 8.5vw, 130px);
          line-height: 1.05;
          color: var(--cyan);
          opacity: 0.28;
          transition: opacity 0.8s, text-shadow 0.8s;
          white-space: nowrap;
        }
        .scale-showcase .scale-n small {
          font-size: 0.32em;
          margin-right: 0.15em;
          font-weight: 300;
        }
        .scale-showcase .scale-n i {
          font-style: normal;
          opacity: 0.6;
        }
        .scale-showcase .scale-row.on .scale-n {
          opacity: 1;
          text-shadow: 0 0 40px color-mix(in srgb, var(--cyan) 45%, transparent);
        }
        .scale-showcase .scale-l {
          margin: 10px 0 0;
          max-width: 24ch;
          color: var(--mute);
          font-size: 17px;
          line-height: 1.6;
          transition: color 0.8s;
        }
        .scale-showcase .scale-row.on .scale-l {
          color: var(--ink);
        }
        .scale-showcase footer {
          height: 8vh;
        }
        @media (max-width: 700px) {
          .scale-showcase header {
            padding: 28px 18px 8px;
          }
          .scale-showcase .scale-row {
            min-height: 170px;
            padding: 0 16px;
          }
          .scale-showcase footer {
            height: 24px;
          }
          .scale-showcase .scale-row.a {
            padding-right: 31%;
            padding-left: 16px;
            text-align: right;
            align-items: flex-end;
          }
          .scale-showcase .scale-row.b {
            padding-left: 31%;
            padding-right: 16px;
            align-items: flex-start;
            text-align: left;
          }
          .scale-showcase .scale-n {
            font-size: clamp(34px, 10vw, 48px);
          }
          .scale-showcase .scale-l {
            font-size: 13px;
            margin-top: 4px;
            max-width: 18ch;
            line-height: 1.45;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .scale-showcase .scale-n,
          .scale-showcase .scale-l {
            transition: none;
          }
        }
      `}</style>

      <header>
        <h1>
          آتی فرزام؛ <b>دقتی که ارتباط می‌سازد</b>
        </h1>
      </header>

      <main id="scale-stage" ref={stageRef}>
        <svg aria-hidden="true" ref={svgRef}>
          <defs>
            <pattern id="scale-rb" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="1.6" style={{ fill: 'var(--rib)' }} />
            </pattern>
            <pattern id="scale-rl" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="1.6" style={{ fill: 'var(--cyan)' }} />
            </pattern>
            <mask id="scale-m" maskUnits="userSpaceOnUse" ref={maskRef}>
              <path
                id="scale-mp"
                ref={mpRef}
                fill="none"
                stroke="#fff"
                strokeWidth="90"
                strokeLinecap="round"
              />
            </mask>
            <radialGradient id="scale-g">
              <stop offset="0" stopColor="var(--cyan)" />
              <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            id="scale-base"
            ref={baseRef}
            fill="none"
            stroke="url(#scale-rb)"
            strokeWidth="38"
            strokeLinejoin="round"
          />
          <path
            id="scale-lit"
            ref={litRef}
            fill="none"
            stroke="url(#scale-rl)"
            strokeWidth="38"
            strokeLinejoin="round"
            mask="url(#scale-m)"
          />
          <g id="scale-nodes" ref={nodesRef}></g>
          <circle id="scale-orb" ref={orbRef} r="26" fill="url(#scale-g)" />
        </svg>

        <section className="scale-row a">
          <div className="scale-n" data-c="13">
            <span className="scale-val">۱۳</span>
            <i>+</i>
            <small>سال</small>
          </div>
          <p className="scale-l">سابقه</p>
        </section>

        <section className="scale-row b">
          <div className="scale-n" data-c="3">
            <span className="scale-val">۳</span>
            <i>+</i>
            <small>میلیون</small>
          </div>
          <p className="scale-l">داده‌های روزانه</p>
        </section>

        <section className="scale-row a">
          <div className="scale-n" data-c="99.9" data-decimals="1">
            <bdi dir="ltr">
              <span className="scale-val">۹۹٫۹</span>
              <i>%</i>
            </bdi>
          </div>
          <p className="scale-l">آپتایم سرور</p>
        </section>

        <section className="scale-row b">
          <div className="scale-n" data-c="31">
            <span className="scale-val">۳۱</span>
            <small>استان</small>
          </div>
          <p className="scale-l">پوشش کشوری</p>
        </section>
      </main>

      <footer></footer>
    </section>
  );
};
