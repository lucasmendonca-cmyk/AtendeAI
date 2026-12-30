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
  function K() {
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
        i || (clearInterval(n), t.dispose(), e.remove());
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
      { iframe: n, setOpen: i, undock: l } = K();
    (D({
      win: window,
      iframe: n,
      extensionId: chrome.runtime.id,
      bridge: t,
      onLayout: i,
      onSilent: l,
      silentMs: 1e4,
    }),
      q(e));
  }
  N();
})();
