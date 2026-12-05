import * as React from "react";
import * as JSXRuntime from "react/jsx-runtime";
import { createRoot } from "react-dom/client";
const PORTRAIT = "./assets/portrait.jpg";
var r = React,
  i = new (class {
    ctx = null;
    master = null;
    ambient = null;
    enabled = !1;
    listeners = new Set();
    lastHover = 0;
    init() {
      if (this.ctx || typeof window > `u`) return;
      let e = window.AudioContext || window.webkitAudioContext;
      ((this.ctx = new e()),
        (this.master = this.ctx.createGain()),
        (this.master.gain.value = 0.5),
        this.master.connect(this.ctx.destination));
    }
    subscribe(e) {
      return (
        this.listeners.add(e),
        () => {
          this.listeners.delete(e);
        }
      );
    }
    setEnabled(e) {
      return;
      (this.init(),
        (this.enabled = e),
        e ? (this.ctx?.resume(), this.startAmbient()) : this.stopAmbient(),
        this.listeners.forEach((t) => t(e)));
    }
    toggle() {
      this.setEnabled(!this.enabled);
    }
    tone(e, t, n = `sine`, r = 0.15, i, a = 0) {
      return;
      let o = this.ctx.currentTime + a,
        s = this.ctx.createOscillator(),
        c = this.ctx.createGain();
      ((s.type = n),
        s.frequency.setValueAtTime(e, o),
        i && s.frequency.exponentialRampToValueAtTime(i, o + t),
        c.gain.setValueAtTime(1e-4, o),
        c.gain.exponentialRampToValueAtTime(r, o + 0.008),
        c.gain.exponentialRampToValueAtTime(1e-4, o + t),
        s.connect(c).connect(this.master),
        s.start(o),
        s.stop(o + t + 0.05));
    }
    noise(e, t = 0.2, n = 2e3, r = `bandpass`, i = 0, a) {
      return;
      let o = this.ctx.currentTime + i,
        s = Math.floor(this.ctx.sampleRate * e),
        c = this.ctx.createBuffer(1, s, this.ctx.sampleRate),
        l = c.getChannelData(0);
      for (let e = 0; e < s; e++) l[e] = Math.random() * 2 - 1;
      let u = this.ctx.createBufferSource();
      u.buffer = c;
      let d = this.ctx.createBiquadFilter();
      ((d.type = r),
        d.frequency.setValueAtTime(n, o),
        (d.Q.value = 1.2),
        a && d.frequency.exponentialRampToValueAtTime(a, o + e));
      let f = this.ctx.createGain();
      (f.gain.setValueAtTime(1e-4, o),
        f.gain.exponentialRampToValueAtTime(t, o + 0.01),
        f.gain.exponentialRampToValueAtTime(1e-4, o + e),
        u.connect(d).connect(f).connect(this.master),
        u.start(o));
    }
    hover() {
      let e = performance.now();
      e - this.lastHover < 60 ||
        ((this.lastHover = e), this.tone(1800, 0.05, `sine`, 0.04));
    }
    click() {
      (this.tone(900, 0.08, `triangle`, 0.1, 500),
        this.noise(0.03, 0.08, 4e3, `highpass`));
    }
    shutter() {
      (this.noise(0.04, 0.35, 3e3, `highpass`),
        this.tone(160, 0.08, `square`, 0.05, 70),
        this.noise(0.06, 0.25, 2200, `bandpass`, 0.09),
        this.tone(120, 0.06, `square`, 0.04, 60, 0.09));
    }
    whoosh() {
      this.noise(0.6, 0.12, 300, `bandpass`, 0, 3500);
    }
    tick() {
      this.tone(2600, 0.02, `square`, 0.025);
    }
    chime() {
      [523.25, 659.25, 783.99, 1046.5].forEach((e, t) =>
        this.tone(e, 1.1, `sine`, 0.07, void 0, t * 0.08),
      );
    }
    boot() {
      (this.tone(80, 1.2, `sawtooth`, 0.06, 220),
        this.whoosh(),
        setTimeout(() => this.chime(), 500));
    }
    startAmbient() {
      if (!this.ctx || !this.master || this.ambient) return;
      let e = this.ctx,
        t = e.createGain();
      (t.gain.setValueAtTime(1e-4, e.currentTime),
        t.gain.exponentialRampToValueAtTime(0.05, e.currentTime + 3));
      let n = e.createBiquadFilter();
      ((n.type = `lowpass`), (n.frequency.value = 700));
      let r = e.createOscillator(),
        i = e.createGain();
      ((r.frequency.value = 0.07),
        (i.gain.value = 350),
        r.connect(i).connect(n.frequency),
        r.start());
      let a = [110, 164.81, 220.5, 277.18].map((t, r) => {
        let i = e.createOscillator();
        return (
          (i.type = r % 2 ? `triangle` : `sine`),
          (i.frequency.value = t),
          (i.detune.value = (r - 1.5) * 6),
          i.connect(n),
          i.start(),
          i
        );
      });
      (n.connect(t).connect(this.master),
        (this.ambient = {
          stop: () => {
            let n = e.currentTime;
            (t.gain.cancelScheduledValues(n),
              t.gain.setValueAtTime(t.gain.value, n),
              t.gain.exponentialRampToValueAtTime(1e-4, n + 0.8),
              setTimeout(() => {
                (a.forEach((e) => e.stop()), r.stop());
              }, 900));
          },
        }));
    }
    stopAmbient() {
      (this.ambient?.stop(), (this.ambient = null));
    }
  })(),
  a = JSXRuntime;
