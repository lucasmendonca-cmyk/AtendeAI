"use strict";
(() => {
  var C = new Set(["wa:typing", "wa:openChat"]),
    O = new Set([
      "wa:send",
      "wa:listChats",
      "wa:activeChat",
      "wa:typing",
      "wa:openChat",
    ]);
  function L(e, t) {
    let n = new Map(),
      i = new Set(),
      l = 0,
      d = (r) => {
        if (r.origin !== e.location.origin || (r.source && r.source !== e))
          return;
        let o = r.data;
        if (
          !o ||
          typeof o != "object" ||
          o.__atendeai !== t ||
          typeof o.t != "string" ||
          O.has(o.t)
        )
          return;
        let { __atendeai: a, ...c } = o;
        if (o.t === "wa:result") {
          let s = c,
            g = n.get(s.reqId);
          if (!g) return;
          n.delete(s.reqId);
          let p = { ok: !!s.ok };
          (s.msgId !== void 0 && (p.msgId = s.msgId),
            s.chatId !== void 0 && (p.chatId = s.chatId),
            s.error !== void 0 && (p.error = s.error),
            g(p));
          return;
        }
        for (let s of [...i]) s(c);
      };
    e.addEventListener("message", d);
    let f = (r) => e.postMessage({ __atendeai: t, ...r }, e.location.origin);
    return {
      send(r) {
        if (C.has(r.t)) return (f(r), Promise.resolve({ ok: !0 }));
        let o = `${Date.now().toString(36)}-${++l}`;
        return new Promise((a) => {
          let c = setTimeout(() => {
            (n.delete(o), a({ ok: !1, error: "timeout" }));
          }, 3e4);
          (n.set(o, (s) => {
            (clearTimeout(c), a(s));
          }),
            f({ ...r, reqId: o }));
        });
      },
      onEvent(r) {
        return (i.add(r), () => i.delete(r));
      },
      dispose() {
        (e.removeEventListener("message", d), i.clear(), n.clear());
      },
    };
  }
  function _({ open: e, wide: t, docked: n }) {
    return !n || t ? null : e ? 360 : 48;
  }
  function h(e, t) {
    return {
      el: e,
      hadStyle: e.hasAttribute("style"),
      props: t.map((n) => ({
        name: n,
        value: e.style.getPropertyValue(n),
        priority: e.style.getPropertyPriority(n),
      })),
    };
  }
  function w(e) {
    for (let t of e.props)
      t.value
        ? e.el.style.setProperty(t.name, t.value, t.priority)
        : e.el.style.removeProperty(t.name);
    !e.hadStyle &&
      !e.el.getAttribute("style")?.trim() &&
      e.el.removeAttribute("style");
  }
  function k(e) {
    let t = null,
      n = null,
      i = null,
      l = null,
      d = (r) => {
        let o = e.getElementById("app");
        if ((n && n.el !== o && (w(n), (n = null)), !o)) return;
        n || (n = h(o, ["width", "right"]));
        let a = e.defaultView?.getComputedStyle(o).position ?? "";
        (o.style.setProperty("width", `calc(100vw - ${r}px)`, "important"),
          a === "fixed" || a === "absolute"
            ? o.style.setProperty("right", `${r}px`, "important")
            : n.props[1].value
              ? o.style.setProperty(
                  "right",
                  n.props[1].value,
                  n.props[1].priority,
                )
              : o.style.removeProperty("right"));
      },
      f = () => {
        (l?.disconnect(),
          (l = null),
          (i = null),
          n && (w(n), (n = null)),
          t && (t.forEach(w), (t = null)));
      };
    return {
      apply(r) {
        if (r === null) {
          f();
          return;
        }
        i = r;
        let o = e.documentElement,
          a = e.body;
        (t || (t = [h(o, ["width"]), ...(a ? [h(a, ["width"])] : [])]),
          o.style.setProperty("width", `calc(100% - ${r}px)`, "important"),
          a?.style.setProperty("width", `calc(100vw - ${r}px)`, "important"),
          d(r),
          !l &&
            a &&
            typeof MutationObserver < "u" &&
            ((l = new MutationObserver(() => {
              if (i === null) return;
              e.getElementById("app") !== (n?.el ?? null) && d(i);
            })),
            l.observe(a, { childList: !0, subtree: !0 })));
      },
      dispose: f,
    };
  }
  var x = new Set([
    "wa:send",
    "wa:listChats",
    "wa:activeChat",
    "wa:typing",
    "wa:openChat",
  ]);
  function D({
    win: e,
    iframe: t,
    extensionId: n,
    bridge: i,
    onLayout: l,
    onSilent: d,
    silentMs: f = 1e4,
    onFaixa: F,
  }) {
    let r = `chrome-extension://${n}`,
      o = (u) => t.contentWindow?.postMessage(u, r),
      a = null,
      c = null,
      s = () => {
        (a && o(a), c && o(c));
      },
      g = i.onEvent((u) => {
        (u.t === "wa:ready" ? (a = u) : u.t === "wa:me" && (c = u), o(u));
      });
    t.addEventListener("load", s);
    let p,
      v = e.document,
      E = !1,
      I = () => {
        d &&
          ((E = !0),
          clearTimeout(p),
          (p = setTimeout(() => {
            v.hidden || d();
          }, f)));
      },
      b = () => {
        E && !v.hidden && I();
      };
    d && v.addEventListener("visibilitychange", b);
    let W = (u) => {
      if (u.origin !== r || !t.contentWindow || u.source !== t.contentWindow)
        return;
      let m = u.data;
      if (!m || typeof m != "object" || typeof m.t != "string") return;
      if (m.t === "panel:hello") return s();
      if (m.t === "panel:layout") {
        I();
        let { open: y, wide: R, docked: A } = m;
        typeof y == "boolean" && l?.(y, y && R === !0, A === !0);
        return;
      }
      if (m.t === "aa-faixa") {
        F?.(m.faixa && typeof m.faixa == "object" ? m.faixa : null);
        return;
      }
      if (!x.has(m.t)) return;
      let { reqId: P, ...M } = m;
      i.send(M).then((y) => {
        typeof P == "string" && o({ t: "wa:result", reqId: P, ...y });
      });
    };
    return (
      e.addEventListener("message", W),
      {
        dispose() {
          (clearTimeout(p),
            v.removeEventListener("visibilitychange", b),
            g(),
            t.removeEventListener("load", s),
            e.removeEventListener("message", W));
        },
      }
    );
  }
  var Fc = /^#[0-9a-fA-F]{3,8}$/,
    Fs = (e) => (typeof e == "string" ? e.trim().slice(0, 60) : "");
  function Fx(e) {
    let t = null,
      n = null,
      i = null,
      l = !1,
      d = null,
      r = () => {
        if (e.getElementById("aa-faixa-css")) return;
        let s = e.createElement("style");
        ((s.id = "aa-faixa-css"),
          (s.textContent =
            "#aa-faixa{display:flex;flex-wrap:nowrap;align-items:center;gap:4px;width:100%;margin-top:1px;overflow:hidden;white-space:nowrap;font-size:11px;line-height:15px;pointer-events:none;user-select:none}" +
            "#aa-faixa .aa-faixa-tag{display:inline-flex;align-items:center;gap:4px;max-width:46%;overflow:hidden;text-overflow:ellipsis;padding:0 6px;border-radius:9px;border:1px solid rgba(134,150,160,.35);background:rgba(134,150,160,.12);color:#54656f}" +
            "#aa-faixa .aa-faixa-bola{flex:none;width:7px;height:7px;border-radius:50%}" +
            "#aa-faixa .aa-faixa-tag.aa-faixa-atraso{color:#b91c1c;border-color:rgba(220,38,38,.45);background:rgba(220,38,38,.1)}"),
          (e.head ?? e.documentElement).appendChild(s));
      },
      o = () => e.getElementById("aa-faixa")?.remove(),
      a = (s) => {
        let g = s.querySelector('span[dir="auto"]');
        if (!g) return null;
        let p = g;
        for (; p.parentElement && p.parentElement !== s && p.parentElement.childElementCount < 2; )
          p = p.parentElement;
        return p;
      },
      c = (s) =>
        s ? (s.querySelector('span[dir="auto"]')?.textContent ?? "") : "",
      u = (s, g) => {
        let p = e.createElement("span");
        return ((p.className = "aa-faixa-tag"), g && (p.textContent = g), s.appendChild(p), p);
      },
      v = (s) => {
        let g = e.createElement("div");
        ((g.id = "aa-faixa"), g.setAttribute("aria-hidden", "true"));
        let p = Fs(s.vendedor),
          E = u(g);
        if (p) {
          let I = e.createElement("span");
          ((I.className = "aa-faixa-bola"),
            (I.style.background = Fc.test(s.cor ?? "") ? s.cor : "#9CA3AF"),
            E.appendChild(I),
            E.appendChild(e.createTextNode(p)));
        } else ((E.textContent = "Sem dono"), (E.style.fontStyle = "italic"));
        let b = Fs(s.etapa);
        if (b) {
          let I = u(g, b);
          Fc.test(s.corEtapa ?? "") &&
            ((I.style.borderColor = s.corEtapa),
            (I.style.background =
              s.corEtapa.length === 7 ? s.corEtapa + "22" : "transparent"));
        }
        if (typeof s.minutos == "number" && Number.isFinite(s.minutos)) {
          let I = u(g, `\u23F1 ${Math.max(0, Math.round(s.minutos))} min`);
          s.atrasado === !0 && I.classList.add("aa-faixa-atraso");
        }
        return g;
      },
      f = () => {
        let s = e.querySelector("#main header");
        if (!t || !s) {
          o();
          return;
        }
        let g = c(s);
        // Os dados do painel podem chegar antes de o WhatsApp redesenhar o cabeçalho da nova conversa:
        // se o nome muda logo depois do envio (até 2 s), os dados são desta conversa nova.
        if (i !== null && g !== i && !l && g && Date.now() - w < 2e3) i = g;
        if (i !== null && g !== i) {
          (o(),
            l ||
              ((l = !0),
              clearTimeout(d),
              (d = setTimeout(() => {
                ((t = null), (i = null), (l = !1), o());
              }, 1500))));
          return;
        }
        let p = e.getElementById("aa-faixa");
        if (p && s.contains(p)) return;
        p?.remove();
        let E = a(s);
        if (!E) return;
        (r(),
          E.parentElement === s ? E.appendChild(v(t)) : E.after(v(t)),
          i === null && (i = g));
      },
      y = "",
      w = 0,
      m = 0,
      h = () => {
        m || (m = requestAnimationFrame(() => ((m = 0), f())));
      };
    return {
      set(s) {
        let g = s ? JSON.stringify(s) : "";
        if (s && t && !l && g === y) {
          f();
          return;
        }
        (clearTimeout(d), (l = !1), o(), (y = g));
        if (!s) {
          ((t = null), (i = null));
          return;
        }
        ((t = s), (w = Date.now()), (i = c(e.querySelector("#main header")) || null), f());
        !n &&
          e.body &&
          typeof MutationObserver < "u" &&
          ((n = new MutationObserver(() => {
            t && h();
          })),
          n.observe(e.body, { childList: !0, subtree: !0, characterData: !0 }));
      },
      dispose() {
        (clearTimeout(d), n?.disconnect(), (n = null), (t = null), o());
      },
    };
  }
  var T = { host: "atendeai-panel-host" },
    S = 360,
    j = 48,
    $ = "2147483000";
  function q(e) {
    let t = document.createElement("script");
    ((t.src = chrome.runtime.getURL("injected.js")),
      t.setAttribute("data-nonce", e),
      (t.onload = () => t.remove()),
      (document.head ?? document.documentElement).appendChild(t));
  }
  function K(aaAoSair) {
    let e = document.createElement("iframe");
    ((e.id = T.host),
      (e.src = chrome.runtime.getURL("panel.html")),
      (e.title = "AtendeAI"),
      Object.assign(e.style, {
        position: "fixed",
        top: "0",
        right: "0",
        width: `${S}px`,
        height: "100vh",
        border: "0",
        borderLeft: "1px solid #e5e7eb",
        background: "#fff",
        zIndex: $,
      }),
      document.body.append(e));
    let t = k(document),
      n = setInterval(() => {
        let i = !1;
        try {
          i = !!chrome.runtime?.id;
        } catch {
          i = !1;
        }
        i ||
          (clearInterval(n),
          t.dispose(),
          e.remove(),
          // 1.1.0 (item 20): desliga o observador da faixa; só remover o elemento não basta, porque o
          // observador ainda tem os dados do lead e recolocaria a faixa na próxima mudança da página.
          aaAoSair?.(),
          document.getElementById("aa-faixa")?.remove());
      }, 2e3);
    return {
      iframe: e,
      setOpen: (i, l, d) => {
        ((e.style.width = l ? "100vw" : `${i ? S : j}px`),
          t.apply(_({ open: i, wide: l, docked: d })));
      },
      undock: () => t.apply(null),
    };
  }
  function N() {
    if (window.top !== window || document.getElementById(T.host)) return;
    let e = Array.from(crypto.getRandomValues(new Uint8Array(16)), (d) =>
        d.toString(16).padStart(2, "0"),
      ).join(""),
      t = L(window, e),
      F = Fx(document),
      { iframe: n, setOpen: i, undock: l } = K(() => F.dispose());
    (D({
      win: window,
      iframe: n,
      extensionId: chrome.runtime.id,
      bridge: t,
      onLayout: i,
      onSilent: l,
      silentMs: 1e4,
      onFaixa: (r) => F.set(r),
    }),
      q(e));
  }
  N();
})();
