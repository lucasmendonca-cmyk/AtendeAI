import {
  Cn as e,
  Dt as t,
  Ft as n,
  G as r,
  Ht as i,
  Tn as a,
  V as o,
  Z as s,
  an as c,
  ht as l,
  i as u,
  rt as d,
  st as f,
  tn as p,
  un as m,
  xn as h,
  yn as g,
} from "./shared.js";
import {
  a as _,
  m as v,
  n as y,
  p as b,
  r as x,
} from "./quickkanban.js";
var S = h(),
  C = a(e(), 1),
  w = p(),
  T = 16,
  E = (e) => Math.min(480, Math.max(200, Math.round(e))),
  ee = `Sem responsável`,
  te = `text/plain`,
  D = `rounded-full border border-gray-300 bg-white px-3 py-1 text-xs`,
  O = { cardRenders: 0 },
  ne = `Aprove ou devolva este atendimento antes de mudar a etapa.`,
  k = `aguardando_aprovacao`,
  A = {
    ok: `bg-gray-100 text-gray-700`,
    late: `bg-red-100 font-semibold text-red-700`,
    done: `bg-green-100 text-green-700`,
  };
function j({
  leads: e,
  group: a,
  funnel: c,
  origins: f,
  sellers: p,
  role: m,
  me: h,
  now: g,
  lockOf: _,
  onMove: v,
  onOpen: b,
  onApprove: x,
  onReturn: S,
  widths: T,
  onWidths: O,
}) {
  let [A, j] = (0, C.useState)(``),
    [P, F] = (0, C.useState)(``),
    [I, re] = (0, C.useState)(!1),
    [L, ie] = (0, C.useState)(``),
    [ae, R] = (0, C.useState)(null),
    [oe, z] = (0, C.useState)(null),
    [se, ce] = (0, C.useState)({}),
    B = T ?? se,
    [V, H] = (0, C.useState)(null),
    U = (0, C.useRef)(B);
  U.current = B;
  let W = (0, C.useCallback)(
      (e) => {
        ((U.current = e), O && O(e), (T && O) || ce(e));
      },
      [O, T],
    ),
    G = (0, C.useCallback)(
      (e, t) => {
        let n = E(t);
        (W({ ...U.current, [e]: n }), H(n));
      },
      [W],
    ),
    [K, q] = (0, C.useState)(null),
    le = (0, C.useCallback)((e, t) => q({ id: e, w: E(t) }), []),
    ue = (0, C.useCallback)(
      (e, t) => {
        (q(null), G(e, t));
      },
      [G],
    ),
    J = (e) => (K?.id === e ? K.w : (B[e] ?? 256)),
    de = () => {
      V !== null && W(Object.fromEntries(c.map((e) => [e.id, V])));
    },
    fe = () => {
      (W({}), H(null));
    },
    pe = (0, C.useMemo)(() => new Map(f.map((e) => [e.id, e.name])), [f]),
    me = (0, C.useMemo)(() => (a ? o(a) : new Map()), [a]),
    he = (e) => (e ? (p.find((t) => t.id === e)?.name ?? ``) : ee),
    Y = (0, C.useMemo)(() => {
      let n = L.trim().toLocaleLowerCase(`pt-BR`);
      return e.filter(
        (e) =>
          !(
            (m !== `gerente` && t(e)) ||
            (m === `gerente` &&
              A &&
              (A === `sem` ? e.ownerId !== null : e.ownerId !== A)) ||
            (I && (!h || e.ownerId !== h.id)) ||
            (P && (e.origin ?? null) !== P) ||
            (n &&
              !e.name.toLocaleLowerCase(`pt-BR`).includes(n) &&
              !(
                e.name.trim() === `` &&
                y(e)
                  .replace(/\D/g, ``)
                  .includes(n.replace(/\D/g, ``) || `\0`)
              ))
          ),
      );
    }, [e, m, A, I, h, P, L]),
    X = Y.filter((e) => t(e)),
    Z = X.length ? Y.filter((e) => !t(e)) : Y,
    ge = Z.filter((e) => !i(c, e.stage)),
    _e = c.map((e) => ({
      id: e.id,
      name: e.name,
      color: e.color,
      items: Z.filter((t) => t.stage === e.id),
    }));
  ge.length && _e.push({ id: ``, name: n, color: `#9CA3AF`, items: ge });
  let ve = new Set(
      Object.values(a?.tasks ?? {})
        .filter((e) => s(e, g) && (m === `gerente` || e.assignee === h?.id))
        .map((e) => e.leadId),
    ),
    ye = async (e, n) => {
      if (!n || n === e.stage) return;
      let r = t(e) ? ne : _(e);
      if (r) R(r);
      else {
        R(null);
        try {
          await v(e.id, n);
        } catch (e) {
          R(`Não foi possível mover: ${e.message}`);
        }
      }
    },
    Q = (0, C.useRef)({
      leads: e,
      move: ye,
      onOpen: b,
      onApprove: x,
      onReturn: S,
    });
  Q.current = { leads: e, move: ye, onOpen: b, onApprove: x, onReturn: S };
  let be = (0, C.useCallback)((e, t) => {
      let n = Q.current.leads.find((t) => t.id === e);
      n && Q.current.move(n, t);
    }, []),
    xe = (0, C.useCallback)((e) => Q.current.onOpen(e), []),
    Se = (0, C.useCallback)(async (e) => {
      await Q.current.onApprove?.(e);
    }, []),
    Ce = (0, C.useCallback)(async (e, t) => {
      await Q.current.onReturn?.(e, t);
    }, []),
    $ = m === `gerente` && !!x && !!S,
    we = (e, t) => {
      (e.preventDefault(), z(null));
      let n = e.dataTransfer.getData(te);
      n && t && be(n, t);
    };
  return (0, w.jsxs)(`div`, {
    "data-testid": `kanban`,
    className: `flex h-full flex-col`,
    children: [
      (0, w.jsxs)(`div`, {
        className: `flex flex-wrap items-center gap-2 border-b border-gray-200 px-3 py-2`,
        children: [
          m === `gerente` &&
            (0, w.jsxs)(`select`, {
              "aria-label": `Vendedor`,
              className: D,
              value: A,
              onChange: (e) => j(e.target.value),
              children: [
                (0, w.jsx)(`option`, {
                  value: ``,
                  children: `Todos os vendedores`,
                }),
                p.map((e) =>
                  (0, w.jsx)(`option`, { value: e.id, children: u(e) }, e.id),
                ),
                (0, w.jsx)(`option`, { value: `sem`, children: ee }),
              ],
            }),
          (0, w.jsxs)(`select`, {
            "aria-label": `Origem`,
            className: D,
            value: P,
            onChange: (e) => F(e.target.value),
            children: [
              (0, w.jsx)(`option`, { value: ``, children: `Todas as origens` }),
              f.map((e) =>
                (0, w.jsx)(`option`, { value: e.id, children: e.name }, e.id),
              ),
            ],
          }),
          h &&
            (0, w.jsxs)(`label`, {
              className: `${D} flex items-center gap-1`,
              children: [
                (0, w.jsx)(`input`, {
                  type: `checkbox`,
                  checked: I,
                  onChange: (e) => re(e.target.checked),
                }),
                `Só os meus`,
              ],
            }),
          (0, w.jsx)(`input`, {
            "aria-label": `Buscar por nome`,
            type: `search`,
            placeholder: `Buscar por nome`,
            className: `${D} min-w-0 flex-1`,
            value: L,
            onChange: (e) => ie(e.target.value),
          }),
          (0, w.jsx)(`button`, {
            type: `button`,
            className: D,
            disabled: V === null,
            onClick: de,
            title:
              V === null ? `Ajuste a largura de uma coluna primeiro.` : void 0,
            children: `Aplicar esta largura a todas`,
          }),
          (0, w.jsx)(`button`, {
            type: `button`,
            className: D,
            onClick: fe,
            children: `Restaurar larguras`,
          }),
        ],
      }),
      ae &&
        (0, w.jsx)(`p`, {
          role: `alert`,
          className: `px-3 pt-2 text-xs text-red-700`,
          children: ae,
        }),
      (0, w.jsxs)(`div`, {
        className: `flex flex-1 gap-3 overflow-x-auto p-3`,
        children: [
          X.length > 0 &&
            (0, w.jsxs)(`section`, {
              "aria-label": `Aguardando aprovação`,
              style: { width: `${J(k)}px` },
              className: `relative flex shrink-0 flex-col rounded-md border-t-4 border-amber-400 bg-amber-50`,
              children: [
                (0, w.jsxs)(`h3`, {
                  className: `px-2 pt-2 text-sm font-semibold`,
                  children: [
                    `Aguardando aprovação`,
                    ` `,
                    (0, w.jsx)(`span`, {
                      className: `font-normal text-gray-500`,
                      children: X.length,
                    }),
                  ],
                }),
                (0, w.jsx)(`p`, {
                  className: `px-2 pb-2 text-xs text-gray-600`,
                  children: `Aprovar: kit zera e o lead vai para Concluído. Devolver: volta ao vendedor com motivo.`,
                }),
                (0, w.jsx)(`div`, {
                  className: `flex flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2`,
                  children: X.map((e) => {
                    let t = l(e, a?.kits);
                    return (0, w.jsx)(
                      N,
                      {
                        lead: e,
                        lock: ne,
                        originName: pe.get(e.origin ?? ``) ?? null,
                        ownerName: he(e.ownerId),
                        waitText: null,
                        waitTone: null,
                        overdue: ve.has(e.id),
                        kitDone: t.done,
                        kitTotal: t.total,
                        onOpen: xe,
                        onApprove: $ ? Se : void 0,
                        onReturn: $ ? Ce : void 0,
                      },
                      e.id,
                    );
                  }),
                }),
                (0, w.jsx)(M, {
                  id: k,
                  name: `Aguardando aprovação`,
                  width: J(k),
                  onPreview: le,
                  onWidth: ue,
                }),
              ],
            }),
          _e.map((e) => {
            let t = e.items.reduce((e, t) => e + (t.value ?? 0), 0);
            return (0, w.jsxs)(
              `section`,
              {
                "aria-label": e.name,
                onDragOver: (t) => {
                  e.id && (t.preventDefault(), z(e.id));
                },
                onDragLeave: (t) => {
                  t.currentTarget.contains(t.relatedTarget) ||
                    z((t) => (t === e.id ? null : t));
                },
                onDrop: (t) => we(t, e.id),
                style: {
                  borderTopColor: e.color,
                  width: `${J(e.id || `missing`)}px`,
                },
                className: `relative flex shrink-0 flex-col rounded-md border-t-4 bg-gray-50 ${oe === e.id ? `ring-2 ring-primary` : ``}`,
                children: [
                  (0, w.jsxs)(`h3`, {
                    className: `px-2 py-2 text-sm font-semibold`,
                    children: [
                      e.name,
                      ` `,
                      (0, w.jsxs)(`span`, {
                        className: `font-normal text-gray-500`,
                        children: [e.items.length, ` · `, d(t)],
                      }),
                    ],
                  }),
                  (0, w.jsx)(`div`, {
                    className: `flex flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2`,
                    children: e.items.map((e) => {
                      let t = a ? r(me.get(e.id), g, a) : null,
                        n = l(e, a?.kits);
                      return (0, w.jsx)(
                        N,
                        {
                          lead: e,
                          lock: _(e),
                          originName: pe.get(e.origin ?? ``) ?? null,
                          ownerName: he(e.ownerId),
                          waitText: t?.text ?? null,
                          waitTone: t?.tone ?? null,
                          overdue: ve.has(e.id),
                          kitDone: n.done,
                          kitTotal: n.total,
                          onOpen: xe,
                        },
                        e.id,
                      );
                    }),
                  }),
                  (0, w.jsx)(M, {
                    id: e.id || `missing`,
                    name: e.name,
                    width: J(e.id || `missing`),
                    onPreview: le,
                    onWidth: ue,
                  }),
                ],
              },
              e.id || `missing`,
            );
          }),
        ],
      }),
    ],
  });
}
function M({ id: e, name: t, width: n, onPreview: r, onWidth: i }) {
  let a = (0, C.useRef)(null);
  return (
    (0, C.useEffect)(() => () => a.current?.(), []),
    (0, w.jsx)(`div`, {
      role: `separator`,
      "aria-orientation": `vertical`,
      "aria-label": `Largura da coluna ${t}`,
      tabIndex: 0,
      "aria-valuenow": n,
      "aria-valuemin": 200,
      "aria-valuemax": 480,
      title: `Arraste para mudar a largura`,
      onMouseDown: (t) => {
        if (t.button !== 0) return;
        (t.preventDefault(), t.stopPropagation(), a.current?.());
        let o = t.clientX,
          s = n,
          c = () => {
            (window.removeEventListener(`mousemove`, u),
              window.removeEventListener(`mouseup`, d),
              (a.current = null));
          },
          l = (t) => {
            (c(), i(e, s + t - o));
          },
          u = (t) => {
            t.buttons === 0 ? l(t.clientX) : r(e, s + t.clientX - o);
          },
          d = (e) => l(e.clientX);
        (window.addEventListener(`mousemove`, u),
          window.addEventListener(`mouseup`, d),
          (a.current = c));
      },
      onKeyDown: (t) => {
        t.key === `ArrowRight`
          ? (t.preventDefault(), i(e, n + T))
          : t.key === `ArrowLeft` && (t.preventDefault(), i(e, n - T));
      },
      onClick: (e) => e.stopPropagation(),
      className: `absolute -right-1.5 top-0 h-full w-3 cursor-col-resize rounded hover:bg-primary/20 focus:bg-primary/20 focus:outline-none`,
    })
  );
}
var N = (0, C.memo)(function ({
    lead: e,
    lock: t,
    originName: n,
    ownerName: r,
    waitText: i,
    waitTone: a,
    overdue: o,
    kitDone: s,
    kitTotal: c,
    onOpen: l,
    onApprove: u,
    onReturn: f,
  }) {
    O.cardRenders += 1;
    let p = [e.value == null ? null : d(e.value), n]
        .filter(Boolean)
        .join(` · `),
      m = [c > 0 ? `Kit ${s} de ${c}` : null, r].filter(Boolean).join(` · `),
      h = y(e);
    return (0, w.jsxs)(`article`, {
      "aria-label": h,
      draggable: !t,
      title: t ?? void 0,
      onClick: () => l(e.id),
      onDragStart: (t) => {
        (t.dataTransfer.setData(te, e.id),
          (t.dataTransfer.effectAllowed = `move`));
      },
      className: `space-y-1 rounded-md border border-gray-200 bg-white p-2 text-xs shadow-sm ${t ? `cursor-pointer` : `cursor-grab`}`,
      children: [
        (0, w.jsx)(`button`, {
          type: `button`,
          "aria-label": `Abrir conversa com ${h}`,
          className: `block w-full truncate text-left text-sm font-semibold hover:underline`,
          children: h,
        }),
        p && (0, w.jsx)(`p`, { className: `text-gray-600`, children: p }),
        (i || o) &&
          (0, w.jsxs)(`div`, {
            className: `flex flex-wrap gap-1`,
            children: [
              i &&
                a &&
                (0, w.jsx)(`span`, {
                  className: `rounded-full px-2 py-0.5 ${A[a]}`,
                  children: i,
                }),
              o &&
                (0, w.jsx)(`span`, {
                  className: `rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-700`,
                  children: `Pendência atrasada`,
                }),
            ],
          }),
        m && (0, w.jsx)(`p`, { className: `text-gray-500`, children: m }),
        e.conclusion?.state === `devolvido` &&
          (0, w.jsxs)(`p`, {
            className: `rounded bg-amber-50 px-1 text-amber-900`,
            children: [`Devolvido: `, e.conclusion.reason],
          }),
        u &&
          f &&
          (0, w.jsx)(v, {
            onApprove: () => u(e.id),
            onReturn: (t) => f(e.id, t),
          }),
      ],
    });
  }),
  P = 2e4,
  F = 1e3,
  I = 15e3,
  re = `O Kanban não está disponível agora: veja o aviso no painel do WhatsApp Web.`;