function o() {
  let [e, t] = (0, r.useState)(!1);
  return ((0, r.useEffect)(() => i.subscribe(t), []), e);
}
function s({ children: e, className: t = ``, delay: n = 0, as: i = `div` }) {
  let o = (0, r.useRef)(null);
  return (
    (0, r.useEffect)(() => {
      let e = o.current;
      if (!e) return;
      let t = new IntersectionObserver(
        ([n]) => {
          n?.isIntersecting && (e.classList.add(`in`), t.disconnect());
        },
        { threshold: 0.15 },
      );
      return (t.observe(e), () => t.disconnect());
    }, []),
    (0, a.jsx)(i, {
      ref: o,
      className: `reveal ${t}`,
      style: { transitionDelay: `${n}ms` },
      children: e,
    })
  );
}
function c({ lines: e, className: t = ``, stagger: n = 110 }) {
  let i = (0, r.useRef)(null);
  return (
    (0, r.useEffect)(() => {
      let e = i.current;
      if (!e) return;
      let t = new IntersectionObserver(
        ([n]) => {
          n?.isIntersecting && (e.classList.add(`in`), t.disconnect());
        },
        { threshold: 0.2 },
      );
      return (t.observe(e), () => t.disconnect());
    }, []),
    (0, a.jsx)(`span`, {
      ref: i,
      className: t,
      children: e.map((e, t) =>
        (0, a.jsx)(
          `span`,
          {
            className: `line-mask block`,
            children: (0, a.jsx)(`span`, {
              style: { transitionDelay: `${t * n}ms` },
              children: e,
            }),
          },
          t,
        ),
      ),
    })
  );
}
function l({ children: e, strength: t = 0.35, className: n = `` }) {
  let o = (0, r.useRef)(null);
  return (0, a.jsx)(`div`, {
    ref: o,
    className: `inline-block transition-transform duration-300 ease-out ${n}`,
    onMouseMove: (e) => {
      let n = o.current;
      if (!n) return;
      let r = n.getBoundingClientRect();
      n.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * t}px, ${(e.clientY - r.top - r.height / 2) * t}px)`;
    },
    onMouseEnter: () => i.hover(),
    onMouseLeave: () => {
      o.current && (o.current.style.transform = ``);
    },
    children: e,
  });
}
function u({ children: e, className: t = ``, max: n = 10, style: o }) {
  let s = (0, r.useRef)(null);
  return (0, a.jsx)(`div`, {
    ref: s,
    style: {
      transformStyle: `preserve-3d`,
      transition: `transform .5s cubic-bezier(.2,.7,.1,1)`,
      ...o,
    },
    className: t,
    onMouseMove: (e) => {
      let t = s.current;
      if (!t) return;
      let r = t.getBoundingClientRect(),
        i = (e.clientX - r.left) / r.width,
        a = (e.clientY - r.top) / r.height;
      ((t.style.transform = `perspective(900px) rotateX(${(0.5 - a) * n}deg) rotateY(${(i - 0.5) * n}deg) scale(1.02)`),
        t.style.setProperty(`--mx`, `${i * 100}%`),
        t.style.setProperty(`--my`, `${a * 100}%`));
    },
    onMouseEnter: () => i.hover(),
    onMouseLeave: () => {
      s.current && (s.current.style.transform = ``);
    },
    children: e,
  });
}
function d() {
  let e = (0, r.useRef)(null),
    t = (0, r.useRef)(null),
    [n, i] = (0, r.useState)(``),
    [o, s] = (0, r.useState)(!1);
  return (
    (0, r.useEffect)(() => {
      if (!window.matchMedia(`(pointer: fine)`).matches) return;
      document.body.classList.add(`has-cursor`);
      let n = innerWidth / 2,
        r = innerHeight / 2,
        a = n,
        o = r,
        c = 0,
        l = (e) => {
          ((n = e.clientX), (r = e.clientY));
          let t = e.target.closest(`a,button,[data-cursor]`);
          (s(!!t), i(t?.dataset.cursor ?? ``));
        },
        u = () => {
          ((a += (n - a) * 0.16),
            (o += (r - o) * 0.16),
            e.current &&
              (e.current.style.transform = `translate(${n}px,${r}px)`),
            t.current &&
              (t.current.style.transform = `translate(${a}px,${o}px)`),
            (c = requestAnimationFrame(u)));
        };
      return (
        addEventListener(`mousemove`, l),
        u(),
        () => {
          (removeEventListener(`mousemove`, l),
            cancelAnimationFrame(c),
            document.body.classList.remove(`has-cursor`));
        }
      );
    }, []),
    (0, a.jsxs)(a.Fragment, {
      children: [
        (0, a.jsx)(`div`, {
          ref: e,
          className: `pointer-events-none fixed left-0 top-0 z-[100] hidden md:block`,
          children: (0, a.jsx)(`div`, {
            className: `-translate-x-1/2 -translate-y-1/2 size-1.5 rounded-full bg-primary`,
          }),
        }),
        (0, a.jsx)(`div`, {
          ref: t,
          className: `pointer-events-none fixed left-0 top-0 z-[100] hidden md:block`,
          children: (0, a.jsxs)(`div`, {
            className: `-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border border-primary/70 transition-all duration-300 ${o ? (n ? `size-24 bg-primary text-primary-foreground` : `size-14 bg-primary/10`) : `size-9`}`,
            children: [
              !n &&
                (0, a.jsx)(`span`, {
                  className: `absolute inset-0 rounded-full border border-dashed border-primary/30 spin-slow`,
                }),
              n &&
                (0, a.jsx)(`span`, {
                  className: `font-mono text-[10px] uppercase tracking-widest`,
                  children: n,
                }),
            ],
          }),
        }),
      ],
    })
  );
}
function f() {
  let e = (0, r.useRef)(null);
  return (
    (0, r.useEffect)(() => {
      let t = () => {
        let t =
          scrollY / (document.documentElement.scrollHeight - innerHeight || 1);
        e.current && (e.current.style.transform = `scaleX(${t})`);
      };
      return (
        addEventListener(`scroll`, t, { passive: !0 }),
        t(),
        () => removeEventListener(`scroll`, t)
      );
    }, []),
    (0, a.jsx)(`div`, {
      ref: e,
      className: `fixed left-0 top-0 z-[95] h-[2px] w-full origin-left bg-gold`,
      style: { transform: `scaleX(0)` },
    })
  );
}
function p({ className: e = `` }) {
  let [t, n] = (0, r.useState)(`00:00:00:00`);
  return (
    (0, r.useEffect)(() => {
      let e = performance.now(),
        t = 0,
        r = () => {
          let i = (performance.now() - e) / 1e3,
            a = Math.floor((i % 1) * 24),
            o = (e) => String(e).padStart(2, `0`);
          (n(
            `${o(Math.floor(i / 3600))}:${o(Math.floor(i / 60) % 60)}:${o(Math.floor(i) % 60)}:${o(a)}`,
          ),
            (t = requestAnimationFrame(r)));
        };
      return (r(), () => cancelAnimationFrame(t));
    }, []),
    (0, a.jsx)(`span`, { className: `tabular-nums ${e}`, children: t })
  );
}
function m({ to: e, suffix: t = `` }) {
  let n = (0, r.useRef)(null),
    [i, o] = (0, r.useState)(0);
  return (
    (0, r.useEffect)(() => {
      let t = n.current;
      if (!t) return;
      let r = new IntersectionObserver(([t]) => {
        if (!t?.isIntersecting) return;
        r.disconnect();
        let n = performance.now(),
          i = () => {
            let t = Math.min(1, (performance.now() - n) / 1600);
            (o(Math.round(e * (1 - (1 - t) ** 3))),
              t < 1 && requestAnimationFrame(i));
          };
        i();
      });
      return (r.observe(t), () => r.disconnect());
    }, [e]),
    (0, a.jsxs)(`span`, { ref: n, children: [i, t] })
  );
}
function h({ text: e, className: t = `` }) {
  let [n, o] = (0, r.useState)(e);
  return (0, a.jsx)(`span`, {
    className: t,
    onMouseEnter: () => {
      let t = 0,
        n = setInterval(() => {
          (o(
            e
              .split(``)
              .map((e, n) =>
                n < t
                  ? e
                  : e === ` `
                    ? ` `
                    : `!<>-_\\/[]{}—=+*^?#ABCDEFGHJKLMNOPQRSTUVWXYZ`[
                        Math.floor(Math.random() * 43)
                      ],
              )
              .join(``),
          ),
            (t += 0.5),
            t > e.length && (clearInterval(n), o(e)));
        }, 28);
      i.tick();
    },
    children: n,
  });
}
var g = PORTRAIT,
  _ = `ganadenjohncrisly@gmail.com`;
