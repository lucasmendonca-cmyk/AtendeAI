import {
  $t as e,
  Cn as t,
  Dt as n,
  Ft as r,
  G as i,
  Ht as a,
  Tn as o,
  Tt as s,
  V as c,
  Z as l,
  bt as u,
  en as d,
  en as aaIcone,
  hn as f,
  nn as p,
  s as m,
  t as h,
  tn as g,
} from "./shared.js";
var _ = o(t(), 1),
  v = g();
function y({ onApprove: t, onReturn: n }) {
  let [r, i] = (0, _.useState)(!1),
    [a, o] = (0, _.useState)(``),
    [c, l] = (0, _.useState)(null),
    [u, d] = (0, _.useState)(!1),
    f = async (e) => {
      (l(null), d(!0));
      try {
        return (await e(), !0);
      } catch (e) {
        return (l(`Não foi possível: ${e?.message || `tente de novo.`}`), !1);
      } finally {
        d(!1);
      }
    },
    p = async () => {
      let e = a.trim();
      e ? (await f(() => n(e))) && (i(!1), o(``)) : l(s);
    };
  return (0, v.jsxs)(`div`, {
    className: `space-y-1`,
    onClick: (e) => e.stopPropagation(),
    children: [
      (0, v.jsxs)(`div`, {
        className: `flex gap-1`,
        children: [
          (0, v.jsx)(e, {
            disabled: u,
            onClick: () => void f(t),
            children: `Aprovar`,
          }),
          (0, v.jsx)(e, {
            variant: `ghost`,
            disabled: u,
            "aria-expanded": r,
            onClick: () => {
              (i(!r), l(null));
            },
            children: `Devolver`,
          }),
        ],
      }),
      r &&
        (0, v.jsxs)(`form`, {
          className: `flex gap-1`,
          onSubmit: (e) => {
            (e.preventDefault(), p());
          },
          children: [
            (0, v.jsx)(`input`, {
              "aria-label": `Motivo da devolução`,
              placeholder: `Motivo`,
              maxLength: 200,
              value: a,
              onChange: (e) => o(e.target.value),
              className: `min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs`,
            }),
            (0, v.jsx)(e, {
              type: `submit`,
              variant: `ghost`,
              disabled: u,
              children: `Confirmar devolução`,
            }),
          ],
        }),
      c &&
        (0, v.jsx)(`p`, {
          role: `alert`,
          className: `text-xs text-red-700`,
          children: c,
        }),
    ],
  });
}
async function b(e = f) {
  let t = (await e.kv.get(`ui`))?.value;
  return typeof t?.panelOpen == `boolean` ? t.panelOpen : null;
}
async function x(e, t) {
  await t.transaction(`rw`, t.kv, async () => {
    let n = (await t.kv.get(`ui`))?.value ?? {};
    await t.kv.put({ key: `ui`, value: { ...n, ...e } });
  });
}
async function S(e, t = f) {
  await x({ panelOpen: e }, t);
}
function C(e) {
  return !e || typeof e != `object`
    ? {}
    : Object.fromEntries(
        Object.entries(e).filter(
          (e) => typeof e[1] == `number` && Number.isFinite(e[1]),
        ),
      );
}
async function w(e = f) {
  let t = (await e.kv.get(`ui`))?.value;
  return {
    panelDocked: t?.panelDocked === !0,
    kanbanWidths: C(t?.kanbanWidths),
    quickPinned: t?.quickPinned === !0,
    quickHidden: Array.isArray(t?.quickHidden)
      ? t.quickHidden.filter((e) => typeof e == `string`)
      : [],
  };
}
async function T(e, t = f) {
  await x(e, t);
}
async function E(e, t = [], n = f) {
  let r = {};
  return (
    await n.transaction(`rw`, n.kv, async () => {
      let i = (await n.kv.get(`ui`))?.value ?? {};
      r = { ...C(i.kanbanWidths), ...e };
      for (let e of t) delete r[e];
      await n.kv.put({ key: `ui`, value: { ...i, kanbanWidths: r } });
    }),
    r
  );
}
function D(e = f) {
  let [t, n] = (0, _.useState)({}),
    r = (0, _.useRef)(t);
  return (
    (r.current = t),
    (0, _.useEffect)(() => {
      let t = !0;
      return (
        w(e)
          .then((e) => {
            t && n((t) => (Object.keys(t).length ? t : e.kanbanWidths));
          })
          .catch((e) =>
            h.error(`Falha ao ler as larguras do Kanban`, { error: String(e) }),
          ),
        () => {
          t = !1;
        }
      );
    }, [e]),
    [
      t,
      (0, _.useCallback)(
        (t) => {
          let i = r.current,
            a = Object.fromEntries(
              Object.entries(t).filter(([e, t]) => i[e] !== t),
            ),
            o = Object.keys(i).filter((e) => !(e in t));
          ((r.current = t),
            n(t),
            E(a, o, e)
              .then((e) => {
                ((r.current = e), n(e));
              })
              .catch((e) =>
                h.error(`Falha ao guardar as larguras do Kanban`, {
                  error: String(e),
                }),
              ));
        },
        [e],
      ),
    ]
  );
}
function O(e, t = !1, n = window.parent) {
  let r = { t: `panel:layout`, open: e };
  (t && (r.docked = !0), n.postMessage(r, p));
}
var k = `kanban:panel`,
  A = `kanban:window`,
  j = `kanbanWindow`,
  M = `Abra o WhatsApp Web para usar o Kanban.`;