function L({ connect: e, onReplaced: t = () => window.close() }) {
  let [n, r] = (0, C.useState)(null),
    [i, a] = (0, C.useState)(`carregando`),
    o = (0, C.useRef)(null),
    s = (0, C.useRef)(new Map()),
    [c, l] = b(),
    u = (0, C.useRef)(t);
  ((u.current = t),
    (0, C.useEffect)(() => {
      let t = !0,
        n,
        i = () => {
          if (!t) return;
          let c;
          try {
            c = e();
          } catch {
            n = setTimeout(i, F);
            return;
          }
          ((o.current = c),
            c.onMessage.addListener((e) => {
              if (t && o.current === c && e && typeof e == `object`) {
                if (e.t === `kanban:replaced`)
                  ((t = !1), clearTimeout(n), (o.current = null), u.current());
                else if (e.t === `kanban:none`) (a(`sem_whatsapp`), r(null));
                else if (e.t === `kanban:state`)
                  (r(e.model), a(e.model ? `ok` : `indisponivel`));
                else if (e.t === `kanban:reply`) {
                  let t = s.current.get(e.reqId);
                  if (!t) return;
                  (s.current.delete(e.reqId),
                    clearTimeout(t.timer),
                    e.ok
                      ? t.resolve()
                      : t.reject(Error(e.error || `recusado.`)));
                }
              }
            }),
            c.onDisconnect.addListener(() => {
              o.current === c &&
                ((o.current = null), t && (n = setTimeout(i, F)));
            }));
        };
      i();
      let c = setInterval(() => {
        try {
          o.current?.postMessage({ t: `kanban:ping` });
        } catch {}
      }, P);
      return () => {
        ((t = !1), clearTimeout(n), clearInterval(c));
        let e = o.current;
        o.current = null;
        try {
          e?.disconnect();
        } catch {}
      };
    }, [e]));
  let d = (0, C.useCallback)(
      (e) =>
        new Promise((t, n) => {
          let r = o.current;
          if (!r) {
            n(Error(x));
            return;
          }
          let i = f(),
            a = setTimeout(() => {
              (s.current.delete(i), n(Error(`o WhatsApp Web não respondeu.`)));
            }, I);
          (s.current.set(i, { resolve: t, reject: n, timer: a }),
            r.postMessage({ ...e, reqId: i }));
        }),
      [],
    ),
    p = (0, C.useCallback)(
      (e, t) => d({ t: `kanban:move`, leadId: e, stage: t }),
      [d],
    ),
    m = (0, C.useCallback)(
      (e) => d({ t: `kanban:act`, leadId: e, act: `aprovar` }),
      [d],
    ),
    h = (0, C.useCallback)(
      (e, t) => d({ t: `kanban:act`, leadId: e, act: `devolver`, reason: t }),
      [d],
    ),
    g = (0, C.useCallback)((e) => {
      o.current?.postMessage({ t: `kanban:open`, leadId: e });
    }, []),
    _ = (0, C.useCallback)((e) => n?.locks[e.id] ?? null, [n]),
    v = (0, C.useMemo)(() => new Date(n?.now ?? Date.now()), [n]);
  return i !== `ok` || !n
    ? (0, w.jsx)(`p`, {
        role: `status`,
        className: `flex h-screen items-center justify-center p-6 text-center text-sm text-gray-600`,
        children:
          i === `sem_whatsapp`
            ? x
            : i === `indisponivel`
              ? re
              : `Conectando ao WhatsApp Web…`,
      })
    : (0, w.jsx)(`div`, {
        className: `h-screen`,
        children: (0, w.jsx)(j, {
          leads: n.leads,
          group: n.group,
          funnel: n.funnel,
          origins: n.origins,
          sellers: n.sellers,
          role: n.role,
          me: n.me,
          now: v,
          lockOf: _,
          onMove: p,
          onOpen: g,
          onApprove: m,
          onReturn: h,
          widths: c,
          onWidths: l,
        }),
      });
}
(m()
  .then((e) => {
    (g(e.palette), c(e.fontScale));
  })
  .catch(() => {}),
  (0, S.createRoot)(document.getElementById(`root`)).render(
    (0, w.jsx)(L, {
      connect: () => chrome.runtime.connect({ name: _ }),
      // 1.1.0 (item 4): dentro do painel geral (iframe) não fecha a página; avisa o painel.
      ...(window.parent !== window
        ? {
            onReplaced: () =>
              window.parent.postMessage(
                { t: `aa-kanban:replaced` },
                location.origin,
              ),
          }
        : {}),
    }),
  ));