function v({ onEnter: e }) {
  let [t, n] = (0, r.useState)(0),
    [o, s] = (0, r.useState)(!1),
    c = [
      `CALIBRATING LENS · 24MM`,
      `SETTING WHITE BALANCE · 5600K`,
      `SYNCING VISUALS`,
      `FOCUS LOCKED`,
    ];
  (0, r.useEffect)(() => {
    let e = 0,
      t = setInterval(() => {
        ((e = Math.min(100, e + Math.random() * 7 + 1)),
          n(Math.floor(e)),
          e >= 100 && clearInterval(t));
      }, 70);
    return () => clearInterval(t);
  }, []);
  let l = t >= 100,
    u = (t) => {
      !l ||
        o ||
        (t && (i.setEnabled(!0), i.shutter(), setTimeout(() => i.boot(), 250)),
        s(!0),
        setTimeout(e, 900));
    },
    d = 2 * Math.PI * 120;
  return (0, a.jsxs)(`div`, {
    className: `fixed inset-0 z-[200] flex items-center justify-center bg-background scanlines ${o ? `shutter-out` : ``}`,
    children: [
      (0, a.jsx)(`div`, {
        className: `absolute left-1/2 top-1/2 size-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 aurora`,
      }),
      (0, a.jsx)(y, {}),
      (0, a.jsxs)(`div`, {
        className: `absolute left-6 top-6 flex items-center gap-2 font-mono text-[11px] tracking-widest md:left-16 md:top-16`,
        children: [
          (0, a.jsx)(`span`, { className: `size-2 rounded-full bg-rec blink` }),
          ` REC`,
        ],
      }),
      (0, a.jsx)(`div`, {
        className: `absolute right-6 top-6 font-mono text-[11px] tracking-widest text-muted-foreground md:right-16 md:top-16`,
        children: `ISO 400 · f/1.8`,
      }),
      (0, a.jsx)(`div`, {
        className: `absolute bottom-6 left-6 font-mono text-[11px] tracking-widest text-muted-foreground md:bottom-16 md:left-16`,
        children: (0, a.jsx)(p, {}),
      }),
      (0, a.jsx)(`div`, {
        className: `absolute bottom-6 right-6 font-mono text-[11px] tracking-widest text-muted-foreground md:bottom-16 md:right-16`,
        children: `4K · 24FPS`,
      }),
      (0, a.jsxs)(`div`, {
        className: `relative flex flex-col items-center`,
        children: [
          (0, a.jsxs)(`button`, {
            onClick: () => u(!1),
            className: `group relative size-64 md:size-72`,
            "aria-label": `Enter`,
            children: [
              (0, a.jsxs)(`svg`, {
                viewBox: `0 0 280 280`,
                className: `absolute inset-0 size-full -rotate-90`,
                children: [
                  (0, a.jsx)(`circle`, {
                    cx: `140`,
                    cy: `140`,
                    r: `120`,
                    fill: `none`,
                    stroke: `currentColor`,
                    className: `text-border`,
                    strokeWidth: `2`,
                  }),
                  (0, a.jsx)(`circle`, {
                    cx: `140`,
                    cy: `140`,
                    r: `120`,
                    fill: `none`,
                    stroke: `url(#g)`,
                    strokeWidth: `3`,
                    strokeLinecap: `round`,
                    strokeDasharray: d,
                    strokeDashoffset: d * (1 - t / 100),
                    style: { transition: `stroke-dashoffset .2s` },
                  }),
                  (0, a.jsx)(`circle`, {
                    cx: `140`,
                    cy: `140`,
                    r: `100`,
                    fill: `none`,
                    stroke: `currentColor`,
                    className: `text-primary/30 origin-center spin-slow`,
                    strokeDasharray: `2 8`,
                  }),
                  (0, a.jsx)(`defs`, {
                    children: (0, a.jsxs)(`linearGradient`, {
                      id: `g`,
                      children: [
                        (0, a.jsx)(`stop`, {
                          offset: `0`,
                          stopColor: `oklch(0.86 0.15 85)`,
                        }),
                        (0, a.jsx)(`stop`, {
                          offset: `1`,
                          stopColor: `oklch(0.66 0.19 40)`,
                        }),
                      ],
                    }),
                  }),
                ],
              }),
              (0, a.jsx)(`div`, {
                className: `absolute inset-0 flex flex-col items-center justify-center`,
                children: l
                  ? (0, a.jsxs)(a.Fragment, {
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `font-display text-2xl font-bold tracking-tight transition-transform group-hover:scale-110`,
                          children: `◉ Enter`,
                        }),
                        (0, a.jsx)(`span`, {
                          className: `eyebrow mt-2`,
                          children: `tap to roll`,
                        }),
                      ],
                    })
                  : (0, a.jsxs)(a.Fragment, {
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `font-display text-7xl font-extrabold text-gold tabular-nums`,
                          children: t,
                        }),
                        (0, a.jsx)(`span`, {
                          className: `eyebrow mt-1`,
                          children: `percent`,
                        }),
                      ],
                    }),
              }),
              l &&
                (0, a.jsx)(`span`, {
                  className: `absolute inset-0 rounded-full glow-gold animate-pulse`,
                }),
            ],
          }),
          (0, a.jsxs)(`p`, {
            className: `mt-10 font-mono text-[11px] tracking-[0.35em] text-primary`,
            children: [
              c[Math.min(3, Math.floor(t / 26))],
              (0, a.jsx)(`span`, { className: `blink`, children: `_` }),
            ],
          }),
        ],
      }),
    ],
  });
}
function y() {
  let e = `absolute size-8 border-primary md:size-10`;
  return (0, a.jsxs)(a.Fragment, {
    children: [
      (0, a.jsx)(`span`, {
        className: `${e} left-3 top-3 border-l-2 border-t-2 md:left-10 md:top-10`,
      }),
      (0, a.jsx)(`span`, {
        className: `${e} right-3 top-3 border-r-2 border-t-2 md:right-10 md:top-10`,
      }),
      (0, a.jsx)(`span`, {
        className: `${e} bottom-3 left-3 border-b-2 border-l-2 md:bottom-10 md:left-10`,
      }),
      (0, a.jsx)(`span`, {
        className: `${e} bottom-3 right-3 border-b-2 border-r-2 md:bottom-10 md:right-10`,
      }),
    ],
  });
}
var b = [
  [`01`, `About`, `#about`],
  [`02`, `Tools`, `#tools`],
  [`03`, `Work`, `#work`],
  [`04`, `Journey`, `#journey`],
  [`05`, `Contact`, `#contact`],
];
function x() {
  let e = o();
  return (0, a.jsxs)(`button`, {
    onClick: () => {
      (i.toggle(), setTimeout(() => i.click(), 30));
    },
    "data-cursor": e ? `mute` : `sound`,
    "aria-label": `Toggle sound`,
    className: `glass flex h-11 items-center gap-2 rounded-full px-4 font-mono text-[10px] uppercase tracking-widest`,
    children: [
      (0, a.jsx)(`span`, {
        className: `flex h-4 items-end gap-[2px]`,
        children: [0, 1, 2, 3].map((t) =>
          (0, a.jsx)(
            `span`,
            {
              className: `w-[2px] rounded-full bg-primary`,
              style: {
                height: e ? void 0 : 3,
                animation: e
                  ? `eq ${0.5 + t * 0.15}s ease-in-out ${t * 0.1}s infinite alternate`
                  : `none`,
              },
            },
            t,
          ),
        ),
      }),
      e ? `On` : `Off`,
      (0, a.jsx)(`style`, {
        children: `@keyframes eq{from{height:3px}to{height:16px}}`,
      }),
    ],
  });
}
function S() {
  let [e, t] = (0, r.useState)(``),
    [n, o] = (0, r.useState)(!1);
  return (
    (0, r.useEffect)(() => {
      let e = new IntersectionObserver(
        (e) => e.forEach((e) => e.isIntersecting && t(`#` + e.target.id)),
        { rootMargin: `-45% 0px -50% 0px` },
      );
      return (
        b.forEach(([, , t]) => {
          let n = document.querySelector(t);
          n && e.observe(n);
        }),
        () => e.disconnect()
      );
    }, []),
    (0, a.jsxs)(`header`, {
      className: `fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-4 py-4 md:px-8`,
      children: [
        (0, a.jsxs)(`a`, {
          href: `#top`,
          onClick: () => i.click(),
          className: `glass flex h-11 items-center gap-2 rounded-full px-4 font-display text-sm font-bold`,
          "data-cursor": `top`,
          children: [
            (0, a.jsx)(`span`, {
              className: `size-2 rounded-full bg-rec blink`,
            }),
            ` JAYCEE`,
            (0, a.jsx)(`span`, { className: `text-primary`, children: `.` }),
          ],
        }),
        (0, a.jsx)(`nav`, {
          className: `glass hidden items-center gap-1 rounded-full p-1 md:flex`,
          children: b.map(([t, n, r]) =>
            (0, a.jsxs)(
              `a`,
              {
                href: r,
                onMouseEnter: () => i.hover(),
                onClick: () => i.click(),
                className: `relative rounded-full px-4 py-2 text-xs font-semibold transition-colors ${e === r ? `bg-primary text-primary-foreground` : `text-muted-foreground hover:text-foreground`}`,
                children: [
                  (0, a.jsx)(`span`, {
                    className: `mr-1 font-mono text-[9px] opacity-60`,
                    children: t,
                  }),
                  n,
                ],
              },
              r,
            ),
          ),
        }),
        (0, a.jsxs)(`div`, {
          className: `flex items-center gap-2`,
          children: [
            (0, a.jsx)(`button`, {
              className: `glass flex size-11 items-center justify-center rounded-full md:hidden`,
              "aria-label": `Menu`,
              onClick: () => {
                (o(!n), i.whoosh());
              },
              children: (0, a.jsxs)(`span`, {
                className: `relative block h-3 w-5`,
                children: [
                  (0, a.jsx)(`span`, {
                    className: `absolute left-0 h-[2px] w-5 bg-foreground transition-all ${n ? `top-1.5 rotate-45` : `top-0`}`,
                  }),
                  (0, a.jsx)(`span`, {
                    className: `absolute left-0 h-[2px] w-5 bg-foreground transition-all ${n ? `top-1.5 -rotate-45` : `top-3`}`,
                  }),
                ],
              }),
            }),
          ],
        }),
        (0, a.jsx)(`div`, {
          className: `fixed inset-0 -z-10 flex flex-col justify-center gap-2 bg-background/95 px-8 backdrop-blur-xl transition-all duration-500 md:hidden ${n ? `opacity-100` : `pointer-events-none opacity-0`}`,
          children: b.map(([e, t, r], s) =>
            (0, a.jsxs)(
              `a`,
              {
                href: r,
                onClick: () => {
                  (o(!1), i.click());
                },
                className: `flex items-baseline gap-4 border-b border-line py-4 transition-all duration-500`,
                style: {
                  transform: n ? `none` : `translateY(30px)`,
                  opacity: +!!n,
                  transitionDelay: `${s * 60}ms`,
                },
                children: [
                  (0, a.jsx)(`span`, {
                    className: `font-mono text-xs text-primary`,
                    children: e,
                  }),
                  (0, a.jsx)(`span`, {
                    className: `font-display text-4xl font-bold`,
                    children: t,
                  }),
                ],
              },
              r,
            ),
          ),
        }),
      ],
    })
  );
}
function C() {
  let e = (0, r.useRef)(null),
    [t, n] = (0, r.useState)({ x: 0, y: 0 }),
    [o, u] = (0, r.useState)(0);
  return (
    (0, r.useEffect)(() => {
      let e = () => u(scrollY);
      return (
        addEventListener(`scroll`, e, { passive: !0 }),
        () => removeEventListener(`scroll`, e)
      );
    }, []),
    (0, a.jsxs)(`section`, {
      id: `top`,
      ref: e,
      onMouseMove: (e) =>
        n({
          x: e.clientX / innerWidth - 0.5,
          y: e.clientY / innerHeight - 0.5,
        }),
      className: `relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-10 pt-28 md:px-10 md:pb-14`,
      children: [
        (0, a.jsx)(`div`, {
          className: `pointer-events-none absolute -left-40 top-10 size-[60vmax] rounded-full bg-primary/15 aurora`,
        }),
        (0, a.jsx)(`div`, {
          className: `pointer-events-none absolute -right-40 bottom-0 size-[50vmax] rounded-full bg-ember/15 aurora`,
          style: { animationDelay: `-8s` },
        }),
        (0, a.jsx)(`div`, {
          className: `pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/10 to-transparent sweep`,
        }),
        (0, a.jsx)(`div`, {
          className: `pointer-events-none absolute right-[6%] top-[16%] w-[42vw] max-w-[340px] md:right-[10%] md:top-[14%]`,
          style: {
            transform: `translate(${t.x * -30}px, ${t.y * -30 + o * 0.25}px) rotate(${4 + t.x * 4}deg)`,
          },
          children: (0, a.jsxs)(`div`, {
            className: `floaty relative overflow-hidden rounded-2xl border border-border shadow-2xl`,
            children: [
              (0, a.jsx)(`img`, {
                src: g,
                alt: `Jaycee portrait`,
                className: `aspect-[3/4] w-full object-cover grayscale-[30%] sepia-[20%]`,
              }),
              (0, a.jsx)(`div`, {
                className: `absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent`,
              }),
              (0, a.jsxs)(`div`, {
                className: `absolute left-3 top-3 flex items-center gap-1.5 font-mono text-[9px] tracking-widest`,
                children: [
                  (0, a.jsx)(`span`, {
                    className: `size-1.5 rounded-full bg-rec blink`,
                  }),
                  `REC`,
                ],
              }),
              (0, a.jsx)(`div`, {
                className: `absolute bottom-3 left-3 font-mono text-[9px] tracking-widest text-primary`,
                children: (0, a.jsx)(p, {}),
              }),
              (0, a.jsx)(`div`, {
                className: `absolute inset-6 border border-foreground/20`,
              }),
              (0, a.jsxs)(`div`, {
                className: `absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2`,
                children: [
                  (0, a.jsx)(`span`, {
                    className: `absolute left-1/2 top-0 h-full w-px bg-foreground/50`,
                  }),
                  (0, a.jsx)(`span`, {
                    className: `absolute left-0 top-1/2 h-px w-full bg-foreground/50`,
                  }),
                ],
              }),
            ],
          }),
        }),
        (0, a.jsxs)(`div`, {
          className: `relative z-10`,
          style: {
            transform: `translateY(${o * -0.15}px)`,
            opacity: Math.max(0, 1 - o / 700),
          },
          children: [
            (0, a.jsx)(s, {
              children: (0, a.jsxs)(`p`, {
                className: `eyebrow mb-6 flex items-center gap-3`,
                children: [
                  (0, a.jsx)(`span`, { className: `h-px w-10 bg-primary` }),
                  ` Creative · Philippines · Est. 2026`,
                ],
              }),
            }),
            (0, a.jsx)(`h1`, {
              className: `font-display font-extrabold leading-[0.82] tracking-[-0.04em]`,
              children: (0, a.jsx)(c, {
                className: `block`,
                lines: [
                  (0, a.jsx)(
                    `span`,
                    {
                      className: `text-[15.5vw] md:text-[12vw]`,
                      children: `Frame`,
                    },
                    `a`,
                  ),
                  (0, a.jsxs)(
                    `span`,
                    {
                      className: `flex items-baseline gap-[2vw] text-[15.5vw] md:text-[12vw]`,
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `font-serif font-normal italic text-gold`,
                          children: `by`,
                        }),
                        (0, a.jsx)(`span`, {
                          className: `text-outline`,
                          children: `frame`,
                        }),
                      ],
                    },
                    `b`,
                  ),
                ],
              }),
            }),
            (0, a.jsxs)(`div`, {
              className: `mt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end`,
              children: [
                (0, a.jsx)(s, {
                  delay: 300,
                  children: (0, a.jsxs)(`p`, {
                    className: `max-w-md text-base text-muted-foreground md:text-lg`,
                    children: [
                      `I'm `,
                      (0, a.jsx)(`span`, {
                        className: `text-foreground`,
                        children: `Jaycee`,
                      }),
                      ` — a visual explorer working across `,
                      (0, a.jsx)(`span`, {
                        className: `font-serif text-xl italic text-primary`,
                        children: `design, video & photography`,
                      }),
                      `. Turning ideas into frames that feel intentional.`,
                    ],
                  }),
                }),
                (0, a.jsxs)(s, {
                  delay: 450,
                  className: `flex items-center gap-4`,
                  children: [
                    (0, a.jsx)(l, {
                      children: (0, a.jsxs)(`a`, {
                        href: `#work`,
                        onClick: () => i.click(),
                        "data-cursor": `view`,
                        className: `group flex h-14 items-center gap-3 rounded-full bg-gold px-7 font-semibold text-primary-foreground glow-gold`,
                        children: [
                          `See the work `,
                          (0, a.jsx)(`span`, {
                            className: `transition-transform group-hover:translate-x-1`,
                            children: `→`,
                          }),
                        ],
                      }),
                    }),
                    (0, a.jsx)(`a`, {
                      href: `#about`,
                      className: `flex size-14 items-center justify-center rounded-full border border-border`,
                      "aria-label": `Scroll down`,
                      children: (0, a.jsx)(`span`, {
                        className: `animate-bounce`,
                        children: `↓`,
                      }),
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        (0, a.jsxs)(`div`, {
          className: `relative z-10 mt-10 flex justify-between border-t border-line pt-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground`,
          children: [
            (0, a.jsx)(`span`, { children: `JC—001` }),
            (0, a.jsx)(`span`, {
              className: `hidden md:inline`,
              children: `Scroll to roll film`,
            }),
            (0, a.jsx)(p, { className: `text-primary` }),
          ],
        }),
      ],
    })
  );
}
function w() {
  let e = [
      `Design`,
      `Video Editing`,
      `Photography`,
      `Videography`,
      `Visual Direction`,
    ],
    t = [
      `Always learning`,
      `Visual thinker`,
      `Stay curious`,
      `Form follows feeling`,
    ],
    n = (e, t, n = !1) =>
      (0, a.jsx)(`div`, {
        className: `flex overflow-hidden whitespace-nowrap py-4 ${t}`,
        children: (0, a.jsx)(`div`, {
          className: `flex shrink-0 ${n ? `marquee-rev` : `marquee`}`,
          children: [...e, ...e, ...e, ...e].map((e, t) =>
            (0, a.jsxs)(
              `span`,
              {
                className: `mx-6 flex items-center gap-6`,
                children: [
                  e,
                  (0, a.jsx)(`span`, {
                    className: `text-primary`,
                    children: `✦`,
                  }),
                ],
              },
              t,
            ),
          ),
        }),
      });
  return (0, a.jsxs)(`div`, {
    className: `relative my-10 -rotate-2 select-none`,
    children: [
      n(
        e,
        `bg-gold font-display text-3xl font-bold text-primary-foreground md:text-5xl`,
      ),
      n(
        t,
        `border-y border-line bg-card font-serif text-2xl italic text-muted-foreground md:text-4xl`,
        !0,
      ),
    ],
  });
}
function T({ n: e, label: t, lines: n }) {
  return (0, a.jsxs)(`div`, {
    className: `mb-14 md:mb-20`,
    children: [
      (0, a.jsx)(s, {
        children: (0, a.jsxs)(`p`, {
          className: `eyebrow mb-5 flex items-center gap-3`,
          children: [
            (0, a.jsx)(`span`, {
              className: `font-display text-primary`,
              children: e,
            }),
            (0, a.jsx)(`span`, { className: `h-px w-8 bg-border` }),
            t,
          ],
        }),
      }),
      (0, a.jsx)(`h2`, {
        className: `font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl`,
        children: (0, a.jsx)(c, { lines: n }),
      }),
    ],
  });
}
function E() {
  return (0, a.jsxs)(`section`, {
    id: `about`,
    className: `relative px-5 py-24 md:px-10 md:py-36`,
    children: [
      (0, a.jsx)(T, {
        n: `01`,
        label: `About`,
        lines: [
          `The person`,
          (0, a.jsxs)(
            `span`,
            {
              children: [
                `behind the `,
                (0, a.jsx)(`span`, {
                  className: `font-serif font-normal italic text-gold`,
                  children: `pixels.`,
                }),
              ],
            },
            `b`,
          ),
        ],
      }),
      (0, a.jsxs)(`div`, {
        className: `grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-20`,
        children: [
          (0, a.jsx)(s, {
            children: (0, a.jsxs)(u, {
              className: `group relative`,
              max: 8,
              children: [
                (0, a.jsxs)(`div`, {
                  className: `relative overflow-hidden rounded-3xl border border-border`,
                  children: [
                    (0, a.jsx)(`img`, {
                      src: g,
                      alt: `Jaycee`,
                      loading: `lazy`,
                      className: `aspect-[4/5] w-full object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0`,
                    }),
                    (0, a.jsx)(`div`, {
                      className: `pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100`,
                      style: {
                        background: `radial-gradient(circle at var(--mx) var(--my), oklch(0.8 0.16 72 / 0.35), transparent 40%)`,
                      },
                    }),
                    (0, a.jsxs)(`div`, {
                      className: `absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full glass px-4 py-2 font-mono text-[10px] uppercase tracking-widest`,
                      children: [
                        (0, a.jsx)(`span`, { children: `Hover me ✦` }),
                        (0, a.jsx)(`span`, {
                          className: `text-primary`,
                          children: `f/1.8 · 1/250`,
                        }),
                      ],
                    }),
                  ],
                }),
                (0, a.jsxs)(`div`, {
                  className: `absolute -right-4 -top-4 flex size-24 items-center justify-center md:-right-8 md:-top-8 md:size-28`,
                  children: [
                    (0, a.jsxs)(`svg`, {
                      viewBox: `0 0 100 100`,
                      className: `absolute inset-0 spin-slow`,
                      children: [
                        (0, a.jsx)(`defs`, {
                          children: (0, a.jsx)(`path`, {
                            id: `c`,
                            d: `M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0`,
                          }),
                        }),
                        (0, a.jsx)(`text`, {
                          className: `fill-primary font-mono text-[9px] uppercase tracking-[0.3em]`,
                          children: (0, a.jsx)(`textPath`, {
                            href: `#c`,
                            children: `· visual thinker · stay curious `,
                          }),
                        }),
                      ],
                    }),
                    (0, a.jsx)(`span`, {
                      className: `text-2xl text-primary`,
                      children: `✦`,
                    }),
                  ],
                }),
              ],
            }),
          }),
          (0, a.jsxs)(`div`, {
            className: `flex flex-col justify-center`,
            children: [
              (0, a.jsx)(s, {
                children: (0, a.jsxs)(`blockquote`, {
                  className: `font-serif text-4xl italic leading-tight md:text-6xl`,
                  children: [
                    `"Every idea deserves a `,
                    (0, a.jsx)(`span`, {
                      className: `text-gold`,
                      children: `visual voice.`,
                    }),
                    `"`,
                  ],
                }),
              }),
              (0, a.jsx)(s, {
                delay: 150,
                children: (0, a.jsx)(`p`, {
                  className: `mt-8 max-w-lg text-lg leading-relaxed text-muted-foreground`,
                  children: `I explore creativity through digital tools, visuals, and technology. Still learning, experimenting, and discovering my own style — one project at a time. The goal isn't to be perfect. It's to keep improving and make work that feels intentional.`,
                }),
              }),
              (0, a.jsxs)(s, {
                delay: 250,
                className: `mt-10 grid grid-cols-2 gap-4`,
                children: [
                  (0, a.jsxs)(`div`, {
                    className: `rounded-2xl border border-border bg-card p-6`,
                    children: [
                      (0, a.jsx)(`div`, {
                        className: `font-display text-5xl font-bold text-gold`,
                        children: (0, a.jsx)(m, { to: 6, suffix: `+` }),
                      }),
                      (0, a.jsx)(`div`, {
                        className: `eyebrow mt-2`,
                        children: `Creative skills`,
                      }),
                    ],
                  }),
                  (0, a.jsxs)(`div`, {
                    className: `rounded-2xl border border-border bg-card p-6`,
                    children: [
                      (0, a.jsx)(`div`, {
                        className: `font-display text-5xl font-bold text-gold`,
                        children: (0, a.jsx)(m, { to: 100, suffix: `%` }),
                      }),
                      (0, a.jsx)(`div`, {
                        className: `eyebrow mt-2`,
                        children: `Curiosity`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, a.jsx)(s, {
                delay: 350,
                className: `mt-8 divide-y divide-line border-y border-line`,
                children: [
                  [`Based in`, `Philippines 🇵🇭`],
                  [`Focus`, `Design & Media`],
                  [`Status`, `Learning & building`],
                  [`Approach`, `Curiosity first`],
                ].map(([e, t]) =>
                  (0, a.jsxs)(
                    `div`,
                    {
                      className: `group flex items-center justify-between py-4 transition-all hover:px-2`,
                      onMouseEnter: () => i.hover(),
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `eyebrow`,
                          children: e,
                        }),
                        (0, a.jsx)(`span`, {
                          className: `font-semibold transition-colors group-hover:text-primary`,
                          children: t,
                        }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
var D = [
  {
    i: `▧`,
    t: `Graphic Design`,
    d: `Layouts, visual composition, color, and content that communicates clearly.`,
    x: [`Typography`, `Layout`, `Color theory`, `Posters`],
  },
  {
    i: `▶`,
    t: `Video Editing`,
    d: `Clips, timing, sound and transitions put together into a visual story.`,
    x: [`Cutting on beat`, `Color grade`, `Transitions`, `Sound design`],
  },
  {
    i: `⌘`,
    t: `Digital Creativity`,
    d: `Exploring digital tools and testing ideas through hands-on experiments.`,
    x: [`Experiments`, `AI tools`, `Prototyping`, `Motion`],
  },
  {
    i: `✳`,
    t: `Visual Direction`,
    d: `Finding a mood, building a visual identity, keeping a design consistent.`,
    x: [`Moodboards`, `Identity`, `Art direction`, `Consistency`],
  },
  {
    i: `◎`,
    t: `Photography`,
    d: `Capturing moments, details and everyday scenes through thoughtful framing.`,
    x: [`Composition`, `Natural light`, `Street`, `Portraits`],
  },
  {
    i: `◉`,
    t: `Videography`,
    d: `Visual stories through camera movement, shot planning and cinematic sequences.`,
    x: [`Shot lists`, `Camera motion`, `B-roll`, `Cinematic`],
  },
];
function O() {
  let [e, t] = (0, r.useState)(null),
    n = e === null ? null : D[e];
  return (
    (0, r.useEffect)(() => {
      let e = (e) => e.key === `Escape` && t(null);
      return (
        addEventListener(`keydown`, e),
        () => removeEventListener(`keydown`, e)
      );
    }, []),
    (0, a.jsxs)(`section`, {
      id: `tools`,
      className: `relative px-5 py-24 md:px-10 md:py-36`,
      children: [
        (0, a.jsx)(T, {
          n: `02`,
          label: `Tools of creation`,
          lines: [
            `Tap a tool.`,
            (0, a.jsx)(
              `span`,
              {
                className: `font-serif font-normal italic text-gold`,
                children: `See the craft.`,
              },
              `b`,
            ),
          ],
        }),
        (0, a.jsx)(`div`, {
          className: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`,
          children: D.map((e, n) =>
            (0, a.jsx)(
              s,
              {
                delay: n * 80,
                children: (0, a.jsx)(u, {
                  className: `h-full`,
                  children: (0, a.jsxs)(`button`, {
                    onClick: () => {
                      (t(n), i.shutter());
                    },
                    "data-cursor": `open`,
                    className: `group relative flex h-full min-h-64 w-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-7 text-left transition-colors hover:border-primary/50`,
                    children: [
                      (0, a.jsx)(`div`, {
                        className: `pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100`,
                        style: {
                          background: `radial-gradient(400px circle at var(--mx) var(--my), oklch(0.8 0.16 72 / 0.15), transparent 50%)`,
                        },
                      }),
                      (0, a.jsx)(`span`, {
                        className: `absolute -bottom-10 -right-4 font-display text-[11rem] leading-none text-foreground/[0.03] transition-all duration-700 group-hover:-translate-y-4 group-hover:text-primary/10`,
                        children: e.i,
                      }),
                      (0, a.jsxs)(`div`, {
                        className: `flex items-center justify-between`,
                        children: [
                          (0, a.jsx)(`span`, {
                            className: `flex size-12 items-center justify-center rounded-2xl border border-border text-xl text-primary transition-all duration-500 group-hover:rotate-[360deg] group-hover:bg-primary group-hover:text-primary-foreground`,
                            children: e.i,
                          }),
                          (0, a.jsxs)(`span`, {
                            className: `font-mono text-xs text-muted-foreground`,
                            children: [`0`, n + 1],
                          }),
                        ],
                      }),
                      (0, a.jsx)(`h3`, {
                        className: `mt-auto pt-10 font-display text-2xl font-bold`,
                        children: (0, a.jsx)(h, { text: e.t }),
                      }),
                      (0, a.jsx)(`p`, {
                        className: `mt-2 text-sm text-muted-foreground`,
                        children: e.d,
                      }),
                      (0, a.jsxs)(`span`, {
                        className: `mt-5 font-mono text-[10px] uppercase tracking-widest text-primary`,
                        children: [
                          `Open `,
                          (0, a.jsx)(`span`, {
                            className: `inline-block transition-transform group-hover:translate-x-2`,
                            children: `→`,
                          }),
                        ],
                      }),
                    ],
                  }),
                }),
              },
              e.t,
            ),
          ),
        }),
        (0, a.jsxs)(`div`, {
          className: `fixed inset-0 z-[150] flex items-end justify-center p-4 transition-all duration-500 md:items-center ${n ? `visible` : `invisible`}`,
          children: [
            (0, a.jsx)(`div`, {
              onClick: () => t(null),
              className: `absolute inset-0 bg-background/80 backdrop-blur-md transition-opacity ${n ? `opacity-100` : `opacity-0`}`,
            }),
            e !== null &&
              n &&
              (0, a.jsxs)(
                `div`,
                {
                  className: `relative w-full max-w-xl overflow-hidden rounded-3xl border border-border bg-card p-8 animate-in fade-in zoom-in-95 slide-in-from-bottom-8 duration-500`,
                  children: [
                    (0, a.jsx)(`div`, {
                      className: `absolute inset-0 scanlines opacity-50`,
                    }),
                    (0, a.jsxs)(`div`, {
                      className: `relative`,
                      children: [
                        (0, a.jsxs)(`div`, {
                          className: `flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground`,
                          children: [
                            (0, a.jsxs)(`span`, {
                              className: `flex items-center gap-2`,
                              children: [
                                (0, a.jsx)(`span`, {
                                  className: `size-1.5 rounded-full bg-rec blink`,
                                }),
                                `Clip 0`,
                                e + 1,
                                ` / 06`,
                              ],
                            }),
                            (0, a.jsx)(`button`, {
                              onClick: () => {
                                (t(null), i.click());
                              },
                              className: `flex size-9 items-center justify-center rounded-full border border-border hover:bg-secondary`,
                              "aria-label": `Close`,
                              children: `✕`,
                            }),
                          ],
                        }),
                        (0, a.jsx)(`div`, {
                          className: `mt-8 text-6xl text-gold`,
                          children: n.i,
                        }),
                        (0, a.jsx)(`h3`, {
                          className: `mt-4 font-display text-4xl font-bold`,
                          children: n.t,
                        }),
                        (0, a.jsx)(`p`, {
                          className: `mt-3 text-muted-foreground`,
                          children: n.d,
                        }),
                        (0, a.jsx)(`div`, {
                          className: `mt-6 flex flex-wrap gap-2`,
                          children: n.x.map((e, t) =>
                            (0, a.jsx)(
                              `span`,
                              {
                                className: `rounded-full border border-border px-3 py-1.5 text-xs animate-in fade-in slide-in-from-bottom-2`,
                                style: {
                                  animationDelay: `${150 + t * 70}ms`,
                                  animationFillMode: `both`,
                                },
                                children: e,
                              },
                              e,
                            ),
                          ),
                        }),
                        (0, a.jsxs)(`div`, {
                          className: `mt-8 flex gap-2`,
                          children: [
                            (0, a.jsx)(`button`, {
                              onClick: () => {
                                (t((e + 5) % 6), i.whoosh());
                              },
                              className: `flex-1 rounded-full border border-border py-3 text-sm hover:bg-secondary`,
                              children: `← Prev`,
                            }),
                            (0, a.jsx)(`button`, {
                              onClick: () => {
                                (t((e + 1) % 6), i.whoosh());
                              },
                              className: `flex-1 rounded-full bg-gold py-3 text-sm font-semibold text-primary-foreground`,
                              children: `Next →`,
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                },
                e,
              ),
          ],
        }),
      ],
    })
  );
}
var k = [
  {
    n: `01`,
    c: `Design Concept`,
    t: `Visual Identity Study`,
    s: `Form follows feeling.`,
    img: !0,
    sym: ``,
  },
  {
    n: `02`,
    c: `Video Editing`,
    t: `Motion & Rhythm`,
    s: `Frame 024 — motion in progress.`,
    img: !1,
    sym: `▶`,
  },
  {
    n: `03`,
    c: `Photography`,
    t: `Street Frames`,
    s: `Everyday scenes, honest light.`,
    img: !0,
    sym: ``,
  },
  {
    n: `04`,
    c: `Digital Concept`,
    t: `Digital Space`,
    s: `Interface 001.`,
    img: !1,
    sym: `⌘`,
  },
];
function A() {
  let e = (0, r.useRef)(null),
    [t, n] = (0, r.useState)(0);
  return (0, a.jsxs)(`section`, {
    id: `work`,
    className: `relative py-24 md:py-36`,
    children: [
      (0, a.jsx)(`div`, {
        className: `px-5 md:px-10`,
        children: (0, a.jsx)(T, {
          n: `03`,
          label: `Selected work`,
          lines: [
            `Ideas into`,
            (0, a.jsx)(
              `span`,
              {
                className: `font-serif font-normal italic text-gold`,
                children: `projects.`,
              },
              `b`,
            ),
          ],
        }),
      }),
      (0, a.jsx)(`div`, {
        ref: e,
        onScroll: (e) => {
          let t = e.currentTarget;
          n(t.scrollLeft / (t.scrollWidth - t.clientWidth || 1));
        },
        className: `flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 [scrollbar-width:none] md:px-10`,
        children: k.map((e, t) =>
          (0, a.jsx)(
            `a`,
            {
              href: `#contact`,
              onClick: () => i.click(),
              "data-cursor": `view`,
              className: `group relative w-[82vw] shrink-0 snap-center md:w-[42vw]`,
              children: (0, a.jsx)(s, {
                delay: t * 100,
                children: (0, a.jsxs)(`div`, {
                  className: `relative aspect-[4/5] overflow-hidden rounded-3xl border border-border bg-card md:aspect-[4/3]`,
                  children: [
                    e.img
                      ? (0, a.jsx)(`img`, {
                          src: g,
                          alt: e.t,
                          loading: `lazy`,
                          className: `size-full object-cover transition-transform duration-[1.2s] group-hover:scale-110 ${t === 2 ? `grayscale contrast-125` : `sepia-[40%]`}`,
                        })
                      : (0, a.jsxs)(`div`, {
                          className: `flex size-full items-center justify-center bg-gradient-to-br from-secondary to-background`,
                          children: [
                            (0, a.jsx)(`div`, {
                              className: `absolute inset-0 scanlines`,
                            }),
                            (0, a.jsx)(`span`, {
                              className: `font-display text-[10rem] text-gold transition-transform duration-700 group-hover:scale-125 group-hover:rotate-12`,
                              children: e.sym,
                            }),
                          ],
                        }),
                    (0, a.jsx)(`div`, {
                      className: `absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent`,
                    }),
                    (0, a.jsx)(`span`, {
                      className: `absolute right-5 top-5 flex size-12 items-center justify-center rounded-full glass text-lg transition-all duration-500 group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground`,
                      children: `↗`,
                    }),
                    (0, a.jsxs)(`span`, {
                      className: `absolute left-5 top-5 font-mono text-[10px] uppercase tracking-widest`,
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `text-primary`,
                          children: `●`,
                        }),
                        ` `,
                        e.n,
                        ` / 04`,
                      ],
                    }),
                    (0, a.jsxs)(`div`, {
                      className: `absolute inset-x-5 bottom-5`,
                      children: [
                        (0, a.jsxs)(`p`, {
                          className: `eyebrow`,
                          children: [e.c, ` · 2026`],
                        }),
                        (0, a.jsx)(`h3`, {
                          className: `mt-2 font-display text-3xl font-bold md:text-4xl`,
                          children: e.t,
                        }),
                        (0, a.jsx)(`p`, {
                          className: `mt-1 font-serif text-lg italic text-muted-foreground`,
                          children: e.s,
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            },
            e.n,
          ),
        ),
      }),
      (0, a.jsxs)(`div`, {
        className: `mx-5 mt-4 flex items-center gap-4 md:mx-10`,
        children: [
          (0, a.jsx)(`div`, {
            className: `h-px flex-1 bg-border`,
            children: (0, a.jsx)(`div`, {
              className: `h-px bg-gold transition-all`,
              style: { width: `${25 + t * 75}%` },
            }),
          }),
          (0, a.jsx)(`div`, {
            className: `flex gap-2`,
            children: [`←`, `→`].map((t, n) =>
              (0, a.jsx)(
                `button`,
                {
                  "aria-label": n ? `Next` : `Previous`,
                  onClick: () => {
                    (e.current?.scrollBy({
                      left: (n ? 1 : -1) * innerWidth * 0.5,
                      behavior: `smooth`,
                    }),
                      i.whoosh());
                  },
                  className: `flex size-11 items-center justify-center rounded-full border border-border hover:bg-primary hover:text-primary-foreground`,
                  children: t,
                },
                t,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
var j = [
  {
    n: `01`,
    tag: `Foundation`,
    t: `Curious by nature`,
    d: `Interest in digital content, creative visuals, and how design shapes an experience.`,
  },
  {
    n: `02`,
    tag: `● In Progress`,
    t: `Learning by doing`,
    d: `Exploring creative software, practicing fundamentals, building confidence through projects.`,
  },
  {
    n: `03`,
    tag: `Up Next`,
    t: `Building a creative future`,
    d: `Turning practice into stronger work and a personal style worth sharing.`,
  },
];
function M() {
  let e = (0, r.useRef)(null),
    [t, n] = (0, r.useState)(0);
  return (
    (0, r.useEffect)(() => {
      let t = () => {
        let t = e.current;
        if (!t) return;
        let r = t.getBoundingClientRect();
        n(Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height)));
      };
      return (
        addEventListener(`scroll`, t, { passive: !0 }),
        t(),
        () => removeEventListener(`scroll`, t)
      );
    }, []),
    (0, a.jsxs)(`section`, {
      id: `journey`,
      className: `relative px-5 py-24 md:px-10 md:py-36`,
      children: [
        (0, a.jsx)(T, {
          n: `04`,
          label: `The process`,
          lines: [
            `Still loading.`,
            (0, a.jsx)(
              `span`,
              {
                className: `font-serif font-normal italic text-gold`,
                children: `Still growing.`,
              },
              `b`,
            ),
          ],
        }),
        (0, a.jsxs)(`div`, {
          ref: e,
          className: `relative ml-3 md:ml-[30%]`,
          children: [
            (0, a.jsx)(`div`, {
              className: `absolute left-0 top-0 h-full w-px bg-border`,
            }),
            (0, a.jsx)(`div`, {
              className: `absolute left-0 top-0 w-px bg-gold shadow-[var(--glow-gold)]`,
              style: { height: `${t * 100}%` },
            }),
            j.map((e, n) => {
              let r = t > n / j.length + 0.05;
              return (0, a.jsxs)(
                s,
                {
                  className: `relative pb-16 pl-10 last:pb-0 md:pl-16`,
                  children: [
                    (0, a.jsx)(`span`, {
                      className: `absolute -left-[7px] top-2 size-[15px] rounded-full border-2 transition-all duration-500 ${r ? `border-primary bg-primary glow-gold` : `border-border bg-background`}`,
                    }),
                    (0, a.jsxs)(`div`, {
                      className: `flex items-center gap-4`,
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `font-display text-6xl font-bold text-outline md:text-8xl`,
                          children: e.n,
                        }),
                        (0, a.jsx)(`span`, {
                          className: `rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-widest ${n === 1 ? `border-primary text-primary` : `border-border text-muted-foreground`}`,
                          children: e.tag,
                        }),
                      ],
                    }),
                    (0, a.jsx)(`h3`, {
                      className: `mt-3 font-display text-3xl font-bold md:text-4xl`,
                      children: e.t,
                    }),
                    (0, a.jsx)(`p`, {
                      className: `mt-2 max-w-md text-muted-foreground`,
                      children: e.d,
                    }),
                    n === 1 &&
                      (0, a.jsxs)(`div`, {
                        className: `mt-5 max-w-md`,
                        children: [
                          (0, a.jsxs)(`div`, {
                            className: `flex justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground`,
                            children: [
                              (0, a.jsx)(`span`, {
                                children: `Rendering skills`,
                              }),
                              (0, a.jsx)(`span`, {
                                className: `text-primary`,
                                children: (0, a.jsx)(m, {
                                  to: 64,
                                  suffix: `%`,
                                }),
                              }),
                            ],
                          }),
                          (0, a.jsx)(`div`, {
                            className: `mt-2 h-1 overflow-hidden rounded-full bg-secondary`,
                            children: (0, a.jsx)(`div`, {
                              className: `h-full w-[64%] rounded-full bg-gold`,
                            }),
                          }),
                        ],
                      }),
                  ],
                },
                e.n,
              );
            }),
          ],
        }),
      ],
    })
  );
}
function N() {
  let [e, t] = (0, r.useState)(!1),
    [n, o] = (0, r.useState)(``);
  return (
    (0, r.useEffect)(() => {
      let e = () =>
        o(
          new Date().toLocaleTimeString(`en-US`, {
            timeZone: `Asia/Manila`,
            hour: `2-digit`,
            minute: `2-digit`,
          }),
        );
      e();
      let t = setInterval(e, 1e4);
      return () => clearInterval(t);
    }, []),
    (0, a.jsxs)(`section`, {
      id: `contact`,
      className: `relative overflow-hidden px-5 pb-10 pt-24 md:px-10 md:pt-36`,
      children: [
        (0, a.jsx)(`div`, {
          className: `pointer-events-none absolute left-1/2 top-1/2 size-[80vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 aurora`,
        }),
        (0, a.jsxs)(`div`, {
          className: `relative`,
          children: [
            (0, a.jsx)(s, {
              children: (0, a.jsxs)(`p`, {
                className: `eyebrow mb-6 flex items-center gap-3`,
                children: [
                  (0, a.jsx)(`span`, {
                    className: `font-display text-primary`,
                    children: `05`,
                  }),
                  (0, a.jsx)(`span`, { className: `h-px w-8 bg-border` }),
                  `Your turn`,
                ],
              }),
            }),
            (0, a.jsx)(`h2`, {
              className: `glitch font-display text-[22vw] font-extrabold leading-[0.8] tracking-[-0.05em] md:text-[15vw]`,
              children: (0, a.jsx)(c, {
                lines: [
                  `Let's`,
                  (0, a.jsx)(
                    `span`,
                    {
                      className: `font-serif font-normal italic text-gold`,
                      children: `create.`,
                    },
                    `b`,
                  ),
                ],
              }),
            }),
            (0, a.jsxs)(`div`, {
              className: `mt-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between`,
              children: [
                (0, a.jsx)(l, {
                  strength: 0.4,
                  children: (0, a.jsxs)(`a`, {
                    href: `mailto:${_}`,
                    onClick: () => i.shutter(),
                    "data-cursor": `hello`,
                    className: `group relative flex size-44 items-center justify-center overflow-hidden rounded-full bg-gold font-display text-lg font-bold text-primary-foreground glow-gold md:size-52`,
                    children: [
                      (0, a.jsx)(`span`, {
                        className: `relative z-10 transition-transform group-hover:scale-110`,
                        children: `Say hello ↗`,
                      }),
                      (0, a.jsx)(`span`, {
                        className: `absolute inset-0 scale-0 rounded-full bg-foreground transition-transform duration-500 group-hover:scale-100`,
                      }),
                      (0, a.jsx)(`span`, {
                        className: `absolute z-10 opacity-0 transition-opacity group-hover:opacity-100 text-background`,
                        children: `Say hello ↗`,
                      }),
                    ],
                  }),
                }),
                (0, a.jsxs)(`button`, {
                  onClick: async () => {
                    try {
                      await navigator.clipboard.writeText(_);
                    } catch {}
                    (t(!0), i.chime(), setTimeout(() => t(!1), 2e3));
                  },
                  "data-cursor": `copy`,
                  className: `group flex w-full items-center justify-between gap-4 rounded-2xl border border-border bg-card/60 p-5 text-left backdrop-blur transition-colors hover:border-primary md:w-auto md:min-w-[26rem]`,
                  children: [
                    (0, a.jsxs)(`span`, {
                      children: [
                        (0, a.jsx)(`span`, {
                          className: `eyebrow block`,
                          children: `Email`,
                        }),
                        (0, a.jsx)(`span`, {
                          className: `mt-1 block break-all font-semibold md:text-lg`,
                          children: _,
                        }),
                      ],
                    }),
                    (0, a.jsx)(`span`, {
                      className: `shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-all ${e ? `bg-primary text-primary-foreground` : `border border-border`}`,
                      children: e ? `✓ Copied` : `Copy`,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        (0, a.jsxs)(`footer`, {
          className: `relative mt-24 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground md:flex-row md:justify-between`,
          children: [
            (0, a.jsx)(`span`, {
              children: `© 2026 Jaycee · John Crisly Ganaden`,
            }),
            (0, a.jsxs)(`span`, {
              className: `flex items-center gap-2`,
              children: [
                (0, a.jsx)(`span`, {
                  className: `size-1.5 rounded-full bg-primary blink`,
                }),
                `Manila · `,
                n,
              ],
            }),
            (0, a.jsx)(`a`, {
              href: `#top`,
              onClick: () => i.whoosh(),
              className: `hover:text-primary`,
              children: `Back to top ↑`,
            }),
          ],
        }),
      ],
    })
  );
}
function P() {
  let [e, t] = (0, r.useState)(!1);
  return (0, a.jsxs)(`div`, {
    className: `grain relative`,
    children: [
      !e && (0, a.jsx)(v, { onEnter: () => t(!0) }),
      (0, a.jsx)(`div`, { className: `vignette` }),
      (0, a.jsx)(f, {}),
      (0, a.jsx)(S, {}),
      (0, a.jsxs)(`main`, {
        children: [
          (0, a.jsx)(C, {}),
          (0, a.jsx)(w, {}),
          (0, a.jsx)(E, {}),
          (0, a.jsx)(O, {}),
          (0, a.jsx)(A, {}),
          (0, a.jsx)(M, {}),
          (0, a.jsx)(N, {}),
        ],
      }),
    ],
  });
}
createRoot(document.getElementById("root")).render((0, a.jsx)(P, {}));