function N(e, t) {
  if (!e) return null;
  let n = new Set(t.map((e) => e.id));
  return {
    ...m(),
    kits: e.kits,
    sla: e.sla,
    hours: e.hours,
    holidays: e.holidays,
    waits: Object.fromEntries(
      Object.entries(e.waits ?? {}).filter(([e]) => n.has(e)),
    ),
    waitLog: (e.waitLog ?? []).filter((e) => n.has(e.leadId)),
    tasks: Object.fromEntries(
      Object.entries(e.tasks ?? {}).filter(([, e]) => n.has(e.leadId)),
    ),
  };
}
var P = (e, t) => {
    try {
      e?.postMessage(t);
    } catch {}
  },
  F = (e) => !!e && typeof e == `object`,
  I = (e) => typeof e == `string` && e.length > 0 && e.length < 300,
  L = (e) => e === `aprovar` || e === `devolver`,
  R = (e) =>
    I(e.reqId) && I(e.leadId) && L(e.act)
      ? {
          t: `kanban:act`,
          reqId: e.reqId,
          leadId: e.leadId,
          act: e.act,
          ...(typeof e.reason == `string`
            ? { reason: e.reason.slice(0, 500) }
            : {}),
        }
      : null;
function z(e) {
  let t = null,
    n = !1,
    r = null,
    i = !1,
    a,
    o = () => {
      if (t || i) return;
      let o;
      try {
        o = e.connect();
      } catch {
        return;
      }
      ((t = o),
        (n = !1),
        o.onMessage.addListener((i) => {
          if (t === o && F(i)) {
            if (i.t === `kanban:watch`)
              ((n = i.on === !0), n && P(o, { t: `kanban:state`, model: r }));
            else if (
              i.t === `kanban:move` &&
              I(i.reqId) &&
              I(i.leadId) &&
              typeof i.stage == `string`
            ) {
              let t = i.reqId;
              e.onMove(i.leadId, i.stage).then(
                () => P(o, { t: `kanban:reply`, reqId: t, ok: !0 }),
                (e) =>
                  P(o, {
                    t: `kanban:reply`,
                    reqId: t,
                    ok: !1,
                    error: e instanceof Error ? e.message : String(e),
                  }),
              );
            } else if (i.t === `kanban:open` && I(i.leadId)) e.onOpen(i.leadId);
            else if (i.t === `kanban:act`) {
              let t = R(i);
              if (!t) return;
              (e.onAct
                ? e.onAct(t.leadId, t.act, t.reason)
                : Promise.reject(Error(`ação indisponível.`))
              ).then(
                () => P(o, { t: `kanban:reply`, reqId: t.reqId, ok: !0 }),
                (e) =>
                  P(o, {
                    t: `kanban:reply`,
                    reqId: t.reqId,
                    ok: !1,
                    error: e instanceof Error ? e.message : String(e),
                  }),
              );
            }
          }
        }),
        o.onDisconnect.addListener(() => {
          t === o &&
            ((t = null),
            (n = !1),
            clearTimeout(a),
            (a = setTimeout(() => void c(), 1e3)));
        }));
    },
    s = () => {
      let e = t;
      ((t = null), (n = !1));
      try {
        e?.disconnect();
      } catch {}
    },
    c = async () => {
      if (!i && e.session)
        try {
          let n = await e.session.get([j, `kanbanEmbed`]),
            t = n[j] ?? n.kanbanEmbed;
          if (i) return;
          t == null ? s() : o();
        } catch {}
    },
    l = (e, t) => {
      t === `session` && (`kanbanWindow` in e || `kanbanEmbed` in e) && c();
    };
  return (
    e.events?.addListener(l),
    c(),
    {
      publish(e) {
        ((r = e), t && n && P(t, { t: `kanban:state`, model: r }));
      },
      visible() {
        t && P(t, { t: `kanban:visible` });
      },
      dispose() {
        ((i = !0), clearTimeout(a), e.events?.removeListener(l), s());
      },
    }
  );
}
function B(e) {
  let t = String(e ?? ``)
    .replace(/\D/g, ``)
    .replace(/^55(?=\d{10,11}$)/, ``);
  return t.length === 11
    ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}`
    : t.length === 10
      ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}`
      : t;
}
var V = {
    atrasado: `border-red-200 bg-red-50 text-red-800`,
    pendencia: `border-amber-200 bg-amber-50 text-amber-900`,
    normal: `border-gray-200 bg-white text-gray-800`,
  },
  H = `rounded-full border px-2 py-0.5 text-[11px]`,
  U = `Sem nome`,
  W = `aguardando_aprovacao`,
  G = { chipRenders: 0 };
function K(e) {
  let t = e.name.trim();
  if (t) return t;
  let n = e.phone && !e.phone.includes(`@`) ? e.phone : ``,
    r = e.id.endsWith(`@c.us`) ? e.id.slice(0, -5) : ``,
    i = (n || r).replace(/\D/g, ``);
  return i.length >= 8 ? B(i) : U;
}
var q = (0, _.memo)(function ({
    leads: e,
    funnel: t,
    group: o,
    role: s,
    me: d,
    now: f,
    activeChatId: p,
    hidden: m,
    onHidden: h,
    pinned: g,
    onPin: y,
    onOpen: b,
    onOpenFull: x,
    onOpenTab: aaAbrirAba,
  }) {
    let S = (0, _.useMemo)(() => new Set(m), [m]),
      C = (0, _.useMemo)(() => {
        let e = new Set(),
          t = new Set();
        for (let n of Object.values(o?.tasks ?? {}))
          n.state !== `aberta` ||
            (s !== `gerente` && n.assignee !== d?.id) ||
            (e.add(n.leadId), l(n, f) && t.add(n.leadId));
        if (o) for (let [e, n] of c(o)) i(n, f, o)?.tone === `late` && t.add(e);
        return (n) =>
          t.has(n) ? `atrasado` : e.has(n) ? `pendencia` : `normal`;
      }, [o, s, d, f]),
      w = (e) => {
        let n = new Set(S);
        (n.has(e) ? n.delete(e) : n.add(e),
          h(t.map((e) => e.id).filter((e) => n.has(e))));
      },
      T = e.filter((e) => n(e)),
      E = T.length ? e.filter((e) => !n(e)) : e,
      D = t
        .filter((e) => !S.has(e.id))
        .map((e) => ({
          id: e.id,
          name: e.name,
          color: e.color,
          items: E.filter((t) => t.stage === e.id),
        })),
      O = E.filter((e) => !a(t, e.stage));
    return (
      O.length && D.push({ id: ``, name: r, color: `#9CA3AF`, items: O }),
      s === `gerente` &&
        T.length &&
        D.unshift({ id: W, name: u, color: `#F59E0B`, items: T }),
      (0, v.jsxs)(`section`, {
        "aria-label": `Kanban rápido`,
        className: `space-y-2 p-2 text-xs`,
        children: [
          (0, v.jsxs)(`div`, {
            className: `flex flex-wrap items-center gap-1`,
            children: [
              (0, v.jsxs)(`button`, {
                type: `button`,
                "aria-pressed": g,
                onClick: () => y(!g),
                title: g
                  ? `Desafixar: o Kanban rápido some ao trocar de seção`
                  : `Fixar: o Kanban rápido fica sempre visível acima da seção aberta`,
                className: `${H} ${g ? `border-primary bg-primary text-white` : `border-gray-300 bg-white`}`,
                children: [
                  (0, v.jsx)(`span`, { "aria-hidden": `true`, children: `📌` }),
                  ` Fixar`,
                ],
              }),
              (0, v.jsx)(`button`, {
                type: `button`,
                onClick: x,
                className: `${H} border-gray-300 bg-white`,
                children: `Abrir Kanban completo`,
              }),
              aaAbrirAba &&
                (0, v.jsx)(`button`, {
                  type: `button`,
                  onClick: aaAbrirAba,
                  title: `Abrir o Kanban completo em outra aba`,
                  "aria-label": `Abrir o Kanban completo em outra aba`,
                  className: `${H} border-gray-300 bg-white`,
                  children: (0, v.jsx)(aaIcone, { name: `externalLink`, size: 12 }),
                }),
            ],
          }),
          (0, v.jsx)(`div`, {
            role: `toolbar`,
            "aria-label": `Etapas exibidas`,
            className: `flex flex-wrap gap-1`,
            children: t.map((e) => {
              let t = !S.has(e.id);
              return (0, v.jsx)(
                `button`,
                {
                  type: `button`,
                  "aria-pressed": t,
                  onClick: () => w(e.id),
                  style: t ? { borderColor: e.color } : void 0,
                  className: `${H} ${t ? `bg-gray-50 font-medium` : `border-gray-200 bg-white text-gray-400`}`,
                  children: e.name,
                },
                e.id,
              );
            }),
          }),
          D.length === 0 &&
            (0, v.jsx)(`p`, {
              className: `text-gray-500`,
              children: `Escolha as etapas que quer ver.`,
            }),
          D.map((e) =>
            (0, v.jsxs)(
              `div`,
              {
                role: `group`,
                "aria-label": `${e.name} ${e.items.length}`,
                className: `rounded-md border-t-4 bg-gray-50 p-1`,
                style: { borderTopColor: e.color },
                children: [
                  (0, v.jsxs)(`h3`, {
                    className: `px-1 pb-1 font-semibold`,
                    children: [
                      e.name,
                      ` `,
                      (0, v.jsx)(`span`, {
                        className: `font-normal text-gray-500`,
                        children: e.items.length,
                      }),
                    ],
                  }),
                  (0, v.jsx)(`div`, {
                    className: `grid grid-cols-2 gap-1`,
                    children: e.items.map((e) =>
                      (0, v.jsx)(
                        J,
                        {
                          id: e.id,
                          label: K(e),
                          tone: C(e.id),
                          active: e.id === p,
                          onOpen: b,
                        },
                        e.id,
                      ),
                    ),
                  }),
                ],
              },
              e.id || `missing`,
            ),
          ),
        ],
      })
    );
  }),
  J = (0, _.memo)(function ({
    id: e,
    label: t,
    tone: n,
    active: r,
    onOpen: i,
  }) {
    return (
      (G.chipRenders += 1),
      (0, v.jsxs)(`button`, {
        type: `button`,
        "aria-label": t,
        title:
          n === `normal`
            ? t
            : `${t} · ${n === `atrasado` ? `Atrasado` : `Pendência aberta`}`,
        onClick: () => i(e),
        "data-tone": n,
        "aria-current": r ? `true` : void 0,
        className: `flex min-w-0 items-center gap-1 truncate rounded border px-1.5 py-1 text-left ${V[n]} ${r ? `ring-2 ring-accent` : ``}`,
        children: [
          n === `atrasado` &&
            (0, v.jsx)(`span`, {
              role: `img`,
              "aria-label": `Atrasado`,
              className: `shrink-0`,
              children: (0, v.jsx)(d, { name: `clock`, size: 12 }),
            }),
          n === `pendencia` &&
            (0, v.jsx)(`span`, {
              role: `img`,
              "aria-label": `Pendência aberta`,
              className: `shrink-0`,
              children: (0, v.jsx)(d, { name: `checklist`, size: 12 }),
            }),
          (0, v.jsx)(`span`, { className: `truncate`, children: t }),
        ],
      })
    );
  });
export {
  A as a,
  b as c,
  S as d,
  T as f,
  k as i,
  w as l,
  y as m,
  K as n,
  z as o,
  D as p,
  M as r,
  N as s,
  q as t,
  O as u,
};
