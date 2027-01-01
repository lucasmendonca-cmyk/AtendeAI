import {
  $t as e,
  A as t,
  Cn as n,
  D as r,
  E as i,
  F as a,
  Gt as o,
  Lt as s,
  Mt as c,
  Nt as l,
  O as u,
  P as d,
  Pt as f,
  Rt as p,
  S as m,
  Sn as h,
  T as g,
  Tn as _,
  Ut as v,
  Wt as y,
  Xt as b,
  Yt as x,
  Z as S,
  _ as C,
  _n as w,
  a as T,
  an as E,
  b as D,
  c as O,
  cn as k,
  ct as A,
  d as j,
  dn as M,
  en as N,
  en as aaIcon,
  et as P,
  f as F,
  fn as I,
  gn as L,
  hn as R,
  i as z,
  in as B,
  j as V,
  k as H,
  l as U,
  m as W,
  mn as G,
  on as K,
  pn as q,
  r as J,
  rn as ee,
  rt as te,
  sn as ne,
  st as re,
  tn as ie,
  u as ae,
  un as Y,
  vn as oe,
  w as se,
  wn as ce,
  xn as le,
  yn as ue,
} from "./shared.js";
import {
  A as de,
  At as fe,
  C as pe,
  Ct as me,
  Dt as he,
  Et as ge,
  Ft as _e,
  Ht as ve,
  It as ye,
  M as be,
  Mt as xe,
  N as Se,
  Nt as Ce,
  Ot as we,
  Pt as Te,
  Qt as Ee,
  S as De,
  T as Oe,
  Tt as ke,
  Vt as Ae,
  Yt as je,
  _ as Me,
  _t as Ne,
  a as Pe,
  an as Fe,
  c as Ie,
  cn as Le,
  ct as Re,
  dn as ze,
  dt as Be,
  f as Ve,
  fn as He,
  ft as Ue,
  g as We,
  gt as Ge,
  h as Ke,
  ht as qe,
  i as Je,
  jt as Ye,
  k as Xe,
  kt as Ze,
  l as Qe,
  ln as $e,
  lt as et,
  m as tt,
  mt as nt,
  n as rt,
  o as it,
  on as at,
  p as ot,
  pn as st,
  pt as ct,
  r as lt,
  sn as ut,
  t as dt,
  u as ft,
  un as pt,
  ut as mt,
  v as ht,
  vt as gt,
  w as _t,
  wt as vt,
  x as yt,
  xt as bt,
  y as xt,
  yt as St,
  z as Ct,
  zt as wt,
  aaPermsPadrao,
  aaCorNova,
  B as aaEnviarSugestao,
  Q as aaListarRespostas,
  nt as aaSalvarResposta,
  q as aaExcluirResposta,
  aaStatusSugestoes,
  aaInterpola,
  aaMotorIniciar,
  aaMotorPasso,
  aaMotorPosIA,
  aaHorarioBot,
  aaDentroHorarioBot,
  aaValidaDiasBot,
  b as aaChamarIA,
  L as aaSugListar,
  F as aaSugAceitar,
  R as aaSugRecusar,
  P as aaSugFollowup,
} from "./ui.js";
var Tt = le(),
  X = _(n(), 1),
  Et = {
    state: null,
    presences: {},
    waiting: [],
    pcNames: {},
    setor: null,
    loading: !0,
    error: null,
  },
  Dt = (e) =>
    e instanceof Fe
      ? `A pasta de trabalho está fora do alcance. Tente de novo em instantes.`
      : e instanceof ke
        ? e.message
        : `Não foi possível ler ou gravar na pasta de trabalho.`;
function Ot(e = {}) {
  let [t, n] = (0, X.useState)(Et),
    r = (0, X.useRef)(e);
  r.current = e;
  let i = (0, X.useRef)(!0),
    a = () => ({ send: r.current.send, timeoutMs: r.current.opTimeoutMs }),
    o = (0, X.useCallback)(async () => {
      try {
        let e = await (r.current.folder ?? Le)();
        if (!e) throw Error(`sem_pasta`);
        let t = await j(e);
        if (!t) throw new ke();
        let a = await F(e),
          o = await W(e),
          s = await _e(e, de),
          c = t.removed ?? {},
          l = s.filter(
            (e) =>
              !t.pcs[e.pcId] &&
              (!c[e.pcId] || (e.rejoin === !0 && e.at > c[e.pcId])),
          );
        if (!i.current) return;
        n({
          state: t,
          presences: a,
          waiting: l,
          pcNames: Object.fromEntries(s.map((e) => [e.pcId, e.name])),
          setor: o,
          loading: !1,
          error: null,
        });
      } catch (e) {
        if (!i.current) return;
        let t =
          e?.message === `sem_pasta`
            ? `A pasta de trabalho não está conectada. Abra as configurações e reconecte a pasta.`
            : Dt(e);
        n((e) => ({ ...e, loading: !1, error: t }));
      }
    }, []);
  return (
    (0, X.useEffect)(() => {
      ((i.current = !0), o());
      let t = setInterval(() => void o(), e.pollMs ?? Se(void 0) * 2);
      return () => {
        ((i.current = !1), clearInterval(t));
      };
    }, [o, e.pollMs]),
    {
      view: t,
      update: (0, X.useCallback)(
        async (e) => {
          let t = await vt(e, a());
          return (
            t.ok
              ? await o()
              : n((e) => ({
                  ...e,
                  error: t.error || `Não foi possível salvar a alteração.`,
                })),
            t.ok
          );
        },
        [o],
      ),
      reload: o,
    }
  );
}
function kt(e, t = Date.now(), n = 3e3) {
  let r = e ? Date.parse(e.at) : NaN;
  return !!e && e.online === !0 && Number.isFinite(r) && t - r <= be(n);
}
var Z = ie(),
  At = [
    { id: `hoje`, label: `Hoje` },
    { id: `7d`, label: `7 dias` },
    { id: `30d`, label: `30 dias` },
    { id: `tudo`, label: `Tudo` },
  ],
  jt = (e) =>
    e === null ? `—` : `${(e / 6e4).toFixed(1).replace(`.`, `,`)} min`,
  Mt = (e) => (e === null ? `—` : `${e.toFixed(1).replace(`.`, `,`)}%`);
function Nt({ r: e }) {
  return (0, Z.jsxs)(Z.Fragment, {
    children: [
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: e.esperas,
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: e.respondidas,
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: jt(e.mediaMs),
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: jt(e.medianaMs),
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: Mt(e.noPrazoPct),
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: jt(e.piorMs),
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: e.abertasAgora,
      }),
      (0, Z.jsx)(`td`, {
        className: `px-2 py-1 text-right`,
        children: e.atrasadasAgora,
      }),
    ],
  });
}
function Pt({ groupOpts: t } = {}) {
  let { view: n } = Ot(t),
    [r, i] = (0, X.useState)(`7d`),
    [a, o] = (0, X.useState)(null);
  (0, X.useEffect)(() => {
    (async () => {
      let [e, t] = await Promise.all([
        chrome.storage.local.get([`role`, `pcId`]),
        Y(),
      ]);
      o({ role: e.role ?? null, sellerId: t.sellerId, pcId: e.pcId ?? null });
    })();
  }, []);
  let s = n.state,
    c = (0, X.useMemo)(() => (s ? st(s, r, new Date()) : null), [s, r, n]);
  if (!a || !s || !c)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: n.loading || !a ? `Carregando…` : (n.error ?? `Sem dados.`),
    });
  let l = a.role === `gerente`,
    u = a.sellerId ?? s.sellers.find((e) => e.pcId === a.pcId)?.id ?? null,
    d = l ? c.rows : c.rows.filter((e) => e.sellerId === u),
    f = s.sla?.metaMin ?? 15;
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-4xl space-y-4 p-6`,
    children: [
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap items-center justify-between gap-2`,
        children: [
          (0, Z.jsx)(`h1`, {
            className: `text-xl font-semibold`,
            children: `Tempo de atendimento`,
          }),
          (0, Z.jsx)(`div`, {
            role: `group`,
            "aria-label": `Período`,
            className: `flex gap-1`,
            children: At.map((e) =>
              (0, Z.jsx)(
                `button`,
                {
                  type: `button`,
                  "aria-pressed": r === e.id,
                  onClick: () => i(e.id),
                  className: `rounded-md border px-3 py-1 text-sm ${r === e.id ? `border-primary bg-primary text-white` : `border-gray-300 bg-white`}`,
                  children: e.label,
                },
                e.id,
              ),
            ),
          }),
        ],
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children:
          s.sla?.enabled === !1
            ? `O controle do tempo de atendimento está desligado.`
            : `Meta de resposta: ${f} min, contados só no horário de atendimento.`,
      }),
      d.every((e) => e.esperas === 0) &&
        (0, Z.jsx)(`p`, {
          className: `text-sm text-gray-500`,
          children: `Ainda não há esperas neste período.`,
        }),
      (0, Z.jsx)(`div`, {
        className: `overflow-x-auto rounded-lg border border-gray-200 bg-white`,
        children: (0, Z.jsxs)(`table`, {
          className: `w-full text-sm`,
          children: [
            (0, Z.jsx)(`thead`, {
              className: `bg-gray-50 text-left text-xs text-gray-600`,
              children: (0, Z.jsxs)(`tr`, {
                children: [
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1`,
                    children: `Vendedor`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Esperas`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Respondidas`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Média`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Mediana`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `% no prazo`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Pior`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Abertas agora`,
                  }),
                  (0, Z.jsx)(`th`, {
                    className: `px-2 py-1 text-right`,
                    children: `Atrasadas agora`,
                  }),
                ],
              }),
            }),
            (0, Z.jsxs)(`tbody`, {
              children: [
                d.map((e) =>
                  (0, Z.jsxs)(
                    `tr`,
                    {
                      className: `border-t border-gray-100`,
                      children: [
                        (0, Z.jsx)(`th`, {
                          scope: `row`,
                          className: `px-2 py-1 text-left font-medium`,
                          children: e.name,
                        }),
                        (0, Z.jsx)(Nt, { r: e }),
                      ],
                    },
                    e.sellerId,
                  ),
                ),
                l &&
                  d.length > 1 &&
                  (0, Z.jsxs)(`tr`, {
                    className: `border-t border-gray-300 font-semibold`,
                    children: [
                      (0, Z.jsx)(`th`, {
                        scope: `row`,
                        className: `px-2 py-1 text-left`,
                        children: `Total`,
                      }),
                      (0, Z.jsx)(Nt, { r: c.totais }),
                    ],
                  }),
              ],
            }),
          ],
        }),
      }),
      l &&
        (0, Z.jsx)(e, {
          variant: `ghost`,
          onClick: () => {
            let e = URL.createObjectURL(
                new Blob([`﻿` + He(c, s.sellers)], {
                  type: `text/csv;charset=utf-8`,
                }),
              ),
              t = document.createElement(`a`);
            ((t.href = e),
              (t.download = `atendimento-${r}.csv`),
              t.click(),
              URL.revokeObjectURL(e));
          },
          children: `Baixar CSV`,
        }),
    ],
  });
}
var Ft = (e) =>
    `Isso substitui neste PC: ${e.map((e) => ct[e]).join(`, `)}. Continuar?`,
  It = (e = new Date()) =>
    `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, `0`)}-${String(e.getDate()).padStart(2, `0`)}`;
async function Lt() {
  return (await chrome.storage.local.get(`role`)).role === `gerente`
    ? `gerente`
    : `vendedor`;
}
function Rt({ parts: e, chosen: t, onChange: n, mark: r }) {
  return (0, Z.jsx)(`div`, {
    className: `space-y-1`,
    ...(r ? { "data-import": `` } : {}),
    children: e.map((e) =>
      (0, Z.jsxs)(
        `label`,
        {
          className: `flex items-center gap-2 text-sm`,
          children: [
            (0, Z.jsx)(`input`, {
              type: `checkbox`,
              checked: t.includes(e),
              onChange: (r) =>
                n(
                  r.target.checked
                    ? Be.filter((n) => n === e || t.includes(n))
                    : t.filter((t) => t !== e),
                ),
            }),
            ct[e],
          ],
        },
        e,
      ),
    ),
  });
}
function zt() {
  let [t, n] = (0, X.useState)(null),
    [r, i] = (0, X.useState)(!1),
    [a, o] = (0, X.useState)(null),
    [s, c] = (0, X.useState)([]),
    [l, u] = (0, X.useState)(null),
    [d, f] = (0, X.useState)([]),
    [p, m] = (0, X.useState)(null),
    h = (0, X.useRef)(null);
  (0, X.useEffect)(() => {
    (async () => {
      let e = await Lt();
      (o(e), c(Be.filter((t) => t !== `grupo` || e === `gerente`)));
      try {
        m((await Y()).autoBackup !== !1);
      } catch {
        m(!0);
      }
    })().catch(() => {});
  }, []);
  let g = Be.filter((e) => e !== `grupo` || a === `gerente`);
  async function _() {
    (i(!0), n(null));
    try {
      let e = await nt(a ?? (await Lt()), void 0, void 0, s),
        t = JSON.stringify(e),
        r = It(),
        i = g.every((e) => s.includes(e)),
        o = !1;
      if (i)
        try {
          let n = await Le();
          n && e.pcId && (await gt(n, e.pcId, r, t), (o = !0));
        } catch {}
      let c = URL.createObjectURL(new Blob([t], { type: `application/json` })),
        l = document.createElement(`a`);
      ((l.href = c),
        (l.download = `atendeai-backup-${r}${i ? `` : `-parcial`}.json`),
        l.click(),
        URL.revokeObjectURL(c),
        n({
          kind: `ok`,
          text: i
            ? o
              ? `Backup feito: salvo na pasta de trabalho e baixado.`
              : `Backup baixado. (A pasta de trabalho não está disponível agora.)`
            : `Backup parcial baixado. (Só o backup completo é guardado na pasta de trabalho.)`,
        }));
    } catch {
      n({ kind: `erro`, text: `Não foi possível fazer o backup.` });
    } finally {
      i(!1);
    }
  }
  async function v(e) {
    if ((h.current && (h.current.value = ``), e)) {
      (n(null), u(null));
      try {
        let t = Ge(JSON.parse(await e.text())),
          n = a ?? (await Lt()),
          r = qe(t).filter((e) => e !== `grupo` || n === `gerente`);
        if (!r.length) throw Error(Ue);
        (u({ b: t, parts: r }), f(r));
      } catch {
        n({ kind: `erro`, text: Ue });
      }
    }
  }
  async function y() {
    if (l && d.length && window.confirm(Ft(d))) {
      (i(!0), n(null));
      try {
        (await Ne(l.b, {
          folder: await Le().catch(() => null),
          role: a ?? (await Lt()),
          parts: d,
        }),
          n({ kind: `ok`, text: `Importação concluída.` }),
          u(null),
          d.includes(`config`) && m((await Y()).autoBackup !== !1));
      } catch (e) {
        n({
          kind: `erro`,
          text:
            e.message === `Arquivo de backup inválido.`
              ? Ue
              : `Não foi possível importar o backup.`,
        });
      } finally {
        i(!1);
      }
    }
  }
  async function b(e) {
    m(e);
    try {
      await G({ autoBackup: e });
    } catch {
      n({ kind: `erro`, text: `Não foi possível salvar a opção.` });
    }
  }
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-md space-y-6 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Backup`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Escolha o que vai para o backup e o que trazer de um arquivo. No gerente, Configurações leva também a licença: restaurada, ela vale até o vencimento.`,
      }),
      (0, Z.jsxs)(`section`, {
        "aria-labelledby": `bk-fazer`,
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`h2`, {
            id: `bk-fazer`,
            className: `font-medium`,
            children: `Fazer backup`,
          }),
          a && (0, Z.jsx)(Rt, { parts: g, chosen: s, onChange: c }),
          (0, Z.jsx)(e, {
            onClick: () => void _(),
            disabled: r || !s.length,
            children: `Fazer backup agora`,
          }),
        ],
      }),
      (0, Z.jsxs)(`section`, {
        "aria-labelledby": `bk-importar`,
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`h2`, {
            id: `bk-importar`,
            className: `font-medium`,
            children: `Importar de arquivo`,
          }),
          (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-600`,
            children: `Cada parte marcada substitui a mesma parte neste PC. O que não for marcado continua como está.`,
          }),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            onClick: () => h.current?.click(),
            disabled: r,
            children: `Escolher arquivo…`,
          }),
          (0, Z.jsx)(`input`, {
            ref: h,
            type: `file`,
            accept: `application/json,.json`,
            "aria-label": `Arquivo de backup`,
            className: `hidden`,
            onChange: (e) => void v(e.target.files?.[0]),
          }),
          l &&
            (0, Z.jsxs)(Z.Fragment, {
              children: [
                (0, Z.jsx)(Rt, {
                  parts: l.parts,
                  chosen: d,
                  onChange: f,
                  mark: !0,
                }),
                (0, Z.jsx)(e, {
                  onClick: () => void y(),
                  disabled: r || !d.length,
                  children: `Importar selecionados`,
                }),
              ],
            }),
        ],
      }),
      (0, Z.jsxs)(`section`, {
        "aria-labelledby": `bk-auto`,
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`h2`, {
            id: `bk-auto`,
            className: `font-medium`,
            children: `Backup automático diário`,
          }),
          (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-600`,
            children: `Quando ligado, guarda tudo uma vez por dia na pasta de trabalho e mantém os 7 mais recentes.`,
          }),
          p !== null &&
            (0, Z.jsxs)(`div`, {
              role: `radiogroup`,
              "aria-labelledby": `bk-auto`,
              className: `flex gap-4 text-sm`,
              children: [
                (0, Z.jsxs)(`label`, {
                  className: `flex items-center gap-1`,
                  children: [
                    (0, Z.jsx)(`input`, {
                      type: `radio`,
                      name: `autoBackup`,
                      checked: p,
                      onChange: () => void b(!0),
                    }),
                    `Sim`,
                  ],
                }),
                (0, Z.jsxs)(`label`, {
                  className: `flex items-center gap-1`,
                  children: [
                    (0, Z.jsx)(`input`, {
                      type: `radio`,
                      name: `autoBackup`,
                      checked: !p,
                      onChange: () => void b(!1),
                    }),
                    `Não`,
                  ],
                }),
              ],
            }),
        ],
      }),
      t &&
        (0, Z.jsx)(`p`, {
          role: t.kind === `erro` ? `alert` : `status`,
          className: `text-sm ${t.kind === `erro` ? `text-red-700` : `text-green-700`}`,
          children: t.text,
        }),
    ],
  });
}
var Bt = `atendeai-empresa.json`,
  Vt = (e) => (typeof e == `string` ? e.trim().slice(0, 120) : ``);
async function Ht(e) {
  let t = await e.readText(Bt);
  if (t === null) return null;
  try {
    let e = JSON.parse(t);
    return !e ||
      e.format !== 1 ||
      typeof e.masterHash != `string` ||
      !e.masterHash
      ? null
      : {
          format: 1,
          nome: Vt(e.nome),
          razaoSocial: Vt(e.razaoSocial),
          cnpj: Vt(e.cnpj),
          cidadeUf: Vt(e.cidadeUf),
          masterHash: e.masterHash,
          criadoEm: typeof e.criadoEm == `string` ? e.criadoEm : ``,
        };
  } catch {
    return null;
  }
}
var Ut = (e) => ({
  nome: Vt(e.nome),
  razaoSocial: Vt(e.razaoSocial),
  cnpj: Vt(e.cnpj),
  cidadeUf: Vt(e.cidadeUf),
});
async function Wt(e, t, n) {
  if ((await e.readText(`atendeai-empresa.json`)) !== null)
    throw Error(`A empresa já foi criada nesta pasta.`);
  let r = { format: 1, ...Ut(t), masterHash: n, criadoEm: A() };
  await e.writeText(Bt, JSON.stringify(r));
}
async function Gt(e, t) {
  let n = await Ht(e);
  return !!n && n.masterHash === (await g(t));
}
function Kt(e, t) {
  let n = (e) => (e ? `${t}/${e}` : t);
  return {
    readText: (t) => e.readText(n(t)),
    writeText: (t, r) => e.writeText(n(t), r),
    writeBlob: (t, r) => e.writeBlob(n(t), r),
    readBlob: (t) => e.readBlob(n(t)),
    list: (t) => e.list(n(t)),
    remove: (t) => e.remove(n(t)),
  };
}
async function qt(e) {
  let t = [];
  for (let n of await e.list(``)) {
    if (n === `atendeai-empresa.json` || n.includes(`/`)) continue;
    let r = await W(Kt(e, n));
    r && t.push({ dirName: n, prefix: r.prefix, name: r.name });
  }
  return t;
}
async function Jt(e, t) {
  let n = H(t),
    r = {
      error: `pasta_errada`,
      message: `Esta pasta não tem o setor ${n}. Escolha a pasta da empresa ou a pasta do setor.`,
    };
  if ((await e.readText(T.root)) !== null)
    return (await W(e))?.prefix === n ? { folder: e, viaRoot: !1 } : r;
  let i = await qt(e),
    a = i.find(
      (e) => e.prefix === n && H(e.dirName.split(` - `)[0] ?? ``) === n,
    );
  return a
    ? { folder: Kt(e, a.dirName), viaRoot: !0, dirName: a.dirName }
    : i.length || (await Ht(e))
      ? r
      : {
          error: `nao_encontrado`,
          message: `Nenhum setor do AtendeAI nesta pasta. Escolha a pasta da empresa ou a pasta do setor.`,
        };
}
async function Yt(e, t, n, r, i, a = A()) {
  if (!(await Gt(e, r)))
    return { ok: !1, message: `Código mestre não confere.` };
  let o = Object.entries(t.pcs)
      .filter(([e, t]) => t.role === `gerente` && e !== n)
      .map(([e]) => e),
    s = we(Ye(t, o, n, a), { t: `setManagerHash`, hash: i }),
    c = { ...(s.removed ?? {}) };
  delete c[n];
  for (let e of o) c[e] = a;
  return { ok: !0, state: { ...s, removed: c, rev: t.rev + 1, updatedAt: a } };
}
var Xt = `Guarde estes códigos. Eles aparecem só agora.`,
  Zt = `Guarde este código. Ele aparece só agora.`,
  Qt = `Compartilhe no Google Drive só a pasta deste setor com a sua equipe.`,
  $t = `Prefixo inválido: use de 2 a 6 letras ou números.`,
  en = `Esta é a pasta de um setor. Escolha a pasta da empresa (a pasta de cima, que guarda os setores).`,
  tn = `Escolha a pasta da empresa (a que tem o arquivo atendeai-empresa.json). A pasta de um setor sozinha não serve para recuperar o acesso.`,
  nn = (e, t) =>
    `${H(e)} - ${t
      .replace(/[\\/:*?"<>|]/g, ` `)
      .replace(/\s+/g, ` `)
      .trim()
      .slice(0, 60)}`;
function rn(e) {
  let t = e.replace(/\D/g, ``);
  return t.length === 10 || t.length === 11
    ? `55` + t
    : t.length >= 12 && t.length <= 13
      ? t
      : null;
}
async function an(e) {
  if ((await e.readText(T.root)) !== null) throw Error(en);
  let t = (await e.readText(Bt)) !== null,
    n = await Ht(e);
  if (t && !n)
    throw Error(
      `O arquivo da empresa (atendeai-empresa.json) está ilegível nesta pasta.`,
    );
  return {
    company: n
      ? {
          nome: n.nome,
          razaoSocial: n.razaoSocial,
          cnpj: n.cnpj,
          cidadeUf: n.cidadeUf,
        }
      : null,
  };
}
async function on(e, t, n, r) {
  let i = H(t);
  if (!V(i)) throw Error($t);
  if (!n.trim()) throw Error(`Informe o nome do setor.`);
  let a = (await qt(e)).find(
    (e) =>
      e.dirName !== r &&
      (e.prefix === i || H(e.dirName.split(` - `)[0] ?? ``) === i),
  );
  if (a) throw Error(`O prefixo ${i} já é usado pelo setor "${a.dirName}".`);
  return i;
}
async function sn(e, t) {
  let { company: n } = await an(e),
    a = await on(e, t.prefix, t.name),
    o = rn(t.whatsapp);
  if (!o) throw Error(`Informe o WhatsApp do setor com DDD.`);
  if (!n && !t.company?.nome.trim()) throw Error(`Informe o nome da empresa.`);
  let s = nn(a, t.name);
  if ((await e.list(``)).includes(s))
    throw Error(`Já existe a pasta "${s}" na pasta da empresa.`);
  let c = null;
  n || ((c = r()), await Wt(e, t.company, await g(c)));
  let l = n ?? t.company,
    u = Kt(e, s);
  await O(u, l.nome.trim(), t.pcId, o, {
    prefix: a,
    name: t.name.trim(),
    whatsapp: o,
  });
  let d = i(a),
    f = await j(u);
  if (!f) throw Error(`Não foi possível preparar a pasta do setor.`);
  return (
    await D(u, we(f, { t: `setManagerHash`, hash: await g(d) })),
    { dirName: s, folder: u, managerCode: d, masterCode: c, company: l }
  );
}
async function cn(e, n) {
  let r = t(n);
  if (!r) return { error: `Código inválido. Confira e digite de novo.` };
  if (r.kind === `mestre`)
    return { error: `Este é o código mestre. Use "Recuperar acesso".` };
  let i = await Jt(e, r.prefix);
  if (`error` in i) return { error: i.message };
  let [a, o] = await Promise.all([j(i.folder), W(i.folder)]);
  if (!a || !o)
    return {
      error: `Não foi possível ler os dados deste setor. Peça ao gerente para abrir o WhatsApp Web e tente de novo.`,
    };
  let s = await g(n),
    c = {
      folder: i.folder,
      viaRoot: i.viaRoot,
      dirName: i.dirName,
      setor: o,
      state: a,
      hash: s,
    };
  if (r.kind === `gerente`)
    return Ce(a, s)
      ? { kind: `gerente`, ...c }
      : { error: `Código de gerente não confere.` };
  let l = Te(a, s);
  return l.ok
    ? {
        kind: `vendedor`,
        ...c,
        sellerId: l.sellerId,
        sellerName:
          a.sellers.find((e) => e.id === l.sellerId)?.name ?? `Vendedor`,
      }
    : { error: l.message };
}
async function ln(e, t, n) {
  await ye(e.folder, {
    pcId: t,
    name: e.sellerName ?? `Vendedor`,
    machineKey: n,
    waNumber: ``,
    codeHash: e.hash,
    ...(e.state.removed?.[t] ? { rejoin: !0 } : {}),
  });
}
async function un(e) {
  if (
    (await e.readText(T.root)) !== null ||
    (await e.readText(`atendeai-empresa.json`)) === null
  )
    throw Error(tn);
  let t = await qt(e);
  if (!t.length) throw Error(`Esta empresa ainda não tem setores.`);
  return t;
}
async function dn(e, t, n, r) {
  let a = Kt(e, t),
    [o, s] = await Promise.all([j(a), W(a)]);
  if (!o || !s)
    return { ok: !1, message: `Não foi possível ler os dados deste setor.` };
  let c = i(s.prefix),
    l = await Yt(e, o, r, n, await g(c));
  return l.ok
    ? (await D(a, l.state), { ok: !0, managerCode: c, folder: a })
    : l;
}
async function fn(e) {
  try {
    let t = JSON.parse((await e.readText(T.root)) ?? `null`);
    return typeof t?.groupId == `string` ? t.groupId : ``;
  } catch {
    return ``;
  }
}
async function pn(e, t, n, r, i) {
  let { company: a } = await an(e),
    o = H(n);
  if (!V(o)) throw Error($t);
  if (!r.trim()) throw Error(`Informe o nome do setor.`);
  let s = nn(o, r),
    c = null;
  for (let n of await e.list(``))
    if (
      !(n === `atendeai-empresa.json` || n.includes(`/`)) &&
      t &&
      (await fn(Kt(e, n))) === t
    ) {
      c = n;
      break;
    }
  if (!c)
    throw Error(
      `A pasta de trabalho ainda não está dentro desta pasta da empresa. Mova a pasta "${i}" para dentro dela e confira de novo.`,
    );
  if (c !== s)
    throw Error(`Renomeie a pasta "${c}" para "${s}" e confira de novo.`);
  if (await W(Kt(e, c))) throw Error(`Esta pasta já é um setor.`);
  return (await on(e, o, r, c), { dirName: c, prefix: o, company: a });
}
async function mn(e, t) {
  if (!t.existing && !t.company?.nome.trim())
    return { error: `Informe o nome da empresa.` };
  let n = i(t.prefix);
  if (!(await t.applyManagerHash(await g(n))))
    return {
      error: `A alteração não foi salva. Abra o WhatsApp Web neste computador e tente de novo.`,
    };
  let a = Kt(e, t.dirName);
  if ((await a.readText(T.root)) === null)
    return { error: `Não foi possível ler o atendeai.json desta pasta.` };
  let o = null;
  return (
    t.existing || ((o = r()), await Wt(e, t.company, await g(o))),
    (await m(a, {
      prefix: t.prefix,
      name: t.name.trim(),
      whatsapp: t.companyNumber,
    }))
      ? { managerCode: n, masterCode: o, company: t.existing ?? t.company }
      : { error: `Não foi possível ler o atendeai.json desta pasta.` }
  );
}
function hn({ label: t, code: n, copyLabel: r }) {
  let [i, a] = (0, X.useState)(!1);
  async function o() {
    try {
      (await navigator.clipboard.writeText(n), a(!0));
    } catch {
      a(!1);
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `space-y-1`,
    children: [
      (0, Z.jsx)(`p`, { className: `text-sm font-medium`, children: t }),
      (0, Z.jsxs)(`div`, {
        className: `flex items-center gap-2`,
        children: [
          (0, Z.jsx)(`code`, {
            "aria-label": t,
            className: `flex-1 select-all rounded-md bg-gray-100 p-2 font-mono text-base tracking-wide`,
            children: n,
          }),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            "aria-label": r,
            onClick: () => void o(),
            children: i ? `Copiado` : `Copiar`,
          }),
        ],
      }),
    ],
  });
}
var gn = (e) => String(e).padStart(2, `0`);
function _n(e) {
  let t = e % 19,
    n = Math.floor(e / 100),
    r = e % 100,
    i = Math.floor(n / 4),
    a = n % 4,
    o = Math.floor((n + 8) / 25),
    s = Math.floor((n - o + 1) / 3),
    c = (19 * t + n - i - s + 15) % 30,
    l = Math.floor(r / 4),
    u = r % 4,
    d = (32 + 2 * a + 2 * l - c - u) % 7,
    f = Math.floor((t + 11 * c + 22 * d) / 451);
  return {
    m: Math.floor((c + d - 7 * f + 114) / 31),
    d: ((c + d - 7 * f + 114) % 31) + 1,
  };
}
var vn = [
  [`01-01`, `Confraternização Universal`],
  [`04-21`, `Tiradentes`],
  [`05-01`, `Dia do Trabalho`],
  [`09-07`, `Independência`],
  [`10-12`, `Nossa Senhora Aparecida`],
  [`11-02`, `Finados`],
  [`11-15`, `Proclamação da República`],
  [`11-20`, `Consciência Negra`],
  [`12-25`, `Natal`],
];
function yn(e) {
  let t = _n(e),
    n = new Date(Date.UTC(e, t.m - 1, t.d - 2)),
    r = vn.map(([t, n]) => ({ date: `${e}-${t}`, name: n }));
  return (
    r.push({
      date: `${e}-${gn(n.getUTCMonth() + 1)}-${gn(n.getUTCDate())}`,
      name: `Sexta-feira Santa`,
    }),
    r.sort((e, t) => e.date.localeCompare(t.date))
  );
}
var bn = `https://web.whatsapp.com`,
  xn = [
    `Abra chrome://settings/content/all numa aba nova.`,
    `Procure por "whatsapp".`,
    `Clique na lixeira ao lado de web.whatsapp.com e confirme.`,
    `Abra https://web.whatsapp.com e leia o QR code.`,
  ],
  Sn = {
    cacheStorage: !0,
    indexedDB: !0,
    localStorage: !0,
    serviceWorkers: !0,
    cookies: !0,
  };
async function Cn() {
  let e = !1;
  try {
    e = await chrome.permissions.request({ permissions: [`browsingData`] });
  } catch {
    e = !1;
  }
  if (!e) return `negado`;
  try {
    await chrome.browsingData.remove({ origins: [bn] }, { ...Sn });
  } catch {
    return `falhou`;
  }
  let t = [];
  try {
    t = (await chrome.tabs.query({ url: `${bn}/*` }))
      .map((e) => e.id)
      .filter((e) => e !== void 0);
  } catch {
    t = [];
  }
  if (!t.length) {
    try {
      await chrome.tabs.create({ url: bn });
    } catch {}
    return `ok`;
  }
  for (let e of t)
    try {
      await chrome.tabs.reload(e);
    } catch {}
  return `ok`;
}
var wn = `Guardar o texto das conversas neste PC`,
  Tn = `Cole a chave da IA.`,
  En = `Este computador ainda não foi cadastrado pelo gerente.`,
  Dn = [
    { day: 1, label: `Segunda` },
    { day: 2, label: `Terça` },
    { day: 3, label: `Quarta` },
    { day: 4, label: `Quinta` },
    { day: 5, label: `Sexta` },
    { day: 6, label: `Sábado` },
    { day: 0, label: `Domingo` },
  ],
  On = ({ msg: e }) =>
    e &&
    (0, Z.jsx)(`p`, {
      role: e.kind === `erro` ? `alert` : `status`,
      className: `text-sm ${e.kind === `erro` ? `text-red-700` : `text-green-700`}`,
      children: e.text,
    }),
  kn = ({ title: e, children: t }) =>
    (0, Z.jsxs)(`section`, {
      "aria-label": e,
      className: `space-y-3 rounded-md border border-gray-200 p-4`,
      children: [
        (0, Z.jsx)(`h2`, { className: `text-base font-semibold`, children: e }),
        t,
      ],
    }),
  An = `rounded-md border border-gray-300 p-2 text-sm`;
async function jn(e) {
  try {
    return await chrome.permissions.request({ origins: [K[e]] });
  } catch {
    return !1;
  }
}
function Mn({ value: t, onChange: n }) {
  return (0, Z.jsx)(kn, {
    title: `Cores`,
    children: (0, Z.jsx)(`div`, {
      className: `flex gap-2`,
      role: `group`,
      "aria-label": `Cores`,
      children: oe.map((r) =>
        (0, Z.jsxs)(
          e,
          {
            variant: r === t ? `primary` : `ghost`,
            "aria-pressed": r === t,
            onClick: () => n(r),
            children: [
              (0, Z.jsx)(`span`, {
                className: `mr-1 inline-block h-3 w-3 rounded-full align-middle`,
                style: { background: L[r].primary },
              }),
              w[r],
            ],
          },
          r,
        ),
      ),
    }),
  });
}
function Nn({ som: aaSom = `suave`, onSom: aaOnSom } = {}) {
  let [t, n] = (0, X.useState)(null);
  return (
    (0, X.useEffect)(() => {
      pe().then(n);
    }, []),
    t === null
      ? null
      : (0, Z.jsxs)(kn, {
          title: `Som dos avisos`,
          children: [
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2 text-sm`,
              children: [
                (0, Z.jsx)(`input`, {
                  type: `checkbox`,
                  checked: t,
                  onChange: (e) => {
                    (n(e.target.checked), Oe(e.target.checked));
                  },
                }),
                `Tocar som nas notificações de avisos`,
              ],
            }),
            (0, Z.jsxs)(`div`, {
              className: `flex items-center gap-2`,
              children: [
                (0, Z.jsx)(`label`, {
                  htmlFor: `aa-som-alerta`,
                  className: `text-sm`,
                  children: `Som do alerta`,
                }),
                (0, Z.jsxs)(`select`, {
                  id: `aa-som-alerta`,
                  className: An,
                  value: aaSom === `alertante` ? `alertante` : `suave`,
                  onChange: (e) => aaOnSom?.(e.target.value),
                  children: [
                    (0, Z.jsx)(`option`, { value: `suave`, children: `Suave` }),
                    (0, Z.jsx)(`option`, {
                      value: `alertante`,
                      children: `Alertante`,
                    }),
                  ],
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  title: `Ouvir o alerta`,
                  "aria-label": `Ouvir o alerta`,
                  onClick: () =>
                    void _t(aaSom === `alertante` ? `alertante` : `suave`),
                  children: (0, Z.jsx)(N, { name: `play`, size: 16 }),
                }),
              ],
            }),
          ],
        })
  );
}
function Pn({ value: e, onChange: t }) {
  return (0, Z.jsxs)(kn, {
    title: `Sincronização`,
    children: [
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-sync`,
        className: `block text-sm font-medium`,
        children: `Onde fica a pasta de trabalho`,
      }),
      (0, Z.jsxs)(`select`, {
        id: `aa-sync`,
        className: An,
        value: e >= 15e3 ? `drive` : `rede`,
        onChange: (e) => t(e.target.value === `drive` ? ne : k),
        children: [
          (0, Z.jsx)(`option`, { value: `rede`, children: `Rede local (3 s)` }),
          (0, Z.jsx)(`option`, {
            value: `drive`,
            children: `Google Drive (15 s)`,
          }),
        ],
      }),
      (0, Z.jsx)(`p`, {
        className: `text-xs text-gray-600`,
        children: `Vale na próxima vez que o WhatsApp Web for aberto.`,
      }),
    ],
  });
}
function Fn() {
  let [t, n] = (0, X.useState)(null),
    [r, i] = (0, X.useState)(null);
  if (
    ((0, X.useEffect)(() => {
      (async () => {
        let [e, t] = await Promise.all([Y(), R.kv.get(`group`)]),
          r = (t?.value?.sellers ?? []).find((t) => t.id === e.sellerId);
        n({ me: !!r, absent: !!r?.absent });
      })().catch(() => n({ me: !1, absent: !1 }));
    }, []),
    !t)
  )
    return null;
  async function a() {
    let e = !t.absent;
    (await Xe(R, { kind: `ausente`, value: e }, new Date().toISOString()),
      n({ me: !0, absent: e }),
      i({
        kind: `ok`,
        text: `Pedido enviado ao gerente. Ele chega assim que o WhatsApp Web estiver aberto.`,
      }));
  }
  return (0, Z.jsxs)(kn, {
    title: `Ausência`,
    children: [
      t.me
        ? (0, Z.jsxs)(Z.Fragment, {
            children: [
              (0, Z.jsx)(`p`, {
                className: `text-sm text-gray-600`,
                children: t.absent
                  ? `Você está ausente: não recebe contatos novos.`
                  : `Você está disponível.`,
              }),
              (0, Z.jsx)(e, {
                variant: `ghost`,
                "aria-pressed": t.absent,
                onClick: () => void a(),
                children: t.absent ? `Voltei` : `Estou ausente`,
              }),
            ],
          })
        : (0, Z.jsx)(`p`, { className: `text-sm text-gray-600`, children: En }),
      (0, Z.jsx)(On, { msg: r }),
    ],
  });
}
function In({ role: t }) {
  let [n, r] = (0, X.useState)(void 0),
    [i, a] = (0, X.useState)(``),
    [o, s] = (0, X.useState)(null),
    c = (0, X.useCallback)(async () => {
      let e = await ut().catch(() => null);
      return (
        r(
          e
            ? { name: e.handle.name, granted: e.permission === `granted` }
            : null,
        ),
        e
      );
    }, []);
  (0, X.useEffect)(() => {
    c().then(async (e) => {
      if (e?.permission !== `granted`) return;
      let t = await U(at(e.handle)).catch(() => null);
      t && a((e) => e || t);
    });
  }, [c]);
  async function l() {
    s(null);
    try {
      (await pt())
        ? s({ kind: `ok`, text: `Pasta reconectada.` })
        : s({
            kind: `erro`,
            text: `O navegador não liberou a pasta. Tente de novo.`,
          });
    } catch {
      s({ kind: `erro`, text: `Não foi possível reconectar a pasta.` });
    }
    await c();
  }
  async function u() {
    if ((s(null), t === `gerente` && !i.trim()))
      s({ kind: `erro`, text: `Informe o nome da empresa.` });
    else
      try {
        let e = await $e(),
          n = at(e),
          r = (await chrome.storage.local.get(`pcId`)).pcId ?? re();
        if ((await n.readText(`atendeai-empresa.json`)) !== null)
          throw Error(
            `Esta é a pasta da empresa. Escolha a pasta do setor (dentro dela).`,
          );
        if (t === `gerente`) await O(n, i.trim(), r);
        else if ((await n.readText(`atendeai.json`)) === null)
          throw Error(`Esta pasta ainda não foi preparada pelo gerente.`);
        (await chrome.storage.local.set({ pcId: r }),
          await ze(e),
          s({
            kind: `ok`,
            text: `Pasta conectada: ${e.name}. Reabra o WhatsApp Web para aplicar.`,
          }),
          await c());
      } catch (e) {
        if (e?.name === `AbortError`) return;
        s({
          kind: `erro`,
          text: e?.message || `Não foi possível usar esta pasta.`,
        });
      }
  }
  return (0, Z.jsxs)(kn, {
    title: `Pasta de trabalho`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children:
          n === void 0
            ? `Verificando…`
            : n === null
              ? `Nenhuma pasta conectada.`
              : n.granted
                ? `Conectada: ${n.name}`
                : `Pasta ${n.name}: o navegador precisa de nova permissão.`,
      }),
      t === `gerente` &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-cfg-company`,
              className: `block text-sm font-medium`,
              children: `Nome da empresa (para uma pasta nova)`,
            }),
            (0, Z.jsx)(`input`, {
              id: `aa-cfg-company`,
              className: `w-full ${An}`,
              value: i,
              onChange: (e) => a(e.target.value),
            }),
          ],
        }),
      (0, Z.jsxs)(`div`, {
        className: `flex gap-2`,
        children: [
          n &&
            !n.granted &&
            (0, Z.jsx)(e, {
              onClick: () => void l(),
              children: `Reconectar pasta`,
            }),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            onClick: () => void u(),
            children: n ? `Trocar pasta` : `Escolher pasta`,
          }),
        ],
      }),
      (0, Z.jsx)(On, { msg: o }),
    ],
  });
}
var Ln = { nome: ``, razaoSocial: ``, cnpj: ``, cidadeUf: `` };
function Rn({ role: t, opts: n }) {
  let { view: r, update: i } = Ot(n),
    [a, o] = (0, X.useState)(null),
    [s, c] = (0, X.useState)(!1),
    [l, u] = (0, X.useState)(null);
  if (
    ((0, X.useEffect)(() => {
      chrome.storage.local
        .get(`empresa`)
        .then((e) => o(e.empresa ?? null))
        .catch(() => {});
    }, []),
    !r.state)
  )
    return null;
  let d = r.setor;
  return (0, Z.jsxs)(kn, {
    title: `Empresa`,
    children: [
      d
        ? (0, Z.jsxs)(`dl`, {
            className: `grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm`,
            children: [
              (0, Z.jsx)(`dt`, { className: `font-medium`, children: `Setor` }),
              (0, Z.jsxs)(`dd`, { children: [d.prefix, ` - `, d.name] }),
              (0, Z.jsx)(`dt`, {
                className: `font-medium`,
                children: `WhatsApp do setor`,
              }),
              (0, Z.jsx)(`dd`, { children: d.whatsapp ?? `—` }),
              a &&
                (0, Z.jsxs)(Z.Fragment, {
                  children: [
                    (0, Z.jsx)(`dt`, {
                      className: `font-medium`,
                      children: `Empresa`,
                    }),
                    (0, Z.jsx)(`dd`, { children: a.nome || `—` }),
                    (0, Z.jsx)(`dt`, {
                      className: `font-medium`,
                      children: `Razão social`,
                    }),
                    (0, Z.jsx)(`dd`, { children: a.razaoSocial || `—` }),
                    (0, Z.jsx)(`dt`, {
                      className: `font-medium`,
                      children: `CNPJ`,
                    }),
                    (0, Z.jsx)(`dd`, { children: a.cnpj || `—` }),
                    (0, Z.jsx)(`dt`, {
                      className: `font-medium`,
                      children: `Cidade/UF`,
                    }),
                    (0, Z.jsx)(`dd`, { children: a.cidadeUf || `—` }),
                  ],
                }),
            ],
          })
        : (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-600`,
            children: `Esta pasta é de uma equipe sem empresa (entrada por vaga).`,
          }),
      d &&
        !a &&
        (0, Z.jsx)(`p`, {
          className: `text-xs text-gray-600`,
          children: `Os dados da empresa ficam no arquivo atendeai-empresa.json, na pasta da empresa.`,
        }),
      d &&
        (0, Z.jsx)(`p`, {
          className: `text-xs text-gray-600`,
          children: `Para alterar os dados da empresa é preciso o código mestre.`,
        }),
      !d &&
        t === `gerente` &&
        !s &&
        (0, Z.jsx)(e, {
          variant: `ghost`,
          onClick: () => c(!0),
          children: `Transformar em empresa`,
        }),
      !d &&
        t === `gerente` &&
        s &&
        !l &&
        (0, Z.jsx)(Bn, {
          onCancel: () => c(!1),
          applyManagerHash: (e) => i({ t: `setManagerHash`, hash: e }),
          onDone: (e, t) => {
            (o(e), u(t), c(!1));
          },
        }),
      l && (0, Z.jsx)(zn, { codes: l, onClose: () => u(null) }),
    ],
  });
}
function zn({ codes: t, onClose: n }) {
  let [r, i] = (0, X.useState)(!1);
  return (0, Z.jsxs)(`div`, {
    className: `space-y-2`,
    children: [
      (0, Z.jsx)(hn, {
        label: `Código de gerente`,
        code: t.manager,
        copyLabel: `Copiar código de gerente`,
      }),
      t.master &&
        (0, Z.jsx)(hn, {
          label: `Código mestre`,
          code: t.master,
          copyLabel: `Copiar código mestre`,
        }),
      (0, Z.jsx)(`p`, {
        className: `rounded-md border border-amber-300 bg-amber-100 p-2 text-sm font-medium text-amber-900`,
        children: t.master ? Xt : Zt,
      }),
      (0, Z.jsx)(`p`, { className: `text-sm text-gray-600`, children: Qt }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Os computadores que já estavam na equipe continuam. Para computadores novos, gere os códigos em Vendedores.`,
      }),
      (0, Z.jsxs)(`label`, {
        className: `flex items-center gap-2 text-sm`,
        children: [
          (0, Z.jsx)(`input`, {
            type: `checkbox`,
            checked: r,
            onChange: (e) => i(e.target.checked),
          }),
          t.master ? `Guardei os códigos` : `Guardei o código`,
        ],
      }),
      (0, Z.jsx)(e, { disabled: !r, onClick: n, children: `Fechar códigos` }),
    ],
  });
}
function Bn({ onCancel: t, applyManagerHash: n, onDone: r }) {
  let [i, a] = (0, X.useState)(``),
    [o, s] = (0, X.useState)(``),
    [c, l] = (0, X.useState)(null),
    [u, d] = (0, X.useState)(null),
    [f, p] = (0, X.useState)(null),
    [m, h] = (0, X.useState)(Ln),
    [g, _] = (0, X.useState)(null),
    [v, y] = (0, X.useState)(!1);
  (0, X.useEffect)(() => {
    (async () => {
      let e = await ut().catch(() => null),
        t = await Le().catch(() => null),
        n = t ? await fn(t).catch(() => ``) : ``;
      if (!n) {
        let e = (await R.kv.get(`group`))?.value;
        n = typeof e?.sync?.groupId == `string` ? e.sync.groupId : ``;
      }
      l({ name: e?.handle.name ?? `pasta de trabalho`, groupId: n });
    })();
  }, []);
  let b = i.trim() && o.trim() ? nn(i, o) : `<PREFIXO> - <Nome do setor>`;
  async function x() {
    (_(null), p(null));
    try {
      let e = await $e();
      (d(e), p(await pn(at(e), c?.groupId ?? ``, i, o, c?.name ?? ``)));
    } catch (e) {
      if (e?.name === `AbortError`) return;
      _({ kind: `erro`, text: e?.message || `Não foi possível conferir.` });
    }
  }
  async function S() {
    if (u && f) {
      (_(null), y(!0));
      try {
        let e = await u.getDirectoryHandle(f.dirName);
        await ze(e);
        let t = await mn(at(u), {
          dirName: f.dirName,
          prefix: f.prefix,
          name: o,
          existing: f.company,
          company: f.company ? null : m,
          companyNumber: await ae(at(e)),
          applyManagerHash: n,
        });
        if (`error` in t) {
          _({ kind: `erro`, text: t.error });
          return;
        }
        (r(t.company, { manager: t.managerCode, master: t.masterCode }),
          await chrome.storage.local.set({ empresa: t.company }));
      } catch (e) {
        _({
          kind: `erro`,
          text: e?.message || `Não foi possível transformar em empresa.`,
        });
      } finally {
        y(!1);
      }
    }
  }
  let C = (e, t, n, r, i = !1) =>
    (0, Z.jsxs)(`div`, {
      children: [
        (0, Z.jsx)(`label`, {
          htmlFor: e,
          className: `block text-sm font-medium`,
          children: t,
        }),
        (0, Z.jsx)(`input`, {
          id: e,
          className: `w-full ${An}`,
          value: n,
          onChange: (e) => {
            (_(null), i && p(null), r(e.target.value));
          },
        }),
      ],
    });
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      C(`aa-conv-prefix`, `Prefixo do setor`, i, a, !0),
      C(`aa-conv-nome`, `Nome do setor`, o, s, !0),
      (0, Z.jsxs)(`ol`, {
        className: `list-decimal space-y-1 pl-5 text-sm text-gray-700`,
        children: [
          (0, Z.jsx)(`li`, {
            children: `No Google Drive, crie (ou abra) a pasta da empresa.`,
          }),
          (0, Z.jsxs)(`li`, {
            children: [
              `Mova esta pasta de trabalho (`,
              c?.name ?? `…`,
              `) para dentro da pasta da empresa.`,
            ],
          }),
          (0, Z.jsxs)(`li`, {
            children: [
              `Renomeie a pasta para `,
              (0, Z.jsx)(`strong`, { children: b }),
              `.`,
            ],
          }),
          (0, Z.jsx)(`li`, {
            children: `Espere o Google Drive sincronizar e confira abaixo, escolhendo a pasta da empresa.`,
          }),
        ],
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex gap-2`,
        children: [
          (0, Z.jsx)(e, {
            disabled: !i.trim() || !o.trim() || !c,
            onClick: () => void x(),
            children: `Escolher pasta da empresa e conferir`,
          }),
          (0, Z.jsx)(e, { variant: `ghost`, onClick: t, children: `Cancelar` }),
        ],
      }),
      f &&
        (0, Z.jsxs)(`div`, {
          className: `space-y-2`,
          children: [
            (0, Z.jsxs)(`p`, {
              role: `status`,
              className: `text-sm text-green-700`,
              children: [
                `Conferido: a pasta `,
                f.dirName,
                ` está dentro da pasta da empresa.`,
              ],
            }),
            f.company
              ? (0, Z.jsxs)(`p`, {
                  className: `text-sm`,
                  children: [`Empresa: `, f.company.nome],
                })
              : (0, Z.jsxs)(`fieldset`, {
                  className: `space-y-2`,
                  children: [
                    (0, Z.jsx)(`legend`, {
                      className: `text-sm font-medium`,
                      children: `Dados da empresa`,
                    }),
                    C(`aa-conv-co-nome`, `Nome da empresa`, m.nome, (e) =>
                      h({ ...m, nome: e }),
                    ),
                    C(`aa-conv-co-razao`, `Razão social`, m.razaoSocial, (e) =>
                      h({ ...m, razaoSocial: e }),
                    ),
                    C(`aa-conv-co-cnpj`, `CNPJ`, m.cnpj, (e) =>
                      h({ ...m, cnpj: e }),
                    ),
                    C(`aa-conv-co-cidade`, `Cidade/UF`, m.cidadeUf, (e) =>
                      h({ ...m, cidadeUf: e }),
                    ),
                  ],
                }),
            (0, Z.jsx)(e, {
              disabled: v || (!f.company && !m.nome.trim()),
              onClick: () => void S(),
              children: `Transformar`,
            }),
          ],
        }),
      (0, Z.jsx)(On, { msg: g }),
    ],
  });
}
var Vn = (e) =>
    Object.fromEntries(
      Dn.map(({ day: t }) => {
        let n = e[t];
        return [
          t,
          n
            ? { closed: !1, ...n }
            : { closed: !0, open: `08:00`, close: `18:00` },
        ];
      }),
    ),
  Hn = (e) =>
    Object.fromEntries(
      Dn.map(({ day: t }) => [
        t,
        e[t].closed ? null : { open: e[t].open, close: e[t].close },
      ]),
    );
function Un({ initial: t }) {
  let [n, r] = (0, X.useState)(() => Vn(t.hours)),
    [i, a] = (0, X.useState)(t.awayMessage),
    [o, s] = (0, X.useState)(String(t.retornoDias)),
    [c, l] = (0, X.useState)(t.storeContent),
    [u, d] = (0, X.useState)(null),
    f = (e, t) => {
      (d(null), r((n) => ({ ...n, [e]: { ...n[e], ...t } })));
    };
  async function p() {
    let e = Hn(n),
      r = M(e);
    if (r) {
      d({ kind: `erro`, text: r });
      return;
    }
    let a = Math.floor(Number(o));
    !Number.isFinite(a) || a < 1
      ? d({ kind: `erro`, text: `Informe um número de dias maior que zero.` })
      : (await G({
          hours: e,
          awayMessage: i.trim() || t.awayMessage,
          retornoDias: a,
          storeContent: c,
        }),
        d({ kind: `ok`, text: `Configurações salvas.` }));
  }
  return (0, Z.jsxs)(kn, {
    title: `Atendimento`,
    children: [
      (0, Z.jsxs)(`fieldset`, {
        className: `space-y-1`,
        children: [
          (0, Z.jsx)(`legend`, {
            className: `text-sm font-medium`,
            children: `Horário de atendimento`,
          }),
          Dn.map(({ day: e, label: t }) =>
            (0, Z.jsxs)(
              `div`,
              {
                className: `flex items-center gap-2 text-sm`,
                children: [
                  (0, Z.jsx)(`span`, { className: `w-20`, children: t }),
                  (0, Z.jsx)(`input`, {
                    type: `time`,
                    "aria-label": `${t}: abre`,
                    className: An,
                    disabled: n[e].closed,
                    value: n[e].open,
                    onChange: (t) => f(e, { open: t.target.value }),
                  }),
                  (0, Z.jsx)(`span`, { children: `até` }),
                  (0, Z.jsx)(`input`, {
                    type: `time`,
                    "aria-label": `${t}: fecha`,
                    className: An,
                    disabled: n[e].closed,
                    value: n[e].close,
                    onChange: (t) => f(e, { close: t.target.value }),
                  }),
                  (0, Z.jsxs)(`label`, {
                    className: `flex items-center gap-1`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        type: `checkbox`,
                        "aria-label": `${t}: fechado`,
                        checked: n[e].closed,
                        onChange: (t) => f(e, { closed: t.target.checked }),
                      }),
                      `Fechado`,
                    ],
                  }),
                ],
              },
              e,
            ),
          ),
        ],
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-away`,
        className: `block text-sm font-medium`,
        children: `Mensagem fora do horário`,
      }),
      (0, Z.jsx)(`textarea`, {
        id: `aa-away`,
        rows: 3,
        className: `w-full ${An}`,
        value: i,
        onChange: (e) => {
          (d(null), a(e.target.value));
        },
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-retorno`,
        className: `block text-sm font-medium`,
        children: `Dias para o bot atender de novo quem volta`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-retorno`,
        type: `number`,
        min: 1,
        className: `w-24 ${An}`,
        value: o,
        onChange: (e) => {
          (d(null), s(e.target.value));
        },
      }),
      (0, Z.jsxs)(`div`, {
        className: `space-y-1`,
        children: [
          (0, Z.jsxs)(`label`, {
            className: `flex items-center gap-2 text-sm font-medium`,
            children: [
              (0, Z.jsx)(`input`, {
                type: `checkbox`,
                checked: c,
                onChange: (e) => {
                  (d(null), l(e.target.checked));
                },
              }),
              wn,
            ],
          }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children: `Por padrão o AtendeAI não guarda o que foi escrito nas conversas. Se você ligar esta opção, o texto das mensagens fica salvo só neste computador, e nunca é enviado para a pasta de trabalho. Pela LGPD, avise seus clientes e use esses dados só para o atendimento.`,
          }),
        ],
      }),
      (0, Z.jsx)(e, { onClick: () => void p(), children: `Salvar` }),
      (0, Z.jsx)(On, { msg: u }),
    ],
  });
}
function Wn({ initial: t }) {
  let [n, r] = (0, X.useState)(t),
    [i, a] = (0, X.useState)(t.provider ?? `anthropic`),
    [o, s] = (0, X.useState)(t.model ?? xt[t.provider ?? `anthropic`].model),
    [c, l] = (0, X.useState)([]),
    [u, d] = (0, X.useState)(!0),
    [f, p] = (0, X.useState)(``),
    [m, h] = (0, X.useState)(``),
    [g, _] = (0, X.useState)(null),
    [v, y] = (0, X.useState)(!1),
    b = xt[i],
    x = n.provider === i && !!n.keyEnc,
    S = o.trim() || b.model,
    C =
      i === `openrouter` && u
        ? c.filter((e) => e.endsWith(`:free`) || e === b.model)
        : c;
  function w(e) {
    (a(e),
      s((e === n.provider && n.model) || xt[e].model),
      l([]),
      p(``),
      _(null));
  }
  async function T() {
    if (!f.trim() && !x) _({ kind: `erro`, text: Tn });
    else if (f.trim() && m.length < 4)
      _({ kind: `erro`, text: `Escolha um PIN com pelo menos 4 caracteres.` });
    else {
      (y(!0), _(null));
      try {
        let e = await jn(i);
        (f.trim()
          ? await q(i, f.trim(), m, void 0, S)
          : await G({ ai: { ...(await Y()).ai, model: S } }),
          r((await Y()).ai));
        let t = f.trim()
          ? `Chave salva. No painel do WhatsApp Web, digite o PIN em "Desbloquear IA".`
          : `Modelo salvo.`;
        (p(``),
          _(
            e
              ? { kind: `ok`, text: t }
              : {
                  kind: `erro`,
                  text: `Salvo, mas o navegador não liberou o acesso à IA. Sem ele a IA não funciona.`,
                },
          ));
      } catch {
        _({ kind: `erro`, text: `Não foi possível salvar a chave.` });
      } finally {
        y(!1);
      }
    }
  }
  async function E(e) {
    if (!f.trim() && !x) _({ kind: `erro`, text: Tn });
    else {
      (y(!0), _(null));
      try {
        if (!(await jn(i))) {
          _({ kind: `erro`, text: `O navegador não liberou o acesso à IA.` });
          return;
        }
        await e(f.trim() || (await I(m)));
      } catch (e) {
        _({
          kind: `erro`,
          text: e.message || `Não funcionou. Confira a chave e a conexão.`,
        });
      } finally {
        y(!1);
      }
    }
  }
  let D = () =>
      E(async (e) => {
        let t = await De(i, e, S);
        _(t ? { kind: `erro`, text: t } : { kind: `ok`, text: `Funcionou` });
      }),
    O = () =>
      E(async (e) => {
        let t = await yt(i, e);
        (l(t),
          _({
            kind: `ok`,
            text: `Lista atualizada. Escolha em "Modelos encontrados".`,
          }));
      });
  return (0, Z.jsxs)(kn, {
    title: `Inteligência artificial (opcional)`,
    children: [
      (0, Z.jsxs)(`p`, {
        className: `text-xs text-gray-600`,
        children: [
          n.provider
            ? `Chave salva (${xt[n.provider].label}), protegida pelo PIN.`
            : `Nenhuma chave salva.`,
          ` A chave nunca é guardada em texto puro.`,
        ],
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-ai-provider`,
        className: `block text-sm font-medium`,
        children: `Serviço`,
      }),
      (0, Z.jsx)(`select`, {
        id: `aa-ai-provider`,
        className: An,
        disabled: v,
        value: i,
        onChange: (e) => w(e.target.value),
        children: Object.keys(xt).map((e) =>
          (0, Z.jsx)(`option`, { value: e, children: xt[e].label }, e),
        ),
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-ai-base`,
        className: `block text-sm font-medium`,
        children: `Endereço`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-ai-base`,
        readOnly: !0,
        className: `w-full bg-gray-50 text-gray-600 ${An}`,
        value: b.base,
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-ai-model`,
        className: `block text-sm font-medium`,
        children: `Modelo`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-ai-model`,
        autoComplete: `off`,
        spellCheck: !1,
        className: `w-full ${An}`,
        placeholder: b.model,
        value: o,
        onChange: (e) => {
          (_(null), s(e.target.value));
        },
      }),
      c.length > 0 &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-ai-models`,
              className: `block text-sm font-medium`,
              children: `Modelos encontrados`,
            }),
            (0, Z.jsxs)(`select`, {
              id: `aa-ai-models`,
              className: `w-full ${An}`,
              value: C.includes(o) ? o : ``,
              onChange: (e) => {
                e.target.value && s(e.target.value);
              },
              children: [
                (0, Z.jsx)(`option`, {
                  value: ``,
                  children: `Escolha um modelo`,
                }),
                C.map((e) =>
                  (0, Z.jsx)(`option`, { value: e, children: e }, e),
                ),
              ],
            }),
            i === `openrouter` &&
              (0, Z.jsxs)(`label`, {
                className: `flex items-center gap-2 text-sm`,
                children: [
                  (0, Z.jsx)(`input`, {
                    type: `checkbox`,
                    checked: u,
                    onChange: (e) => d(e.target.checked),
                  }),
                  `Só gratuitos`,
                ],
              }),
          ],
        }),
      (0, Z.jsx)(`p`, {
        className: `text-sm`,
        children: (0, Z.jsx)(`a`, {
          className: `underline`,
          href: b.keyUrl,
          target: `_blank`,
          rel: `noopener noreferrer`,
          children: `Criar minha chave`,
        }),
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-ai-key`,
        className: `block text-sm font-medium`,
        children: `Chave`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-ai-key`,
        type: `password`,
        autoComplete: `off`,
        className: `w-full ${An}`,
        value: f,
        onChange: (e) => p(e.target.value),
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-ai-pin`,
        className: `block text-sm font-medium`,
        children: `PIN`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-ai-pin`,
        type: `password`,
        autoComplete: `off`,
        className: `w-32 ${An}`,
        value: m,
        onChange: (e) => h(e.target.value),
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap gap-2`,
        children: [
          (0, Z.jsx)(e, {
            disabled: v,
            onClick: () => void T(),
            title: `Salvar chave`,
            "aria-label": `Salvar chave`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
          }),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            disabled: v,
            onClick: () => void D(),
            children: `Testar`,
          }),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            disabled: v,
            onClick: () => void O(),
            children: `Buscar modelos`,
          }),
        ],
      }),
      (0, Z.jsx)(On, { msg: g }),
    ],
  });
}
function Gn() {
  let [t, n] = (0, X.useState)(!1),
    [r, i] = (0, X.useState)(!1),
    [a, o] = (0, X.useState)(null);
  async function s() {
    i(!0);
    try {
      o(await Cn());
    } finally {
      (i(!1), n(!1));
    }
  }
  return (0, Z.jsxs)(kn, {
    title: `Solução de problemas`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `O WhatsApp Web fica carregando e nunca mostra o QR code? O reparo limpa os dados do WhatsApp Web neste computador.`,
      }),
      (0, Z.jsx)(e, {
        variant: `ghost`,
        onClick: () => {
          (o(null), n(!0));
        },
        children: `Reparar WhatsApp Web`,
      }),
      a === `ok` &&
        (0, Z.jsx)(`p`, {
          role: `status`,
          className: `text-sm text-green-700`,
          children: `Pronto. Leia o QR code no WhatsApp Web para conectar de novo.`,
        }),
      (a === `negado` || a === `falhou`) &&
        (0, Z.jsxs)(`div`, {
          role: `alert`,
          className: `space-y-1 text-sm text-red-700`,
          children: [
            (0, Z.jsx)(`p`, {
              children:
                a === `negado`
                  ? `O Chrome não liberou a limpeza automática. Nada foi apagado. Faça o reparo à mão:`
                  : `Não foi possível limpar os dados do WhatsApp Web. Nada mais foi alterado. Faça o reparo à mão:`,
            }),
            (0, Z.jsx)(`ol`, {
              className: `list-decimal pl-5 text-gray-700`,
              children: xn.map((e) => (0, Z.jsx)(`li`, { children: e }, e)),
            }),
          ],
        }),
      t &&
        (0, Z.jsxs)(ht, {
          title: `Reparar WhatsApp Web`,
          onClose: () => n(!1),
          children: [
            (0, Z.jsx)(`p`, {
              className: `mb-3 text-sm`,
              children: `Isso desconecta o WhatsApp deste computador e você vai precisar ler o QR code de novo. Seus dados do AtendeAI (leads, anotações, respostas rápidas) não são apagados.`,
            }),
            (0, Z.jsxs)(`div`, {
              className: `flex justify-end gap-2`,
              children: [
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  disabled: r,
                  onClick: () => n(!1),
                  children: `Cancelar`,
                }),
                (0, Z.jsx)(e, {
                  disabled: r,
                  onClick: () => void s(),
                  children: `Reparar`,
                }),
              ],
            }),
          ],
        }),
    ],
  });
}
function Kn({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    [i, o] = (0, X.useState)(``),
    [s, c] = (0, X.useState)(null),
    l = n.state;
  if (!l)
    return (0, Z.jsx)(kn, {
      title: `Origens dos leads`,
      children: (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-500`,
        children: n.loading
          ? `Carregando…`
          : `Escolha a pasta de trabalho para editar as origens.`,
      }),
    });
  let u = l.origins ?? a(),
    d = (e) => Object.values(l.leads).filter((t) => t.origin === e).length,
    f = u.some(
      (e) =>
        e.name.localeCompare(i.trim(), `pt-BR`, { sensitivity: `accent` }) ===
        0,
    ),
    p = async () => {
      i.trim() && !f && (await r({ t: `addOrigin`, name: i })) && o(``);
    };
  return (0, Z.jsxs)(kn, {
    title: `Origens dos leads`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `De onde vêm os contatos. Cada contato pode ter uma origem, usada para filtrar o Dashboard.`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      (0, Z.jsx)(`ul`, {
        className: `space-y-2`,
        children: u.map((t, n) =>
          (0, Z.jsxs)(
            `li`,
            {
              className: `flex flex-wrap items-center gap-1`,
              children: [
                (0, Z.jsx)(qn, {
                  origin: t,
                  onCommit: (e) => {
                    r({ t: `renameOrigin`, id: t.id, name: e });
                  },
                }),
                (0, Z.jsx)(`span`, {
                  className: `text-xs text-gray-500`,
                  children: d(t.id) === 1 ? `1 contato` : `${d(t.id)} contatos`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  "aria-label": `Subir ${t.name}`,
                  disabled: n === 0,
                  onClick: () => {
                    r({ t: `moveOrigin`, id: t.id, dir: -1 });
                  },
                  title: `Subir`,
                  className: `aa-icon-btn`,
                  children: (0, Z.jsx)(N, { name: `arrowUp`, size: 16 }),
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  "aria-label": `Descer ${t.name}`,
                  disabled: n === u.length - 1,
                  onClick: () => {
                    r({ t: `moveOrigin`, id: t.id, dir: 1 });
                  },
                  title: `Descer`,
                  className: `aa-icon-btn`,
                  children: (0, Z.jsx)(N, { name: `arrowDown`, size: 16 }),
                }),
                s === t.id
                  ? (0, Z.jsxs)(Z.Fragment, {
                      children: [
                        (0, Z.jsx)(`span`, {
                          className: `text-xs`,
                          children: `Remover? Os contatos ficam sem origem.`,
                        }),
                        (0, Z.jsx)(e, {
                          variant: `danger`,
                          "aria-label": `Confirmar remoção de ${t.name}`,
                          onClick: () => {
                            (c(null), r({ t: `removeOrigin`, id: t.id }));
                          },
                          children: `Remover`,
                        }),
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          onClick: () => c(null),
                          children: `Cancelar`,
                        }),
                      ],
                    })
                  : (0, Z.jsx)(e, {
                      variant: `danger`,
                      "aria-label": `Remover ${t.name}`,
                      onClick: () => c(t.id),
                      title: `Remover ${t.name}`,
                      className: `aa-icon-btn`,
                      children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                    }),
              ],
            },
            t.id,
          ),
        ),
      }),
      (0, Z.jsxs)(`form`, {
        className: `flex gap-2`,
        onSubmit: (e) => {
          (e.preventDefault(), p());
        },
        children: [
          (0, Z.jsx)(`input`, {
            "aria-label": `Nova origem`,
            className: `${An} min-w-0 flex-1`,
            maxLength: 30,
            value: i,
            onChange: (e) => o(e.target.value),
          }),
          (0, Z.jsx)(e, {
            type: `submit`,
            disabled: !i.trim() || f,
            title: `Adicionar origem`,
            "aria-label": `Adicionar origem`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
          }),
        ],
      }),
      f &&
        i.trim() &&
        (0, Z.jsx)(`p`, {
          className: `text-xs text-red-700`,
          children: `Já existe uma origem com esse nome.`,
        }),
    ],
  });
}
function qn({ origin: e, onCommit: t }) {
  let [n, r] = (0, X.useState)(e.name);
  return (
    (0, X.useEffect)(() => r(e.name), [e.name]),
    (0, Z.jsx)(`input`, {
      "aria-label": `Nome da origem ${e.name}`,
      className: `${An} min-w-0 flex-1`,
      maxLength: 30,
      value: n,
      onChange: (e) => r(e.target.value),
      onBlur: () => {
        let i = n.trim();
        i ? i !== e.name && t(i) : r(e.name);
      },
      onKeyDown: (e) => {
        e.key === `Enter` && e.currentTarget.blur();
      },
    })
  );
}
function Jn({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    [i, a] = (0, X.useState)(null),
    [o, s] = (0, X.useState)(null),
    [c, l] = (0, X.useState)(null),
    [u, d] = (0, X.useState)(``),
    [f, p] = (0, X.useState)(``),
    m = n.state;
  if (!m)
    return (0, Z.jsx)(kn, {
      title: `Tempo de atendimento`,
      children: (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-500`,
        children: n.loading
          ? `Carregando…`
          : `Escolha a pasta de trabalho para editar o tempo de atendimento.`,
      }),
    });
  let h = m.sla ?? { enabled: !0, metaMin: 15 },
    g = m.holidays ?? [],
    _ = new Date().getFullYear(),
    v = o ?? h.enabled,
    y = i ?? String(h.metaMin);
  async function b() {
    let e = Number(y);
    !y.trim() || !Number.isInteger(e) || e < 1 || e > 1440
      ? l({ kind: `erro`, text: `A meta precisa ser de 1 a ${he} minutos.` })
      : (await r({ t: `setSla`, enabled: v, metaMin: e })) &&
        (l({ kind: `ok`, text: `Tempo de atendimento salvo.` }),
        a(null),
        s(null));
  }
  let x = async () => {
    u &&
      (await r({
        t: `setHolidays`,
        holidays: [...g, { date: u, name: f.trim() || `Feriado` }],
      })) &&
      (d(``), p(``));
  };
  return (0, Z.jsxs)(kn, {
    title: `Tempo de atendimento`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Quanto o cliente espera por uma resposta humana. O relógio só corre no horário de atendimento e fora dos feriados abaixo.`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      (0, Z.jsxs)(`label`, {
        className: `flex items-center gap-2 text-sm font-medium`,
        children: [
          (0, Z.jsx)(`input`, {
            type: `checkbox`,
            checked: v,
            onChange: (e) => {
              (l(null), s(e.target.checked));
            },
          }),
          `Controlar o tempo de atendimento`,
        ],
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-sla-meta`,
        className: `block text-sm font-medium`,
        children: `Meta de resposta (minutos)`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-sla-meta`,
        type: `number`,
        min: 1,
        max: he,
        className: `w-24 ${An}`,
        value: y,
        onChange: (e) => {
          (l(null), a(e.target.value));
        },
      }),
      (0, Z.jsx)(`div`, {
        children: (0, Z.jsx)(e, {
          onClick: () => void b(),
          title: `Salvar tempo de atendimento`,
          "aria-label": `Salvar tempo de atendimento`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
        }),
      }),
      (0, Z.jsx)(On, { msg: c }),
      (0, Z.jsx)(`h3`, {
        className: `text-sm font-medium`,
        children: `Feriados`,
      }),
      (0, Z.jsxs)(e, {
        variant: `ghost`,
        onClick: () => {
          r({ t: `setHolidays`, holidays: [...g, ...yn(_)] });
        },
        children: [`Adicionar feriados nacionais de `, _],
      }),
      (0, Z.jsxs)(`ul`, {
        className: `space-y-1 text-sm`,
        children: [
          g.length === 0 &&
            (0, Z.jsx)(`li`, {
              className: `text-gray-500`,
              children: `Nenhum feriado cadastrado.`,
            }),
          g.map((t) =>
            (0, Z.jsxs)(
              `li`,
              {
                className: `flex items-center gap-2`,
                children: [
                  (0, Z.jsx)(`span`, {
                    className: `w-24 tabular-nums`,
                    children: t.date.split(`-`).reverse().join(`/`),
                  }),
                  (0, Z.jsx)(`span`, {
                    className: `min-w-0 flex-1 truncate`,
                    children: t.name,
                  }),
                  (0, Z.jsx)(e, {
                    variant: `danger`,
                    "aria-label": `Remover feriado ${t.date}`,
                    onClick: () => {
                      r({
                        t: `setHolidays`,
                        holidays: g.filter((e) => e.date !== t.date),
                      });
                    },
                    title: `Remover feriado ${t.date}`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                  }),
                ],
              },
              t.date,
            ),
          ),
        ],
      }),
      (0, Z.jsxs)(`form`, {
        className: `flex flex-wrap gap-2`,
        onSubmit: (e) => {
          (e.preventDefault(), x());
        },
        children: [
          (0, Z.jsx)(`input`, {
            type: `date`,
            "aria-label": `Data do feriado`,
            className: An,
            value: u,
            onChange: (e) => d(e.target.value),
          }),
          (0, Z.jsx)(`input`, {
            "aria-label": `Nome do feriado`,
            className: `${An} min-w-0 flex-1`,
            maxLength: 60,
            value: f,
            onChange: (e) => p(e.target.value),
          }),
          (0, Z.jsx)(e, {
            type: `submit`,
            variant: `ghost`,
            disabled: !u,
            title: `Adicionar feriado`,
            "aria-label": `Adicionar feriado`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
          }),
        ],
      }),
    ],
  });
}
function Yn({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    [i, a] = (0, X.useState)(null),
    [o, s] = (0, X.useState)(null),
    [c, l] = (0, X.useState)(null),
    [u, d] = (0, X.useState)(null),
    f = n.state;
  if (!f)
    return (0, Z.jsx)(kn, {
      title: `Todos os atendentes ocupados`,
      children: (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-500`,
        children: n.loading
          ? `Carregando…`
          : `Escolha a pasta de trabalho para editar esta mensagem.`,
      }),
    });
  let p = f.allBusy ?? {
      enabled: !1,
      minutes: 5,
      message: `Todos os atendentes estão ocupados no momento, já já alguém te responde.`,
    },
    m = o ?? String(p.minutes);
  async function h() {
    let e = Number(m);
    if (!m.trim() || !Number.isInteger(e) || e < 1 || e > 120) {
      d({ kind: `erro`, text: `O tempo precisa ser de 1 a 120 minutos.` });
      return;
    }
    let t = c ?? p.message;
    t.trim()
      ? (await r({
          t: `setAllBusy`,
          enabled: i ?? p.enabled,
          minutes: e,
          message: t,
        })) &&
        (d({ kind: `ok`, text: `Mensagem salva.` }), a(null), s(null), l(null))
      : d({ kind: `erro`, text: `Escreva a mensagem que será enviada.` });
  }
  return (0, Z.jsxs)(kn, {
    title: `Todos os atendentes ocupados`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Quando o cliente pede um atendente e ninguém responde dentro do tempo abaixo (só no horário de atendimento), o bot envia esta mensagem uma vez.`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      (0, Z.jsxs)(`label`, {
        className: `flex items-center gap-2 text-sm font-medium`,
        children: [
          (0, Z.jsx)(`input`, {
            type: `checkbox`,
            checked: i ?? p.enabled,
            onChange: (e) => {
              (d(null), a(e.target.checked));
            },
          }),
          `Enviar aviso quando todos estiverem ocupados`,
        ],
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-busy-min`,
        className: `block text-sm font-medium`,
        children: `Esperar quantos minutos`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-busy-min`,
        type: `number`,
        min: 1,
        max: 120,
        className: `w-24 ${An}`,
        value: m,
        onChange: (e) => {
          (d(null), s(e.target.value));
        },
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-busy-text`,
        className: `block text-sm font-medium`,
        children: `Mensagem`,
      }),
      (0, Z.jsx)(`textarea`, {
        id: `aa-busy-text`,
        rows: 3,
        maxLength: 500,
        className: `w-full ${An}`,
        value: c ?? p.message,
        onChange: (e) => {
          (d(null), l(e.target.value));
        },
      }),
      (0, Z.jsx)(`div`, {
        children: (0, Z.jsx)(e, {
          onClick: () => void h(),
          title: `Salvar mensagem de ocupados`,
          "aria-label": `Salvar mensagem de ocupados`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
        }),
      }),
      (0, Z.jsx)(On, { msg: u }),
    ],
  });
}
function Xn({ value: e, onChange: t }) {
  return (0, Z.jsxs)(kn, {
    title: `Tamanho da letra`,
    children: [
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-font`,
        className: `block text-sm font-medium`,
        children: `Tamanho da letra`,
      }),
      (0, Z.jsx)(`select`, {
        id: `aa-font`,
        className: An,
        value: e,
        onChange: (e) => t(Number(e.target.value)),
        children: B.map((e) =>
          (0, Z.jsx)(`option`, { value: e.value, children: e.label }, e.value),
        ),
      }),
    ],
  });
}
// 1.1.0 (item 19): seção sanfona das páginas de configuração. O conteúdo fechado continua montado
// (só fica oculto), para não perder o que foi digitado nem recarregar os dados ao abrir de novo.
// 1.1.0 (item 17): `resumo` opcional, uma linha mostrada ao lado do título quando a seção está fechada.
function aaSecao({ titulo: e, aberta: t = !1, colunas: n = 2, resumo: aaResumo, children: r }) {
  let [i, a] = (0, X.useState)(t),
    o = (0, X.useId)();
  return (0, Z.jsxs)(`section`, {
    "aria-label": e,
    className: `aa-secao`,
    children: [
      (0, Z.jsx)(`h2`, {
        className: `text-base font-semibold`,
        children: (0, Z.jsxs)(`button`, {
          type: `button`,
          "aria-expanded": i,
          "aria-controls": o,
          onClick: () => a(!i),
          className: `aa-secao-titulo`,
          children: [
            (0, Z.jsx)(`span`, { children: e }),
            !i &&
              aaResumo &&
              (0, Z.jsx)(`span`, {
                className: `aa-secao-resumo`,
                children: aaResumo,
              }),
            (0, Z.jsx)(N, { name: i ? `chevronUp` : `chevronDown`, size: 18 }),
          ],
        }),
      }),
      (0, Z.jsx)(`div`, {
        id: o,
        hidden: !i,
        className: `aa-secao-corpo ${n === 2 ? `aa-secao-2col` : ``}`,
        children: r,
      }),
    ],
  });
}
function Zn({ groupOpts: e } = {}) {
  let [t, n] = (0, X.useState)(null),
    [r, i] = (0, X.useState)(void 0);
  if (
    ((0, X.useEffect)(() => {
      (Y().then(n),
        chrome.storage.local.get(`role`).then((e) => i(e.role ?? null)));
    }, []),
    !t || r === void 0)
  )
    return null;
  let a = (e) => {
    (n({ ...t, ...e }), G(e));
  };
  return (0, Z.jsxs)(`main`, {
    className: `aa-config-larga space-y-4 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Configurações`,
      }),
      (0, Z.jsxs)(aaSecao, {
        titulo: `Aparência e avisos`,
        aberta: !0,
        children: [
          (0, Z.jsx)(Mn, {
            value: t.palette,
            onChange: (e) => {
              (ue(e), a({ palette: e }));
            },
          }),
          (0, Z.jsx)(Xn, {
            value: t.fontScale ?? 1,
            onChange: (e) => {
              (E(e), a({ fontScale: e }));
            },
          }),
          (0, Z.jsx)(Nn, {
            som: t.alertSound ?? `suave`,
            onSom: (e) => a({ alertSound: e }),
          }),
        ],
      }),
      (0, Z.jsxs)(aaSecao, {
        titulo: `Pasta de trabalho e empresa`,
        children: [
          r === `vendedor` && (0, Z.jsx)(Fn, {}),
          (0, Z.jsx)(In, { role: r }),
          (0, Z.jsx)(Rn, { role: r, opts: e }),
          (0, Z.jsx)(Pn, {
            value: t.syncIntervalMs ?? 3e3,
            onChange: (e) => a({ syncIntervalMs: e }),
          }),
        ],
      }),
      r === `gerente` &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsxs)(aaSecao, {
              titulo: `Atendimento e horários`,
              children: [
                (0, Z.jsx)(Un, { initial: t }),
                (0, Z.jsx)(Jn, { opts: e }),
                (0, Z.jsx)(Yn, { opts: e }),
              ],
            }),
            (0, Z.jsx)(aaSecao, {
              titulo: `Origens dos leads`,
              colunas: 1,
              children: (0, Z.jsx)(Kn, { opts: e }),
            }),
            (0, Z.jsx)(`p`, {
              className: `rounded-md border border-amber-300 bg-amber-100 p-3 text-sm text-amber-900`,
              children: `Automação não oficial pode levar ao bloqueio do número pelo WhatsApp. Para alto volume, use a API Oficial.`,
            }),
          ],
        }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Solução de problemas`,
        colunas: 1,
        children: (0, Z.jsx)(Gn, {}),
      }),
    ],
  });
}
var Qn = [
    { id: `hoje`, label: `Hoje` },
    { id: `7d`, label: `7 dias` },
    { id: `30d`, label: `30 dias` },
  ],
  $n = `Sem dono`,
  er = `#9CA3AF`,
  tr = `Você não tem acesso ao dashboard.`;
function nr({ title: e, bars: t }) {
  let n = Math.max(1, ...t.map((e) => e.value));
  return (0, Z.jsxs)(`section`, {
    className: `rounded-lg border border-gray-200 bg-white p-4`,
    children: [
      (0, Z.jsx)(`h2`, { className: `mb-2 text-sm font-medium`, children: e }),
      t.length === 0
        ? (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-500`,
            children: `Sem conversas neste período.`,
          })
        : (0, Z.jsx)(`svg`, {
            role: `img`,
            "aria-label": e,
            width: `100%`,
            viewBox: `0 0 400 ${t.length * 28}`,
            children: t.map((e, t) =>
              (0, Z.jsxs)(
                `g`,
                {
                  transform: `translate(0 ${t * 28})`,
                  children: [
                    (0, Z.jsx)(`text`, {
                      x: `0`,
                      y: `17`,
                      fontSize: `12`,
                      fill: `#374151`,
                      children: e.label,
                    }),
                    (0, Z.jsx)(`rect`, {
                      "data-testid": `bar-${e.label}`,
                      x: `130`,
                      y: `4`,
                      height: `16`,
                      rx: `3`,
                      width: Math.max(2, (e.value / n) * 230),
                      fill: e.color,
                    }),
                    (0, Z.jsx)(`text`, {
                      x: 130 + Math.max(2, (e.value / n) * 230) + 6,
                      y: `17`,
                      fontSize: `12`,
                      fill: `#374151`,
                      children: e.value,
                    }),
                  ],
                },
                e.label,
              ),
            ),
          }),
    ],
  });
}
var rr = ({ label: e, value: t }) =>
  (0, Z.jsxs)(`div`, {
    className: `rounded-lg border border-gray-200 bg-white p-4`,
    children: [
      (0, Z.jsx)(`p`, { className: `text-xs text-gray-500`, children: e }),
      (0, Z.jsx)(`p`, {
        className: `mt-1 text-2xl font-semibold`,
        children: t,
      }),
    ],
  });
// 1.1.0 (item 6): o Dashboard só aparecia depois de ler todos os leads (com o histórico inteiro de
// cada um) e repetia essa leitura a cada 5 s mesmo com a aba escondida e sem esperar a anterior
// terminar; cada volta também trocava funil/acesso por objetos novos e refazia o cálculo inteiro.
// Agora: o acesso e o funil (pequenos) chegam primeiro e a página aparece; os leads chegam depois
// com "Carregando…" sem bloquear; uma leitura por vez; pausa com a aba escondida; cache curto para
// reabrir a página na hora. O cálculo (Re) é o mesmo, com os mesmos dados.
var aaDashCache = null,
  aaDashCacheMs = 6e4,
  aaMesmo = (e, t) => e === t || JSON.stringify(e) === JSON.stringify(t);
function ir() {
  let aaC =
      aaDashCache && Date.now() - aaDashCache.at < aaDashCacheMs
        ? aaDashCache
        : null,
    [e, t] = (0, X.useState)(`7d`),
    [n, r] = (0, X.useState)(() => aaC?.leads ?? null),
    [i, o] = (0, X.useState)(() => aaC?.sellers ?? []),
    [s, c] = (0, X.useState)(() => aaC?.funnel ?? v(null)),
    [l, u] = (0, X.useState)(() => aaC?.origins ?? a()),
    [d, f] = (0, X.useState)(``),
    [p, m] = (0, X.useState)(() => aaC?.access ?? { kind: `loading` });
  (0, X.useEffect)(() => {
    let e = !0,
      n = null,
      i = !1,
      cache = { ...(aaC ?? {}) },
      t = async () => {
        if (i || !e) return;
        if (document.hidden) {
          n = setTimeout(() => void t(), 5e3);
          return;
        }
        i = !0;
        try {
          let [{ role: aaRole }, aaCfg, aaGrupo] = await Promise.all([
            chrome.storage.local.get(`role`),
            Y(),
            R.kv.get(`group`),
          ]);
          if (!e) return;
          let s = aaGrupo?.value,
            l = s?.sellers ?? [],
            d = aaCfg.sellerId,
            f = l.find((e) => e.id === d),
            h =
              aaRole === `gerente` || f?.perms?.dashGeral
                ? { kind: `all` }
                : f?.perms?.dashProprio
                  ? { kind: `own`, sellerId: f.id }
                  : { kind: `none` },
            g = v(s),
            y = s?.origins ?? a();
          ((cache.sellers = l),
            (cache.funnel = g),
            (cache.origins = y),
            (cache.access = h),
            o((e) => (aaMesmo(e, l) ? e : l)),
            c((e) => (aaMesmo(e, g) ? e : g)),
            u((e) => (aaMesmo(e, y) ? e : y)),
            m((e) => (aaMesmo(e, h) ? e : h)));
          if (h.kind === `none`) return;
          // deixa a página aparecer antes da leitura grande dos leads
          await new Promise((e) => setTimeout(e, 0));
          if (!e) return;
          let b = await R.leads.toArray();
          if (!e) return;
          ((cache.leads = b),
            (cache.at = Date.now()),
            (aaDashCache = { ...cache }),
            r(b));
        } catch {
          console.warn(`[AtendeAI] dashboard: falha ao ler os dados`);
        } finally {
          ((i = !1),
            e && (n = setTimeout(() => void t(), 5e3)));
        }
      },
      h = () => {
        !document.hidden && !i && (clearTimeout(n), t());
      };
    return (
      t(),
      document.addEventListener(`visibilitychange`, h),
      () => {
        ((e = !1),
          clearTimeout(n),
          document.removeEventListener(`visibilitychange`, h));
      }
    );
  }, []);
  let h = (0, X.useMemo)(
    () =>
      n === null || p.kind === `loading` || p.kind === `none`
        ? null
        : Re(n, mt(e), p.kind === `own` ? p.sellerId : void 0, s, {
            origin: d || null,
          }),
    [n, e, p, s, d],
  );
  if (p.kind === `loading`)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: `Carregando…`,
    });
  if (p.kind === `none`)
    return (0, Z.jsx)(`main`, {
      role: `alert`,
      className: `p-6 text-center text-sm text-gray-600`,
      children: tr,
    });
  let g =
      h &&
      s.map((e) => ({
      label: e.name,
      value: h.byStage[e.id] ?? 0,
      color: e.color,
    })),
    _ =
      h &&
      h.bySeller.map((e) => {
      let t = i.find((t) => t.id === e.sellerId);
      return e.sellerId === null
        ? { label: $n, value: e.total, color: er }
        : {
            label: t?.name ?? `Vendedor removido`,
            value: e.total,
            color: t?.color ?? `#9CA3AF`,
          };
    }),
    y = h && [
      ...l.map((e) => ({
        label: e.name,
        value: h.newByOrigin[e.id] ?? 0,
        color: `#6366F1`,
      })),
      { label: `Sem origem`, value: h.newByOrigin.sem ?? 0, color: er },
    ];
  return (0, Z.jsxs)(`main`, {
    className: `aa-dash space-y-4 p-6`,
    children: [
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap items-center justify-between gap-3`,
        children: [
          (0, Z.jsx)(`h1`, {
            className: `text-xl font-semibold`,
            children: `Dashboard`,
          }),
          (0, Z.jsxs)(`div`, {
            className: `flex flex-wrap items-center gap-3`,
            children: [
          (0, Z.jsxs)(`label`, {
            className: `flex items-center gap-2 text-sm`,
            children: [
              `Origem`,
              (0, Z.jsxs)(`select`, {
                "aria-label": `Filtrar por origem`,
                className: `rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                value: d,
                onChange: (e) => f(e.target.value),
                children: [
                  (0, Z.jsx)(`option`, { value: ``, children: `Todas as origens` }),
                  l.map((e) =>
                    (0, Z.jsx)(`option`, { value: e.id, children: e.name }, e.id),
                  ),
                  (0, Z.jsx)(`option`, { value: `sem`, children: `Sem origem` }),
                ],
              }),
            ],
          }),
          (0, Z.jsx)(`div`, {
            role: `group`,
            "aria-label": `Período`,
            className: `flex gap-1`,
            children: Qn.map((n) =>
              (0, Z.jsx)(
                `button`,
                {
                  type: `button`,
                  "aria-pressed": e === n.id,
                  onClick: () => t(n.id),
                  className: `rounded-md border px-3 py-1 text-sm ${e === n.id ? `border-primary bg-primary text-white` : `border-gray-300 bg-white`}`,
                  children: n.label,
                },
                n.id,
              ),
            ),
          }),
            ],
          }),
        ],
      }),
      !h &&
        (0, Z.jsx)(`p`, {
          role: `status`,
          className: `text-sm text-gray-500`,
          children: `Carregando conversas…`,
        }),
      ...(h
        ? [
      (0, Z.jsxs)(`div`, {
        className: `aa-dash-4`,
        children: [
          (0, Z.jsx)(rr, { label: `Conversas`, value: String(h.total) }),
          (0, Z.jsx)(rr, {
            label: `Tempo médio de 1ª resposta`,
            value: et(h.avgFirstResponseMs),
          }),
          (0, Z.jsx)(rr, {
            label: `Passou para humano`,
            value: `${Math.round(h.transferRate * 100)}%`,
          }),
          (0, Z.jsx)(rr, {
            label: `Conversão (ganhos ÷ ganhos + perdidos)`,
            value:
              h.conversion === null
                ? `—`
                : `${Math.round(h.conversion * 100)}%`,
          }),
        ],
      }),
      (0, Z.jsxs)(`section`, {
        "aria-label": `Follow-up`,
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`h2`, {
            className: `text-sm font-medium`,
            children: `Follow-up`,
          }),
          (0, Z.jsxs)(`div`, {
            className: `aa-dash-4`,
            children: [
              (0, Z.jsx)(rr, {
                label: `Follow-ups enviados`,
                value: String(h.followupSent),
              }),
              (0, Z.jsx)(rr, {
                label: `Clientes que responderam`,
                value: String(h.followupReplied),
              }),
              (0, Z.jsx)(rr, {
                label: `Recuperados`,
                value: `${Math.round(h.recoveryRate * 100)}%`,
              }),
              (0, Z.jsx)(`div`, {
                className: `aa-dash-ganho`,
                children: (0, Z.jsx)(rr, {
                  label: `Ganho no período`,
                  value: te(h.wonValue),
                }),
              }),
            ],
          }),
        ],
      }),
      (0, Z.jsxs)(`div`, {
        className: `aa-dash-2`,
        children: [
      (0, Z.jsx)(nr, { title: `Conversas por etapa (agora)`, bars: g }),
      (0, Z.jsxs)(`section`, {
        "aria-label": `Valor por etapa`,
        className: `rounded-lg border border-gray-200 bg-white p-4`,
        children: [
          (0, Z.jsx)(`h2`, {
            className: `mb-2 text-sm font-medium`,
            children: `Valor por etapa`,
          }),
          (0, Z.jsx)(`ul`, {
            className: `space-y-1 text-sm`,
            children: s.map((e) =>
              (0, Z.jsxs)(
                `li`,
                {
                  className: `flex justify-between`,
                  children: [
                    (0, Z.jsx)(`span`, { children: e.name }),
                    (0, Z.jsx)(`span`, {
                      children: te(h.valueByStage[e.id] ?? 0),
                    }),
                  ],
                },
                e.id,
              ),
            ),
          }),
        ],
      }),
      p.kind === `all` &&
        (0, Z.jsx)(nr, { title: `Conversas por vendedor`, bars: _ }),
      (0, Z.jsx)(nr, { title: `Conversas por origem`, bars: y }),
        ],
      }),
          ]
        : []),
    ],
  });
}
var ar = [
    {
      id: `manual`,
      label: `Manual`,
      help: `Os contatos novos ficam sem dono até alguém pegar ou você distribuir.`,
    },
    {
      id: `roleta`,
      label: `Roleta`,
      help: `Um contato para cada vendedor, em ordem.`,
    },
    {
      id: `porcentagem`,
      label: `Porcentagem`,
      help: `Cada vendedor recebe a parte que você definir.`,
    },
    {
      id: `fila`,
      label: `Fila`,
      help: `Os contatos novos ficam na fila e o primeiro vendedor que pegar atende.`,
    },
  ],
  or = (e) => `Os pesos somam ${e}%. Ajuste para 100%.`;
function sr({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    i = n.state,
    [a, o] = (0, X.useState)(`manual`),
    [s, c] = (0, X.useState)([]),
    [l, u] = (0, X.useState)({}),
    [d, f] = (0, X.useState)(!1),
    [p, m] = (0, X.useState)(!1);
  if (
    ((0, X.useEffect)(() => {
      i &&
        !d &&
        (o(i.distribution.mode),
        c(i.distribution.members),
        u(i.distribution.weights),
        f(!0));
    }, [i, d]),
    !i || !d)
  )
    return (0, Z.jsxs)(`main`, {
      className: `mx-auto max-w-lg p-6`,
      children: [
        (0, Z.jsx)(`h1`, {
          className: `text-xl font-semibold`,
          children: `Distribuição`,
        }),
        n.error
          ? (0, Z.jsx)(`p`, {
              role: `alert`,
              className: `mt-3 text-sm text-red-700`,
              children: n.error,
            })
          : (0, Z.jsx)(`p`, {
              className: `mt-3 text-sm text-gray-500`,
              children: `Carregando…`,
            }),
      ],
    });
  let h = Ze(i),
    g = new Set(J(i.sellers).map((e) => e.id)),
    _ = s.filter((e) => g.has(e)).reduce((e, t) => e + (Number(l[t]) || 0), 0),
    v = a === `porcentagem`,
    y = v && _ !== 100,
    b = (e, t) => {
      (m(!1), c(t ? [...s, e] : s.filter((t) => t !== e)));
    };
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-lg space-y-5 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Distribuição`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      (0, Z.jsxs)(`fieldset`, {
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`legend`, {
            className: `text-sm font-medium`,
            children: `Como os contatos novos são distribuídos`,
          }),
          ar.map((e) =>
            (0, Z.jsxs)(
              `label`,
              {
                className: `block text-sm`,
                children: [
                  (0, Z.jsx)(`input`, {
                    type: `radio`,
                    name: `aa-mode`,
                    className: `mr-2`,
                    checked: a === e.id,
                    onChange: () => {
                      (m(!1), o(e.id));
                    },
                  }),
                  (0, Z.jsx)(`span`, {
                    className: `font-medium`,
                    children: e.label,
                  }),
                  (0, Z.jsx)(`span`, {
                    className: `block pl-6 text-xs text-gray-600`,
                    children: e.help,
                  }),
                ],
              },
              e.id,
            ),
          ),
        ],
      }),
      (0, Z.jsxs)(`fieldset`, {
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`legend`, {
            className: `text-sm font-medium`,
            children: `Quem entra na distribuição`,
          }),
          i.sellers.length === 0 &&
            (0, Z.jsx)(`p`, {
              className: `text-sm text-gray-500`,
              children: `Cadastre vendedores primeiro.`,
            }),
          J(i.sellers).map((e) => {
            let t = s.includes(e.id);
            return (0, Z.jsxs)(
              `div`,
              {
                className: `flex items-center gap-2 text-sm`,
                children: [
                  (0, Z.jsxs)(`label`, {
                    className: `flex flex-1 items-center gap-2`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        type: `checkbox`,
                        checked: t,
                        onChange: (t) => b(e.id, t.target.checked),
                      }),
                      e.name,
                      h?.id === e.id ? ` (gerente)` : ``,
                    ],
                  }),
                  v &&
                    t &&
                    (0, Z.jsxs)(`label`, {
                      className: `flex items-center gap-1`,
                      children: [
                        (0, Z.jsxs)(`span`, {
                          className: `sr-only`,
                          children: [`Peso de `, e.name],
                        }),
                        (0, Z.jsx)(`input`, {
                          type: `number`,
                          min: 0,
                          max: 100,
                          "aria-label": `Peso de ${e.name}`,
                          className: `w-16 rounded-md border border-gray-300 p-1 text-right`,
                          value: l[e.id] ?? 0,
                          onChange: (t) => {
                            (m(!1),
                              u({
                                ...l,
                                [e.id]: Math.max(
                                  0,
                                  Math.round(Number(t.target.value) || 0),
                                ),
                              }));
                          },
                        }),
                        `%`,
                      ],
                    }),
                ],
              },
              e.id,
            );
          }),
          v &&
            (0, Z.jsx)(`p`, {
              role: `status`,
              className: `text-sm ${y ? `text-red-700` : `text-green-700`}`,
              children: y ? or(_) : `Os pesos somam 100%.`,
            }),
        ],
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex items-center gap-3`,
        children: [
          (0, Z.jsx)(e, {
            disabled: y,
            onClick: async () => {
              (await r({
                t: `setDistribution`,
                mode: a,
                members: s,
                weights: l,
              })) && m(!0);
            },
            children: `Salvar`,
          }),
          p &&
            (0, Z.jsx)(`span`, {
              role: `status`,
              className: `text-sm text-green-700`,
              children: `Salvo.`,
            }),
        ],
      }),
    ],
  });
}
var Q = ce((e, t) => {
  var r = Object.create,
    i = Object.defineProperty,
    a = Object.getOwnPropertyDescriptor,
    o = Object.getOwnPropertyNames,
    s = Object.getPrototypeOf,
    c = Object.prototype.hasOwnProperty,
    l = (e, t) => {
      for (var n in t) i(e, n, { get: t[n], enumerable: !0 });
    },
    u = (e, t, n, r) => {
      if ((t && typeof t == `object`) || typeof t == `function`)
        for (let s of o(t))
          !c.call(e, s) &&
            s !== n &&
            i(e, s, {
              get: () => t[s],
              enumerable: !(r = a(t, s)) || r.enumerable,
            });
      return e;
    },
    d = (e, t, n) => (
      (n = e == null ? {} : r(s(e))),
      u(
        t || !e || !e.__esModule
          ? i(n, `default`, { value: e, enumerable: !0 })
          : n,
        e,
      )
    ),
    f = (e) => u(i({}, `__esModule`, { value: !0 }), e),
    p = {};
  (l(p, {
    $dispatcherGuard: () => T,
    $makeReadOnly: () => D,
    $reset: () => E,
    $structuralCheck: () => P,
    c: () => b,
    clearRenderCounterRegistry: () => k,
    renderCounterRegistry: () => O,
    useRenderCounter: () => M,
  }),
    (t.exports = f(p)));
  var m = d(n()),
    { useRef: h, useEffect: g, isValidElement: _ } = m,
    v =
      m.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE ??
      m.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
    y = Symbol.for(`react.memo_cache_sentinel`),
    b =
      typeof m.__COMPILER_RUNTIME?.c == `function`
        ? m.__COMPILER_RUNTIME.c
        : function (e) {
            return m.useMemo(() => {
              let t = Array(e);
              for (let n = 0; n < e; n++) t[n] = y;
              return ((t[y] = !0), t);
            }, []);
          },
    x = {};
  [
    `readContext`,
    `useCallback`,
    `useContext`,
    `useEffect`,
    `useImperativeHandle`,
    `useInsertionEffect`,
    `useLayoutEffect`,
    `useMemo`,
    `useReducer`,
    `useRef`,
    `useState`,
    `useDebugValue`,
    `useDeferredValue`,
    `useTransition`,
    `useMutableSource`,
    `useSyncExternalStore`,
    `useId`,
    `unstable_isNewReconciler`,
    `getCacheSignal`,
    `getCacheForType`,
    `useCacheRefresh`,
  ].forEach((e) => {
    x[e] = () => {
      throw Error(
        `[React] Unexpected React hook call (${e}) from a React compiled function. Check that all hooks are called directly and named according to convention ('use[A-Z]') `,
      );
    };
  });
  var S = null;
  x.useMemoCache = (e) => {
    if (S == null)
      throw Error(
        `React Compiler internal invariant violation: unexpected null dispatcher`,
      );
    return S.useMemoCache(e);
  };
  function C(e) {
    return (
      (v.ReactCurrentDispatcher.current = e),
      v.ReactCurrentDispatcher.current
    );
  }
  var w = [];
  function T(e) {
    let t = v.ReactCurrentDispatcher.current;
    if (e === 0) {
      if ((w.push(t), w.length === 1 && (S = t), t === x))
        throw Error(
          `[React] Unexpected call to custom hook or component from a React compiled function. Check that (1) all hooks are called directly and named according to convention ('use[A-Z]') and (2) components are returned as JSX instead of being directly invoked.`,
        );
      C(x);
    } else if (e === 1) {
      let e = w.pop();
      if (e == null)
        throw Error(
          `React Compiler internal error: unexpected null in guard stack`,
        );
      (w.length === 0 && (S = null), C(e));
    } else if (e === 2) (w.push(t), C(S));
    else if (e === 3) {
      let e = w.pop();
      if (e == null)
        throw Error(
          `React Compiler internal error: unexpected null in guard stack`,
        );
      C(e);
    } else throw Error(`React Compiler internal error: unreachable block` + e);
  }
  function E(e) {
    for (let t = 0; t < e.length; t++) e[t] = y;
  }
  function D() {
    throw Error(`TODO: implement $makeReadOnly in react-compiler-runtime`);
  }
  var O = new Map();
  function k() {
    for (let e of O.values())
      e.forEach((e) => {
        e.count = 0;
      });
  }
  function A(e, t) {
    let n = O.get(e);
    (n ?? ((n = new Set()), O.set(e, n)), n.add(t));
  }
  function j(e, t) {
    O.get(e)?.delete(t);
  }
  function M(e) {
    let t = h(null);
    (t.current != null && (t.current.count += 1),
      g(() => {
        if (t.current == null) {
          let n = { count: 0 };
          (A(e, n), (t.current = n));
        }
        return () => {
          t.current !== null && j(e, t.current);
        };
      }));
  }
  var N = new Set();
  function P(e, t, n, r, i, a) {
    function o(e, t, o, s) {
      let c = `${r}:${a} [${i}] ${n}${o} changed from ${e} to ${t} at depth ${s}`;
      N.has(c) || (N.add(c), console.error(c));
    }
    function s(e, t, n, r) {
      if (!(r > 2) && e !== t) {
        if (typeof e != typeof t)
          o(`type ${typeof e}`, `type ${typeof t}`, n, r);
        else if (typeof e == `object`) {
          let i = Array.isArray(e),
            a = Array.isArray(t);
          if (e === null && t !== null) o(`null`, `type ${typeof t}`, n, r);
          else if (t === null) o(`type ${typeof e}`, `null`, n, r);
          else if (e instanceof Map) {
            if (!(t instanceof Map)) o(`Map instance`, `other value`, n, r);
            else if (e.size !== t.size)
              o(
                `Map instance with size ${e.size}`,
                `Map instance with size ${t.size}`,
                n,
                r,
              );
            else
              for (let [i, a] of e)
                t.has(i)
                  ? s(a, t.get(i), `${n}.get(${i})`, r + 1)
                  : o(
                      `Map instance with key ${i}`,
                      `Map instance without key ${i}`,
                      n,
                      r,
                    );
          } else if (t instanceof Map) o(`other value`, `Map instance`, n, r);
          else if (e instanceof Set) {
            if (!(t instanceof Set)) o(`Set instance`, `other value`, n, r);
            else if (e.size !== t.size)
              o(
                `Set instance with size ${e.size}`,
                `Set instance with size ${t.size}`,
                n,
                r,
              );
            else
              for (let i of t)
                e.has(i) ||
                  o(
                    `Set instance without element ${i}`,
                    `Set instance with element ${i}`,
                    n,
                    r,
                  );
          } else if (t instanceof Set) o(`other value`, `Set instance`, n, r);
          else if (i || a) {
            if (i !== a)
              o(
                `type ${i ? `array` : `object`}`,
                `type ${a ? `array` : `object`}`,
                n,
                r,
              );
            else if (e.length !== t.length)
              o(
                `array with length ${e.length}`,
                `array with length ${t.length}`,
                n,
                r,
              );
            else
              for (let i = 0; i < e.length; i++)
                s(e[i], t[i], `${n}[${i}]`, r + 1);
          } else if (_(e) || _(t))
            _(e) === _(t)
              ? e.type === t.type
                ? s(e.props, t.props, `[props of ${n}]`, r + 1)
                : o(
                    `React element of type ${e.type}`,
                    `React element of type ${t.type}`,
                    n,
                    r,
                  )
              : o(
                  `type ${_(e) ? `React element` : `object`}`,
                  `type ${_(t) ? `React element` : `object`}`,
                  n,
                  r,
                );
          else {
            for (let i in t)
              i in e ||
                o(`object without key ${i}`, `object with key ${i}`, n, r);
            for (let i in e)
              i in t
                ? s(e[i], t[i], `${n}.${i}`, r + 1)
                : o(`object with key ${i}`, `object without key ${i}`, n, r);
          }
        } else if (typeof e == `function`) return;
        else
          isNaN(e) || isNaN(t)
            ? isNaN(e) !== isNaN(t) &&
              o(
                `${isNaN(e) ? `NaN` : `non-NaN value`}`,
                `${isNaN(t) ? `NaN` : `non-NaN value`}`,
                n,
                r,
              )
            : e !== t && o(e, t, n, r);
      }
    }
    s(e, t, ``, 0);
  }
  0 &&
    (t.exports = {
      $dispatcherGuard: T,
      $makeReadOnly: D,
      $reset: E,
      $structuralCheck: P,
      c: b,
      clearRenderCounterRegistry: k,
      renderCounterRegistry: O,
      useRenderCounter: M,
    });
})();
function cr(e) {
  if (typeof e == `string` || typeof e == `number`) return `` + e;
  let t = ``;
  if (Array.isArray(e))
    for (let n = 0, r; n < e.length; n++)
      (r = cr(e[n])) !== `` && (t += (t && ` `) + r);
  else for (let n in e) e[n] && (t += (t && ` `) + n);
  return t;
}
var lr = { value: () => {} };
function ur() {
  for (var e = 0, t = arguments.length, n = {}, r; e < t; ++e) {
    if (!(r = arguments[e] + ``) || r in n || /[\s.]/.test(r))
      throw Error(`illegal type: ` + r);
    n[r] = [];
  }
  return new dr(n);
}
function dr(e) {
  this._ = e;
}
function fr(e, t) {
  return e
    .trim()
    .split(/^|\s+/)
    .map(function (e) {
      var n = ``,
        r = e.indexOf(`.`);
      if (
        (r >= 0 && ((n = e.slice(r + 1)), (e = e.slice(0, r))),
        e && !t.hasOwnProperty(e))
      )
        throw Error(`unknown type: ` + e);
      return { type: e, name: n };
    });
}
dr.prototype = ur.prototype = {
  constructor: dr,
  on: function (e, t) {
    var n = this._,
      r = fr(e + ``, n),
      i,
      a = -1,
      o = r.length;
    if (arguments.length < 2) {
      for (; ++a < o;)
        if ((i = (e = r[a]).type) && (i = pr(n[i], e.name))) return i;
    } else {
      if (t != null && typeof t != `function`)
        throw Error(`invalid callback: ` + t);
      for (; ++a < o;)
        if ((i = (e = r[a]).type)) n[i] = mr(n[i], e.name, t);
        else if (t == null) for (i in n) n[i] = mr(n[i], e.name, null);
      return this;
    }
  },
  copy: function () {
    var e = {},
      t = this._;
    for (var n in t) e[n] = t[n].slice();
    return new dr(e);
  },
  call: function (e, t) {
    if ((i = arguments.length - 2) > 0)
      for (var n = Array(i), r = 0, i, a; r < i; ++r) n[r] = arguments[r + 2];
    if (!this._.hasOwnProperty(e)) throw Error(`unknown type: ` + e);
    for (a = this._[e], r = 0, i = a.length; r < i; ++r) a[r].value.apply(t, n);
  },
  apply: function (e, t, n) {
    if (!this._.hasOwnProperty(e)) throw Error(`unknown type: ` + e);
    for (var r = this._[e], i = 0, a = r.length; i < a; ++i)
      r[i].value.apply(t, n);
  },
};
function pr(e, t) {
  for (var n = 0, r = e.length, i; n < r; ++n)
    if ((i = e[n]).name === t) return i.value;
}
function mr(e, t, n) {
  for (var r = 0, i = e.length; r < i; ++r)
    if (e[r].name === t) {
      ((e[r] = lr), (e = e.slice(0, r).concat(e.slice(r + 1))));
      break;
    }
  return (n != null && e.push({ name: t, value: n }), e);
}
var hr = `http://www.w3.org/1999/xhtml`,
  gr = {
    svg: `http://www.w3.org/2000/svg`,
    xhtml: hr,
    xlink: `http://www.w3.org/1999/xlink`,
    xml: `http://www.w3.org/XML/1998/namespace`,
    xmlns: `http://www.w3.org/2000/xmlns/`,
  };
function _r(e) {
  var t = (e += ``),
    n = t.indexOf(`:`);
  return (
    n >= 0 && (t = e.slice(0, n)) !== `xmlns` && (e = e.slice(n + 1)),
    gr.hasOwnProperty(t) ? { space: gr[t], local: e } : e
  );
}
function vr(e) {
  return function () {
    var t = this.ownerDocument,
      n = this.namespaceURI;
    return n === hr && t.documentElement.namespaceURI === hr
      ? t.createElement(e)
      : t.createElementNS(n, e);
  };
}
function yr(e) {
  return function () {
    return this.ownerDocument.createElementNS(e.space, e.local);
  };
}
function br(e) {
  var t = _r(e);
  return (t.local ? yr : vr)(t);
}
function xr() {}
function Sr(e) {
  return e == null
    ? xr
    : function () {
        return this.querySelector(e);
      };
}
function Cr(e) {
  typeof e != `function` && (e = Sr(e));
  for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i)
    for (
      var a = t[i], o = a.length, s = (r[i] = Array(o)), c, l, u = 0;
      u < o;
      ++u
    )
      (c = a[u]) &&
        (l = e.call(c, c.__data__, u, a)) &&
        (`__data__` in c && (l.__data__ = c.__data__), (s[u] = l));
  return new da(r, this._parents);
}
function wr(e) {
  return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function Tr() {
  return [];
}
function Er(e) {
  return e == null
    ? Tr
    : function () {
        return this.querySelectorAll(e);
      };
}
function Dr(e) {
  return function () {
    return wr(e.apply(this, arguments));
  };
}
function Or(e) {
  e = typeof e == `function` ? Dr(e) : Er(e);
  for (var t = this._groups, n = t.length, r = [], i = [], a = 0; a < n; ++a)
    for (var o = t[a], s = o.length, c, l = 0; l < s; ++l)
      (c = o[l]) && (r.push(e.call(c, c.__data__, l, o)), i.push(c));
  return new da(r, i);
}
function kr(e) {
  return function () {
    return this.matches(e);
  };
}
function Ar(e) {
  return function (t) {
    return t.matches(e);
  };
}
var jr = Array.prototype.find;
function Mr(e) {
  return function () {
    return jr.call(this.children, e);
  };
}
function Nr() {
  return this.firstElementChild;
}
function Pr(e) {
  return this.select(e == null ? Nr : Mr(typeof e == `function` ? e : Ar(e)));
}
var Fr = Array.prototype.filter;
function Ir() {
  return Array.from(this.children);
}
function Lr(e) {
  return function () {
    return Fr.call(this.children, e);
  };
}
function Rr(e) {
  return this.selectAll(
    e == null ? Ir : Lr(typeof e == `function` ? e : Ar(e)),
  );
}
function zr(e) {
  typeof e != `function` && (e = kr(e));
  for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i)
    for (var a = t[i], o = a.length, s = (r[i] = []), c, l = 0; l < o; ++l)
      (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
  return new da(r, this._parents);
}
function Br(e) {
  return Array(e.length);
}
function Vr() {
  return new da(this._enter || this._groups.map(Br), this._parents);
}
function Hr(e, t) {
  ((this.ownerDocument = e.ownerDocument),
    (this.namespaceURI = e.namespaceURI),
    (this._next = null),
    (this._parent = e),
    (this.__data__ = t));
}
Hr.prototype = {
  constructor: Hr,
  appendChild: function (e) {
    return this._parent.insertBefore(e, this._next);
  },
  insertBefore: function (e, t) {
    return this._parent.insertBefore(e, t);
  },
  querySelector: function (e) {
    return this._parent.querySelector(e);
  },
  querySelectorAll: function (e) {
    return this._parent.querySelectorAll(e);
  },
};
function Ur(e) {
  return function () {
    return e;
  };
}
function Wr(e, t, n, r, i, a) {
  for (var o = 0, s, c = t.length, l = a.length; o < l; ++o)
    (s = t[o]) ? ((s.__data__ = a[o]), (r[o] = s)) : (n[o] = new Hr(e, a[o]));
  for (; o < c; ++o) (s = t[o]) && (i[o] = s);
}
function Gr(e, t, n, r, i, a, o) {
  var s,
    c,
    l = new Map(),
    u = t.length,
    d = a.length,
    f = Array(u),
    p;
  for (s = 0; s < u; ++s)
    (c = t[s]) &&
      ((f[s] = p = o.call(c, c.__data__, s, t) + ``),
      l.has(p) ? (i[s] = c) : l.set(p, c));
  for (s = 0; s < d; ++s)
    ((p = o.call(e, a[s], s, a) + ``),
      (c = l.get(p))
        ? ((r[s] = c), (c.__data__ = a[s]), l.delete(p))
        : (n[s] = new Hr(e, a[s])));
  for (s = 0; s < u; ++s) (c = t[s]) && l.get(f[s]) === c && (i[s] = c);
}
function Kr(e) {
  return e.__data__;
}
function qr(e, t) {
  if (!arguments.length) return Array.from(this, Kr);
  var n = t ? Gr : Wr,
    r = this._parents,
    i = this._groups;
  typeof e != `function` && (e = Ur(e));
  for (
    var a = i.length, o = Array(a), s = Array(a), c = Array(a), l = 0;
    l < a;
    ++l
  ) {
    var u = r[l],
      d = i[l],
      f = d.length,
      p = Jr(e.call(u, u && u.__data__, l, r)),
      m = p.length,
      h = (s[l] = Array(m)),
      g = (o[l] = Array(m));
    n(u, d, h, g, (c[l] = Array(f)), p, t);
    for (var _ = 0, v = 0, y, b; _ < m; ++_)
      if ((y = h[_])) {
        for (_ >= v && (v = _ + 1); !(b = g[v]) && ++v < m;);
        y._next = b || null;
      }
  }
  return ((o = new da(o, r)), (o._enter = s), (o._exit = c), o);
}
function Jr(e) {
  return typeof e == `object` && `length` in e ? e : Array.from(e);
}
function Yr() {
  return new da(this._exit || this._groups.map(Br), this._parents);
}
function Xr(e, t, n) {
  var r = this.enter(),
    i = this,
    a = this.exit();
  return (
    typeof e == `function`
      ? ((r = e(r)), (r &&= r.selection()))
      : (r = r.append(e + ``)),
    t != null && ((i = t(i)), (i &&= i.selection())),
    n == null ? a.remove() : n(a),
    r && i ? r.merge(i).order() : i
  );
}
function Zr(e) {
  for (
    var t = e.selection ? e.selection() : e,
      n = this._groups,
      r = t._groups,
      i = n.length,
      a = r.length,
      o = Math.min(i, a),
      s = Array(i),
      c = 0;
    c < o;
    ++c
  )
    for (
      var l = n[c], u = r[c], d = l.length, f = (s[c] = Array(d)), p, m = 0;
      m < d;
      ++m
    )
      (p = l[m] || u[m]) && (f[m] = p);
  for (; c < i; ++c) s[c] = n[c];
  return new da(s, this._parents);
}
function Qr() {
  for (var e = this._groups, t = -1, n = e.length; ++t < n;)
    for (var r = e[t], i = r.length - 1, a = r[i], o; --i >= 0;)
      (o = r[i]) &&
        (a &&
          o.compareDocumentPosition(a) ^ 4 &&
          a.parentNode.insertBefore(o, a),
        (a = o));
  return this;
}
function $r(e) {
  e ||= ei;
  function t(t, n) {
    return t && n ? e(t.__data__, n.__data__) : !t - !n;
  }
  for (var n = this._groups, r = n.length, i = Array(r), a = 0; a < r; ++a) {
    for (
      var o = n[a], s = o.length, c = (i[a] = Array(s)), l, u = 0;
      u < s;
      ++u
    )
      (l = o[u]) && (c[u] = l);
    c.sort(t);
  }
  return new da(i, this._parents).order();
}
function ei(e, t) {
  return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function ti() {
  var e = arguments[0];
  return ((arguments[0] = this), e.apply(null, arguments), this);
}
function ni() {
  return Array.from(this);
}
function ri() {
  for (var e = this._groups, t = 0, n = e.length; t < n; ++t)
    for (var r = e[t], i = 0, a = r.length; i < a; ++i) {
      var o = r[i];
      if (o) return o;
    }
  return null;
}
function ii() {
  let e = 0;
  for (let t of this) ++e;
  return e;
}
function ai() {
  return !this.node();
}
function oi(e) {
  for (var t = this._groups, n = 0, r = t.length; n < r; ++n)
    for (var i = t[n], a = 0, o = i.length, s; a < o; ++a)
      (s = i[a]) && e.call(s, s.__data__, a, i);
  return this;
}
function si(e) {
  return function () {
    this.removeAttribute(e);
  };
}
function ci(e) {
  return function () {
    this.removeAttributeNS(e.space, e.local);
  };
}
function li(e, t) {
  return function () {
    this.setAttribute(e, t);
  };
}
function ui(e, t) {
  return function () {
    this.setAttributeNS(e.space, e.local, t);
  };
}
function di(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    n == null ? this.removeAttribute(e) : this.setAttribute(e, n);
  };
}
function fi(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    n == null
      ? this.removeAttributeNS(e.space, e.local)
      : this.setAttributeNS(e.space, e.local, n);
  };
}
function pi(e, t) {
  var n = _r(e);
  if (arguments.length < 2) {
    var r = this.node();
    return n.local ? r.getAttributeNS(n.space, n.local) : r.getAttribute(n);
  }
  return this.each(
    (t == null
      ? n.local
        ? ci
        : si
      : typeof t == `function`
        ? n.local
          ? fi
          : di
        : n.local
          ? ui
          : li)(n, t),
  );
}
function mi(e) {
  return (
    (e.ownerDocument && e.ownerDocument.defaultView) ||
    (e.document && e) ||
    e.defaultView
  );
}
function hi(e) {
  return function () {
    this.style.removeProperty(e);
  };
}
function gi(e, t, n) {
  return function () {
    this.style.setProperty(e, t, n);
  };
}
function _i(e, t, n) {
  return function () {
    var r = t.apply(this, arguments);
    r == null ? this.style.removeProperty(e) : this.style.setProperty(e, r, n);
  };
}
function vi(e, t, n) {
  return arguments.length > 1
    ? this.each(
        (t == null ? hi : typeof t == `function` ? _i : gi)(e, t, n ?? ``),
      )
    : yi(this.node(), e);
}
function yi(e, t) {
  return (
    e.style.getPropertyValue(t) ||
    mi(e).getComputedStyle(e, null).getPropertyValue(t)
  );
}
function bi(e) {
  return function () {
    delete this[e];
  };
}
function xi(e, t) {
  return function () {
    this[e] = t;
  };
}
function Si(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    n == null ? delete this[e] : (this[e] = n);
  };
}
function Ci(e, t) {
  return arguments.length > 1
    ? this.each((t == null ? bi : typeof t == `function` ? Si : xi)(e, t))
    : this.node()[e];
}
function wi(e) {
  return e.trim().split(/^|\s+/);
}
function Ti(e) {
  return e.classList || new Ei(e);
}
function Ei(e) {
  ((this._node = e), (this._names = wi(e.getAttribute(`class`) || ``)));
}
Ei.prototype = {
  add: function (e) {
    this._names.indexOf(e) < 0 &&
      (this._names.push(e),
      this._node.setAttribute(`class`, this._names.join(` `)));
  },
  remove: function (e) {
    var t = this._names.indexOf(e);
    t >= 0 &&
      (this._names.splice(t, 1),
      this._node.setAttribute(`class`, this._names.join(` `)));
  },
  contains: function (e) {
    return this._names.indexOf(e) >= 0;
  },
};
function Di(e, t) {
  for (var n = Ti(e), r = -1, i = t.length; ++r < i;) n.add(t[r]);
}
function Oi(e, t) {
  for (var n = Ti(e), r = -1, i = t.length; ++r < i;) n.remove(t[r]);
}
function ki(e) {
  return function () {
    Di(this, e);
  };
}
function Ai(e) {
  return function () {
    Oi(this, e);
  };
}
function ji(e, t) {
  return function () {
    (t.apply(this, arguments) ? Di : Oi)(this, e);
  };
}
function Mi(e, t) {
  var n = wi(e + ``);
  if (arguments.length < 2) {
    for (var r = Ti(this.node()), i = -1, a = n.length; ++i < a;)
      if (!r.contains(n[i])) return !1;
    return !0;
  }
  return this.each((typeof t == `function` ? ji : t ? ki : Ai)(n, t));
}
function Ni() {
  this.textContent = ``;
}
function Pi(e) {
  return function () {
    this.textContent = e;
  };
}
function Fi(e) {
  return function () {
    var t = e.apply(this, arguments);
    this.textContent = t ?? ``;
  };
}
function Ii(e) {
  return arguments.length
    ? this.each(e == null ? Ni : (typeof e == `function` ? Fi : Pi)(e))
    : this.node().textContent;
}
function Li() {
  this.innerHTML = ``;
}
function Ri(e) {
  return function () {
    this.innerHTML = e;
  };
}
function zi(e) {
  return function () {
    var t = e.apply(this, arguments);
    this.innerHTML = t ?? ``;
  };
}
function Bi(e) {
  return arguments.length
    ? this.each(e == null ? Li : (typeof e == `function` ? zi : Ri)(e))
    : this.node().innerHTML;
}
function Vi() {
  this.nextSibling && this.parentNode.appendChild(this);
}
function Hi() {
  return this.each(Vi);
}
function Ui() {
  this.previousSibling &&
    this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function Wi() {
  return this.each(Ui);
}
function Gi(e) {
  var t = typeof e == `function` ? e : br(e);
  return this.select(function () {
    return this.appendChild(t.apply(this, arguments));
  });
}
function Ki() {
  return null;
}
function qi(e, t) {
  var n = typeof e == `function` ? e : br(e),
    r = t == null ? Ki : typeof t == `function` ? t : Sr(t);
  return this.select(function () {
    return this.insertBefore(
      n.apply(this, arguments),
      r.apply(this, arguments) || null,
    );
  });
}
function Ji() {
  var e = this.parentNode;
  e && e.removeChild(this);
}
function Yi() {
  return this.each(Ji);
}
function Xi() {
  var e = this.cloneNode(!1),
    t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Zi() {
  var e = this.cloneNode(!0),
    t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Qi(e) {
  return this.select(e ? Zi : Xi);
}
function $i(e) {
  return arguments.length ? this.property(`__data__`, e) : this.node().__data__;
}
function ea(e) {
  return function (t) {
    e.call(this, t, this.__data__);
  };
}
function ta(e) {
  return e
    .trim()
    .split(/^|\s+/)
    .map(function (e) {
      var t = ``,
        n = e.indexOf(`.`);
      return (
        n >= 0 && ((t = e.slice(n + 1)), (e = e.slice(0, n))),
        { type: e, name: t }
      );
    });
}
function na(e) {
  return function () {
    var t = this.__on;
    if (t) {
      for (var n = 0, r = -1, i = t.length, a; n < i; ++n)
        ((a = t[n]),
          (!e.type || a.type === e.type) && a.name === e.name
            ? this.removeEventListener(a.type, a.listener, a.options)
            : (t[++r] = a));
      ++r ? (t.length = r) : delete this.__on;
    }
  };
}
function ra(e, t, n) {
  return function () {
    var r = this.__on,
      i,
      a = ea(t);
    if (r) {
      for (var o = 0, s = r.length; o < s; ++o)
        if ((i = r[o]).type === e.type && i.name === e.name) {
          (this.removeEventListener(i.type, i.listener, i.options),
            this.addEventListener(i.type, (i.listener = a), (i.options = n)),
            (i.value = t));
          return;
        }
    }
    (this.addEventListener(e.type, a, n),
      (i = { type: e.type, name: e.name, value: t, listener: a, options: n }),
      r ? r.push(i) : (this.__on = [i]));
  };
}
function ia(e, t, n) {
  var r = ta(e + ``),
    i,
    a = r.length,
    o;
  if (arguments.length < 2) {
    var s = this.node().__on;
    if (s) {
      for (var c = 0, l = s.length, u; c < l; ++c)
        for (i = 0, u = s[c]; i < a; ++i)
          if ((o = r[i]).type === u.type && o.name === u.name) return u.value;
    }
  } else {
    for (s = t ? ra : na, i = 0; i < a; ++i) this.each(s(r[i], t, n));
    return this;
  }
}
function aa(e, t, n) {
  var r = mi(e),
    i = r.CustomEvent;
  (typeof i == `function`
    ? (i = new i(t, n))
    : ((i = r.document.createEvent(`Event`)),
      n
        ? (i.initEvent(t, n.bubbles, n.cancelable), (i.detail = n.detail))
        : i.initEvent(t, !1, !1)),
    e.dispatchEvent(i));
}
function oa(e, t) {
  return function () {
    return aa(this, e, t);
  };
}
function sa(e, t) {
  return function () {
    return aa(this, e, t.apply(this, arguments));
  };
}
function ca(e, t) {
  return this.each((typeof t == `function` ? sa : oa)(e, t));
}
function* la() {
  for (var e = this._groups, t = 0, n = e.length; t < n; ++t)
    for (var r = e[t], i = 0, a = r.length, o; i < a; ++i)
      (o = r[i]) && (yield o);
}
var ua = [null];
function da(e, t) {
  ((this._groups = e), (this._parents = t));
}
function fa() {
  return new da([[document.documentElement]], ua);
}
function pa() {
  return this;
}
da.prototype = fa.prototype = {
  constructor: da,
  select: Cr,
  selectAll: Or,
  selectChild: Pr,
  selectChildren: Rr,
  filter: zr,
  data: qr,
  enter: Vr,
  exit: Yr,
  join: Xr,
  merge: Zr,
  selection: pa,
  order: Qr,
  sort: $r,
  call: ti,
  nodes: ni,
  node: ri,
  size: ii,
  empty: ai,
  each: oi,
  attr: pi,
  style: vi,
  property: Ci,
  classed: Mi,
  text: Ii,
  html: Bi,
  raise: Hi,
  lower: Wi,
  append: Gi,
  insert: qi,
  remove: Yi,
  clone: Qi,
  datum: $i,
  on: ia,
  dispatch: ca,
  [Symbol.iterator]: la,
};
function ma(e) {
  return typeof e == `string`
    ? new da([[document.querySelector(e)]], [document.documentElement])
    : new da([[e]], ua);
}
var ha = 0;
function ga() {
  return new _a();
}
function _a() {
  this._ = `@` + (++ha).toString(36);
}
_a.prototype = ga.prototype = {
  constructor: _a,
  get: function (e) {
    for (var t = this._; !(t in e);) if (!(e = e.parentNode)) return;
    return e[t];
  },
  set: function (e, t) {
    return (e[this._] = t);
  },
  remove: function (e) {
    return this._ in e && delete e[this._];
  },
  toString: function () {
    return this._;
  },
};
function va(e) {
  let t;
  for (; (t = e.sourceEvent);) e = t;
  return e;
}
function ya(e, t) {
  if (((e = va(e)), t === void 0 && (t = e.currentTarget), t)) {
    var n = t.ownerSVGElement || t;
    if (n.createSVGPoint) {
      var r = n.createSVGPoint();
      return (
        (r.x = e.clientX),
        (r.y = e.clientY),
        (r = r.matrixTransform(t.getScreenCTM().inverse())),
        [r.x, r.y]
      );
    }
    if (t.getBoundingClientRect) {
      var i = t.getBoundingClientRect();
      return [
        e.clientX - i.left - t.clientLeft,
        e.clientY - i.top - t.clientTop,
      ];
    }
  }
  return [e.pageX, e.pageY];
}
var ba = { passive: !1 },
  xa = { capture: !0, passive: !1 };
function Sa(e) {
  e.stopImmediatePropagation();
}
function Ca(e) {
  (e.preventDefault(), e.stopImmediatePropagation());
}
function wa(e) {
  var t = e.document.documentElement,
    n = ma(e).on(`dragstart.drag`, Ca, xa);
  `onselectstart` in t
    ? n.on(`selectstart.drag`, Ca, xa)
    : ((t.__noselect = t.style.MozUserSelect),
      (t.style.MozUserSelect = `none`));
}
function Ta(e, t) {
  var n = e.document.documentElement,
    r = ma(e).on(`dragstart.drag`, null);
  (t &&
    (r.on(`click.drag`, Ca, xa),
    setTimeout(function () {
      r.on(`click.drag`, null);
    }, 0)),
    `onselectstart` in n
      ? r.on(`selectstart.drag`, null)
      : ((n.style.MozUserSelect = n.__noselect), delete n.__noselect));
}
var Ea = (e) => () => e;
function Da(
  e,
  {
    sourceEvent: t,
    subject: n,
    target: r,
    identifier: i,
    active: a,
    x: o,
    y: s,
    dx: c,
    dy: l,
    dispatch: u,
  },
) {
  Object.defineProperties(this, {
    type: { value: e, enumerable: !0, configurable: !0 },
    sourceEvent: { value: t, enumerable: !0, configurable: !0 },
    subject: { value: n, enumerable: !0, configurable: !0 },
    target: { value: r, enumerable: !0, configurable: !0 },
    identifier: { value: i, enumerable: !0, configurable: !0 },
    active: { value: a, enumerable: !0, configurable: !0 },
    x: { value: o, enumerable: !0, configurable: !0 },
    y: { value: s, enumerable: !0, configurable: !0 },
    dx: { value: c, enumerable: !0, configurable: !0 },
    dy: { value: l, enumerable: !0, configurable: !0 },
    _: { value: u },
  });
}
Da.prototype.on = function () {
  var e = this._.on.apply(this._, arguments);
  return e === this._ ? this : e;
};
function Oa(e) {
  return !e.ctrlKey && !e.button;
}
function ka() {
  return this.parentNode;
}
function Aa(e, t) {
  return t ?? { x: e.x, y: e.y };
}
function ja() {
  return navigator.maxTouchPoints || `ontouchstart` in this;
}
function Ma() {
  var e = Oa,
    t = ka,
    n = Aa,
    r = ja,
    i = {},
    a = ur(`start`, `drag`, `end`),
    o = 0,
    s,
    c,
    l,
    u,
    d = 0;
  function f(e) {
    e.on(`mousedown.drag`, p)
      .filter(r)
      .on(`touchstart.drag`, g)
      .on(`touchmove.drag`, _, ba)
      .on(`touchend.drag touchcancel.drag`, v)
      .style(`touch-action`, `none`)
      .style(`-webkit-tap-highlight-color`, `rgba(0,0,0,0)`);
  }
  function p(n, r) {
    if (!u && e.call(this, n, r)) {
      var i = y(this, t.call(this, n, r), n, r, `mouse`);
      i &&
        (ma(n.view).on(`mousemove.drag`, m, xa).on(`mouseup.drag`, h, xa),
        wa(n.view),
        Sa(n),
        (l = !1),
        (s = n.clientX),
        (c = n.clientY),
        i(`start`, n));
    }
  }
  function m(e) {
    if ((Ca(e), !l)) {
      var t = e.clientX - s,
        n = e.clientY - c;
      l = t * t + n * n > d;
    }
    i.mouse(`drag`, e);
  }
  function h(e) {
    (ma(e.view).on(`mousemove.drag mouseup.drag`, null),
      Ta(e.view, l),
      Ca(e),
      i.mouse(`end`, e));
  }
  function g(n, r) {
    if (e.call(this, n, r))
      for (
        var i = n.changedTouches,
          a = t.call(this, n, r),
          o = i.length,
          s = 0,
          c;
        s < o;
        ++s
      )
        (c = y(this, a, n, r, i[s].identifier, i[s])) &&
          (Sa(n), c(`start`, n, i[s]));
  }
  function _(e) {
    for (var t = e.changedTouches, n = t.length, r = 0, a; r < n; ++r)
      (a = i[t[r].identifier]) && (Ca(e), a(`drag`, e, t[r]));
  }
  function v(e) {
    var t = e.changedTouches,
      n = t.length,
      r,
      a;
    for (
      u && clearTimeout(u),
        u = setTimeout(function () {
          u = null;
        }, 500),
        r = 0;
      r < n;
      ++r
    )
      (a = i[t[r].identifier]) && (Sa(e), a(`end`, e, t[r]));
  }
  function y(e, t, r, s, c, l) {
    var u = a.copy(),
      d = ya(l || r, t),
      p,
      m,
      h;
    if (
      (h = n.call(
        e,
        new Da(`beforestart`, {
          sourceEvent: r,
          target: f,
          identifier: c,
          active: o,
          x: d[0],
          y: d[1],
          dx: 0,
          dy: 0,
          dispatch: u,
        }),
        s,
      )) != null
    )
      return (
        (p = h.x - d[0] || 0),
        (m = h.y - d[1] || 0),
        function n(r, a, l) {
          var g = d,
            _;
          switch (r) {
            case `start`:
              ((i[c] = n), (_ = o++));
              break;
            case `end`:
              (delete i[c], --o);
            case `drag`:
              ((d = ya(l || a, t)), (_ = o));
          }
          u.call(
            r,
            e,
            new Da(r, {
              sourceEvent: a,
              subject: h,
              target: f,
              identifier: c,
              active: _,
              x: d[0] + p,
              y: d[1] + m,
              dx: d[0] - g[0],
              dy: d[1] - g[1],
              dispatch: u,
            }),
            s,
          );
        }
      );
  }
  return (
    (f.filter = function (t) {
      return arguments.length
        ? ((e = typeof t == `function` ? t : Ea(!!t)), f)
        : e;
    }),
    (f.container = function (e) {
      return arguments.length
        ? ((t = typeof e == `function` ? e : Ea(e)), f)
        : t;
    }),
    (f.subject = function (e) {
      return arguments.length
        ? ((n = typeof e == `function` ? e : Ea(e)), f)
        : n;
    }),
    (f.touchable = function (e) {
      return arguments.length
        ? ((r = typeof e == `function` ? e : Ea(!!e)), f)
        : r;
    }),
    (f.on = function () {
      var e = a.on.apply(a, arguments);
      return e === a ? f : e;
    }),
    (f.clickDistance = function (e) {
      return arguments.length ? ((d = (e = +e) * e), f) : Math.sqrt(d);
    }),
    f
  );
}
function Na(e, t, n) {
  ((e.prototype = t.prototype = n), (n.constructor = e));
}
function Pa(e, t) {
  var n = Object.create(e.prototype);
  for (var r in t) n[r] = t[r];
  return n;
}
function Fa() {}
var Ia = 0.7,
  La = 1 / Ia,
  Ra = `\\s*([+-]?\\d+)\\s*`,
  za = `\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*`,
  Ba = `\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*`,
  Va = /^#([0-9a-f]{3,8})$/,
  Ha = RegExp(`^rgb\\(${Ra},${Ra},${Ra}\\)$`),
  Ua = RegExp(`^rgb\\(${Ba},${Ba},${Ba}\\)$`),
  Wa = RegExp(`^rgba\\(${Ra},${Ra},${Ra},${za}\\)$`),
  Ga = RegExp(`^rgba\\(${Ba},${Ba},${Ba},${za}\\)$`),
  Ka = RegExp(`^hsl\\(${za},${Ba},${Ba}\\)$`),
  qa = RegExp(`^hsla\\(${za},${Ba},${Ba},${za}\\)$`),
  Ja = {
    aliceblue: 0xf0f8ff,
    antiquewhite: 0xfaebd7,
    aqua: 65535,
    aquamarine: 8388564,
    azure: 0xf0ffff,
    beige: 0xf5f5dc,
    bisque: 0xffe4c4,
    black: 0,
    blanchedalmond: 0xffebcd,
    blue: 255,
    blueviolet: 9055202,
    brown: 0xa52a2a,
    burlywood: 0xdeb887,
    cadetblue: 6266528,
    chartreuse: 8388352,
    chocolate: 0xd2691e,
    coral: 0xff7f50,
    cornflowerblue: 6591981,
    cornsilk: 0xfff8dc,
    crimson: 0xdc143c,
    cyan: 65535,
    darkblue: 139,
    darkcyan: 35723,
    darkgoldenrod: 0xb8860b,
    darkgray: 0xa9a9a9,
    darkgreen: 25600,
    darkgrey: 0xa9a9a9,
    darkkhaki: 0xbdb76b,
    darkmagenta: 9109643,
    darkolivegreen: 5597999,
    darkorange: 0xff8c00,
    darkorchid: 0x9932cc,
    darkred: 9109504,
    darksalmon: 0xe9967a,
    darkseagreen: 9419919,
    darkslateblue: 4734347,
    darkslategray: 3100495,
    darkslategrey: 3100495,
    darkturquoise: 52945,
    darkviolet: 9699539,
    deeppink: 0xff1493,
    deepskyblue: 49151,
    dimgray: 6908265,
    dimgrey: 6908265,
    dodgerblue: 2003199,
    firebrick: 0xb22222,
    floralwhite: 0xfffaf0,
    forestgreen: 2263842,
    fuchsia: 0xff00ff,
    gainsboro: 0xdcdcdc,
    ghostwhite: 0xf8f8ff,
    gold: 0xffd700,
    goldenrod: 0xdaa520,
    gray: 8421504,
    green: 32768,
    greenyellow: 0xadff2f,
    grey: 8421504,
    honeydew: 0xf0fff0,
    hotpink: 0xff69b4,
    indianred: 0xcd5c5c,
    indigo: 4915330,
    ivory: 0xfffff0,
    khaki: 0xf0e68c,
    lavender: 0xe6e6fa,
    lavenderblush: 0xfff0f5,
    lawngreen: 8190976,
    lemonchiffon: 0xfffacd,
    lightblue: 0xadd8e6,
    lightcoral: 0xf08080,
    lightcyan: 0xe0ffff,
    lightgoldenrodyellow: 0xfafad2,
    lightgray: 0xd3d3d3,
    lightgreen: 9498256,
    lightgrey: 0xd3d3d3,
    lightpink: 0xffb6c1,
    lightsalmon: 0xffa07a,
    lightseagreen: 2142890,
    lightskyblue: 8900346,
    lightslategray: 7833753,
    lightslategrey: 7833753,
    lightsteelblue: 0xb0c4de,
    lightyellow: 0xffffe0,
    lime: 65280,
    limegreen: 3329330,
    linen: 0xfaf0e6,
    magenta: 0xff00ff,
    maroon: 8388608,
    mediumaquamarine: 6737322,
    mediumblue: 205,
    mediumorchid: 0xba55d3,
    mediumpurple: 9662683,
    mediumseagreen: 3978097,
    mediumslateblue: 8087790,
    mediumspringgreen: 64154,
    mediumturquoise: 4772300,
    mediumvioletred: 0xc71585,
    midnightblue: 1644912,
    mintcream: 0xf5fffa,
    mistyrose: 0xffe4e1,
    moccasin: 0xffe4b5,
    navajowhite: 0xffdead,
    navy: 128,
    oldlace: 0xfdf5e6,
    olive: 8421376,
    olivedrab: 7048739,
    orange: 0xffa500,
    orangered: 0xff4500,
    orchid: 0xda70d6,
    palegoldenrod: 0xeee8aa,
    palegreen: 0x98fb98,
    paleturquoise: 0xafeeee,
    palevioletred: 0xdb7093,
    papayawhip: 0xffefd5,
    peachpuff: 0xffdab9,
    peru: 0xcd853f,
    pink: 0xffc0cb,
    plum: 0xdda0dd,
    powderblue: 0xb0e0e6,
    purple: 8388736,
    rebeccapurple: 6697881,
    red: 0xff0000,
    rosybrown: 0xbc8f8f,
    royalblue: 4286945,
    saddlebrown: 9127187,
    salmon: 0xfa8072,
    sandybrown: 0xf4a460,
    seagreen: 3050327,
    seashell: 0xfff5ee,
    sienna: 0xa0522d,
    silver: 0xc0c0c0,
    skyblue: 8900331,
    slateblue: 6970061,
    slategray: 7372944,
    slategrey: 7372944,
    snow: 0xfffafa,
    springgreen: 65407,
    steelblue: 4620980,
    tan: 0xd2b48c,
    teal: 32896,
    thistle: 0xd8bfd8,
    tomato: 0xff6347,
    turquoise: 4251856,
    violet: 0xee82ee,
    wheat: 0xf5deb3,
    white: 0xffffff,
    whitesmoke: 0xf5f5f5,
    yellow: 0xffff00,
    yellowgreen: 0x9acd32,
  };
Na(Fa, $a, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: Ya,
  formatHex: Ya,
  formatHex8: Xa,
  formatHsl: Za,
  formatRgb: Qa,
  toString: Qa,
});
function Ya() {
  return this.rgb().formatHex();
}
function Xa() {
  return this.rgb().formatHex8();
}
function Za() {
  return po(this).formatHsl();
}
function Qa() {
  return this.rgb().formatRgb();
}
function $a(e) {
  var t, n;
  return (
    (e = (e + ``).trim().toLowerCase()),
    (t = Va.exec(e))
      ? ((n = t[1].length),
        (t = parseInt(t[1], 16)),
        n === 6
          ? eo(t)
          : n === 3
            ? new io(
                ((t >> 8) & 15) | ((t >> 4) & 240),
                ((t >> 4) & 15) | (t & 240),
                ((t & 15) << 4) | (t & 15),
                1,
              )
            : n === 8
              ? to(
                  (t >> 24) & 255,
                  (t >> 16) & 255,
                  (t >> 8) & 255,
                  (t & 255) / 255,
                )
              : n === 4
                ? to(
                    ((t >> 12) & 15) | ((t >> 8) & 240),
                    ((t >> 8) & 15) | ((t >> 4) & 240),
                    ((t >> 4) & 15) | (t & 240),
                    (((t & 15) << 4) | (t & 15)) / 255,
                  )
                : null)
      : (t = Ha.exec(e))
        ? new io(t[1], t[2], t[3], 1)
        : (t = Ua.exec(e))
          ? new io(
              (t[1] * 255) / 100,
              (t[2] * 255) / 100,
              (t[3] * 255) / 100,
              1,
            )
          : (t = Wa.exec(e))
            ? to(t[1], t[2], t[3], t[4])
            : (t = Ga.exec(e))
              ? to(
                  (t[1] * 255) / 100,
                  (t[2] * 255) / 100,
                  (t[3] * 255) / 100,
                  t[4],
                )
              : (t = Ka.exec(e))
                ? fo(t[1], t[2] / 100, t[3] / 100, 1)
                : (t = qa.exec(e))
                  ? fo(t[1], t[2] / 100, t[3] / 100, t[4])
                  : Ja.hasOwnProperty(e)
                    ? eo(Ja[e])
                    : e === `transparent`
                      ? new io(NaN, NaN, NaN, 0)
                      : null
  );
}
function eo(e) {
  return new io((e >> 16) & 255, (e >> 8) & 255, e & 255, 1);
}
function to(e, t, n, r) {
  return (r <= 0 && (e = t = n = NaN), new io(e, t, n, r));
}
function no(e) {
  return (
    e instanceof Fa || (e = $a(e)),
    e ? ((e = e.rgb()), new io(e.r, e.g, e.b, e.opacity)) : new io()
  );
}
function ro(e, t, n, r) {
  return arguments.length === 1 ? no(e) : new io(e, t, n, r ?? 1);
}
function io(e, t, n, r) {
  ((this.r = +e), (this.g = +t), (this.b = +n), (this.opacity = +r));
}
Na(
  io,
  ro,
  Pa(Fa, {
    brighter(e) {
      return (
        (e = e == null ? La : La ** +e),
        new io(this.r * e, this.g * e, this.b * e, this.opacity)
      );
    },
    darker(e) {
      return (
        (e = e == null ? Ia : Ia ** +e),
        new io(this.r * e, this.g * e, this.b * e, this.opacity)
      );
    },
    rgb() {
      return this;
    },
    clamp() {
      return new io(lo(this.r), lo(this.g), lo(this.b), co(this.opacity));
    },
    displayable() {
      return (
        -0.5 <= this.r &&
        this.r < 255.5 &&
        -0.5 <= this.g &&
        this.g < 255.5 &&
        -0.5 <= this.b &&
        this.b < 255.5 &&
        0 <= this.opacity &&
        this.opacity <= 1
      );
    },
    hex: ao,
    formatHex: ao,
    formatHex8: oo,
    formatRgb: so,
    toString: so,
  }),
);
function ao() {
  return `#${uo(this.r)}${uo(this.g)}${uo(this.b)}`;
}
function oo() {
  return `#${uo(this.r)}${uo(this.g)}${uo(this.b)}${uo((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function so() {
  let e = co(this.opacity);
  return `${e === 1 ? `rgb(` : `rgba(`}${lo(this.r)}, ${lo(this.g)}, ${lo(this.b)}${e === 1 ? `)` : `, ${e})`}`;
}
function co(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function lo(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function uo(e) {
  return ((e = lo(e)), (e < 16 ? `0` : ``) + e.toString(16));
}
function fo(e, t, n, r) {
  return (
    r <= 0
      ? (e = t = n = NaN)
      : n <= 0 || n >= 1
        ? (e = t = NaN)
        : t <= 0 && (e = NaN),
    new ho(e, t, n, r)
  );
}
function po(e) {
  if (e instanceof ho) return new ho(e.h, e.s, e.l, e.opacity);
  if ((e instanceof Fa || (e = $a(e)), !e)) return new ho();
  if (e instanceof ho) return e;
  e = e.rgb();
  var t = e.r / 255,
    n = e.g / 255,
    r = e.b / 255,
    i = Math.min(t, n, r),
    a = Math.max(t, n, r),
    o = NaN,
    s = a - i,
    c = (a + i) / 2;
  return (
    s
      ? ((o =
          t === a
            ? (n - r) / s + (n < r) * 6
            : n === a
              ? (r - t) / s + 2
              : (t - n) / s + 4),
        (s /= c < 0.5 ? a + i : 2 - a - i),
        (o *= 60))
      : (s = c > 0 && c < 1 ? 0 : o),
    new ho(o, s, c, e.opacity)
  );
}
function mo(e, t, n, r) {
  return arguments.length === 1 ? po(e) : new ho(e, t, n, r ?? 1);
}
function ho(e, t, n, r) {
  ((this.h = +e), (this.s = +t), (this.l = +n), (this.opacity = +r));
}
Na(
  ho,
  mo,
  Pa(Fa, {
    brighter(e) {
      return (
        (e = e == null ? La : La ** +e),
        new ho(this.h, this.s, this.l * e, this.opacity)
      );
    },
    darker(e) {
      return (
        (e = e == null ? Ia : Ia ** +e),
        new ho(this.h, this.s, this.l * e, this.opacity)
      );
    },
    rgb() {
      var e = (this.h % 360) + (this.h < 0) * 360,
        t = isNaN(e) || isNaN(this.s) ? 0 : this.s,
        n = this.l,
        r = n + (n < 0.5 ? n : 1 - n) * t,
        i = 2 * n - r;
      return new io(
        vo(e >= 240 ? e - 240 : e + 120, i, r),
        vo(e, i, r),
        vo(e < 120 ? e + 240 : e - 120, i, r),
        this.opacity,
      );
    },
    clamp() {
      return new ho(go(this.h), _o(this.s), _o(this.l), co(this.opacity));
    },
    displayable() {
      return (
        ((0 <= this.s && this.s <= 1) || isNaN(this.s)) &&
        0 <= this.l &&
        this.l <= 1 &&
        0 <= this.opacity &&
        this.opacity <= 1
      );
    },
    formatHsl() {
      let e = co(this.opacity);
      return `${e === 1 ? `hsl(` : `hsla(`}${go(this.h)}, ${_o(this.s) * 100}%, ${_o(this.l) * 100}%${e === 1 ? `)` : `, ${e})`}`;
    },
  }),
);
function go(e) {
  return ((e = (e || 0) % 360), e < 0 ? e + 360 : e);
}
function _o(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function vo(e, t, n) {
  return (
    (e < 60
      ? t + ((n - t) * e) / 60
      : e < 180
        ? n
        : e < 240
          ? t + ((n - t) * (240 - e)) / 60
          : t) * 255
  );
}
var yo = Math.PI / 180,
  bo = 180 / Math.PI,
  xo = 18,
  So = 0.96422,
  Co = 1,
  wo = 0.82521,
  To = 4 / 29,
  Eo = 6 / 29,
  Do = 3 * Eo * Eo,
  Oo = Eo * Eo * Eo;
function ko(e) {
  if (e instanceof jo) return new jo(e.l, e.a, e.b, e.opacity);
  if (e instanceof Ro) return zo(e);
  e instanceof io || (e = no(e));
  var t = Fo(e.r),
    n = Fo(e.g),
    r = Fo(e.b),
    i = Mo((0.2225045 * t + 0.7168786 * n + 0.0606169 * r) / Co),
    a,
    o;
  return (
    t === n && n === r
      ? (a = o = i)
      : ((a = Mo((0.4360747 * t + 0.3850649 * n + 0.1430804 * r) / So)),
        (o = Mo((0.0139322 * t + 0.0971045 * n + 0.7141733 * r) / wo))),
    new jo(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity)
  );
}
function Ao(e, t, n, r) {
  return arguments.length === 1 ? ko(e) : new jo(e, t, n, r ?? 1);
}
function jo(e, t, n, r) {
  ((this.l = +e), (this.a = +t), (this.b = +n), (this.opacity = +r));
}
Na(
  jo,
  Ao,
  Pa(Fa, {
    brighter(e) {
      return new jo(this.l + xo * (e ?? 1), this.a, this.b, this.opacity);
    },
    darker(e) {
      return new jo(this.l - xo * (e ?? 1), this.a, this.b, this.opacity);
    },
    rgb() {
      var e = (this.l + 16) / 116,
        t = isNaN(this.a) ? e : e + this.a / 500,
        n = isNaN(this.b) ? e : e - this.b / 200;
      return (
        (t = So * No(t)),
        (e = Co * No(e)),
        (n = wo * No(n)),
        new io(
          Po(3.1338561 * t - 1.6168667 * e - 0.4906146 * n),
          Po(-0.9787684 * t + 1.9161415 * e + 0.033454 * n),
          Po(0.0719453 * t - 0.2289914 * e + 1.4052427 * n),
          this.opacity,
        )
      );
    },
  }),
);
function Mo(e) {
  return e > Oo ? e ** (1 / 3) : e / Do + To;
}
function No(e) {
  return e > Eo ? e * e * e : Do * (e - To);
}
function Po(e) {
  return 255 * (e <= 0.0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - 0.055);
}
function Fo(e) {
  return (e /= 255) <= 0.04045 ? e / 12.92 : ((e + 0.055) / 1.055) ** 2.4;
}
function Io(e) {
  if (e instanceof Ro) return new Ro(e.h, e.c, e.l, e.opacity);
  if ((e instanceof jo || (e = ko(e)), e.a === 0 && e.b === 0))
    return new Ro(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
  var t = Math.atan2(e.b, e.a) * bo;
  return new Ro(
    t < 0 ? t + 360 : t,
    Math.sqrt(e.a * e.a + e.b * e.b),
    e.l,
    e.opacity,
  );
}
function Lo(e, t, n, r) {
  return arguments.length === 1 ? Io(e) : new Ro(e, t, n, r ?? 1);
}
function Ro(e, t, n, r) {
  ((this.h = +e), (this.c = +t), (this.l = +n), (this.opacity = +r));
}
function zo(e) {
  if (isNaN(e.h)) return new jo(e.l, 0, 0, e.opacity);
  var t = e.h * yo;
  return new jo(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
Na(
  Ro,
  Lo,
  Pa(Fa, {
    brighter(e) {
      return new Ro(this.h, this.c, this.l + xo * (e ?? 1), this.opacity);
    },
    darker(e) {
      return new Ro(this.h, this.c, this.l - xo * (e ?? 1), this.opacity);
    },
    rgb() {
      return zo(this).rgb();
    },
  }),
);
var Bo = -0.14861,
  Vo = 1.78277,
  Ho = -0.29227,
  Uo = -0.90649,
  Wo = 1.97294,
  Go = Wo * Uo,
  Ko = Wo * Vo,
  qo = Vo * Ho - Uo * Bo;
function Jo(e) {
  if (e instanceof Xo) return new Xo(e.h, e.s, e.l, e.opacity);
  e instanceof io || (e = no(e));
  var t = e.r / 255,
    n = e.g / 255,
    r = e.b / 255,
    i = (qo * r + Go * t - Ko * n) / (qo + Go - Ko),
    a = r - i,
    o = (Wo * (n - i) - Ho * a) / Uo,
    s = Math.sqrt(o * o + a * a) / (Wo * i * (1 - i)),
    c = s ? Math.atan2(o, a) * bo - 120 : NaN;
  return new Xo(c < 0 ? c + 360 : c, s, i, e.opacity);
}
function Yo(e, t, n, r) {
  return arguments.length === 1 ? Jo(e) : new Xo(e, t, n, r ?? 1);
}
function Xo(e, t, n, r) {
  ((this.h = +e), (this.s = +t), (this.l = +n), (this.opacity = +r));
}
Na(
  Xo,
  Yo,
  Pa(Fa, {
    brighter(e) {
      return (
        (e = e == null ? La : La ** +e),
        new Xo(this.h, this.s, this.l * e, this.opacity)
      );
    },
    darker(e) {
      return (
        (e = e == null ? Ia : Ia ** +e),
        new Xo(this.h, this.s, this.l * e, this.opacity)
      );
    },
    rgb() {
      var e = isNaN(this.h) ? 0 : (this.h + 120) * yo,
        t = +this.l,
        n = isNaN(this.s) ? 0 : this.s * t * (1 - t),
        r = Math.cos(e),
        i = Math.sin(e);
      return new io(
        255 * (t + n * (Bo * r + Vo * i)),
        255 * (t + n * (Ho * r + Uo * i)),
        255 * (t + Wo * r * n),
        this.opacity,
      );
    },
  }),
);
var Zo = (e) => () => e;
function Qo(e, t) {
  return function (n) {
    return e + n * t;
  };
}
function $o(e, t, n) {
  return (
    (e **= +n),
    (t = t ** +n - e),
    (n = 1 / n),
    function (r) {
      return (e + r * t) ** +n;
    }
  );
}
function es(e, t) {
  var n = t - e;
  return n
    ? Qo(e, n > 180 || n < -180 ? n - 360 * Math.round(n / 360) : n)
    : Zo(isNaN(e) ? t : e);
}
function ts(e) {
  return (e = +e) == 1
    ? ns
    : function (t, n) {
        return n - t ? $o(t, n, e) : Zo(isNaN(t) ? n : t);
      };
}
function ns(e, t) {
  var n = t - e;
  return n ? Qo(e, n) : Zo(isNaN(e) ? t : e);
}
var rs = (function e(t) {
  var n = ts(t);
  function r(e, t) {
    var r = n((e = ro(e)).r, (t = ro(t)).r),
      i = n(e.g, t.g),
      a = n(e.b, t.b),
      o = ns(e.opacity, t.opacity);
    return function (t) {
      return (
        (e.r = r(t)),
        (e.g = i(t)),
        (e.b = a(t)),
        (e.opacity = o(t)),
        e + ``
      );
    };
  }
  return ((r.gamma = e), r);
})(1);
function is(e, t) {
  t ||= [];
  var n = e ? Math.min(t.length, e.length) : 0,
    r = t.slice(),
    i;
  return function (a) {
    for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
    return r;
  };
}
function as(e) {
  return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function os(e, t) {
  for (
    var n = t ? t.length : 0,
      r = e ? Math.min(n, e.length) : 0,
      i = Array(r),
      a = Array(n),
      o = 0;
    o < r;
    ++o
  )
    i[o] = hs(e[o], t[o]);
  for (; o < n; ++o) a[o] = t[o];
  return function (e) {
    for (o = 0; o < r; ++o) a[o] = i[o](e);
    return a;
  };
}
function ss(e, t) {
  var n = new Date();
  return (
    (e = +e),
    (t = +t),
    function (r) {
      return (n.setTime(e * (1 - r) + t * r), n);
    }
  );
}
function cs(e, t) {
  return (
    (e = +e),
    (t = +t),
    function (n) {
      return e * (1 - n) + t * n;
    }
  );
}
function ls(e, t) {
  var n = {},
    r = {},
    i;
  for (i in ((typeof e == `object` && e) || (e = {}),
  (typeof t == `object` && t) || (t = {}),
  t))
    i in e ? (n[i] = hs(e[i], t[i])) : (r[i] = t[i]);
  return function (e) {
    for (i in n) r[i] = n[i](e);
    return r;
  };
}
var us = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,
  ds = new RegExp(us.source, `g`);
function fs(e) {
  return function () {
    return e;
  };
}
function ps(e) {
  return function (t) {
    return e(t) + ``;
  };
}
function ms(e, t) {
  var n = (us.lastIndex = ds.lastIndex = 0),
    r,
    i,
    a,
    o = -1,
    s = [],
    c = [];
  for (e += ``, t += ``; (r = us.exec(e)) && (i = ds.exec(t));)
    ((a = i.index) > n &&
      ((a = t.slice(n, a)), s[o] ? (s[o] += a) : (s[++o] = a)),
      (r = r[0]) === (i = i[0])
        ? s[o]
          ? (s[o] += i)
          : (s[++o] = i)
        : ((s[++o] = null), c.push({ i: o, x: cs(r, i) })),
      (n = ds.lastIndex));
  return (
    n < t.length && ((a = t.slice(n)), s[o] ? (s[o] += a) : (s[++o] = a)),
    s.length < 2
      ? c[0]
        ? ps(c[0].x)
        : fs(t)
      : ((t = c.length),
        function (e) {
          for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
          return s.join(``);
        })
  );
}
function hs(e, t) {
  var n = typeof t,
    r;
  return t == null || n === `boolean`
    ? Zo(t)
    : (n === `number`
        ? cs
        : n === `string`
          ? (r = $a(t))
            ? ((t = r), rs)
            : ms
          : t instanceof $a
            ? rs
            : t instanceof Date
              ? ss
              : as(t)
                ? is
                : Array.isArray(t)
                  ? os
                  : (typeof t.valueOf != `function` &&
                        typeof t.toString != `function`) ||
                      isNaN(t)
                    ? ls
                    : cs)(e, t);
}
var gs = 180 / Math.PI,
  _s = {
    translateX: 0,
    translateY: 0,
    rotate: 0,
    skewX: 0,
    scaleX: 1,
    scaleY: 1,
  };
function vs(e, t, n, r, i, a) {
  var o, s, c;
  return (
    (o = Math.sqrt(e * e + t * t)) && ((e /= o), (t /= o)),
    (c = e * n + t * r) && ((n -= e * c), (r -= t * c)),
    (s = Math.sqrt(n * n + r * r)) && ((n /= s), (r /= s), (c /= s)),
    e * r < t * n && ((e = -e), (t = -t), (c = -c), (o = -o)),
    {
      translateX: i,
      translateY: a,
      rotate: Math.atan2(t, e) * gs,
      skewX: Math.atan(c) * gs,
      scaleX: o,
      scaleY: s,
    }
  );
}
var ys;
function bs(e) {
  let t = new (typeof DOMMatrix == `function` ? DOMMatrix : WebKitCSSMatrix)(
    e + ``,
  );
  return t.isIdentity ? _s : vs(t.a, t.b, t.c, t.d, t.e, t.f);
}
function xs(e) {
  return e == null ||
    ((ys ||= document.createElementNS(`http://www.w3.org/2000/svg`, `g`)),
    ys.setAttribute(`transform`, e),
    !(e = ys.transform.baseVal.consolidate()))
    ? _s
    : ((e = e.matrix), vs(e.a, e.b, e.c, e.d, e.e, e.f));
}
function Ss(e, t, n, r) {
  function i(e) {
    return e.length ? e.pop() + ` ` : ``;
  }
  function a(e, r, i, a, o, s) {
    if (e !== i || r !== a) {
      var c = o.push(`translate(`, null, t, null, n);
      s.push({ i: c - 4, x: cs(e, i) }, { i: c - 2, x: cs(r, a) });
    } else (i || a) && o.push(`translate(` + i + t + a + n);
  }
  function o(e, t, n, a) {
    e === t
      ? t && n.push(i(n) + `rotate(` + t + r)
      : (e - t > 180 ? (t += 360) : t - e > 180 && (e += 360),
        a.push({ i: n.push(i(n) + `rotate(`, null, r) - 2, x: cs(e, t) }));
  }
  function s(e, t, n, a) {
    e === t
      ? t && n.push(i(n) + `skewX(` + t + r)
      : a.push({ i: n.push(i(n) + `skewX(`, null, r) - 2, x: cs(e, t) });
  }
  function c(e, t, n, r, a, o) {
    if (e !== n || t !== r) {
      var s = a.push(i(a) + `scale(`, null, `,`, null, `)`);
      o.push({ i: s - 4, x: cs(e, n) }, { i: s - 2, x: cs(t, r) });
    } else (n !== 1 || r !== 1) && a.push(i(a) + `scale(` + n + `,` + r + `)`);
  }
  return function (t, n) {
    var r = [],
      i = [];
    return (
      (t = e(t)),
      (n = e(n)),
      a(t.translateX, t.translateY, n.translateX, n.translateY, r, i),
      o(t.rotate, n.rotate, r, i),
      s(t.skewX, n.skewX, r, i),
      c(t.scaleX, t.scaleY, n.scaleX, n.scaleY, r, i),
      (t = n = null),
      function (e) {
        for (var t = -1, n = i.length, a; ++t < n;) r[(a = i[t]).i] = a.x(e);
        return r.join(``);
      }
    );
  };
}
var Cs = Ss(bs, `px, `, `px)`, `deg)`),
  ws = Ss(xs, `, `, `)`, `)`),
  Ts = 1e-12;
function Es(e) {
  return ((e = Math.exp(e)) + 1 / e) / 2;
}
function Ds(e) {
  return ((e = Math.exp(e)) - 1 / e) / 2;
}
function Os(e) {
  return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
var ks = (function e(t, n, r) {
  function i(e, i) {
    var a = e[0],
      o = e[1],
      s = e[2],
      c = i[0],
      l = i[1],
      u = i[2],
      d = c - a,
      f = l - o,
      p = d * d + f * f,
      m,
      h;
    if (p < Ts)
      ((h = Math.log(u / s) / t),
        (m = function (e) {
          return [a + e * d, o + e * f, s * Math.exp(t * e * h)];
        }));
    else {
      var g = Math.sqrt(p),
        _ = (u * u - s * s + r * p) / (2 * s * n * g),
        v = (u * u - s * s - r * p) / (2 * u * n * g),
        y = Math.log(Math.sqrt(_ * _ + 1) - _);
      ((h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t),
        (m = function (e) {
          var r = e * h,
            i = Es(y),
            c = (s / (n * g)) * (i * Os(t * r + y) - Ds(y));
          return [a + c * d, o + c * f, (s * i) / Es(t * r + y)];
        }));
    }
    return ((m.duration = (Math.abs(h) * 1e3 * t) / Math.SQRT2), m);
  }
  return (
    (i.rho = function (t) {
      var n = Math.max(0.001, +t),
        r = n * n;
      return e(n, r, r * r);
    }),
    i
  );
})(Math.SQRT2, 2, 4);
function As(e) {
  return (function t(n) {
    n = +n;
    function r(t, r) {
      var i = e((t = Yo(t)).h, (r = Yo(r)).h),
        a = ns(t.s, r.s),
        o = ns(t.l, r.l),
        s = ns(t.opacity, r.opacity);
      return function (e) {
        return (
          (t.h = i(e)),
          (t.s = a(e)),
          (t.l = o(e ** +n)),
          (t.opacity = s(e)),
          t + ``
        );
      };
    }
    return ((r.gamma = t), r);
  })(1);
}
(As(es), As(ns));
var js = 0,
  Ms = 0,
  Ns = 0,
  Ps = 1e3,
  Fs,
  Is,
  Ls = 0,
  Rs = 0,
  zs = 0,
  Bs = typeof performance == `object` && performance.now ? performance : Date,
  Vs =
    typeof window == `object` && window.requestAnimationFrame
      ? window.requestAnimationFrame.bind(window)
      : function (e) {
          setTimeout(e, 17);
        };
function Hs() {
  return (Rs ||= (Vs(Us), Bs.now() + zs));
}
function Us() {
  Rs = 0;
}
function Ws() {
  this._call = this._time = this._next = null;
}
Ws.prototype = Gs.prototype = {
  constructor: Ws,
  restart: function (e, t, n) {
    if (typeof e != `function`) throw TypeError(`callback is not a function`);
    ((n = (n == null ? Hs() : +n) + (t == null ? 0 : +t)),
      !this._next &&
        Is !== this &&
        (Is ? (Is._next = this) : (Fs = this), (Is = this)),
      (this._call = e),
      (this._time = n),
      Xs());
  },
  stop: function () {
    this._call && ((this._call = null), (this._time = 1 / 0), Xs());
  },
};
function Gs(e, t, n) {
  var r = new Ws();
  return (r.restart(e, t, n), r);
}
function Ks() {
  (Hs(), ++js);
  for (var e = Fs, t; e;)
    ((t = Rs - e._time) >= 0 && e._call.call(void 0, t), (e = e._next));
  --js;
}
function qs() {
  ((Rs = (Ls = Bs.now()) + zs), (js = Ms = 0));
  try {
    Ks();
  } finally {
    ((js = 0), Ys(), (Rs = 0));
  }
}
function Js() {
  var e = Bs.now(),
    t = e - Ls;
  t > Ps && ((zs -= t), (Ls = e));
}
function Ys() {
  for (var e, t = Fs, n, r = 1 / 0; t;)
    t._call
      ? (r > t._time && (r = t._time), (e = t), (t = t._next))
      : ((n = t._next), (t._next = null), (t = e ? (e._next = n) : (Fs = n)));
  ((Is = e), Xs(r));
}
function Xs(e) {
  js ||
    ((Ms &&= clearTimeout(Ms)),
    e - Rs > 24
      ? (e < 1 / 0 && (Ms = setTimeout(qs, Math.ceil(e - Bs.now() - zs) + 1)),
        (Ns &&= clearInterval(Ns)))
      : ((Ns ||= ((Ls = Bs.now()), setInterval(Js, Ps))), (js = 1), Vs(qs)));
}
function Zs(e, t, n) {
  var r = new Ws();
  return (
    (t = t == null ? 0 : +t),
    r.restart(
      (n) => {
        (r.stop(), e(n + t));
      },
      t,
      n,
    ),
    r
  );
}
function Qs(e) {
  return ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
}
var $s = 3;
((function e(t) {
  t = +t;
  function n(e) {
    return e ** +t;
  }
  return ((n.exponent = e), n);
})($s),
  (function e(t) {
    t = +t;
    function n(e) {
      return 1 - (1 - e) ** t;
    }
    return ((n.exponent = e), n);
  })($s),
  (function e(t) {
    t = +t;
    function n(e) {
      return ((e *= 2) <= 1 ? e ** +t : 2 - (2 - e) ** t) / 2;
    }
    return ((n.exponent = e), n);
  })($s));
function ec(e) {
  return (2 ** (-10 * e) - 0.0009765625) * 1.0009775171065494;
}
var tc = 4 / 11;
1 / tc / tc;
var nc = 1.70158;
((function e(t) {
  t = +t;
  function n(e) {
    return (e = +e) * e * (t * (e - 1) + e);
  }
  return ((n.overshoot = e), n);
})(nc),
  (function e(t) {
    t = +t;
    function n(e) {
      return --e * e * ((e + 1) * t + e) + 1;
    }
    return ((n.overshoot = e), n);
  })(nc),
  (function e(t) {
    t = +t;
    function n(e) {
      return (
        ((e *= 2) < 1
          ? e * e * ((t + 1) * e - t)
          : (e -= 2) * e * ((t + 1) * e + t) + 2) / 2
      );
    }
    return ((n.overshoot = e), n);
  })(nc));
var rc = 2 * Math.PI,
  ic = 1,
  ac = 0.3;
((function e(t, n) {
  var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= rc);
  function i(e) {
    return t * ec(-(--e)) * Math.sin((r - e) / n);
  }
  return (
    (i.amplitude = function (t) {
      return e(t, n * rc);
    }),
    (i.period = function (n) {
      return e(t, n);
    }),
    i
  );
})(ic, ac),
  (function e(t, n) {
    var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= rc);
    function i(e) {
      return 1 - t * ec((e = +e)) * Math.sin((e + r) / n);
    }
    return (
      (i.amplitude = function (t) {
        return e(t, n * rc);
      }),
      (i.period = function (n) {
        return e(t, n);
      }),
      i
    );
  })(ic, ac),
  (function e(t, n) {
    var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= rc);
    function i(e) {
      return (
        ((e = e * 2 - 1) < 0
          ? t * ec(-e) * Math.sin((r - e) / n)
          : 2 - t * ec(e) * Math.sin((r + e) / n)) / 2
      );
    }
    return (
      (i.amplitude = function (t) {
        return e(t, n * rc);
      }),
      (i.period = function (n) {
        return e(t, n);
      }),
      i
    );
  })(ic, ac));
var oc = ur(`start`, `end`, `cancel`, `interrupt`),
  sc = [],
  cc = 0,
  lc = 1,
  uc = 2,
  dc = 3,
  fc = 4,
  pc = 5,
  mc = 6;
function hc(e, t, n, r, i, a) {
  var o = e.__transition;
  if (!o) e.__transition = {};
  else if (n in o) return;
  yc(e, n, {
    name: t,
    index: r,
    group: i,
    on: oc,
    tween: sc,
    time: a.time,
    delay: a.delay,
    duration: a.duration,
    ease: a.ease,
    timer: null,
    state: cc,
  });
}
function gc(e, t) {
  var n = vc(e, t);
  if (n.state > cc) throw Error(`too late; already scheduled`);
  return n;
}
function _c(e, t) {
  var n = vc(e, t);
  if (n.state > dc) throw Error(`too late; already running`);
  return n;
}
function vc(e, t) {
  var n = e.__transition;
  if (!n || !(n = n[t])) throw Error(`transition not found`);
  return n;
}
function yc(e, t, n) {
  var r = e.__transition,
    i;
  ((r[t] = n), (n.timer = Gs(a, 0, n.time)));
  function a(e) {
    ((n.state = lc),
      n.timer.restart(o, n.delay, n.time),
      n.delay <= e && o(e - n.delay));
  }
  function o(a) {
    var l, u, d, f;
    if (n.state !== lc) return c();
    for (l in r)
      if (((f = r[l]), f.name === n.name)) {
        if (f.state === dc) return Zs(o);
        f.state === fc
          ? ((f.state = mc),
            f.timer.stop(),
            f.on.call(`interrupt`, e, e.__data__, f.index, f.group),
            delete r[l])
          : +l < t &&
            ((f.state = mc),
            f.timer.stop(),
            f.on.call(`cancel`, e, e.__data__, f.index, f.group),
            delete r[l]);
      }
    if (
      (Zs(function () {
        n.state === dc &&
          ((n.state = fc), n.timer.restart(s, n.delay, n.time), s(a));
      }),
      (n.state = uc),
      n.on.call(`start`, e, e.__data__, n.index, n.group),
      n.state === uc)
    ) {
      for (
        n.state = dc, i = Array((d = n.tween.length)), l = 0, u = -1;
        l < d;
        ++l
      )
        (f = n.tween[l].value.call(e, e.__data__, n.index, n.group)) &&
          (i[++u] = f);
      i.length = u + 1;
    }
  }
  function s(t) {
    for (
      var r =
          t < n.duration
            ? n.ease.call(null, t / n.duration)
            : (n.timer.restart(c), (n.state = pc), 1),
        a = -1,
        o = i.length;
      ++a < o;
    )
      i[a].call(e, r);
    n.state === pc && (n.on.call(`end`, e, e.__data__, n.index, n.group), c());
  }
  function c() {
    for (var i in ((n.state = mc), n.timer.stop(), delete r[t], r)) return;
    delete e.__transition;
  }
}
function bc(e, t) {
  var n = e.__transition,
    r,
    i,
    a = !0,
    o;
  if (n) {
    for (o in ((t = t == null ? null : t + ``), n))
      (r = n[o]).name === t
        ? ((i = r.state > uc && r.state < pc),
          (r.state = mc),
          r.timer.stop(),
          r.on.call(
            i ? `interrupt` : `cancel`,
            e,
            e.__data__,
            r.index,
            r.group,
          ),
          delete n[o])
        : (a = !1);
    a && delete e.__transition;
  }
}
function xc(e, t) {
  var n, r;
  return function () {
    var i = _c(this, e),
      a = i.tween;
    if (a !== n) {
      r = n = a;
      for (var o = 0, s = r.length; o < s; ++o)
        if (r[o].name === t) {
          ((r = r.slice()), r.splice(o, 1));
          break;
        }
    }
    i.tween = r;
  };
}
function Sc(e, t, n) {
  var r, i;
  if (typeof n != `function`) throw Error();
  return function () {
    var a = _c(this, e),
      o = a.tween;
    if (o !== r) {
      i = (r = o).slice();
      for (var s = { name: t, value: n }, c = 0, l = i.length; c < l; ++c)
        if (i[c].name === t) {
          i[c] = s;
          break;
        }
      c === l && i.push(s);
    }
    a.tween = i;
  };
}
function Cc(e, t) {
  var n = this._id;
  if (((e += ``), arguments.length < 2)) {
    for (var r = vc(this.node(), n).tween, i = 0, a = r.length, o; i < a; ++i)
      if ((o = r[i]).name === e) return o.value;
    return null;
  }
  return this.each((t == null ? xc : Sc)(n, e, t));
}
function wc(e, t, n) {
  var r = e._id;
  return (
    e.each(function () {
      var e = _c(this, r);
      (e.value ||= {})[t] = n.apply(this, arguments);
    }),
    function (e) {
      return vc(e, r).value[t];
    }
  );
}
function Tc(e, t) {
  var n;
  return (
    typeof t == `number`
      ? cs
      : t instanceof $a
        ? rs
        : (n = $a(t))
          ? ((t = n), rs)
          : ms
  )(e, t);
}
function Ec(e) {
  return function () {
    this.removeAttribute(e);
  };
}
function Dc(e) {
  return function () {
    this.removeAttributeNS(e.space, e.local);
  };
}
function Oc(e, t, n) {
  var r,
    i = n + ``,
    a;
  return function () {
    var o = this.getAttribute(e);
    return o === i ? null : o === r ? a : (a = t((r = o), n));
  };
}
function kc(e, t, n) {
  var r,
    i = n + ``,
    a;
  return function () {
    var o = this.getAttributeNS(e.space, e.local);
    return o === i ? null : o === r ? a : (a = t((r = o), n));
  };
}
function Ac(e, t, n) {
  var r, i, a;
  return function () {
    var o,
      s = n(this),
      c;
    return s == null
      ? void this.removeAttribute(e)
      : ((o = this.getAttribute(e)),
        (c = s + ``),
        o === c
          ? null
          : o === r && c === i
            ? a
            : ((i = c), (a = t((r = o), s))));
  };
}
function jc(e, t, n) {
  var r, i, a;
  return function () {
    var o,
      s = n(this),
      c;
    return s == null
      ? void this.removeAttributeNS(e.space, e.local)
      : ((o = this.getAttributeNS(e.space, e.local)),
        (c = s + ``),
        o === c
          ? null
          : o === r && c === i
            ? a
            : ((i = c), (a = t((r = o), s))));
  };
}
function Mc(e, t) {
  var n = _r(e),
    r = n === `transform` ? ws : Tc;
  return this.attrTween(
    e,
    typeof t == `function`
      ? (n.local ? jc : Ac)(n, r, wc(this, `attr.` + e, t))
      : t == null
        ? (n.local ? Dc : Ec)(n)
        : (n.local ? kc : Oc)(n, r, t),
  );
}
function Nc(e, t) {
  return function (n) {
    this.setAttribute(e, t.call(this, n));
  };
}
function Pc(e, t) {
  return function (n) {
    this.setAttributeNS(e.space, e.local, t.call(this, n));
  };
}
function Fc(e, t) {
  var n, r;
  function i() {
    var i = t.apply(this, arguments);
    return (i !== r && (n = (r = i) && Pc(e, i)), n);
  }
  return ((i._value = t), i);
}
function Ic(e, t) {
  var n, r;
  function i() {
    var i = t.apply(this, arguments);
    return (i !== r && (n = (r = i) && Nc(e, i)), n);
  }
  return ((i._value = t), i);
}
function Lc(e, t) {
  var n = `attr.` + e;
  if (arguments.length < 2) return (n = this.tween(n)) && n._value;
  if (t == null) return this.tween(n, null);
  if (typeof t != `function`) throw Error();
  var r = _r(e);
  return this.tween(n, (r.local ? Fc : Ic)(r, t));
}
function Rc(e, t) {
  return function () {
    gc(this, e).delay = +t.apply(this, arguments);
  };
}
function zc(e, t) {
  return (
    (t = +t),
    function () {
      gc(this, e).delay = t;
    }
  );
}
function Bc(e) {
  var t = this._id;
  return arguments.length
    ? this.each((typeof e == `function` ? Rc : zc)(t, e))
    : vc(this.node(), t).delay;
}
function Vc(e, t) {
  return function () {
    _c(this, e).duration = +t.apply(this, arguments);
  };
}
function Hc(e, t) {
  return (
    (t = +t),
    function () {
      _c(this, e).duration = t;
    }
  );
}
function Uc(e) {
  var t = this._id;
  return arguments.length
    ? this.each((typeof e == `function` ? Vc : Hc)(t, e))
    : vc(this.node(), t).duration;
}
function Wc(e, t) {
  if (typeof t != `function`) throw Error();
  return function () {
    _c(this, e).ease = t;
  };
}
function Gc(e) {
  var t = this._id;
  return arguments.length ? this.each(Wc(t, e)) : vc(this.node(), t).ease;
}
function Kc(e, t) {
  return function () {
    var n = t.apply(this, arguments);
    if (typeof n != `function`) throw Error();
    _c(this, e).ease = n;
  };
}
function qc(e) {
  if (typeof e != `function`) throw Error();
  return this.each(Kc(this._id, e));
}
function Jc(e) {
  typeof e != `function` && (e = kr(e));
  for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i)
    for (var a = t[i], o = a.length, s = (r[i] = []), c, l = 0; l < o; ++l)
      (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
  return new Cl(r, this._parents, this._name, this._id);
}
function Yc(e) {
  if (e._id !== this._id) throw Error();
  for (
    var t = this._groups,
      n = e._groups,
      r = t.length,
      i = n.length,
      a = Math.min(r, i),
      o = Array(r),
      s = 0;
    s < a;
    ++s
  )
    for (
      var c = t[s], l = n[s], u = c.length, d = (o[s] = Array(u)), f, p = 0;
      p < u;
      ++p
    )
      (f = c[p] || l[p]) && (d[p] = f);
  for (; s < r; ++s) o[s] = t[s];
  return new Cl(o, this._parents, this._name, this._id);
}
function Xc(e) {
  return (e + ``)
    .trim()
    .split(/^|\s+/)
    .every(function (e) {
      var t = e.indexOf(`.`);
      return (t >= 0 && (e = e.slice(0, t)), !e || e === `start`);
    });
}
function Zc(e, t, n) {
  var r,
    i,
    a = Xc(t) ? gc : _c;
  return function () {
    var o = a(this, e),
      s = o.on;
    (s !== r && (i = (r = s).copy()).on(t, n), (o.on = i));
  };
}
function Qc(e, t) {
  var n = this._id;
  return arguments.length < 2
    ? vc(this.node(), n).on.on(e)
    : this.each(Zc(n, e, t));
}
function $c(e) {
  return function () {
    var t = this.parentNode;
    for (var n in this.__transition) if (+n !== e) return;
    t && t.removeChild(this);
  };
}
function el() {
  return this.on(`end.remove`, $c(this._id));
}
function tl(e) {
  var t = this._name,
    n = this._id;
  typeof e != `function` && (e = Sr(e));
  for (var r = this._groups, i = r.length, a = Array(i), o = 0; o < i; ++o)
    for (
      var s = r[o], c = s.length, l = (a[o] = Array(c)), u, d, f = 0;
      f < c;
      ++f
    )
      (u = s[f]) &&
        (d = e.call(u, u.__data__, f, s)) &&
        (`__data__` in u && (d.__data__ = u.__data__),
        (l[f] = d),
        hc(l[f], t, n, f, l, vc(u, n)));
  return new Cl(a, this._parents, t, n);
}
function nl(e) {
  var t = this._name,
    n = this._id;
  typeof e != `function` && (e = Er(e));
  for (var r = this._groups, i = r.length, a = [], o = [], s = 0; s < i; ++s)
    for (var c = r[s], l = c.length, u, d = 0; d < l; ++d)
      if ((u = c[d])) {
        for (
          var f = e.call(u, u.__data__, d, c),
            p,
            m = vc(u, n),
            h = 0,
            g = f.length;
          h < g;
          ++h
        )
          (p = f[h]) && hc(p, t, n, h, f, m);
        (a.push(f), o.push(u));
      }
  return new Cl(a, o, t, n);
}
var rl = fa.prototype.constructor;
function il() {
  return new rl(this._groups, this._parents);
}
function al(e, t) {
  var n, r, i;
  return function () {
    var a = yi(this, e),
      o = (this.style.removeProperty(e), yi(this, e));
    return a === o ? null : a === n && o === r ? i : (i = t((n = a), (r = o)));
  };
}
function ol(e) {
  return function () {
    this.style.removeProperty(e);
  };
}
function sl(e, t, n) {
  var r,
    i = n + ``,
    a;
  return function () {
    var o = yi(this, e);
    return o === i ? null : o === r ? a : (a = t((r = o), n));
  };
}
function cl(e, t, n) {
  var r, i, a;
  return function () {
    var o = yi(this, e),
      s = n(this),
      c = s + ``;
    return (
      s ?? (c = s = (this.style.removeProperty(e), yi(this, e))),
      o === c ? null : o === r && c === i ? a : ((i = c), (a = t((r = o), s)))
    );
  };
}
function ll(e, t) {
  var n,
    r,
    i,
    a = `style.` + t,
    o = `end.` + a,
    s;
  return function () {
    var c = _c(this, e),
      l = c.on,
      u = c.value[a] == null ? (s ||= ol(t)) : void 0;
    ((l !== n || i !== u) && (r = (n = l).copy()).on(o, (i = u)), (c.on = r));
  };
}
function ul(e, t, n) {
  var r = (e += ``) == `transform` ? Cs : Tc;
  return t == null
    ? this.styleTween(e, al(e, r)).on(`end.style.` + e, ol(e))
    : typeof t == `function`
      ? this.styleTween(e, cl(e, r, wc(this, `style.` + e, t))).each(
          ll(this._id, e),
        )
      : this.styleTween(e, sl(e, r, t), n).on(`end.style.` + e, null);
}
function dl(e, t, n) {
  return function (r) {
    this.style.setProperty(e, t.call(this, r), n);
  };
}
function fl(e, t, n) {
  var r, i;
  function a() {
    var a = t.apply(this, arguments);
    return (a !== i && (r = (i = a) && dl(e, a, n)), r);
  }
  return ((a._value = t), a);
}
function pl(e, t, n) {
  var r = `style.` + (e += ``);
  if (arguments.length < 2) return (r = this.tween(r)) && r._value;
  if (t == null) return this.tween(r, null);
  if (typeof t != `function`) throw Error();
  return this.tween(r, fl(e, t, n ?? ``));
}
function ml(e) {
  return function () {
    this.textContent = e;
  };
}
function hl(e) {
  return function () {
    var t = e(this);
    this.textContent = t ?? ``;
  };
}
function gl(e) {
  return this.tween(
    `text`,
    typeof e == `function`
      ? hl(wc(this, `text`, e))
      : ml(e == null ? `` : e + ``),
  );
}
function _l(e) {
  return function (t) {
    this.textContent = e.call(this, t);
  };
}
function vl(e) {
  var t, n;
  function r() {
    var r = e.apply(this, arguments);
    return (r !== n && (t = (n = r) && _l(r)), t);
  }
  return ((r._value = e), r);
}
function yl(e) {
  var t = `text`;
  if (arguments.length < 1) return (t = this.tween(t)) && t._value;
  if (e == null) return this.tween(t, null);
  if (typeof e != `function`) throw Error();
  return this.tween(t, vl(e));
}
function bl() {
  for (
    var e = this._name,
      t = this._id,
      n = wl(),
      r = this._groups,
      i = r.length,
      a = 0;
    a < i;
    ++a
  )
    for (var o = r[a], s = o.length, c, l = 0; l < s; ++l)
      if ((c = o[l])) {
        var u = vc(c, t);
        hc(c, e, n, l, o, {
          time: u.time + u.delay + u.duration,
          delay: 0,
          duration: u.duration,
          ease: u.ease,
        });
      }
  return new Cl(r, this._parents, e, n);
}
function xl() {
  var e,
    t,
    n = this,
    r = n._id,
    i = n.size();
  return new Promise(function (a, o) {
    var s = { value: o },
      c = {
        value: function () {
          --i === 0 && a();
        },
      };
    (n.each(function () {
      var n = _c(this, r),
        i = n.on;
      (i !== e &&
        ((t = (e = i).copy()),
        t._.cancel.push(s),
        t._.interrupt.push(s),
        t._.end.push(c)),
        (n.on = t));
    }),
      i === 0 && a());
  });
}
var Sl = 0;
function Cl(e, t, n, r) {
  ((this._groups = e), (this._parents = t), (this._name = n), (this._id = r));
}
function wl() {
  return ++Sl;
}
var Tl = fa.prototype;
Cl.prototype = {
  constructor: Cl,
  select: tl,
  selectAll: nl,
  selectChild: Tl.selectChild,
  selectChildren: Tl.selectChildren,
  filter: Jc,
  merge: Yc,
  selection: il,
  transition: bl,
  call: Tl.call,
  nodes: Tl.nodes,
  node: Tl.node,
  size: Tl.size,
  empty: Tl.empty,
  each: Tl.each,
  on: Qc,
  attr: Mc,
  attrTween: Lc,
  style: ul,
  styleTween: pl,
  text: gl,
  textTween: yl,
  remove: el,
  tween: Cc,
  delay: Bc,
  duration: Uc,
  ease: Gc,
  easeVarying: qc,
  end: xl,
  [Symbol.iterator]: Tl[Symbol.iterator],
};
var El = { time: null, delay: 0, duration: 250, ease: Qs };
function Dl(e, t) {
  for (var n; !(n = e.__transition) || !(n = n[t]);)
    if (!(e = e.parentNode)) throw Error(`transition ${t} not found`);
  return n;
}
((fa.prototype.interrupt = function (e) {
  return this.each(function () {
    bc(this, e);
  });
}),
  (fa.prototype.transition = function (e) {
    var t, n;
    e instanceof Cl
      ? ((t = e._id), (e = e._name))
      : ((t = wl()), ((n = El).time = Hs()), (e = e == null ? null : e + ``));
    for (var r = this._groups, i = r.length, a = 0; a < i; ++a)
      for (var o = r[a], s = o.length, c, l = 0; l < s; ++l)
        (c = o[l]) && hc(c, e, t, l, o, n || Dl(c, t));
    return new Cl(r, this._parents, e, t);
  }));
var Ol = (e) => () => e;
function kl(e, { sourceEvent: t, target: n, transform: r, dispatch: i }) {
  Object.defineProperties(this, {
    type: { value: e, enumerable: !0, configurable: !0 },
    sourceEvent: { value: t, enumerable: !0, configurable: !0 },
    target: { value: n, enumerable: !0, configurable: !0 },
    transform: { value: r, enumerable: !0, configurable: !0 },
    _: { value: i },
  });
}
function Al(e, t, n) {
  ((this.k = e), (this.x = t), (this.y = n));
}
Al.prototype = {
  constructor: Al,
  scale: function (e) {
    return e === 1 ? this : new Al(this.k * e, this.x, this.y);
  },
  translate: function (e, t) {
    return (e === 0) & (t === 0)
      ? this
      : new Al(this.k, this.x + this.k * e, this.y + this.k * t);
  },
  apply: function (e) {
    return [e[0] * this.k + this.x, e[1] * this.k + this.y];
  },
  applyX: function (e) {
    return e * this.k + this.x;
  },
  applyY: function (e) {
    return e * this.k + this.y;
  },
  invert: function (e) {
    return [(e[0] - this.x) / this.k, (e[1] - this.y) / this.k];
  },
  invertX: function (e) {
    return (e - this.x) / this.k;
  },
  invertY: function (e) {
    return (e - this.y) / this.k;
  },
  rescaleX: function (e) {
    return e.copy().domain(e.range().map(this.invertX, this).map(e.invert, e));
  },
  rescaleY: function (e) {
    return e.copy().domain(e.range().map(this.invertY, this).map(e.invert, e));
  },
  toString: function () {
    return `translate(` + this.x + `,` + this.y + `) scale(` + this.k + `)`;
  },
};
var jl = new Al(1, 0, 0);
Ml.prototype = Al.prototype;
function Ml(e) {
  for (; !e.__zoom;) if (!(e = e.parentNode)) return jl;
  return e.__zoom;
}
function Nl(e) {
  e.stopImmediatePropagation();
}
function Pl(e) {
  (e.preventDefault(), e.stopImmediatePropagation());
}
function Fl(e) {
  return (!e.ctrlKey || e.type === `wheel`) && !e.button;
}
function Il() {
  var e = this;
  return e instanceof SVGElement
    ? ((e = e.ownerSVGElement || e),
      e.hasAttribute(`viewBox`)
        ? ((e = e.viewBox.baseVal),
          [
            [e.x, e.y],
            [e.x + e.width, e.y + e.height],
          ])
        : [
            [0, 0],
            [e.width.baseVal.value, e.height.baseVal.value],
          ])
    : [
        [0, 0],
        [e.clientWidth, e.clientHeight],
      ];
}
function Ll() {
  return this.__zoom || jl;
}
function Rl(e) {
  return (
    -e.deltaY *
    (e.deltaMode === 1 ? 0.05 : e.deltaMode ? 1 : 0.002) *
    (e.ctrlKey ? 10 : 1)
  );
}
function zl() {
  return navigator.maxTouchPoints || `ontouchstart` in this;
}
function Bl(e, t, n) {
  var r = e.invertX(t[0][0]) - n[0][0],
    i = e.invertX(t[1][0]) - n[1][0],
    a = e.invertY(t[0][1]) - n[0][1],
    o = e.invertY(t[1][1]) - n[1][1];
  return e.translate(
    i > r ? (r + i) / 2 : Math.min(0, r) || Math.max(0, i),
    o > a ? (a + o) / 2 : Math.min(0, a) || Math.max(0, o),
  );
}
function Vl() {
  var e = Fl,
    t = Il,
    n = Bl,
    r = Rl,
    i = zl,
    a = [0, 1 / 0],
    o = [
      [-1 / 0, -1 / 0],
      [1 / 0, 1 / 0],
    ],
    s = 250,
    c = ks,
    l = ur(`start`, `zoom`, `end`),
    u,
    d,
    f,
    p = 500,
    m = 150,
    h = 0,
    g = 10;
  function _(e) {
    e.property(`__zoom`, Ll)
      .on(`wheel.zoom`, w, { passive: !1 })
      .on(`mousedown.zoom`, T)
      .on(`dblclick.zoom`, E)
      .filter(i)
      .on(`touchstart.zoom`, D)
      .on(`touchmove.zoom`, O)
      .on(`touchend.zoom touchcancel.zoom`, k)
      .style(`-webkit-tap-highlight-color`, `rgba(0,0,0,0)`);
  }
  ((_.transform = function (e, t, n, r) {
    var i = e.selection ? e.selection() : e;
    (i.property(`__zoom`, Ll),
      e === i
        ? i.interrupt().each(function () {
            S(this, arguments)
              .event(r)
              .start()
              .zoom(null, typeof t == `function` ? t.apply(this, arguments) : t)
              .end();
          })
        : x(e, t, n, r));
  }),
    (_.scaleBy = function (e, t, n, r) {
      _.scaleTo(
        e,
        function () {
          return (
            this.__zoom.k *
            (typeof t == `function` ? t.apply(this, arguments) : t)
          );
        },
        n,
        r,
      );
    }),
    (_.scaleTo = function (e, r, i, a) {
      _.transform(
        e,
        function () {
          var e = t.apply(this, arguments),
            a = this.__zoom,
            s =
              i == null
                ? b(e)
                : typeof i == `function`
                  ? i.apply(this, arguments)
                  : i,
            c = a.invert(s),
            l = typeof r == `function` ? r.apply(this, arguments) : r;
          return n(y(v(a, l), s, c), e, o);
        },
        i,
        a,
      );
    }),
    (_.translateBy = function (e, r, i, a) {
      _.transform(
        e,
        function () {
          return n(
            this.__zoom.translate(
              typeof r == `function` ? r.apply(this, arguments) : r,
              typeof i == `function` ? i.apply(this, arguments) : i,
            ),
            t.apply(this, arguments),
            o,
          );
        },
        null,
        a,
      );
    }),
    (_.translateTo = function (e, r, i, a, s) {
      _.transform(
        e,
        function () {
          var e = t.apply(this, arguments),
            s = this.__zoom,
            c =
              a == null
                ? b(e)
                : typeof a == `function`
                  ? a.apply(this, arguments)
                  : a;
          return n(
            jl
              .translate(c[0], c[1])
              .scale(s.k)
              .translate(
                typeof r == `function` ? -r.apply(this, arguments) : -r,
                typeof i == `function` ? -i.apply(this, arguments) : -i,
              ),
            e,
            o,
          );
        },
        a,
        s,
      );
    }));
  function v(e, t) {
    return (
      (t = Math.max(a[0], Math.min(a[1], t))),
      t === e.k ? e : new Al(t, e.x, e.y)
    );
  }
  function y(e, t, n) {
    var r = t[0] - n[0] * e.k,
      i = t[1] - n[1] * e.k;
    return r === e.x && i === e.y ? e : new Al(e.k, r, i);
  }
  function b(e) {
    return [(+e[0][0] + +e[1][0]) / 2, (+e[0][1] + +e[1][1]) / 2];
  }
  function x(e, n, r, i) {
    e.on(`start.zoom`, function () {
      S(this, arguments).event(i).start();
    })
      .on(`interrupt.zoom end.zoom`, function () {
        S(this, arguments).event(i).end();
      })
      .tween(`zoom`, function () {
        var e = this,
          a = arguments,
          o = S(e, a).event(i),
          s = t.apply(e, a),
          l = r == null ? b(s) : typeof r == `function` ? r.apply(e, a) : r,
          u = Math.max(s[1][0] - s[0][0], s[1][1] - s[0][1]),
          d = e.__zoom,
          f = typeof n == `function` ? n.apply(e, a) : n,
          p = c(d.invert(l).concat(u / d.k), f.invert(l).concat(u / f.k));
        return function (e) {
          if (e === 1) e = f;
          else {
            var t = p(e),
              n = u / t[2];
            e = new Al(n, l[0] - t[0] * n, l[1] - t[1] * n);
          }
          o.zoom(null, e);
        };
      });
  }
  function S(e, t, n) {
    return (!n && e.__zooming) || new C(e, t);
  }
  function C(e, n) {
    ((this.that = e),
      (this.args = n),
      (this.active = 0),
      (this.sourceEvent = null),
      (this.extent = t.apply(e, n)),
      (this.taps = 0));
  }
  C.prototype = {
    event: function (e) {
      return (e && (this.sourceEvent = e), this);
    },
    start: function () {
      return (
        ++this.active === 1 &&
          ((this.that.__zooming = this), this.emit(`start`)),
        this
      );
    },
    zoom: function (e, t) {
      return (
        this.mouse &&
          e !== `mouse` &&
          (this.mouse[1] = t.invert(this.mouse[0])),
        this.touch0 &&
          e !== `touch` &&
          (this.touch0[1] = t.invert(this.touch0[0])),
        this.touch1 &&
          e !== `touch` &&
          (this.touch1[1] = t.invert(this.touch1[0])),
        (this.that.__zoom = t),
        this.emit(`zoom`),
        this
      );
    },
    end: function () {
      return (
        --this.active === 0 && (delete this.that.__zooming, this.emit(`end`)),
        this
      );
    },
    emit: function (e) {
      var t = ma(this.that).datum();
      l.call(
        e,
        this.that,
        new kl(e, {
          sourceEvent: this.sourceEvent,
          target: _,
          transform: this.that.__zoom,
          dispatch: l,
        }),
        t,
      );
    },
  };
  function w(t, ...i) {
    if (!e.apply(this, arguments)) return;
    var s = S(this, i).event(t),
      c = this.__zoom,
      l = Math.max(a[0], Math.min(a[1], c.k * 2 ** r.apply(this, arguments))),
      u = ya(t);
    if (s.wheel)
      ((s.mouse[0][0] !== u[0] || s.mouse[0][1] !== u[1]) &&
        (s.mouse[1] = c.invert((s.mouse[0] = u))),
        clearTimeout(s.wheel));
    else if (c.k === l) return;
    else ((s.mouse = [u, c.invert(u)]), bc(this), s.start());
    (Pl(t),
      (s.wheel = setTimeout(d, m)),
      s.zoom(`mouse`, n(y(v(c, l), s.mouse[0], s.mouse[1]), s.extent, o)));
    function d() {
      ((s.wheel = null), s.end());
    }
  }
  function T(t, ...r) {
    if (f || !e.apply(this, arguments)) return;
    var i = t.currentTarget,
      a = S(this, r, !0).event(t),
      s = ma(t.view).on(`mousemove.zoom`, d, !0).on(`mouseup.zoom`, p, !0),
      c = ya(t, i),
      l = t.clientX,
      u = t.clientY;
    (wa(t.view),
      Nl(t),
      (a.mouse = [c, this.__zoom.invert(c)]),
      bc(this),
      a.start());
    function d(e) {
      if ((Pl(e), !a.moved)) {
        var t = e.clientX - l,
          r = e.clientY - u;
        a.moved = t * t + r * r > h;
      }
      a.event(e).zoom(
        `mouse`,
        n(y(a.that.__zoom, (a.mouse[0] = ya(e, i)), a.mouse[1]), a.extent, o),
      );
    }
    function p(e) {
      (s.on(`mousemove.zoom mouseup.zoom`, null),
        Ta(e.view, a.moved),
        Pl(e),
        a.event(e).end());
    }
  }
  function E(r, ...i) {
    if (e.apply(this, arguments)) {
      var a = this.__zoom,
        c = ya(r.changedTouches ? r.changedTouches[0] : r, this),
        l = a.invert(c),
        u = a.k * (r.shiftKey ? 0.5 : 2),
        d = n(y(v(a, u), c, l), t.apply(this, i), o);
      (Pl(r),
        s > 0
          ? ma(this).transition().duration(s).call(x, d, c, r)
          : ma(this).call(_.transform, d, c, r));
    }
  }
  function D(t, ...n) {
    if (e.apply(this, arguments)) {
      var r = t.touches,
        i = r.length,
        a = S(this, n, t.changedTouches.length === i).event(t),
        o,
        s,
        c,
        l;
      for (Nl(t), s = 0; s < i; ++s)
        ((c = r[s]),
          (l = ya(c, this)),
          (l = [l, this.__zoom.invert(l), c.identifier]),
          a.touch0
            ? !a.touch1 &&
              a.touch0[2] !== l[2] &&
              ((a.touch1 = l), (a.taps = 0))
            : ((a.touch0 = l), (o = !0), (a.taps = 1 + !!u)));
      ((u &&= clearTimeout(u)),
        o &&
          (a.taps < 2 &&
            ((d = l[0]),
            (u = setTimeout(function () {
              u = null;
            }, p))),
          bc(this),
          a.start()));
    }
  }
  function O(e, ...t) {
    if (this.__zooming) {
      var r = S(this, t).event(e),
        i = e.changedTouches,
        a = i.length,
        s,
        c,
        l,
        u;
      for (Pl(e), s = 0; s < a; ++s)
        ((c = i[s]),
          (l = ya(c, this)),
          r.touch0 && r.touch0[2] === c.identifier
            ? (r.touch0[0] = l)
            : r.touch1 && r.touch1[2] === c.identifier && (r.touch1[0] = l));
      if (((c = r.that.__zoom), r.touch1)) {
        var d = r.touch0[0],
          f = r.touch0[1],
          p = r.touch1[0],
          m = r.touch1[1],
          h = (h = p[0] - d[0]) * h + (h = p[1] - d[1]) * h,
          g = (g = m[0] - f[0]) * g + (g = m[1] - f[1]) * g;
        ((c = v(c, Math.sqrt(h / g))),
          (l = [(d[0] + p[0]) / 2, (d[1] + p[1]) / 2]),
          (u = [(f[0] + m[0]) / 2, (f[1] + m[1]) / 2]));
      } else if (r.touch0) ((l = r.touch0[0]), (u = r.touch0[1]));
      else return;
      r.zoom(`touch`, n(y(c, l, u), r.extent, o));
    }
  }
  function k(e, ...t) {
    if (this.__zooming) {
      var n = S(this, t).event(e),
        r = e.changedTouches,
        i = r.length,
        a,
        o;
      for (
        Nl(e),
          f && clearTimeout(f),
          f = setTimeout(function () {
            f = null;
          }, p),
          a = 0;
        a < i;
        ++a
      )
        ((o = r[a]),
          n.touch0 && n.touch0[2] === o.identifier
            ? delete n.touch0
            : n.touch1 && n.touch1[2] === o.identifier && delete n.touch1);
      if (
        (n.touch1 && !n.touch0 && ((n.touch0 = n.touch1), delete n.touch1),
        n.touch0)
      )
        n.touch0[1] = this.__zoom.invert(n.touch0[0]);
      else if (
        (n.end(),
        n.taps === 2 &&
          ((o = ya(o, this)), Math.hypot(d[0] - o[0], d[1] - o[1]) < g))
      ) {
        var s = ma(this).on(`dblclick.zoom`);
        s && s.apply(this, arguments);
      }
    }
  }
  return (
    (_.wheelDelta = function (e) {
      return arguments.length
        ? ((r = typeof e == `function` ? e : Ol(+e)), _)
        : r;
    }),
    (_.filter = function (t) {
      return arguments.length
        ? ((e = typeof t == `function` ? t : Ol(!!t)), _)
        : e;
    }),
    (_.touchable = function (e) {
      return arguments.length
        ? ((i = typeof e == `function` ? e : Ol(!!e)), _)
        : i;
    }),
    (_.extent = function (e) {
      return arguments.length
        ? ((t =
            typeof e == `function`
              ? e
              : Ol([
                  [+e[0][0], +e[0][1]],
                  [+e[1][0], +e[1][1]],
                ])),
          _)
        : t;
    }),
    (_.scaleExtent = function (e) {
      return arguments.length
        ? ((a[0] = +e[0]), (a[1] = +e[1]), _)
        : [a[0], a[1]];
    }),
    (_.translateExtent = function (e) {
      return arguments.length
        ? ((o[0][0] = +e[0][0]),
          (o[1][0] = +e[1][0]),
          (o[0][1] = +e[0][1]),
          (o[1][1] = +e[1][1]),
          _)
        : [
            [o[0][0], o[0][1]],
            [o[1][0], o[1][1]],
          ];
    }),
    (_.constrain = function (e) {
      return arguments.length ? ((n = e), _) : n;
    }),
    (_.duration = function (e) {
      return arguments.length ? ((s = +e), _) : s;
    }),
    (_.interpolate = function (e) {
      return arguments.length ? ((c = e), _) : c;
    }),
    (_.on = function () {
      var e = l.on.apply(l, arguments);
      return e === l ? _ : e;
    }),
    (_.clickDistance = function (e) {
      return arguments.length ? ((h = (e = +e) * e), _) : Math.sqrt(h);
    }),
    (_.tapDistance = function (e) {
      return arguments.length ? ((g = +e), _) : g;
    }),
    _
  );
}
var Hl = {
    error001: (e = `react`) =>
      `Seems like you have not used ${e === `svelte` ? `SvelteFlowProvider` : `ReactFlowProvider`} as an ancestor. Help: https://${e}flow.dev/error#001`,
    error002: () =>
      `It looks like you've created a new nodeTypes or edgeTypes object. If this wasn't on purpose please define the nodeTypes/edgeTypes outside of the component or memoize them.`,
    error003: (e) =>
      `Node type "${e}" not found. Using fallback type "default".`,
    error004: () =>
      `The parent container needs a width and a height to render the graph.`,
    error005: () => `Only child nodes can use a parent extent.`,
    error006: () => `Can't create edge. An edge needs a source and a target.`,
    error007: (e) => `The old edge with id=${e} does not exist.`,
    error009: (e) => `Marker type "${e}" doesn't exist.`,
    error008: (e, { id: t, sourceHandle: n, targetHandle: r }) =>
      `Couldn't create edge for ${e} handle id: "${e === `source` ? n : r}", edge id: ${t}.`,
    error010: () =>
      `Handle: No node id found. Make sure to only use a Handle inside a custom Node.`,
    error011: (e) =>
      `Edge type "${e}" not found. Using fallback type "default".`,
    error012: (e) =>
      `Node with id "${e}" does not exist, it may have been removed. This can happen when a node is deleted before the "onNodeClick" handler is called.`,
    error013: (e = `react`) =>
      `It seems that you haven't loaded the styles. Please import '@xyflow/${e}/dist/style.css' or base.css to make sure everything is working properly.`,
    error014: () =>
      `useNodeConnections: No node ID found. Call useNodeConnections inside a custom Node or provide a node ID.`,
    error015: () =>
      `It seems that you are trying to drag a node that is not initialized. Please use onNodesChange as explained in the docs.`,
    error016: (e) =>
      `Edge with id "${e}" does not exist, it may have been removed. This can happen when an edge is deleted before the "onEdgeClick" handler is called.`,
  },
  Ul = [
    [-1 / 0, -1 / 0],
    [1 / 0, 1 / 0],
  ],
  Wl = [`Enter`, ` `, `Escape`],
  Gl = {
    "node.a11yDescription.default": `Press enter or space to select a node. Press delete to remove it and escape to cancel.`,
    "node.a11yDescription.keyboardDisabled": `Press enter or space to select a node. You can then use the arrow keys to move the node around. Press delete to remove it and escape to cancel.`,
    "node.a11yDescription.ariaLiveMessage": ({ direction: e, x: t, y: n }) =>
      `Moved selected node ${e}. New position, x: ${t}, y: ${n}`,
    "edge.a11yDescription.default": `Press enter or space to select an edge. You can then press delete to remove it or escape to cancel.`,
    "controls.ariaLabel": `Control Panel`,
    "controls.zoomIn.ariaLabel": `Zoom In`,
    "controls.zoomOut.ariaLabel": `Zoom Out`,
    "controls.fitView.ariaLabel": `Fit View`,
    "controls.interactive.ariaLabel": `Toggle Interactivity`,
    "minimap.ariaLabel": `Mini Map`,
    "handle.ariaLabel": `Handle`,
  },
  Kl = (function (e) {
    return ((e.Strict = `strict`), (e.Loose = `loose`), e);
  })({}),
  ql = (function (e) {
    return (
      (e.Free = `free`),
      (e.Vertical = `vertical`),
      (e.Horizontal = `horizontal`),
      e
    );
  })({}),
  Jl = (function (e) {
    return ((e.Partial = `partial`), (e.Full = `full`), e);
  })({}),
  Yl = {
    inProgress: !1,
    isValid: null,
    from: null,
    fromHandle: null,
    fromPosition: null,
    fromNode: null,
    to: null,
    toHandle: null,
    toPosition: null,
    toNode: null,
    pointer: null,
  },
  Xl = (function (e) {
    return (
      (e.Bezier = `default`),
      (e.Straight = `straight`),
      (e.Step = `step`),
      (e.SmoothStep = `smoothstep`),
      (e.SimpleBezier = `simplebezier`),
      e
    );
  })({}),
  Zl = (function (e) {
    return ((e.Arrow = `arrow`), (e.ArrowClosed = `arrowclosed`), e);
  })({}),
  Ql = (function (e) {
    return (
      (e.Left = `left`),
      (e.Top = `top`),
      (e.Right = `right`),
      (e.Bottom = `bottom`),
      e
    );
  })({}),
  $l = { left: `right`, right: `left`, top: `bottom`, bottom: `top` },
  eu = (e) =>
    !!e && typeof e == `object` && `id` in e && `source` in e && `target` in e,
  tu = (e) =>
    !!e &&
    typeof e == `object` &&
    `id` in e &&
    `position` in e &&
    !(`source` in e) &&
    !(`target` in e),
  nu = (e) =>
    !!e &&
    typeof e == `object` &&
    `id` in e &&
    `internals` in e &&
    !(`source` in e) &&
    !(`target` in e),
  ru = (e, t = [0, 0]) => {
    let { width: n, height: r } = Iu(e),
      i = e.origin ?? t,
      a = n * i[0],
      o = r * i[1];
    return { x: e.position.x - a, y: e.position.y - o };
  },
  iu = (e, t = { nodeOrigin: [0, 0] }) => {
    if (e.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
    let n = !1,
      r = e.reduce(
        (e, r) => {
          let i = typeof r == `string`,
            a = !t.nodeLookup && !i ? r : void 0;
          return (
            t.nodeLookup &&
              (a = i
                ? t.nodeLookup.get(r)
                : nu(r)
                  ? r
                  : t.nodeLookup.get(r.id)),
            a ? ((n = !0), gu(e, bu(a, t.nodeOrigin))) : e
          );
        },
        { x: 1 / 0, y: 1 / 0, x2: -1 / 0, y2: -1 / 0 },
      );
    return n ? vu(r) : { x: 0, y: 0, width: 0, height: 0 };
  },
  au = (e, t = {}) => {
    let n = { x: 1 / 0, y: 1 / 0, x2: -1 / 0, y2: -1 / 0 },
      r = !1;
    return (
      e.forEach((e) => {
        (t.filter === void 0 || t.filter(e)) && ((n = gu(n, bu(e))), (r = !0));
      }),
      r ? vu(n) : { x: 0, y: 0, width: 0, height: 0 }
    );
  },
  ou = (e, t, [n, r, i] = [0, 0, 1], a = !1, o = !1) => {
    let s = (t.x - n) / i,
      c = (t.y - r) / i,
      l = t.width / i,
      u = t.height / i,
      d = [];
    for (let t of e.values()) {
      let { measured: e, selectable: n = !0, hidden: r = !1 } = t;
      if ((o && !n) || r) continue;
      let i = e.width ?? t.width ?? t.initialWidth ?? 0,
        f = e.height ?? t.height ?? t.initialHeight ?? 0,
        { x: p, y: m } = t.internals.positionAbsolute,
        h = Su(s, c, l, u, p, m, i, f),
        g = i * f,
        _ = a && h > 0;
      (!t.internals.handleBounds || _ || h >= g || t.dragging) && d.push(t);
    }
    return d;
  };
function su(e, t) {
  let n = new Map(),
    r = t?.nodes ? new Set(t.nodes.map((e) => e.id)) : null;
  return (
    e.forEach((e) => {
      let i;
      if (t?.includeHiddenNodes) {
        let { width: t, height: n } = Iu(e);
        i = t > 0 && n > 0;
      } else i = !!(e.measured.width && e.measured.height && !e.hidden);
      i && (!r || r.has(e.id)) && n.set(e.id, e);
    }),
    n
  );
}
async function cu(
  { nodes: e, width: t, height: n, panZoom: r, minZoom: i, maxZoom: a },
  o,
) {
  if (e.size === 0) return !0;
  let s = su(e, o);
  if (s.size === 0) return !0;
  let c = Nu(au(s), t, n, o?.minZoom ?? i, o?.maxZoom ?? a, o?.padding ?? `5%`);
  return r.setViewport(c, {
    duration: o?.duration,
    ease: o?.ease,
    interpolate: o?.interpolate,
  });
}
function lu({
  nodeId: e,
  nextPosition: t,
  nodeLookup: n,
  nodeOrigin: r = [0, 0],
  nodeExtent: i,
  onError: a,
}) {
  let o = n.get(e),
    s = o.parentId ? n.get(o.parentId) : void 0,
    { x: c, y: l } = s ? s.internals.positionAbsolute : { x: 0, y: 0 },
    u = o.origin ?? r,
    d = o.extent || i;
  if (o.extent === `parent` && !o.expandParent) {
    if (!s) a?.(`005`, Hl.error005());
    else {
      let { width: e, height: t } = Iu(s);
      e &&
        t &&
        (d = [
          [c, l],
          [c + e, l + t],
        ]);
    }
  } else
    s &&
      Fu(o.extent) &&
      (d = [
        [o.extent[0][0] + c, o.extent[0][1] + l],
        [o.extent[1][0] + c, o.extent[1][1] + l],
      ]);
  let f = Fu(d) ? fu(t, d, o.measured) : t;
  return (
    (o.measured.width === void 0 || o.measured.height === void 0) &&
      a?.(`015`, Hl.error015()),
    {
      position: {
        x: f.x - c + (o.measured.width ?? 0) * u[0],
        y: f.y - l + (o.measured.height ?? 0) * u[1],
      },
      positionAbsolute: f,
    }
  );
}
async function uu({
  nodesToRemove: e = [],
  edgesToRemove: t = [],
  nodes: n,
  edges: r,
  onBeforeDelete: i,
}) {
  let a = new Set(e.map((e) => e.id)),
    o = new Map(),
    s = new Map();
  for (let e of n)
    if (e.deletable !== !1 && (a.has(e.id) && o.set(e.id, e), e.parentId)) {
      let t = s.get(e.parentId) ?? [];
      (t.push(e), s.set(e.parentId, t));
    }
  let c = [...o.keys()];
  for (let e = 0; e < c.length; e++)
    for (let t of s.get(c[e]) ?? [])
      o.has(t.id) || (o.set(t.id, t), c.push(t.id));
  let l = new Set(t.map((e) => e.id)),
    u = new Map();
  for (let e of r)
    e.deletable !== !1 &&
      (o.has(e.source) || o.has(e.target)) &&
      u.set(e.id, e);
  for (let e of r)
    e.deletable !== !1 && l.has(e.id) && !u.has(e.id) && u.set(e.id, e);
  let d = n.filter((e) => o.has(e.id)),
    f = Array.from(u.values());
  if (!i) return { edges: f, nodes: d };
  let p = await i({ nodes: d, edges: f });
  return typeof p == `boolean`
    ? p
      ? { edges: f, nodes: d }
      : { edges: [], nodes: [] }
    : p;
}
var du = (e, t = 0, n = 1) => Math.min(Math.max(e, t), n),
  fu = (e = { x: 0, y: 0 }, t, n) => ({
    x: du(e.x, t[0][0], t[1][0] - (n?.width ?? 0)),
    y: du(e.y, t[0][1], t[1][1] - (n?.height ?? 0)),
  });
function pu(e, t, n) {
  let { width: r, height: i } = Iu(n),
    { x: a, y: o } = n.internals.positionAbsolute;
  return fu(
    e,
    [
      [a, o],
      [a + r, o + i],
    ],
    t,
  );
}
var mu = (e, t, n) =>
    e < t
      ? du(Math.abs(e - t), 1, t) / t
      : e > n
        ? -du(Math.abs(e - n), 1, t) / t
        : 0,
  hu = (e, t, n = 15, r = 40) => [
    mu(e.x, r, t.width - r) * n,
    mu(e.y, r, t.height - r) * n,
  ],
  gu = (e, t) => ({
    x: Math.min(e.x, t.x),
    y: Math.min(e.y, t.y),
    x2: Math.max(e.x2, t.x2),
    y2: Math.max(e.y2, t.y2),
  }),
  _u = ({ x: e, y: t, width: n, height: r }) => ({
    x: e,
    y: t,
    x2: e + n,
    y2: t + r,
  }),
  vu = ({ x: e, y: t, x2: n, y2: r }) => ({
    x: e,
    y: t,
    width: n - e,
    height: r - t,
  }),
  yu = (e, t = [0, 0]) => {
    let { x: n, y: r } = nu(e) ? e.internals.positionAbsolute : ru(e, t);
    return {
      x: n,
      y: r,
      width: e.measured?.width ?? e.width ?? e.initialWidth ?? 0,
      height: e.measured?.height ?? e.height ?? e.initialHeight ?? 0,
    };
  },
  bu = (e, t = [0, 0]) => {
    let { x: n, y: r } = nu(e) ? e.internals.positionAbsolute : ru(e, t);
    return {
      x: n,
      y: r,
      x2: n + (e.measured?.width ?? e.width ?? e.initialWidth ?? 0),
      y2: r + (e.measured?.height ?? e.height ?? e.initialHeight ?? 0),
    };
  },
  xu = (e, t) => vu(gu(_u(e), _u(t))),
  Su = (e, t, n, r, i, a, o, s) => {
    let c = Math.max(0, Math.min(e + n, i + o) - Math.max(e, i)),
      l = Math.max(0, Math.min(t + r, a + s) - Math.max(t, a));
    return Math.ceil(c * l);
  },
  Cu = (e, t) => Su(e.x, e.y, e.width, e.height, t.x, t.y, t.width, t.height),
  wu = (e) => {
    if (typeof e != `object` || !e) return !1;
    let t = e;
    return Tu(t.width) && Tu(t.height) && Tu(t.x) && Tu(t.y);
  },
  Tu = (e) => typeof e == `number` && !isNaN(e) && isFinite(e),
  Eu = (e, t) => (e, t) => {},
  Du = (e, t = [1, 1]) => ({
    x: t[0] * Math.round(e.x / t[0]),
    y: t[1] * Math.round(e.y / t[1]),
  }),
  Ou = ({ x: e, y: t }, [n, r, i], a = !1, o = [1, 1]) => {
    let s = { x: (e - n) / i, y: (t - r) / i };
    return a ? Du(s, o) : s;
  },
  ku = ({ x: e, y: t }, [n, r, i]) => ({ x: e * i + n, y: t * i + r });
function Au(e, t) {
  if (typeof e == `number`) return Math.floor(e);
  if (typeof e == `string` && e.endsWith(`px`)) {
    let t = parseFloat(e);
    if (!Number.isNaN(t)) return Math.floor(t);
  }
  if (typeof e == `string` && e.endsWith(`%`)) {
    let n = parseFloat(e);
    if (!Number.isNaN(n)) return Math.floor(t * n * 0.01);
  }
  return (
    console.error(
      `The padding value "${e}" is invalid. Please provide a number or a string with a valid unit (px or %).`,
    ),
    0
  );
}
function ju(e, t, n) {
  if (typeof e == `string` || typeof e == `number`) {
    let r = Au(e, n),
      i = Au(e, t);
    return { top: r, right: i, bottom: r, left: i, x: i * 2, y: r * 2 };
  }
  if (typeof e == `object`) {
    let r = Au(e.top ?? e.y ?? 0, n),
      i = Au(e.bottom ?? e.y ?? 0, n),
      a = Au(e.left ?? e.x ?? 0, t),
      o = Au(e.right ?? e.x ?? 0, t);
    return { top: r, right: o, bottom: i, left: a, x: a + o, y: r + i };
  }
  return { top: 0, right: 0, bottom: 0, left: 0, x: 0, y: 0 };
}
function Mu(e, t, n, r, i, a) {
  let { x: o, y: s } = ku(e, [t, n, r]),
    { x: c, y: l } = ku({ x: e.x + e.width, y: e.y + e.height }, [t, n, r]),
    u = i - c,
    d = a - l;
  return {
    left: Math.floor(o),
    top: Math.floor(s),
    right: Math.floor(u),
    bottom: Math.floor(d),
  };
}
var Nu = (e, t, n, r = 0, i = 1 / 0, a = 0) => {
    let o = ju(a, t, n),
      s = (t - o.x) / e.width,
      c = (n - o.y) / e.height,
      l = du(Math.min(s, c), r, i),
      u = e.x + e.width / 2,
      d = e.y + e.height / 2,
      f = t / 2 - u * l,
      p = n / 2 - d * l,
      m = Mu(e, f, p, l, t, n),
      h = {
        left: Math.min(m.left - o.left, 0),
        top: Math.min(m.top - o.top, 0),
        right: Math.min(m.right - o.right, 0),
        bottom: Math.min(m.bottom - o.bottom, 0),
      };
    return { x: f - h.left + h.right, y: p - h.top + h.bottom, zoom: l };
  },
  Pu = () =>
    typeof navigator < `u` && navigator?.userAgent?.indexOf(`Mac`) >= 0;
function Fu(e) {
  return e != null && e !== `parent`;
}
function Iu(e) {
  return {
    width: e.measured?.width ?? e.width ?? e.initialWidth ?? 0,
    height: e.measured?.height ?? e.height ?? e.initialHeight ?? 0,
  };
}
function Lu(e) {
  return (
    (e.measured?.width ?? e.width ?? e.initialWidth) !== void 0 &&
    (e.measured?.height ?? e.height ?? e.initialHeight) !== void 0
  );
}
function Ru(e, t = { width: 0, height: 0 }, n, r, i) {
  let a = { ...e },
    o = r.get(n);
  if (o) {
    let e = o.origin || i;
    ((a.x += o.internals.positionAbsolute.x - (t.width ?? 0) * e[0]),
      (a.y += o.internals.positionAbsolute.y - (t.height ?? 0) * e[1]));
  }
  return a;
}
function zu(e, t) {
  if (e.size !== t.size) return !1;
  for (let n of e) if (!t.has(n)) return !1;
  return !0;
}
function Bu() {
  let e, t;
  return {
    promise: new Promise((n, r) => {
      ((e = n), (t = r));
    }),
    resolve: e,
    reject: t,
  };
}
function Vu(e) {
  return { ...Gl, ...(e || {}) };
}
function Hu(e, t, n) {
  return t ? (n ? `${e}-${t}-${n}` : `${e}-${t}`) : e;
}
function Uu(e, { nodeId: t, type: n, handleId: r }) {
  return Array.from(e.get(Hu(t, n, r))?.values() ?? []);
}
function Wu(e) {
  return e === null ? null : e ? `valid` : `invalid`;
}
function Gu(e) {
  return e instanceof MouseEvent || qu(e);
}
function Ku(e) {
  return e instanceof WheelEvent;
}
function qu(e) {
  return typeof TouchEvent < `u` && e instanceof TouchEvent;
}
function Ju(e) {
  return e instanceof MouseEvent;
}
function Yu(e) {
  if (qu(e)) {
    let t = e.touches[0] ?? e.changedTouches[0];
    return [t?.clientX ?? 0, t?.clientY ?? 0];
  }
  return [e.clientX, e.clientY];
}
function Xu(
  e,
  {
    snapGrid: t = [0, 0],
    snapToGrid: n = !1,
    transform: r,
    containerBounds: i,
  },
) {
  let { x: a, y: o } = td(e),
    s = Ou({ x: a - (i?.left ?? 0), y: o - (i?.top ?? 0) }, r),
    { x: c, y: l } = n ? Du(s, t) : s;
  return { xSnapped: c, ySnapped: l, ...s };
}
var Zu = (e) => ({ width: e.offsetWidth, height: e.offsetHeight }),
  Qu = (e) => e?.getRootNode?.() || window?.document,
  $u = [`INPUT`, `SELECT`, `TEXTAREA`];
function ed(e) {
  let t = e.composedPath?.()?.[0] || e.target;
  return t?.nodeType === 1
    ? $u.includes(t.nodeName) ||
        t.hasAttribute(`contenteditable`) ||
        !!t.closest(`.nokey`)
    : !1;
}
var td = (e, t) => {
    let n = Ju(e),
      r = n ? e.clientX : e.touches?.[0].clientX,
      i = n ? e.clientY : e.touches?.[0].clientY;
    return { x: r - (t?.left ?? 0), y: i - (t?.top ?? 0) };
  },
  nd = (e, t, n, r, i) => {
    let a = t.querySelectorAll(`.${e}`);
    return !a || !a.length
      ? null
      : Array.from(a).map((t) => {
          let a = t.getBoundingClientRect();
          return {
            id: t.getAttribute(`data-handleid`),
            type: e,
            nodeId: i,
            position: t.getAttribute(`data-handlepos`),
            x: (a.left - n.left) / r,
            y: (a.top - n.top) / r,
            ...Zu(t),
          };
        });
  };
function rd({
  sourceX: e,
  sourceY: t,
  targetX: n,
  targetY: r,
  sourceControlX: i,
  sourceControlY: a,
  targetControlX: o,
  targetControlY: s,
}) {
  let c = e * 0.125 + i * 0.375 + o * 0.375 + n * 0.125,
    l = t * 0.125 + a * 0.375 + s * 0.375 + r * 0.125;
  return [c, l, Math.abs(c - e), Math.abs(l - t)];
}
function id(e, t) {
  return e >= 0 ? 0.5 * e : t * 25 * Math.sqrt(-e);
}
function ad({ pos: e, x1: t, y1: n, x2: r, y2: i, c: a }) {
  switch (e) {
    case `left`:
      return [t - id(t - r, a), n];
    case `right`:
      return [t + id(r - t, a), n];
    case `top`:
      return [t, n - id(n - i, a)];
    case `bottom`:
      return [t, n + id(i - n, a)];
  }
}
function od({
  sourceX: e,
  sourceY: t,
  sourcePosition: n = `bottom`,
  targetX: r,
  targetY: i,
  targetPosition: a = `top`,
  curvature: o = 0.25,
}) {
  let [s, c] = ad({ pos: n, x1: e, y1: t, x2: r, y2: i, c: o }),
    [l, u] = ad({ pos: a, x1: r, y1: i, x2: e, y2: t, c: o }),
    [d, f, p, m] = rd({
      sourceX: e,
      sourceY: t,
      targetX: r,
      targetY: i,
      sourceControlX: s,
      sourceControlY: c,
      targetControlX: l,
      targetControlY: u,
    });
  return [`M${e},${t} C${s},${c} ${l},${u} ${r},${i}`, d, f, p, m];
}
function sd({ sourceX: e, sourceY: t, targetX: n, targetY: r }) {
  let i = Math.abs(n - e) / 2,
    a = n < e ? n + i : n - i,
    o = Math.abs(r - t) / 2;
  return [a, r < t ? r + o : r - o, i, o];
}
function cd({
  sourceNode: e,
  targetNode: t,
  selected: n = !1,
  zIndex: r = 0,
  elevateOnSelect: i = !1,
  zIndexMode: a = `basic`,
}) {
  return a === `manual`
    ? r
    : (i && n ? r + 1e3 : r) +
        Math.max(
          e.parentId || (i && e.selected) ? e.internals.z : 0,
          t.parentId || (i && t.selected) ? t.internals.z : 0,
        );
}
function ld({
  sourceNode: e,
  targetNode: t,
  width: n,
  height: r,
  transform: i,
}) {
  let a = gu(bu(e), bu(t));
  return (
    a.x === a.x2 && (a.x2 += 1),
    a.y === a.y2 && (a.y2 += 1),
    Cu(
      { x: -i[0] / i[2], y: -i[1] / i[2], width: n / i[2], height: r / i[2] },
      vu(a),
    ) > 0
  );
}
var ud = ({ source: e, sourceHandle: t, target: n, targetHandle: r }) =>
    `xy-edge__${e}${t || ``}-${n}${r || ``}`,
  dd = (e, t) =>
    t.some(
      (t) =>
        t.source === e.source &&
        t.target === e.target &&
        (t.sourceHandle === e.sourceHandle ||
          (!t.sourceHandle && !e.sourceHandle)) &&
        (t.targetHandle === e.targetHandle ||
          (!t.targetHandle && !e.targetHandle)),
    ),
  fd = (e, t, n = {}) => {
    if (!e.source || !e.target) return (n.onError?.(`006`, Hl.error006()), t);
    let r = n.getEdgeId || ud,
      i;
    return (
      (i = eu(e) ? { ...e } : { ...e, id: r(e) }),
      dd(i, t)
        ? t
        : (i.sourceHandle === null && delete i.sourceHandle,
          i.targetHandle === null && delete i.targetHandle,
          t.concat(i))
    );
  };
function pd({ sourceX: e, sourceY: t, targetX: n, targetY: r }) {
  let [i, a, o, s] = sd({ sourceX: e, sourceY: t, targetX: n, targetY: r });
  return [`M ${e},${t}L ${n},${r}`, i, a, o, s];
}
var md = {
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
    top: { x: 0, y: -1 },
    bottom: { x: 0, y: 1 },
  },
  hd = ({ source: e, sourcePosition: t = `bottom`, target: n }) =>
    t === `left` || t === `right`
      ? e.x < n.x
        ? { x: 1, y: 0 }
        : { x: -1, y: 0 }
      : e.y < n.y
        ? { x: 0, y: 1 }
        : { x: 0, y: -1 },
  gd = (e, t) => Math.sqrt((t.x - e.x) ** 2 + (t.y - e.y) ** 2),
  _d = (e, t, n) =>
    (e.x === t.x && t.x === n.x && (t.y - e.y) * (n.y - t.y) >= 0) ||
    (e.y === t.y && t.y === n.y && (t.x - e.x) * (n.x - t.x) >= 0);
function vd({
  source: e,
  sourcePosition: t = `bottom`,
  target: n,
  targetPosition: r = `top`,
  center: i,
  offset: a,
  stepPosition: o,
}) {
  let s = md[t],
    c = md[r],
    l = { x: e.x + s.x * a, y: e.y + s.y * a },
    u = { x: n.x + c.x * a, y: n.y + c.y * a },
    d = hd({ source: l, sourcePosition: t, target: u }),
    f = d.x === 0 ? `y` : `x`,
    p = d[f],
    m,
    h,
    g,
    _ = { x: 0, y: 0 },
    v = { x: 0, y: 0 },
    [, , y, b] = sd({ sourceX: e.x, sourceY: e.y, targetX: n.x, targetY: n.y });
  if (s[f] * c[f] === -1) {
    f === `x`
      ? ((h = i.x ?? l.x + (u.x - l.x) * o), (g = i.y ?? (l.y + u.y) / 2))
      : ((h = i.x ?? (l.x + u.x) / 2), (g = i.y ?? l.y + (u.y - l.y) * o));
    let e = [
        { x: h, y: l.y },
        { x: h, y: u.y },
      ],
      t = [
        { x: l.x, y: g },
        { x: u.x, y: g },
      ];
    m = s[f] === p ? (f === `x` ? e : t) : f === `x` ? t : e;
  } else {
    let i = [{ x: l.x, y: u.y }],
      o = [{ x: u.x, y: l.y }];
    if (((m = f === `x` ? (s.x === p ? o : i) : s.y === p ? i : o), t === r)) {
      let t = Math.abs(e[f] - n[f]);
      if (t <= a) {
        let r = Math.min(a - 1, a - t);
        s[f] === p
          ? (_[f] = (l[f] > e[f] ? -1 : 1) * r)
          : (v[f] = (u[f] > n[f] ? -1 : 1) * r);
      }
    }
    if (t !== r) {
      let e = f === `x` ? `y` : `x`,
        t = s[f] === c[e],
        n = l[e] > u[e],
        r = l[e] < u[e];
      ((s[f] === 1 && ((!t && n) || (t && r))) ||
        (s[f] !== 1 && ((!t && r) || (t && n)))) &&
        (m = f === `x` ? i : o);
    }
    let d = { x: l.x + _.x, y: l.y + _.y },
      y = { x: u.x + v.x, y: u.y + v.y };
    Math.max(Math.abs(d.x - m[0].x), Math.abs(y.x - m[0].x)) >=
    Math.max(Math.abs(d.y - m[0].y), Math.abs(y.y - m[0].y))
      ? ((h = (d.x + y.x) / 2), (g = m[0].y))
      : ((h = m[0].x), (g = (d.y + y.y) / 2));
  }
  let x = { x: l.x + _.x, y: l.y + _.y },
    S = { x: u.x + v.x, y: u.y + v.y },
    C = [];
  for (let t of [e, x, ...m, S, n]) {
    let [e, n] = C.slice(-2);
    (n && _d(e, n, t) && C.pop(), C.push(t));
  }
  return [C, h, g, y, b];
}
function yd(e, t, n, r) {
  let i = Math.min(gd(e, t) / 2, gd(t, n) / 2, r),
    { x: a, y: o } = t;
  if ((e.x === a && a === n.x) || (e.y === o && o === n.y)) return `L${a} ${o}`;
  if (e.y === o) {
    let t = e.x < n.x ? -1 : 1,
      r = e.y < n.y ? 1 : -1;
    return `L ${a + i * t},${o}Q ${a},${o} ${a},${o + i * r}`;
  }
  let s = e.x < n.x ? 1 : -1;
  return `L ${a},${o + i * (e.y < n.y ? -1 : 1)}Q ${a},${o} ${a + i * s},${o}`;
}
function bd({
  sourceX: e,
  sourceY: t,
  sourcePosition: n = `bottom`,
  targetX: r,
  targetY: i,
  targetPosition: a = `top`,
  borderRadius: o = 5,
  centerX: s,
  centerY: c,
  offset: l = 20,
  stepPosition: u = 0.5,
}) {
  let [d, f, p, m, h] = vd({
      source: { x: e, y: t },
      sourcePosition: n,
      target: { x: r, y: i },
      targetPosition: a,
      center: { x: s, y: c },
      offset: l,
      stepPosition: u,
    }),
    g = `M${d[0].x} ${d[0].y}`;
  for (let e = 1; e < d.length - 1; e++) g += yd(d[e - 1], d[e], d[e + 1], o);
  return ((g += `L${d[d.length - 1].x} ${d[d.length - 1].y}`), [g, f, p, m, h]);
}
function xd(e) {
  return (
    e &&
    !!(e.internals.handleBounds || e.handles?.length) &&
    !!(e.measured.width || e.width || e.initialWidth)
  );
}
function Sd(e) {
  let { sourceNode: t, targetNode: n } = e;
  if (!xd(t) || !xd(n)) return null;
  let r = t.internals.handleBounds,
    i = n.internals.handleBounds,
    a = wd(r?.source ?? [], e.sourceHandle),
    o = wd(
      e.connectionMode === `strict`
        ? (i?.target ?? [])
        : (i?.target ?? []).concat(i?.source ?? []),
      e.targetHandle,
    );
  if (!a || !o)
    return (
      e.onError?.(
        `008`,
        Hl.error008(a ? `target` : `source`, {
          id: e.id,
          sourceHandle: e.sourceHandle,
          targetHandle: e.targetHandle,
        }),
      ),
      null
    );
  let s = a?.position || `bottom`,
    c = o?.position || `top`,
    l = Cd(t, a, s),
    u = Cd(n, o, c);
  return {
    sourceX: l.x,
    sourceY: l.y,
    targetX: u.x,
    targetY: u.y,
    sourcePosition: s,
    targetPosition: c,
  };
}
function Cd(e, t, n = `left`, r = !1) {
  let i = (t?.x ?? 0) + e.internals.positionAbsolute.x,
    a = (t?.y ?? 0) + e.internals.positionAbsolute.y,
    { width: o, height: s } = t ?? Iu(e);
  if (r) return { x: i + o / 2, y: a + s / 2 };
  switch (t?.position ?? n) {
    case `top`:
      return { x: i + o / 2, y: a };
    case `right`:
      return { x: i + o, y: a + s / 2 };
    case `bottom`:
      return { x: i + o / 2, y: a + s };
    case `left`:
      return { x: i, y: a + s / 2 };
  }
}
function wd(e, t) {
  return (e && (t ? e.find((e) => e.id === t) : e[0])) || null;
}
function Td(e, t) {
  return e
    ? typeof e == `string`
      ? e
      : `${t ? `${t}__` : ``}${Object.keys(e)
          .sort()
          .map((t) => `${t}=${e[t]}`)
          .join(`&`)}`
    : ``;
}
function Ed(
  e,
  { id: t, defaultColor: n, defaultMarkerStart: r, defaultMarkerEnd: i },
) {
  let a = new Set();
  return e
    .reduce(
      (e, o) => (
        [o.markerStart || r, o.markerEnd || i].forEach((r) => {
          if (r && typeof r == `object`) {
            let i = Td(r, t);
            a.has(i) ||
              (e.push({ id: i, color: r.color || n, ...r }), a.add(i));
          }
        }),
        e
      ),
      [],
    )
    .sort((e, t) => e.id.localeCompare(t.id));
}
var Dd = 1e3,
  Od = 10,
  kd = {
    nodeOrigin: [0, 0],
    nodeExtent: Ul,
    elevateNodesOnSelect: !0,
    zIndexMode: `basic`,
    defaults: {},
    checkEquality: !0,
  };
function Ad(e, t) {
  let n = { ...e };
  for (let e in t) t[e] !== void 0 && (n[e] = t[e]);
  return n;
}
function jd(e, t, n = Ul) {
  return fu(ru(e, t), Fu(e.extent) ? e.extent : n, Iu(e));
}
function Md(e, t) {
  if (!e.handles) return e.measured ? t?.internals.handleBounds : void 0;
  let n = [],
    r = [];
  for (let t of e.handles) {
    let i = {
      id: t.id,
      width: t.width ?? 1,
      height: t.height ?? 1,
      nodeId: e.id,
      x: t.x,
      y: t.y,
      position: t.position,
      type: t.type,
    };
    t.type === `source` ? n.push(i) : t.type === `target` && r.push(i);
  }
  return { source: n, target: r };
}
function Nd(e) {
  return e === `manual`;
}
function Pd(e, t, n, r = {}) {
  let i = Ad(kd, r),
    a = { i: 0 },
    o = new Map(t),
    s = !!r.defaults?.parentId || e.some((e) => !!e.parentId),
    c = i?.elevateNodesOnSelect && !Nd(i.zIndexMode) ? Dd : 0,
    l = new Set(),
    u = new Map(),
    d = e.length > 0,
    f = !1,
    p = new Set();
  function m(e) {
    if (p.has(e.id)) {
      let n = t.get(e.id);
      n && Object.assign(n, e);
    } else (p.add(e.id), t.set(e.id, e));
  }
  (t.clear(), n.clear());
  let h = {
    nodeLookup: t,
    parentLookup: n,
    options: r,
    rootParentIndex: a,
    processedNodes: l,
    deferredChildNodes: u,
    updateNode: m,
  };
  for (let n of e) {
    let e = o.get(n.id);
    (i.checkEquality && n === e?.internals.userNode
      ? t.set(n.id, e)
      : ((e = {
          ...i.defaults,
          ...n,
          measured: { width: n.measured?.width, height: n.measured?.height },
          internals: {
            positionAbsolute: jd(n, i.nodeOrigin, i.nodeExtent),
            handleBounds: Md(n, e),
            z: zd(n, c, i.zIndexMode),
            userNode: n,
            isParent: !1,
          },
        }),
        m(e)),
      (e.measured !== void 0 &&
        e.measured.width !== void 0 &&
        e.measured.height !== void 0) ||
        e.hidden ||
        (d = !1),
      s && Fd(e, h),
      (f ||= n.selected ?? !1));
  }
  for (let e of o.keys()) {
    let r = t.get(e);
    r
      ? r.internals.isParent &&
        !n.has(e) &&
        m({ ...r, internals: { ...r.internals, isParent: !1 } })
      : p.add(e);
  }
  return { nodesInitialized: d, hasSelectedNodes: f, updatedNodes: p };
}
function Fd(e, t) {
  let {
    nodeLookup: n,
    parentLookup: r,
    options: i,
    rootParentIndex: a,
    processedNodes: o,
    deferredChildNodes: s,
    updateNode: c,
  } = t;
  if (e.parentId && !o.has(e.parentId)) {
    let t = s.get(e.parentId) ?? [];
    (t.push(e), s.set(e.parentId, t));
    return;
  }
  (e.parentId && Ld(e, n, r, i, a, c), o.add(e.id));
  let l = s.get(e.id);
  l && (s.delete(e.id), l.forEach((e) => Fd(e, t)));
}
function Id(e, t, n, r) {
  if (!e.parentId) return;
  let i = t.get(e.parentId);
  (i ? i.set(e.id, e) : t.set(e.parentId, new Map([[e.id, e]])),
    n.internals.isParent ||
      r({ ...n, internals: { ...n.internals, isParent: !0 } }));
}
function Ld(
  e,
  t,
  n,
  r,
  i,
  a = (e) => {
    t.set(e.id, e);
  },
) {
  let o = Ad(kd, r),
    { zIndexMode: s } = o,
    c = e.parentId,
    l = t.get(c);
  l
    ? (i &&
        !l.parentId &&
        l.internals.rootParentIndex === void 0 &&
        s === `auto` &&
        ((l.internals.rootParentIndex = ++i.i),
        (l.internals.z = l.internals.z + i.i * Od)),
      i &&
        l.internals.rootParentIndex !== void 0 &&
        (i.i = l.internals.rootParentIndex),
      Id(Rd(e, l, { nodeLookup: t, options: o, updateNode: a }), n, l, a))
    : console.warn(`Parent node ${c} not found.`);
}
function Rd(e, t, n) {
  let {
      elevateNodesOnSelect: r,
      nodeOrigin: i,
      nodeExtent: a,
      zIndexMode: o,
    } = n.options,
    { x: s, y: c, z: l } = Bd(e, t, i, a, r && !Nd(o) ? Dd : 0, o),
    { positionAbsolute: u } = e.internals,
    d = s !== u.x || c !== u.y;
  if (d || l !== e.internals.z) {
    let t = {
      ...e,
      internals: {
        ...e.internals,
        positionAbsolute: d ? { x: s, y: c } : u,
        z: l,
      },
    };
    return (n.updateNode(t), t);
  }
  return e;
}
function zd(e, t, n) {
  let r = Tu(e.zIndex) ? e.zIndex : 0;
  return Nd(n) ? r : r + (e.selected ? t : 0);
}
function Bd(e, t, n, r, i, a) {
  let { x: o, y: s } = t.internals.positionAbsolute,
    c = Iu(e),
    l = ru(e, n),
    u = Fu(e.extent) ? fu(l, e.extent, c) : l,
    d = fu({ x: o + u.x, y: s + u.y }, r, c);
  e.extent === `parent` && (d = pu(d, c, t));
  let f = zd(e, i, a),
    p = t.internals.z ?? 0;
  return { x: d.x, y: d.y, z: p >= f ? p + 1 : f };
}
function Vd(e, t, n, r = [0, 0]) {
  let i = [],
    a = new Map();
  for (let n of e) {
    let e = t.get(n.parentId);
    if (!e) continue;
    let r = xu(a.get(n.parentId)?.expandedRect ?? yu(e), n.rect);
    a.set(n.parentId, { expandedRect: r, parent: e });
  }
  return (
    a.size > 0 &&
      a.forEach(({ expandedRect: t, parent: a }, o) => {
        let s = a.internals.positionAbsolute,
          c = Iu(a),
          l = a.origin ?? r,
          u = t.x < s.x ? Math.round(Math.abs(s.x - t.x)) : 0,
          d = t.y < s.y ? Math.round(Math.abs(s.y - t.y)) : 0,
          f = Math.max(c.width, Math.round(t.width)),
          p = Math.max(c.height, Math.round(t.height)),
          m = (f - c.width) * l[0],
          h = (p - c.height) * l[1];
        ((u > 0 || d > 0 || m || h) &&
          (i.push(Xf(o, { x: a.position.x - u + m, y: a.position.y - d + h })),
          n.get(o)?.forEach((t) => {
            e.some((e) => e.id === t.id) ||
              i.push(Xf(t.id, { x: t.position.x + u, y: t.position.y + d }));
          })),
          (c.width < t.width || c.height < t.height || u || d) &&
            i.push({
              id: o,
              type: `dimensions`,
              setAttributes: !0,
              dimensions: {
                width: f + (u ? l[0] * u - m : 0),
                height: p + (d ? l[1] * d - h : 0),
              },
            }));
      }),
    i
  );
}
function Hd(e, t, n, r, i, a, o) {
  let s = new Set(),
    c = (e) => {
      (t.set(e.id, e), s.add(e.id));
    },
    l = r?.querySelector(`.xyflow__viewport`),
    u = !1;
  if (!l) return { changes: [], updatedInternals: u, updatedNodes: s };
  let d = [],
    f = window.getComputedStyle(l),
    { m22: p } = new window.DOMMatrixReadOnly(f.transform),
    m = [],
    h = [];
  for (let n of e.values()) {
    let e = t.get(n.id);
    if (!e) continue;
    if (e.hidden) {
      (c({ ...e, internals: { ...e.internals, handleBounds: void 0 } }),
        (u = !0));
      continue;
    }
    let r = Zu(n.nodeElement),
      o = e.measured.width !== r.width || e.measured.height !== r.height;
    if (r.width && r.height && (o || !e.internals.handleBounds || n.force)) {
      let t = n.nodeElement.getBoundingClientRect(),
        s = { ...e, measured: r };
      (c({
        ...s,
        internals: {
          ...e.internals,
          positionAbsolute: e.parentId
            ? e.internals.positionAbsolute
            : jd(s, i, a),
          handleBounds: {
            source: nd(`source`, n.nodeElement, t, p, e.id),
            target: nd(`target`, n.nodeElement, t, p, e.id),
          },
        },
      }),
        (u = !0),
        o &&
          (d.push(Zf(e.id, r)), e.expandParent && e.parentId && h.push(e.id)));
    }
  }
  if (u) {
    let e = { nodeOrigin: i, nodeExtent: a, zIndexMode: o };
    for (let r of n.values())
      for (let i of r.keys()) {
        let r = t.get(i);
        r && Ld(r, t, n, e, void 0, (e) => c(e));
      }
  }
  for (let e of h) {
    let n = t.get(e);
    m.push({ id: e, parentId: n.parentId, rect: yu(n, i) });
  }
  if (m.length > 0) {
    let e = Vd(m, t, n, i);
    d.push(...e);
  }
  return { changes: d, updatedInternals: u, updatedNodes: s };
}
async function Ud({
  delta: e,
  panZoom: t,
  transform: n,
  translateExtent: r,
  width: i,
  height: a,
}) {
  if (!t || (!e.x && !e.y)) return !1;
  let o = await t.setViewportConstrained(
    { x: n[0] + e.x, y: n[1] + e.y, zoom: n[2] },
    [
      [0, 0],
      [i, a],
    ],
    r,
  );
  return !!o && (o.x !== n[0] || o.y !== n[1] || o.k !== n[2]);
}
function Wd(e, t, n, r, i, a, o) {
  let s = i,
    c = r.get(s);
  ((c && o.has(s)) || ((c = new Map(c)), o.add(s), r.set(s, c)),
    c.set(n, t),
    (s = `${i}-${e}`));
  let l = r.get(s);
  if (
    ((l && o.has(s)) || ((l = new Map(l)), o.add(s), r.set(s, l)),
    l.set(n, t),
    a)
  ) {
    s = `${i}-${e}-${a}`;
    let c = r.get(s);
    ((c && o.has(s)) || ((c = new Map(c)), o.add(s), r.set(s, c)), c.set(n, t));
  }
}
function Gd(e, t, n, r, i, a) {
  let o = [r, `${r}-${e}`];
  i && o.push(`${r}-${e}-${i}`);
  for (let e of o) {
    let r = n.get(e);
    r &&
      (a.has(e) || ((r = new Map(r)), n.set(e, r), a.add(e)),
      r.delete(t),
      r.size === 0 && n.delete(e));
  }
}
function Kd(e, t, n, r) {
  let {
      source: i,
      target: a,
      sourceHandle: o = null,
      targetHandle: s = null,
    } = t,
    c = {
      edgeId: t.id,
      source: i,
      target: a,
      sourceHandle: o,
      targetHandle: s,
    },
    l = `${i}-${o}--${a}-${s}`,
    u = `${a}-${s}--${i}-${o}`;
  n === `add`
    ? (Wd(`source`, c, u, e, i, o, r), Wd(`target`, c, l, e, a, s, r))
    : (Gd(`source`, u, e, i, o, r), Gd(`target`, l, e, a, s, r));
}
function qd(e, t, n) {
  let r = new Map(t),
    i = new Set(),
    a = new Set(),
    o = [];
  t.clear();
  for (let s of n) {
    let n = r.get(s.id);
    n === s
      ? t.set(s.id, s)
      : ((n &&
          n.source === s.source &&
          n.target === s.target &&
          n.sourceHandle == s.sourceHandle &&
          n.targetHandle == s.targetHandle) ||
          (n && Kd(e, n, `remove`, a), o.push(s)),
        t.set(s.id, s),
        i.add(s.id));
  }
  for (let n of r.values()) t.has(n.id) || (Kd(e, n, `remove`, a), i.add(n.id));
  for (let t of o) Kd(e, t, `add`, a);
  return { updatedEdges: i };
}
function Jd(e, t, n, r, i) {
  let a = t.get(e);
  if (!a) {
    console.warn(`changeParent: Node "${e}" does not exists`);
    return;
  }
  if (n === e) return;
  let o = a.internals.positionAbsolute,
    s = a.origin ?? r,
    c = Iu(a),
    l = { x: s[0] * c.width, y: s[1] * c.height };
  if (n === null) {
    i({ nodeId: e, parentId: n, x: o.x + l.x, y: o.y + l.y });
    return;
  }
  let u = t.get(n);
  if (!u) {
    console.warn(`changeParent: Parent node "${n}" does not exists`);
    return;
  }
  let d = u.internals.positionAbsolute;
  i({ nodeId: e, parentId: n, x: o.x + l.x - d.x, y: o.y + l.y - d.y });
}
function Yd(e, t) {
  if (!e.parentId) return !1;
  let n = t.get(e.parentId);
  return n ? (n.selected ? !0 : Yd(n, t)) : !1;
}
function Xd(e, t, n) {
  let r = e;
  do {
    if (r?.matches?.(t)) return !0;
    if (r === n) return !1;
    r = r?.parentElement;
  } while (r);
  return !1;
}
function Zd(e, t, n, r, i) {
  let a = new Map();
  for (let [o, s] of e)
    if (
      (i ? s.id === r : s.selected || s.id === r) &&
      (i || !s.parentId || !Yd(s, e)) &&
      (s.draggable || (t && s.draggable === void 0))
    ) {
      let t = e.get(o);
      t &&
        a.set(o, {
          id: o,
          position: t.position || { x: 0, y: 0 },
          distance: {
            x: n.x - t.internals.positionAbsolute.x,
            y: n.y - t.internals.positionAbsolute.y,
          },
          extent: t.extent,
          parentId: t.parentId,
          origin: t.origin,
          expandParent: t.expandParent,
          internals: {
            positionAbsolute: t.internals.positionAbsolute || { x: 0, y: 0 },
          },
          measured: {
            width: t.measured.width ?? 0,
            height: t.measured.height ?? 0,
          },
        });
    }
  return a;
}
function Qd({ nodeId: e, dragItems: t, nodeLookup: n, dragging: r = !0 }) {
  let i = [];
  for (let [e, a] of t) {
    let t = n.get(e)?.internals.userNode;
    t && i.push({ ...t, position: a.position, dragging: r });
  }
  if (!e) return [i[0], i];
  let a = n.get(e)?.internals.userNode;
  return [
    a
      ? { ...a, position: t.get(e)?.position || a.position, dragging: r }
      : i[0],
    i,
  ];
}
function $d({ dragItems: e, snapGrid: t, x: n, y: r }) {
  let i = e.values().next().value;
  if (!i) return null;
  let a = { x: n - i.distance.x, y: r - i.distance.y },
    o = Du(a, t);
  return { x: o.x - a.x, y: o.y - a.y };
}
function ef({
  onNodeMouseDown: e,
  getStoreItems: t,
  onDragStart: n,
  onDrag: r,
  onDragStop: i,
}) {
  let a = { x: null, y: null },
    o = 0,
    s = new Map(),
    c = !1,
    l = { x: 0, y: 0 },
    u = { x: 0, y: 0 },
    d = null,
    f = !1,
    p = null,
    m = !1,
    h = !1,
    g = null,
    _,
    v,
    y,
    b,
    x;
  function S(e) {
    let t = e.view ?? window,
      n = (e) => {
        (e.preventDefault(), e.stopImmediatePropagation());
      };
    (t.addEventListener(`click`, n, { capture: !0 }),
      setTimeout(() => t.removeEventListener(`click`, n, { capture: !0 }), 0));
  }
  function C({ x: e, y: n }) {
    let {
      nodeLookup: i,
      nodeExtent: o,
      snapGrid: c,
      snapToGrid: l,
      nodeOrigin: u,
      onNodeDrag: d,
      onSelectionDrag: f,
      onError: p,
      updateNodePositions: m,
    } = t();
    a = { x: e, y: n };
    let _ = !1,
      v = s.size > 1,
      y = v && o ? _u(au(s)) : null,
      x = v && l ? $d({ dragItems: s, snapGrid: c, x: e, y: n }) : null;
    for (let [t, r] of s) {
      if (!i.has(t)) continue;
      let a = { x: e - r.distance.x, y: n - r.distance.y };
      l &&
        (a = x
          ? { x: Math.round(a.x + x.x), y: Math.round(a.y + x.y) }
          : Du(a, c));
      let s = null;
      if (v && o && !r.extent && y) {
        let { positionAbsolute: e } = r.internals,
          t = e.x - y.x + o[0][0],
          n = e.x + r.measured.width - y.x2 + o[1][0],
          i = e.y - y.y + o[0][1],
          a = e.y + r.measured.height - y.y2 + o[1][1];
        s = [
          [t, i],
          [n, a],
        ];
      }
      let { position: d, positionAbsolute: f } = lu({
        nodeId: t,
        nextPosition: a,
        nodeLookup: i,
        nodeExtent: s || o,
        nodeOrigin: u,
        onError: p,
      });
      ((_ = _ || r.position.x !== d.x || r.position.y !== d.y),
        (r.position = d),
        (r.internals.positionAbsolute = f));
    }
    if (((h ||= _), _ && (m(s, !0), g && (r || d || (!b && f))))) {
      let [e, t] = Qd({ nodeId: b, dragItems: s, nodeLookup: i });
      (r?.(g, s, e, t), d?.(g, e, t), b || f?.(g, t));
    }
  }
  async function w() {
    if (!d) return;
    let { transform: e, panBy: n, autoPanSpeed: r, autoPanOnNodeDrag: i } = t();
    if (!i) {
      ((c = !1), cancelAnimationFrame(o));
      return;
    }
    let [s, u] = hu(l, d, r);
    ((s !== 0 || u !== 0) &&
      ((a.x = (a.x ?? 0) - s / e[2]),
      (a.y = (a.y ?? 0) - u / e[2]),
      (await n({ x: s, y: u })) && C(a)),
      (o = requestAnimationFrame(() => {
        w();
      })));
  }
  function T(r) {
    let {
      nodeLookup: i,
      multiSelectionActive: o,
      nodesDraggable: c,
      transform: l,
      snapGrid: u,
      snapToGrid: p,
      selectNodesOnDrag: m,
      onNodeDragStart: h,
      onSelectionDragStart: g,
      unselectNodesAndEdges: _,
    } = t();
    f = !0;
    let v = !!b && !o && !i.get(b)?.selected;
    ((m && y) || o || !b || i.get(b)?.selected || _(), y && m && b && e?.(b));
    let x = Xu(r.sourceEvent, {
      transform: l,
      snapGrid: u,
      snapToGrid: p,
      containerBounds: d,
    });
    if (
      ((a = x), (s = Zd(i, c, x, b, v)), s.size > 0 && (n || h || (!b && g)))
    ) {
      let [e, t] = Qd({ nodeId: b, dragItems: s, nodeLookup: i });
      (n?.(r.sourceEvent, s, e, t),
        h?.(r.sourceEvent, e, t),
        b || g?.(r.sourceEvent, t));
    }
  }
  let E = Ma()
    .clickDistance(1 / 0)
    .on(`start`, (e) => {
      let {
        domNode: n,
        nodeDragThreshold: r,
        transform: i,
        snapGrid: o,
        snapToGrid: s,
      } = t();
      ((d = n?.getBoundingClientRect() || null),
        (f = !1),
        (c = !1),
        (m = !1),
        (h = !1),
        (g = e.sourceEvent),
        r === 0 && T(e),
        (a = Xu(e.sourceEvent, {
          transform: i,
          snapGrid: o,
          snapToGrid: s,
          containerBounds: d,
        })),
        (l = td(e.sourceEvent, d)),
        (u = l));
    })
    .on(`drag`, (e) => {
      let {
        autoPanOnNodeDrag: n,
        transform: r,
        snapGrid: i,
        snapToGrid: o,
        nodeDragThreshold: p,
        nodeLookup: h,
      } = t();
      g = e.sourceEvent;
      let _ = Xu(g, {
        transform: r,
        snapGrid: i,
        snapToGrid: o,
        containerBounds: d,
      });
      if (
        (((qu(g) && g.type === `touchmove` && g.touches.length > 1) ||
          (b && !h.has(b))) &&
          (m = !0),
        !m)
      ) {
        if ((!c && n && f && ((c = !0), w()), !f)) {
          let t = td(e.sourceEvent, d),
            n = t.x - u.x,
            r = t.y - u.y;
          Math.hypot(n, r) > p && T(e);
        }
        (a.x !== _.xSnapped || a.y !== _.ySnapped) &&
          s &&
          f &&
          ((l = td(g, d)), C(_));
      }
    })
    .on(`end`, (e) => {
      if (
        ((!x?.contains(e.sourceEvent.target) || h) && S(e.sourceEvent), !f || m)
      )
        m && s.size > 0 && t().updateNodePositions(s, !1);
      else if ((cancelAnimationFrame(o), s.size > 0)) {
        let {
          nodeLookup: n,
          updateNodePositions: r,
          onNodeDragStop: a,
          onSelectionDragStop: o,
        } = t();
        if (((h &&= (r(s, !1), !1)), i || a || (!b && o))) {
          let [t, r] = Qd({
            nodeId: b,
            dragItems: s,
            nodeLookup: n,
            dragging: !1,
          });
          (i?.(e.sourceEvent, s, t, r),
            a?.(e.sourceEvent, t, r),
            b || o?.(e.sourceEvent, r));
        }
      }
    })
    .filter((e) => {
      let t = e.target,
        n = x;
      return n
        ? !e.button && (!_ || !Xd(t, `.${_}`, n)) && (!v || Xd(t, v, n))
        : !1;
    });
  function D(e) {
    ((_ = e.noDragClassName),
      (v = e.handleSelector),
      (y = e.isSelectable),
      (b = e.nodeId),
      e.domNode !== x &&
        ((x = e.domNode), p?.on(`.drag`, null), (p = ma(x)), p.call(E)));
  }
  function O() {
    (p?.on(`.drag`, null), (p = null), (x = void 0));
  }
  return { update: D, destroy: O };
}
function tf(e, t, n) {
  let r = [],
    i = { x: e.x - n, y: e.y - n, width: n * 2, height: n * 2 };
  for (let e of t.values()) Cu(i, yu(e)) > 0 && r.push(e);
  return r;
}
var nf = 250;
function rf(e, t, n, r) {
  let i = [],
    a = 1 / 0,
    o = tf(e, n, t + nf);
  for (let n of o) {
    let o = [
      ...(n.internals.handleBounds?.source ?? []),
      ...(n.internals.handleBounds?.target ?? []),
    ];
    for (let s of o) {
      if (r.nodeId === s.nodeId && r.type === s.type && r.id === s.id) continue;
      let { x: o, y: c } = Cd(n, s, s.position, !0),
        l = Math.sqrt((o - e.x) ** 2 + (c - e.y) ** 2);
      l > t ||
        (l < a
          ? ((i = [{ ...s, x: o, y: c }]), (a = l))
          : l === a && i.push({ ...s, x: o, y: c }));
    }
  }
  if (!i.length) return null;
  if (i.length > 1) {
    let e = r.type === `source` ? `target` : `source`;
    return i.find((t) => t.type === e) ?? i[0];
  }
  return i[0];
}
function af(e, t, n, r, i, a = !1) {
  let o = r.get(e);
  if (!o) return null;
  let s =
      i === `strict`
        ? o.internals.handleBounds?.[t]
        : [
            ...(o.internals.handleBounds?.source ?? []),
            ...(o.internals.handleBounds?.target ?? []),
          ],
    c = (n ? s?.find((e) => e.id === n) : s?.[0]) ?? null;
  return c && a ? { ...c, ...Cd(o, c, c.position, !0) } : c;
}
function of(e, t) {
  return (
    e ||
    (t?.classList.contains(`target`)
      ? `target`
      : t?.classList.contains(`source`)
        ? `source`
        : null)
  );
}
function sf(e, t) {
  let n = null;
  return (t ? (n = !0) : e && !t && (n = !1), n);
}
var cf = () => !0;
function lf(
  e,
  {
    connectionMode: t,
    connectionRadius: n,
    handleId: r,
    nodeId: i,
    edgeUpdaterType: a,
    isTarget: o,
    domNode: s,
    nodeLookup: c,
    lib: l,
    autoPanOnConnect: u,
    flowId: d,
    panBy: f,
    cancelConnection: p,
    onConnectStart: m,
    onConnect: h,
    onConnectEnd: g,
    isValidConnection: _ = cf,
    onReconnectEnd: v,
    updateConnection: y,
    getTransform: b,
    getFromHandle: x,
    autoPanSpeed: S,
    dragThreshold: C = 1,
    handleDomNode: w,
  },
) {
  let T = Qu(e.target),
    E = 0,
    D,
    { x: O, y: k } = td(e),
    A = of(a, w),
    j = s?.getBoundingClientRect(),
    M = !1;
  if (!j || !A) return;
  let N = af(i, A, r, c, t);
  if (!N) return;
  let P = td(e, j),
    F = !1,
    I = null,
    L = !1,
    R = null;
  function z() {
    if (!u || !j) return;
    let [e, t] = hu(P, j, S);
    (f({ x: e, y: t }), (E = requestAnimationFrame(z)));
  }
  let B = { ...N, nodeId: i, type: A, position: N.position },
    V = c.get(i),
    H = {
      inProgress: !0,
      isValid: null,
      from: Cd(V, B, `left`, !0),
      fromHandle: B,
      fromPosition: B.position,
      fromNode: V,
      to: P,
      toHandle: null,
      toPosition: $l[B.position],
      toNode: null,
      pointer: P,
    };
  function U() {
    ((M = !0), y(H), m?.(e, { nodeId: i, handleId: r, handleType: A }));
  }
  C === 0 && U();
  function W(e) {
    if (!M) {
      let { x: t, y: n } = td(e),
        r = t - O,
        i = n - k;
      if (!(r * r + i * i > C * C)) return;
      U();
    }
    if (!x() || !B) {
      G(e);
      return;
    }
    let a = b();
    ((P = td(e, j)),
      (D = rf(Ou(P, a, !1, [1, 1]), n, c, B)),
      (F ||= (z(), !0)));
    let s = uf(e, {
      handle: D,
      connectionMode: t,
      fromNodeId: i,
      fromHandleId: r,
      fromType: o ? `target` : `source`,
      isValidConnection: _,
      doc: T,
      lib: l,
      flowId: d,
      nodeLookup: c,
    });
    ((R = s.handleDomNode), (I = s.connection), (L = sf(!!D, s.isValid)));
    let u = c.get(i),
      f = u ? Cd(u, B, `left`, !0) : H.from,
      p = {
        ...H,
        from: f,
        isValid: L,
        to: s.toHandle && L ? ku({ x: s.toHandle.x, y: s.toHandle.y }, a) : P,
        toHandle: s.toHandle,
        toPosition: L && s.toHandle ? s.toHandle.position : $l[B.position],
        toNode: s.toHandle ? c.get(s.toHandle.nodeId) : null,
        pointer: P,
      };
    (y(p), (H = p));
  }
  function G(e) {
    if (!(`touches` in e && e.touches.length > 0)) {
      if (M) {
        (D || R) && I && L && h?.(I);
        let { inProgress: t, ...n } = H,
          r = {
            ...n,
            to: Ou(H.to, b()),
            toPosition: H.toHandle ? H.toPosition : null,
          };
        (g?.(e, r), a && v?.(e, r));
      }
      (p(),
        cancelAnimationFrame(E),
        (F = !1),
        (L = !1),
        (I = null),
        (R = null),
        T.removeEventListener(`mousemove`, W),
        T.removeEventListener(`mouseup`, G),
        T.removeEventListener(`touchmove`, W),
        T.removeEventListener(`touchend`, G));
    }
  }
  (T.addEventListener(`mousemove`, W),
    T.addEventListener(`mouseup`, G),
    T.addEventListener(`touchmove`, W),
    T.addEventListener(`touchend`, G));
}
function uf(
  e,
  {
    handle: t,
    connectionMode: n,
    fromNodeId: r,
    fromHandleId: i,
    fromType: a,
    doc: o,
    lib: s,
    flowId: c,
    isValidConnection: l = cf,
    nodeLookup: u,
  },
) {
  let d = a === `target`,
    f = t
      ? o.querySelector(
          `.${s}-flow__handle[data-id="${c}-${t?.nodeId}-${t?.id}-${t?.type}"]`,
        )
      : null,
    { x: p, y: m } = td(e),
    h = o.elementFromPoint(p, m),
    g = h?.classList.contains(`${s}-flow__handle`) ? h : f,
    _ = { handleDomNode: g, isValid: !1, connection: null, toHandle: null };
  if (g) {
    let e = of(void 0, g),
      t = g.getAttribute(`data-nodeid`),
      a = g.getAttribute(`data-handleid`),
      o = g.classList.contains(`connectable`),
      s = g.classList.contains(`connectableend`);
    if (!t || !e) return _;
    let c = {
      source: d ? t : r,
      sourceHandle: d ? a : i,
      target: d ? r : t,
      targetHandle: d ? i : a,
    };
    ((_.connection = c),
      (_.isValid =
        o &&
        s &&
        (n === `strict`
          ? (d && e === `source`) || (!d && e === `target`)
          : t !== r || a !== i) &&
        l(c)),
      (_.toHandle = af(t, e, a, u, n, !0)));
  }
  return _;
}
var df = { onPointerDown: lf, isValid: uf };
function ff({ domNode: e, panZoom: t, getTransform: n, getViewScale: r }) {
  let i = ma(e);
  function a({
    translateExtent: e,
    width: a,
    height: o,
    zoomStep: s = 1,
    pannable: c = !0,
    zoomable: l = !0,
    inversePan: u = !1,
  }) {
    let d = (e) => {
        let r = e.sourceEvent;
        if (!Ku(r) || !t) return;
        let i = n(),
          a = r.ctrlKey && Pu() ? 10 : 1,
          o =
            -r.deltaY *
            (r.deltaMode === 1 ? 0.05 : r.deltaMode ? 1 : 0.002) *
            s,
          c = i[2] * 2 ** (o * a);
        t.scaleTo(c);
      },
      f = [0, 0],
      p = Vl()
        .on(`start`, (e) => {
          let t = e.sourceEvent;
          Gu(t) &&
            (t.type === `mousedown` || t.type === `touchstart`) &&
            (f = Yu(t));
        })
        .on(
          `zoom`,
          c
            ? (i) => {
                let s = n(),
                  c = i.sourceEvent;
                if (!Gu(c) || Ku(c) || !t) return;
                let l = Yu(c),
                  d = [l[0] - f[0], l[1] - f[1]];
                f = l;
                let p = r() * Math.max(s[2], Math.log(s[2])) * (u ? -1 : 1),
                  m = { x: s[0] - d[0] * p, y: s[1] - d[1] * p },
                  h = [
                    [0, 0],
                    [a, o],
                  ];
                t.setViewportConstrained({ x: m.x, y: m.y, zoom: s[2] }, h, e);
              }
            : null,
        )
        .on(`zoom.wheel`, l ? d : null);
    i.call(p, {});
  }
  function o() {
    i.on(`zoom`, null);
  }
  return { update: a, destroy: o, pointer: ya };
}
var pf = (e) => ({ x: e.x, y: e.y, zoom: e.k }),
  mf = ({ x: e, y: t, zoom: n }) => jl.translate(e, t).scale(n),
  hf = (e, t) => {
    if (!t) return !1;
    let n = e.target;
    return n instanceof Element && !!n.closest(`.${t}`);
  },
  gf = (e) => e === !0 || (Array.isArray(e) && e.includes(0)),
  _f = (e, t) => t === 2 && Array.isArray(e) && e.includes(2),
  vf = (e) => ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2,
  yf = (e, t = 0, n = vf, r = () => {}) => {
    let i = typeof t == `number` && t > 0;
    return (
      i || r(!0),
      i
        ? e
            .transition()
            .duration(t)
            .ease(n)
            .on(`end`, () => r(!0))
            .on(`interrupt cancel`, () => r(!1))
        : e
    );
  },
  bf = (e) => {
    let t = e.ctrlKey && Pu() ? 10 : 1;
    return -e.deltaY * (e.deltaMode === 1 ? 0.05 : e.deltaMode ? 1 : 0.002) * t;
  };
function xf({
  zoomPanValues: e,
  noWheelClassName: t,
  d3Selection: n,
  d3Zoom: r,
  panOnScrollMode: i,
  panOnScrollSpeed: a,
  zoomOnPinch: o,
  onPanZoomStart: s,
  onPanZoom: c,
  onPanZoomEnd: l,
}) {
  return (u) => {
    if (hf(u, t)) return (u.ctrlKey && u.preventDefault(), !1);
    (u.preventDefault(), u.stopImmediatePropagation());
    let d = n.property(`__zoom`).k || 1;
    if (u.ctrlKey && o) {
      let e = ya(u),
        t = d * 2 ** bf(u);
      r.scaleTo(n, t, e, u);
      return;
    }
    let f = u.deltaMode === 1 ? 20 : 1,
      p = i === `vertical` ? 0 : u.deltaX * f,
      m = i === `horizontal` ? 0 : u.deltaY * f;
    (!Pu() && u.shiftKey && i !== `vertical` && ((p = u.deltaY * f), (m = 0)),
      r.translateBy(n, -(p / d) * a, -(m / d) * a, { internal: !0 }));
    let h = pf(n.property(`__zoom`));
    (clearTimeout(e.panScrollTimeout),
      e.isPanScrolling ? c?.(u, h) : ((e.isPanScrolling = !0), s?.(u, h)),
      (e.panScrollTimeout = setTimeout(() => {
        (l?.(u, h), (e.isPanScrolling = !1));
      }, 150)));
  };
}
function Sf({ noWheelClassName: e, preventScrolling: t, d3ZoomHandler: n }) {
  return function (r, i) {
    let a = r.type === `wheel`,
      o = !t && a && !r.ctrlKey,
      s = hf(r, e);
    if ((r.ctrlKey && a && s && r.preventDefault(), o || s)) return null;
    (r.preventDefault(), n.call(this, r, i));
  };
}
function Cf(e, t, n) {
  let r = e.pointerDrag;
  r && !r.moveStarted && ((r.moveStarted = !0), n?.(t, e.prevViewport));
}
function wf(e, t, n, r) {
  let i = e.pointerDrag;
  i && (Cf(e, t, r), (i.dragging = !0), i.isTouch || n(!0));
}
function Tf(e) {
  return e?.type === `mousemove` || e?.type === `touchmove`;
}
function Ef(e, t) {
  return `touches` in e
    ? (Array.from(e.touches).find((e) => e.identifier === t) ?? null)
    : e;
}
function Df({
  zoomPanValues: e,
  paneDragThreshold: t,
  onDraggingChange: n,
  onPanZoomStart: r,
}) {
  return (i) => {
    let a = i.sourceEvent;
    if (!a || a.internal) return;
    let o = pf(i.transform);
    ((e.mouseButton = `button` in a ? a.button : 0),
      (e.isZoomingOrPanning = !0),
      (e.prevViewport = o),
      (e.pointerDrag = null));
    let s = a.type === `touchstart`;
    if (a.type === `mousedown` || s) {
      let o = s ? a.touches[0] : null,
        { clientX: c, clientY: l } = o ?? a;
      ((e.pointerDrag = {
        isTouch: s,
        touchId: o?.identifier ?? null,
        startX: c,
        startY: l,
        startTransform: i.transform,
        thresholdCrossed: !1,
        lastMove: null,
        moveStarted: !1,
        dragging: !1,
      }),
        t === 0 && wf(e, a, n, r));
    } else r?.(a, o);
  };
}
function Of({
  zoomPanValues: e,
  d3Selection: t,
  paneDragThreshold: n,
  onDraggingChange: r,
  onTransformChange: i,
  onPanZoomStart: a,
  onPanZoom: o,
}) {
  return (s) => {
    let c = s.sourceEvent,
      l = e.pointerDrag;
    if (l) {
      let i = Tf(c) && c !== l.lastMove;
      if ((i && (l.lastMove = c), i && !l.thresholdCrossed)) {
        let e = Ef(c, l.touchId),
          t = `touches` in c && c.touches.length > 1;
        if (!e || t) l.thresholdCrossed = !0;
        else {
          let t = e.clientX - l.startX,
            r = e.clientY - l.startY;
          l.thresholdCrossed = t * t + r * r > n * n;
        }
      }
      if (!l.dragging) {
        if (!i) ((l.startTransform = s.transform), c?.internal || Cf(e, c, a));
        else if (l.thresholdCrossed) wf(e, c, r, a);
        else {
          t.property(`__zoom`, l.startTransform);
          return;
        }
      }
    }
    (c?.sync || i([s.transform.x, s.transform.y, s.transform.k]),
      o &&
        !c?.internal &&
        (!l || l.moveStarted) &&
        o?.(s.sourceEvent, pf(s.transform)));
  };
}
function kf({
  zoomPanValues: e,
  panOnDrag: t,
  panOnScroll: n,
  onDraggingChange: r,
  onPanZoomEnd: i,
  onPaneContextMenu: a,
}) {
  return (o) => {
    if (o.sourceEvent?.internal) return;
    e.isZoomingOrPanning = !1;
    let s = e.pointerDrag;
    if (
      ((e.pointerDrag = null),
      a &&
        _f(t, e.mouseButton ?? 0) &&
        !s?.thresholdCrossed &&
        o.sourceEvent &&
        a(o.sourceEvent),
      (!s || s.moveStarted) && (r(!1), i))
    ) {
      let t = pf(o.transform);
      ((e.prevViewport = t),
        clearTimeout(e.timerId),
        (e.timerId = setTimeout(
          () => {
            i?.(o.sourceEvent, t);
          },
          n ? 150 : 0,
        )));
    }
  };
}
function Af({
  panActivationKeyPressed: e,
  zoomActivationKeyPressed: t,
  zoomOnScroll: n,
  zoomOnPinch: r,
  panOnDrag: i,
  panOnScroll: a,
  zoomOnDoubleClick: o,
  userSelectionActive: s,
  noWheelClassName: c,
  noPanClassName: l,
  lib: u,
  connectionInProgress: d,
}) {
  return (f) => {
    let p = t || n,
      m = r && f.ctrlKey,
      h = f.type === `wheel`;
    if (
      (i === !0 || (Array.isArray(i) && i.includes(1))) &&
      Ju(f) &&
      f.button === 1 &&
      f.type === `mousedown` &&
      (hf(f, `${u}-flow__node`) ||
        hf(f, `${u}-flow__edge`) ||
        hf(f, `${u}-flow__selection`) ||
        hf(f, `${u}-flow__nodesselection`))
    )
      return !0;
    if (
      (!i && !p && !a && !o && !r) ||
      s ||
      (d && !h) ||
      (hf(f, c) && h) ||
      (hf(f, l) && (!h || (a && h && !t))) ||
      (!r && f.ctrlKey && h)
    )
      return !1;
    if (!r && qu(f) && f.type === `touchstart` && f.touches.length > 1)
      return (f.preventDefault(), !1);
    if (
      (!p && !a && !m && h) ||
      (!i && (f.type === `mousedown` || f.type === `touchstart`)) ||
      (Array.isArray(i) &&
        Ju(f) &&
        f.type === `mousedown` &&
        !i.includes(f.button))
    )
      return !1;
    let g = Ju(f) ? f.button : 0,
      _ = (Array.isArray(i) && i.includes(g)) || g <= 1;
    return (!f.ctrlKey || h || e) && _;
  };
}
function jf({
  domNode: e,
  minZoom: t,
  maxZoom: n,
  translateExtent: r,
  viewport: i,
  onPanZoom: a,
  onPanZoomStart: o,
  onPanZoomEnd: s,
  onDraggingChange: c,
}) {
  let l = {
      isZoomingOrPanning: !1,
      prevViewport: { x: 0, y: 0, zoom: 0 },
      mouseButton: 0,
      timerId: void 0,
      panScrollTimeout: void 0,
      isPanScrolling: !1,
      pointerDrag: null,
    },
    u = e.getBoundingClientRect(),
    d = [
      [0, 0],
      [u.width, u.height],
    ],
    f =
      typeof ResizeObserver < `u`
        ? new ResizeObserver((e) => {
            let t = e[0];
            t?.contentRect &&
              (d = [
                [0, 0],
                [t.contentRect.width, t.contentRect.height],
              ]);
          })
        : null;
  f?.observe(e);
  let p = Vl()
      .extent(() => d)
      .scaleExtent([t, n])
      .translateExtent(r),
    m = ma(e).call(p);
  b(
    { x: i.x, y: i.y, zoom: du(i.zoom, t, n) },
    [
      [0, 0],
      [u.width, u.height],
    ],
    r,
  );
  let h = m.on(`wheel.zoom`),
    g = m.on(`dblclick.zoom`);
  p.wheelDelta(bf);
  async function _(e, t) {
    return m
      ? new Promise((n) => {
          p?.interpolate(t?.interpolate === `linear` ? hs : ks).transform(
            yf(m, t?.duration, t?.ease, n),
            e,
          );
        })
      : !1;
  }
  function v({
    noWheelClassName: e,
    noPanClassName: t,
    onPaneContextMenu: n,
    userSelectionActive: r,
    panOnScroll: i,
    panOnDrag: u,
    panOnScrollMode: d,
    panOnScrollSpeed: f,
    preventScrolling: _,
    zoomOnPinch: v,
    zoomOnScroll: y,
    zoomOnDoubleClick: b,
    panActivationKeyPressed: x = !1,
    zoomActivationKeyPressed: S,
    lib: C,
    onTransformChange: w,
    connectionInProgress: T,
    paneDragThreshold: E,
  }) {
    r && !l.isZoomingOrPanning && p.on(`zoom`, null);
    let D = i && !S && !r,
      O = Tu(E) && E > 0 ? E : 0;
    p.clickDistance(O);
    let k = D
      ? xf({
          zoomPanValues: l,
          noWheelClassName: e,
          d3Selection: m,
          d3Zoom: p,
          panOnScrollMode: d,
          panOnScrollSpeed: f,
          zoomOnPinch: v,
          onPanZoomStart: o,
          onPanZoom: a,
          onPanZoomEnd: s,
        })
      : Sf({ noWheelClassName: e, preventScrolling: _, d3ZoomHandler: h });
    m.on(`wheel.zoom`, k, { passive: !1 });
    let A = Df({
      zoomPanValues: l,
      paneDragThreshold: O,
      onDraggingChange: c,
      onPanZoomStart: o,
    });
    p.on(`start`, A);
    let j = Of({
      zoomPanValues: l,
      d3Selection: m,
      paneDragThreshold: O,
      onPanZoomStart: o,
      onPanZoom: a,
      onDraggingChange: c,
      onTransformChange: w,
    });
    p.on(`zoom`, j);
    let M = kf({
      zoomPanValues: l,
      panOnDrag: u,
      panOnScroll: i,
      onPaneContextMenu: n,
      onPanZoomEnd: s,
      onDraggingChange: c,
    });
    p.on(`end`, M);
    let N = Af({
      panActivationKeyPressed: x,
      zoomActivationKeyPressed: S,
      panOnDrag: u,
      zoomOnScroll: y,
      panOnScroll: i,
      zoomOnDoubleClick: b,
      zoomOnPinch: v,
      userSelectionActive: r,
      noPanClassName: t,
      noWheelClassName: e,
      lib: C,
      connectionInProgress: T,
    });
    (p.filter(N), b ? m.on(`dblclick.zoom`, g) : m.on(`dblclick.zoom`, null));
  }
  function y() {
    (p.on(`zoom`, null), f?.disconnect());
  }
  async function b(e, t, n) {
    let r = mf(e),
      i = p?.constrain()(r, t, n);
    return (i && (await _(i)), i);
  }
  async function x(e, t) {
    return _(mf(e), t);
  }
  function S(e) {
    if (m) {
      let t = mf(e),
        n = m.property(`__zoom`);
      (n.k !== e.zoom || n.x !== e.x || n.y !== e.y) &&
        p?.transform(m, t, null, { sync: !0 });
    }
  }
  function C() {
    let e = m ? Ml(m.node()) : { x: 0, y: 0, k: 1 };
    return { x: e.x, y: e.y, zoom: e.k };
  }
  async function w(e, t) {
    return m
      ? new Promise((n) => {
          p?.interpolate(t?.interpolate === `linear` ? hs : ks).scaleTo(
            yf(m, t?.duration, t?.ease, n),
            e,
          );
        })
      : !1;
  }
  async function T(e, t) {
    return m
      ? new Promise((n) => {
          p?.interpolate(t?.interpolate === `linear` ? hs : ks).scaleBy(
            yf(m, t?.duration, t?.ease, n),
            e,
          );
        })
      : !1;
  }
  function E(e) {
    p?.scaleExtent(e);
  }
  function D(e) {
    p?.translateExtent(e);
  }
  return {
    update: v,
    destroy: y,
    setViewport: x,
    setViewportConstrained: b,
    getViewport: C,
    scaleTo: w,
    scaleBy: T,
    setScaleExtent: E,
    setTranslateExtent: D,
    syncViewport: S,
  };
}
var Mf = (function (e) {
  return ((e.Line = `line`), (e.Handle = `handle`), e);
})({});
function Nf({
  width: e,
  prevWidth: t,
  height: n,
  prevHeight: r,
  affectsX: i,
  affectsY: a,
}) {
  let o = e - t,
    s = n - r,
    c = [o > 0 ? 1 : o < 0 ? -1 : 0, s > 0 ? 1 : s < 0 ? -1 : 0];
  return (o && i && (c[0] *= -1), s && a && (c[1] *= -1), c);
}
function Pf(e) {
  return {
    isHorizontal: e.includes(`right`) || e.includes(`left`),
    isVertical: e.includes(`bottom`) || e.includes(`top`),
    affectsX: e.includes(`left`),
    affectsY: e.includes(`top`),
  };
}
function Ff(e, t) {
  return Math.max(0, t - e);
}
function If(e, t) {
  return Math.max(0, e - t);
}
function Lf(e, t, n) {
  return Math.max(0, t - e, e - n);
}
function Rf(e, t) {
  return e ? !t : t;
}
function zf(e, t, n, r, i, a, o, s) {
  let { affectsX: c, affectsY: l } = t,
    { isHorizontal: u, isVertical: d } = t,
    f = u && d,
    { xSnapped: p, ySnapped: m } = n,
    { minWidth: h, maxWidth: g, minHeight: _, maxHeight: v } = r,
    { x: y, y: b, width: x, height: S, aspectRatio: C } = e,
    w = Math.floor(u ? p - e.pointerX : 0),
    T = Math.floor(d ? m - e.pointerY : 0),
    E = x + (c ? -w : w),
    D = S + (l ? -T : T),
    O = -a[0] * x,
    k = -a[1] * S,
    A = Lf(E, h, g),
    j = Lf(D, _, v);
  if (o) {
    let e = 0,
      t = 0;
    (c && w < 0
      ? (e = Ff(y + w + O, o[0][0]))
      : !c && w > 0 && (e = If(y + E + O, o[1][0])),
      l && T < 0
        ? (t = Ff(b + T + k, o[0][1]))
        : !l && T > 0 && (t = If(b + D + k, o[1][1])),
      (A = Math.max(A, e)),
      (j = Math.max(j, t)));
  }
  if (s) {
    let e = 0,
      t = 0;
    (c && w > 0
      ? (e = If(y + w, s[0][0]))
      : !c && w < 0 && (e = Ff(y + E, s[1][0])),
      l && T > 0
        ? (t = If(b + T, s[0][1]))
        : !l && T < 0 && (t = Ff(b + D, s[1][1])),
      (A = Math.max(A, e)),
      (j = Math.max(j, t)));
  }
  if (i) {
    if (u) {
      let e = Lf(E / C, _, v) * C;
      if (((A = Math.max(A, e)), o)) {
        let e =
          (!c && !l) || (c && !l && f)
            ? If(b + k + E / C, o[1][1]) * C
            : Ff(b + k + (c ? w : -w) / C, o[0][1]) * C;
        A = Math.max(A, e);
      }
      if (s) {
        let e =
          (!c && !l) || (c && !l && f)
            ? Ff(b + E / C, s[1][1]) * C
            : If(b + (c ? w : -w) / C, s[0][1]) * C;
        A = Math.max(A, e);
      }
    }
    if (d) {
      let e = Lf(D * C, h, g) / C;
      if (((j = Math.max(j, e)), o)) {
        let e =
          (!c && !l) || (l && !c && f)
            ? If(y + D * C + O, o[1][0]) / C
            : Ff(y + (l ? T : -T) * C + O, o[0][0]) / C;
        j = Math.max(j, e);
      }
      if (s) {
        let e =
          (!c && !l) || (l && !c && f)
            ? Ff(y + D * C, s[1][0]) / C
            : If(y + (l ? T : -T) * C, s[0][0]) / C;
        j = Math.max(j, e);
      }
    }
  }
  ((T += T < 0 ? j : -j),
    (w += w < 0 ? A : -A),
    i &&
      (f
        ? E > D * C
          ? (T = (Rf(c, l) ? -w : w) / C)
          : (w = (Rf(c, l) ? -T : T) * C)
        : u
          ? ((T = w / C), (l = c))
          : ((w = T * C), (c = l))));
  let M = c ? y + w : y,
    N = l ? b + T : b;
  return {
    width: x + (c ? -w : w),
    height: S + (l ? -T : T),
    x: a[0] * w * (c ? -1 : 1) + M,
    y: a[1] * T * (l ? -1 : 1) + N,
  };
}
var Bf = { width: 0, height: 0, x: 0, y: 0 },
  Vf = { ...Bf, pointerX: 0, pointerY: 0, aspectRatio: 1 };
function Hf(e, t, n) {
  let r = n.x + e.internals.positionAbsolute.x - t.internals.positionAbsolute.x,
    i = n.y + e.internals.positionAbsolute.y - t.internals.positionAbsolute.y,
    a = e.measured.width ?? 0,
    o = e.measured.height ?? 0;
  return [
    [r, i],
    [r + a, i + o],
  ];
}
function Uf({
  domNode: e,
  nodeId: t,
  getStoreItems: n,
  onChange: r,
  onEnd: i,
}) {
  let a = ma(e),
    o = {
      controlDirection: Pf(`bottom-right`),
      boundaries: {
        minWidth: 0,
        minHeight: 0,
        maxWidth: Number.MAX_VALUE,
        maxHeight: Number.MAX_VALUE,
      },
      resizeDirection: void 0,
      keepAspectRatio: !1,
    };
  function s({
    controlPosition: e,
    boundaries: s,
    keepAspectRatio: c,
    resizeDirection: l,
    onResizeStart: u,
    onResize: d,
    onResizeEnd: f,
    shouldResize: p,
  }) {
    let m = { ...Bf },
      h = { ...Vf };
    o = {
      boundaries: s,
      resizeDirection: l,
      keepAspectRatio: c,
      controlDirection: Pf(e),
    };
    let g,
      _ = null,
      v = [],
      y,
      b,
      x,
      S = Ma()
        .on(`start`, (e) => {
          let {
            nodeLookup: r,
            transform: i,
            snapGrid: a,
            snapToGrid: o,
            nodeOrigin: s,
            paneDomNode: c,
          } = n();
          if (((g = r.get(t)), !g)) return;
          _ = c?.getBoundingClientRect() ?? null;
          let { xSnapped: l, ySnapped: d } = Xu(e.sourceEvent, {
              transform: i,
              snapGrid: a,
              snapToGrid: o,
              containerBounds: _,
            }),
            f = g.measured.width ?? 0,
            p = g.measured.height ?? 0,
            S = g.origin ?? s,
            C = g.parentId
              ? r.get(g.parentId)?.internals.positionAbsolute
              : void 0;
          ((m = {
            width: f,
            height: p,
            x: g.internals.positionAbsolute.x - (C?.x ?? 0) + S[0] * f,
            y: g.internals.positionAbsolute.y - (C?.y ?? 0) + S[1] * p,
          }),
            (h = {
              ...m,
              pointerX: l,
              pointerY: d,
              aspectRatio: m.width / m.height,
            }),
            (y = void 0),
            (b = Fu(g.extent) ? g.extent : void 0),
            g.parentId &&
              (g.extent === `parent` || g.expandParent) &&
              (y = r.get(g.parentId)),
            y &&
              g.extent === `parent` &&
              (b = [
                [0, 0],
                [y.measured.width, y.measured.height],
              ]),
            (v = []),
            (x = void 0));
          for (let [e, n] of r)
            if (
              n.parentId === t &&
              (v.push({ id: e, position: { ...n.position }, extent: n.extent }),
              n.extent === `parent` || n.expandParent)
            ) {
              let e = Hf(n, g, m);
              x = x
                ? [
                    [Math.min(e[0][0], x[0][0]), Math.min(e[0][1], x[0][1])],
                    [Math.max(e[1][0], x[1][0]), Math.max(e[1][1], x[1][1])],
                  ]
                : e;
            }
          u?.(e, { ...m });
        })
        .on(`drag`, (e) => {
          let { transform: t, snapGrid: i, snapToGrid: a, nodeOrigin: s } = n(),
            c = Xu(e.sourceEvent, {
              transform: t,
              snapGrid: i,
              snapToGrid: a,
              containerBounds: _,
            }),
            l = [];
          if (!g) return;
          let { x: u, y: f, width: S, height: C } = m,
            w = {},
            T = g.origin ?? s,
            {
              width: E,
              height: D,
              x: O,
              y: k,
            } = zf(
              h,
              o.controlDirection,
              c,
              o.boundaries,
              o.keepAspectRatio,
              T,
              b,
              x,
            ),
            A = E !== S,
            j = D !== C,
            M = O !== u && A,
            N = k !== f && j;
          if (!M && !N && !A && !j) return;
          let P = {
            prevValues: { ...m },
            startX: h.x,
            startY: h.y,
            childNodes: v.map((e) => ({ ...e, position: { ...e.position } })),
          };
          if (
            (M || N || T[0] === 1 || T[1] === 1) &&
            ((w.x = M ? O : m.x),
            (w.y = N ? k : m.y),
            (m.x = w.x),
            (m.y = w.y),
            v.length > 0)
          ) {
            let e = O - u,
              t = k - f;
            for (let n of v)
              ((n.position = {
                x: n.position.x - e + T[0] * (E - S),
                y: n.position.y - t + T[1] * (D - C),
              }),
                l.push(n));
          }
          if (
            ((A || j) &&
              ((w.width =
                A && (!o.resizeDirection || o.resizeDirection === `horizontal`)
                  ? E
                  : m.width),
              (w.height =
                j && (!o.resizeDirection || o.resizeDirection === `vertical`)
                  ? D
                  : m.height),
              (m.width = w.width),
              (m.height = w.height)),
            y && g.expandParent)
          ) {
            let e = T[0] * (w.width ?? 0);
            w.x && w.x < e && ((m.x = e), (h.x -= w.x - e));
            let t = T[1] * (w.height ?? 0);
            w.y && w.y < t && ((m.y = t), (h.y -= w.y - t));
          }
          let F = Nf({
              width: m.width,
              prevWidth: S,
              height: m.height,
              prevHeight: C,
              affectsX: o.controlDirection.affectsX,
              affectsY: o.controlDirection.affectsY,
            }),
            I = { ...m, direction: F };
          p?.(e, I) === !1
            ? ((m = P.prevValues),
              (h.x = P.startX),
              (h.y = P.startY),
              v.forEach((e, t) => {
                e.position = P.childNodes[t].position;
              }))
            : (d?.(e, I), r(w, l));
        })
        .on(`end`, (e) => {
          (f?.(e, { ...m }), i?.({ ...m }));
        });
    a.call(S);
  }
  function c() {
    a.on(`.drag`, null);
  }
  return { update: s, destroy: c };
}
function Wf(e, t) {
  return Kf(e, t, qf);
}
function Gf(e, t) {
  return Kf(e, t, Jf);
}
function Kf(e, t, n) {
  let r = [],
    i = t.getNewElements(),
    a = new Set(i.map((e) => e.id)),
    o;
  for (let s of [e, i]) {
    o = !o;
    e: for (let e of s) {
      if (!o && !a.has(e.id)) continue;
      let i = t.getForElement(e.id);
      if (!i.length) {
        (r.push(e), a.delete(e.id));
        continue;
      }
      let s = { ...e };
      for (let t of i)
        switch (t.type) {
          case `remove`:
            a.delete(e.id);
            continue e;
          case `replace`:
            s = { ...t.item };
            continue;
          default:
            n(s, t);
        }
      (r.push(s), a.delete(e.id));
    }
  }
  return r;
}
function qf(e, t) {
  switch (t.type) {
    case `select`:
      e.selected = t.selected;
      break;
    case `position`:
      (t.position !== void 0 && (e.position = t.position),
        t.dragging !== void 0 && (e.dragging = t.dragging));
      break;
    case `dimensions`:
      (t.dimensions !== void 0 &&
        ((e.measured = { ...t.dimensions }),
        (t.setAttributes === !0 || t.setAttributes === `width`) &&
          (e.width = t.dimensions.width),
        (t.setAttributes === !0 || t.setAttributes === `height`) &&
          (e.height = t.dimensions.height)),
        typeof t.resizing == `boolean` && (e.resizing = t.resizing));
      break;
    case `update`:
      Object.assign(e, t.item);
      break;
    case `data`:
      e.data = t.replace ? t.data : { ...e.data, ...t.data };
      break;
    default:
      return;
  }
}
function Jf(e, t) {
  switch (t.type) {
    case `select`:
      e.selected = t.selected;
      break;
    case `update`:
      Object.assign(e, t.item);
      break;
    case `data`:
      e.data = t.replace ? t.data : { ...e.data, ...t.data };
      break;
    default:
      return;
  }
}
function Yf(e, t) {
  return { id: e, type: `select`, selected: t };
}
function Xf(e, t) {
  return { id: e, type: `position`, position: t };
}
function Zf(e, t) {
  return { id: e, type: `dimensions`, dimensions: t };
}
function Qf(e) {
  return { id: e, type: `remove` };
}
function $f(e) {
  return { id: e.id, item: e, type: `add` };
}
function ep(e) {
  return { id: e.id, item: e, type: `replace` };
}
function tp(e) {
  "@babel/helpers - typeof";
  return (
    (tp =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    tp(e)
  );
}
function np(e, t) {
  if (tp(e) != `object` || !e) return e;
  var n;
  if (typeof Symbol < `u` && (n = e[Symbol.toPrimitive]) !== void 0) {
    var r = n.call(e, t || `default`);
    if (tp(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
function rp(e) {
  var t = np(e, `string`);
  return tp(t) == `symbol` ? t : t + ``;
}
function ip(e, t, n) {
  return (
    (t = rp(t)) in e
      ? Object.defineProperty(e, t, {
          value: n,
          enumerable: !0,
          configurable: !0,
          writable: !0,
        })
      : (e[t] = n),
    e
  );
}
var ap = Symbol.iterator,
  op = class {
    constructor(e) {
      ((this.applyChanges = e),
        ip(this, `changeTypes`, {}),
        ip(this, `changeMap`, new Map()),
        ip(this, `addChanges`, new Map()));
    }
    add(e) {
      let t = Array.isArray(e) ? e : [e];
      for (let e of t) {
        if (((this.changeTypes[e.type] = !0), e.type === `add`)) {
          this.addChanges.set(e.id, e);
          continue;
        }
        let t = this.changeMap.get(e.id);
        t ? t.push(e) : this.changeMap.set(e.id, [e]);
      }
    }
    remove(e) {
      if (e.type === `add`) {
        this.addChanges.get(e.id) === e && this.addChanges.delete(e.id);
        return;
      }
      let t = this.changeMap.get(e.id);
      if (!t) return;
      let n = t.indexOf(e);
      n < 0 || (t.length === 1 ? this.changeMap.delete(e.id) : t.splice(n, 1));
    }
    getForElement(e) {
      return this.changeMap.get(e) || [];
    }
    removeForElement(e) {
      (this.changeMap.delete(e), this.addChanges.delete(e));
    }
    clear() {
      ((this.changeTypes = {}),
        this.changeMap.clear(),
        this.addChanges.clear());
    }
    isEmpty() {
      return this.changeMap.size === 0 && this.addChanges.size === 0;
    }
    *[ap]() {
      yield* this.addChanges.values();
      for (let e of this.changeMap.values()) yield* e;
    }
    getNewElements() {
      let e = [];
      for (let t of this.addChanges.values()) e.push(t.item);
      return e;
    }
    toArray() {
      let e = [];
      for (let t of this.addChanges.values()) e.push(t);
      for (let t of this.changeMap.values()) for (let n of t) e.push(n);
      return e;
    }
    getByType(e) {
      if (this.changeTypes[e]) {
        if (e === `add`) return Array.from(this.addChanges.values());
        let t = [];
        for (let n of this.changeMap.values())
          for (let r of n) r.type === e && t.push(r);
        return t;
      }
      return [];
    }
    applyTo(e) {
      return this.applyChanges(e, this);
    }
  },
  sp = class extends op {
    constructor(e) {
      (super(Wf), e && this.add(e));
    }
    getForNode(e) {
      return this.getForElement(e);
    }
    removeForNode(e) {
      this.removeForElement(e);
    }
    getNewNodes() {
      return this.getNewElements();
    }
  },
  cp = class extends op {
    constructor(e) {
      (super(Gf), e && this.add(e));
    }
    getForEdge(e) {
      return this.getForElement(e);
    }
    removeForEdge(e) {
      this.removeForElement(e);
    }
    getNewEdges() {
      return this.getNewElements();
    }
  };
function lp(e, t = new Set()) {
  let n = [];
  for (let [, r] of e) {
    let e = t.has(r.id);
    (r.selected !== void 0 || e) && r.selected !== e && n.push(Yf(r.id, e));
  }
  return n;
}
var up = (e) => {
    let t,
      n = new Set(),
      r = (e, r) => {
        let i = typeof e == `function` ? e(t) : e;
        if (!Object.is(i, t)) {
          let e = t;
          ((t =
            (r ?? (typeof i != `object` || !i)) ? i : Object.assign({}, t, i)),
            n.forEach((n) => n(t, e)));
        }
      },
      i = () => t,
      a = {
        setState: r,
        getState: i,
        getInitialState: () => o,
        subscribe: (e) => (n.add(e), () => n.delete(e)),
      },
      o = (t = e(r, i, a));
    return a;
  },
  dp = (e) => (e ? up(e) : up),
  fp = (e) => e;
function pp(e, t = fp) {
  let n = X.useSyncExternalStore(
    e.subscribe,
    X.useCallback(() => t(e.getState()), [e, t]),
    () => t(e.getInitialState()),
  );
  return (X.useDebugValue(n), n);
}
var mp = (e) => Symbol.iterator in e,
  hp = (e) => `entries` in e,
  gp = (e, t) => {
    let n = e instanceof Map ? e : new Map(e.entries()),
      r = t instanceof Map ? t : new Map(t.entries());
    if (n.size !== r.size) return !1;
    for (let [e, t] of n) if (!r.has(e) || !Object.is(t, r.get(e))) return !1;
    return !0;
  },
  _p = (e, t) => {
    let n = e[Symbol.iterator](),
      r = t[Symbol.iterator](),
      i = n.next(),
      a = r.next();
    for (; !i.done && !a.done;) {
      if (!Object.is(i.value, a.value)) return !1;
      ((i = n.next()), (a = r.next()));
    }
    return !!i.done && !!a.done;
  };
function vp(e, t) {
  return Object.is(e, t)
    ? !0
    : typeof e != `object` ||
        !e ||
        typeof t != `object` ||
        !t ||
        Object.getPrototypeOf(e) !== Object.getPrototypeOf(t)
      ? !1
      : mp(e) && mp(t)
        ? hp(e) && hp(t)
          ? gp(e, t)
          : _p(e, t)
        : gp(
            { entries: () => Object.entries(e) },
            { entries: () => Object.entries(t) },
          );
}
h();
var yp = (0, X.createContext)(null),
  bp = yp.Provider;
function xp(e, t) {
  if (Object.is(e, t)) return !0;
  if (typeof e != `object` || !e || typeof t != `object` || !t) return !1;
  if (e instanceof Map && t instanceof Map) {
    if (e.size !== t.size) return !1;
    for (let [n, r] of e) if (!t.has(n) || !Object.is(r, t.get(n))) return !1;
    return !0;
  }
  if (e instanceof Set && t instanceof Set) {
    if (e.size !== t.size) return !1;
    for (let n of e) if (!t.has(n)) return !1;
    return !0;
  }
  let n = Object.keys(e);
  if (n.length !== Object.keys(t).length) return !1;
  for (let r of n)
    if (!Object.prototype.hasOwnProperty.call(t, r) || !Object.is(e[r], t[r]))
      return !1;
  return !0;
}
function Sp(e) {
  let t = (0, Q.c)(2),
    n = (0, X.useRef)(void 0),
    r;
  return (
    t[0] === e
      ? (r = t[1])
      : ((r = (t) => {
          let r = e(t);
          return xp(n.current, r) ? n.current : (n.current = r);
        }),
        (t[0] = e),
        (t[1] = r)),
    r
  );
}
var Cp = (e) => e,
  wp = Hl.error001(`react`);
function $(e) {
  let t = e === void 0 ? Cp : e,
    { optionsStore: n } = Tp();
  return pp(n, t);
}
function Tp() {
  let e = (0, X.useContext)(yp);
  if (e === null) throw Error(wp);
  return e;
}
function Ep(e) {
  let t = e === void 0 ? Cp : e;
  return pp(Tp().viewportStore, t);
}
function Dp(e) {
  let t = e === void 0 ? Cp : e;
  return pp(Tp().connectionStore, t);
}
function Op(e) {
  let t = e === void 0 ? Cp : e;
  return pp(Tp().nodesStore, t);
}
function kp(e) {
  let t = e === void 0 ? Cp : e;
  return pp(Tp().edgesStore, t);
}
function Ap(e) {
  let t = e === void 0 ? Cp : e;
  return pp(Tp().selectionStore, t);
}
function jp(e, t) {
  let n = (0, Q.c)(3),
    r = (0, X.useRef)(),
    i;
  return (
    n[0] !== t || n[1] !== e
      ? ((i = (n) => {
          let i = e(n);
          return r.current !== void 0 && t(r.current, i)
            ? r.current
            : ((r.current = i), i);
        }),
        (n[0] = t),
        (n[1] = e),
        (n[2] = i))
      : (i = n[2]),
    i
  );
}
var Mp = { display: `none` },
  Np = {
    position: `absolute`,
    width: 1,
    height: 1,
    margin: -1,
    border: 0,
    padding: 0,
    overflow: `hidden`,
    clip: `rect(0px, 0px, 0px, 0px)`,
    clipPath: `inset(100%)`,
  },
  Pp = `react-flow__node-desc`,
  Fp = `react-flow__edge-desc`;
function Ip(e) {
  let t = (0, Q.c)(3),
    { rfId: n } = e,
    r = $(Lp),
    i = `react-flow__aria-live-${n}`,
    a;
  return (
    t[0] !== r || t[1] !== i
      ? ((a = (0, Z.jsx)(`div`, {
          id: i,
          "aria-live": `assertive`,
          "aria-atomic": `true`,
          style: Np,
          children: r,
        })),
        (t[0] = r),
        (t[1] = i),
        (t[2] = a))
      : (a = t[2]),
    a
  );
}
function Lp(e) {
  return e.ariaLiveMessage;
}
function Rp(e) {
  let t = (0, Q.c)(13),
    { rfId: n, disableKeyboardA11y: r } = e,
    i = $(zp),
    a = `${Pp}-${n}`,
    o = r
      ? i[`node.a11yDescription.default`]
      : i[`node.a11yDescription.keyboardDisabled`],
    s;
  t[0] !== a || t[1] !== o
    ? ((s = (0, Z.jsx)(`div`, { id: a, style: Mp, children: o })),
      (t[0] = a),
      (t[1] = o),
      (t[2] = s))
    : (s = t[2]);
  let c = `${Fp}-${n}`,
    l = i[`edge.a11yDescription.default`],
    u;
  t[3] !== c || t[4] !== l
    ? ((u = (0, Z.jsx)(`div`, { id: c, style: Mp, children: l })),
      (t[3] = c),
      (t[4] = l),
      (t[5] = u))
    : (u = t[5]);
  let d;
  t[6] !== r || t[7] !== n
    ? ((d = !r && (0, Z.jsx)(Ip, { rfId: n })),
      (t[6] = r),
      (t[7] = n),
      (t[8] = d))
    : (d = t[8]);
  let f;
  return (
    t[9] !== s || t[10] !== u || t[11] !== d
      ? ((f = (0, Z.jsxs)(Z.Fragment, { children: [s, u, d] })),
        (t[9] = s),
        (t[10] = u),
        (t[11] = d),
        (t[12] = f))
      : (f = t[12]),
    f
  );
}
function zp(e) {
  return e.ariaLabelConfig;
}
var Bp = (0, X.forwardRef)((e, t) => {
  let n = (0, Q.c)(15),
    r,
    i,
    a,
    o,
    s;
  n[0] === e
    ? ((r = n[1]), (i = n[2]), (a = n[3]), (o = n[4]), (s = n[5]))
    : (({ position: s, children: r, className: i, style: o, ...a } = e),
      (n[0] = e),
      (n[1] = r),
      (n[2] = i),
      (n[3] = a),
      (n[4] = o),
      (n[5] = s));
  let c = s === void 0 ? `top-left` : s,
    l;
  if (n[6] !== i || n[7] !== c) {
    let e = `${c}`.split(`-`);
    ((l = cr([`react-flow__panel`, i, ...e])),
      (n[6] = i),
      (n[7] = c),
      (n[8] = l));
  } else l = n[8];
  let u;
  return (
    n[9] !== r || n[10] !== t || n[11] !== a || n[12] !== o || n[13] !== l
      ? ((u = (0, Z.jsx)(`div`, {
          className: l,
          style: o,
          ref: t,
          ...a,
          children: r,
        })),
        (n[9] = r),
        (n[10] = t),
        (n[11] = a),
        (n[12] = o),
        (n[13] = l),
        (n[14] = u))
      : (u = n[14]),
    u
  );
});
Bp.displayName = `Panel`;
var Vp = `https://reactflow.dev?utm_source=attribution`;
function Hp(e) {
  let t = (0, Q.c)(4),
    { proOptions: n, position: r } = e,
    i = r === void 0 ? `bottom-right` : r,
    a;
  if (
    (t[0] === Symbol.for(`react.memo_cache_sentinel`)
      ? ((a = []), (t[0] = a))
      : (a = t[0]),
    (0, X.useEffect)(Up, a),
    n?.hideAttribution)
  )
    return null;
  let o;
  t[1] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((o = (0, Z.jsx)(`a`, {
        href: Vp,
        target: `_blank`,
        rel: `noopener noreferrer`,
        "aria-label": `React Flow attribution`,
        children: `React Flow`,
      })),
      (t[1] = o))
    : (o = t[1]);
  let s;
  return (
    t[2] === i
      ? (s = t[3])
      : ((s = (0, Z.jsx)(Bp, {
          position: i,
          className: `react-flow__attribution`,
          "data-message": `Please only hide this attribution when you are subscribed to React Flow Pro: ${Vp}`,
          children: o,
        })),
        (t[2] = i),
        (t[3] = s)),
    s
  );
}
function Up() {}
var Wp = (e) => {
    let t = [];
    for (let [, n] of e.nodeLookup) n.selected && t.push(n.internals.userNode);
    return t;
  },
  Gp = (e) => {
    let t = [];
    for (let [, n] of e.edgeLookup) n.selected && t.push(n);
    return t;
  },
  Kp = (e) => e.id;
function qp(e, t) {
  return vp(e.map(Kp), t.map(Kp));
}
function Jp(e) {
  let t = (0, Q.c)(12),
    { onSelectionChange: n } = e,
    { optionsStore: r, nodesStore: i, edgesStore: a } = Tp(),
    o = Op(jp(Wp, qp)),
    s = kp(jp(Gp, qp)),
    c;
  t[0] !== a || t[1] !== i || t[2] !== n || t[3] !== r
    ? ((c = () => {
        let e = { nodes: Wp(i.getState()), edges: Gp(a.getState()) };
        (n?.(e), r.getState().onSelectionChangeHandlers.forEach((t) => t(e)));
      }),
      (t[0] = a),
      (t[1] = i),
      (t[2] = n),
      (t[3] = r),
      (t[4] = c))
    : (c = t[4]);
  let l;
  return (
    t[5] !== a ||
    t[6] !== i ||
    t[7] !== n ||
    t[8] !== r ||
    t[9] !== s ||
    t[10] !== o
      ? ((l = [o, s, n, r, i, a]),
        (t[5] = a),
        (t[6] = i),
        (t[7] = n),
        (t[8] = r),
        (t[9] = s),
        (t[10] = o),
        (t[11] = l))
      : (l = t[11]),
    (0, X.useEffect)(c, l),
    null
  );
}
var Yp = (e) => e.onSelectionChangeHandlers.length > 0;
function Xp(e) {
  let t = (0, Q.c)(2),
    { onSelectionChange: n } = e,
    r = $(Yp);
  if (n || r) {
    let e;
    return (
      t[0] === n
        ? (e = t[1])
        : ((e = (0, Z.jsx)(Jp, { onSelectionChange: n })),
          (t[0] = n),
          (t[1] = e)),
      e
    );
  }
  return null;
}
var Zp = [0, 0],
  Qp = { x: 0, y: 0, zoom: 1 },
  $p = [
    ...`nodes.edges.defaultNodes.defaultEdges.onConnect.onConnectStart.onConnectEnd.onClickConnectStart.onClickConnectEnd.nodesDraggable.autoPanOnNodeFocus.nodesConnectable.nodesFocusable.edgesFocusable.edgesReconnectable.elevateNodesOnSelect.elevateEdgesOnSelect.minZoom.maxZoom.nodeExtent.onNodesChange.onEdgesChange.elementsSelectable.connectionMode.snapGrid.snapToGrid.translateExtent.connectOnClick.defaultEdgeOptions.fitView.fitViewOptions.onNodesDelete.onEdgesDelete.onDelete.onNodeDrag.onNodeDragStart.onNodeDragStop.onSelectionDrag.onSelectionDragStart.onSelectionDragStop.onMoveStart.onMove.onMoveEnd.noPanClassName.nodeOrigin.autoPanOnConnect.autoPanOnNodeDrag.onError.connectionRadius.isValidConnection.selectNodesOnDrag.nodeDragThreshold.connectionDragThreshold.onBeforeDelete.debug.autoPanSpeed.ariaLabelConfig.zIndexMode`.split(
      `.`,
    ),
    `rfId`,
  ],
  em = {
    translateExtent: Ul,
    nodeOrigin: Zp,
    minZoom: 0.5,
    maxZoom: 2,
    elementsSelectable: !0,
    noPanClassName: `nopan`,
    rfId: `1`,
  };
function tm(e) {
  let { optionsStore: t } = Tp(),
    n = (0, X.useRef)(em);
  return (
    (0, X.useEffect)(() => {
      let { setDefaultNodesAndEdges: r, reset: i } = t.getState();
      return (
        r(e.defaultNodes, e.defaultEdges),
        () => {
          ((n.current = em), i());
        }
      );
    }, []),
    (0, X.useEffect)(
      () => {
        let {
          setNodes: r,
          setEdges: i,
          setMinZoom: a,
          setMaxZoom: o,
          setTranslateExtent: s,
          setNodeExtent: c,
        } = t.getState();
        for (let l of $p) {
          let u = e[l];
          u !== n.current[l] &&
            e[l] !== void 0 &&
            (l === `nodes`
              ? r(u)
              : l === `edges`
                ? i(u)
                : l === `minZoom`
                  ? a(u)
                  : l === `maxZoom`
                    ? o(u)
                    : l === `translateExtent`
                      ? s(u)
                      : l === `nodeExtent`
                        ? c(u)
                        : l === `ariaLabelConfig`
                          ? t.setState({ ariaLabelConfig: Vu(u) })
                          : l === `fitView`
                            ? t.setState({ fitViewQueued: u })
                            : l === `fitViewOptions`
                              ? t.setState({ fitViewOptions: u })
                              : t.setState({ [l]: u }));
        }
        n.current = e;
      },
      $p.map((t) => e[t]),
    ),
    null
  );
}
var nm = typeof document < `u` ? document : null;
function rm(e, t) {
  let n = (0, Q.c)(12),
    r = e === void 0 ? null : e,
    i;
  n[0] === t
    ? (i = n[1])
    : ((i = t === void 0 ? { target: nm, actInsideInputWithModifier: !0 } : t),
      (n[0] = t),
      (n[1] = i));
  let a = i,
    [o, s] = (0, X.useState)(!1),
    c = (0, X.useRef)(!1),
    l;
  n[2] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((l = new Set([])), (n[2] = l))
    : (l = n[2]);
  let u = (0, X.useRef)(l),
    d;
  n[3] === r ? (d = n[4]) : ((d = im(r)), (n[3] = r), (n[4] = d));
  let [f, p] = d,
    m;
  n[5] !== r || n[6] !== f || n[7] !== p || n[8] !== a
    ? ((m = () => {
        let e = a?.target ?? nm,
          t = a?.actInsideInputWithModifier ?? !0;
        if (r !== null) {
          let n = (e) => {
              if (
                ((c.current = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey),
                (!c.current || (c.current && !t)) && ed(e))
              )
                return !1;
              let n = om(e.code, p);
              if ((u.current.add(e[n]), am(f, u.current, !1))) {
                let t = e.composedPath?.()?.[0] || e.target,
                  n = t?.nodeName === `BUTTON` || t?.nodeName === `A`;
                (a.preventDefault !== !1 &&
                  (c.current || !n) &&
                  e.preventDefault(),
                  s(!0));
              }
            },
            r = (e) => {
              let t = om(e.code, p);
              (am(f, u.current, !0)
                ? (s(!1), u.current.clear())
                : u.current.delete(e[t]),
                e.key === `Meta` && u.current.clear(),
                (c.current = !1));
            },
            i = () => {
              (u.current.clear(), s(!1));
            };
          return (
            e?.addEventListener(`keydown`, n),
            e?.addEventListener(`keyup`, r),
            window.addEventListener(`blur`, i),
            window.addEventListener(`contextmenu`, i),
            () => {
              (e?.removeEventListener(`keydown`, n),
                e?.removeEventListener(`keyup`, r),
                window.removeEventListener(`blur`, i),
                window.removeEventListener(`contextmenu`, i));
            }
          );
        }
      }),
      (n[5] = r),
      (n[6] = f),
      (n[7] = p),
      (n[8] = a),
      (n[9] = m))
    : (m = n[9]);
  let h;
  return (
    n[10] === r ? (h = n[11]) : ((h = [r, s]), (n[10] = r), (n[11] = h)),
    (0, X.useEffect)(m, h),
    o
  );
}
function im(e) {
  if (e !== null) {
    let t = (Array.isArray(e) ? e : [e])
      .filter((e) => typeof e == `string`)
      .map((e) =>
        e
          .replace(
            /\+/g,
            `
`,
          )
          .replace(
            `

`,
            `
+`,
          ).split(`
`),
      );
    return [t, t.reduce((e, t) => e.concat(...t), [])];
  }
  return [[], []];
}
function am(e, t, n) {
  return e
    .filter((e) => n || e.length === t.size)
    .some((e) => e.every((e) => t.has(e)));
}
function om(e, t) {
  return t.includes(e) ? `code` : `key`;
}
var sm = () => {
  let e = (0, Q.c)(29),
    { optionsStore: t, viewportStore: n } = Tp(),
    r,
    i,
    a;
  e[0] === t
    ? ((r = e[1]), (i = e[2]), (a = e[3]))
    : ((r = async (e) => {
        let { panZoom: n } = t.getState();
        return n ? n.scaleBy(1.2, e) : !1;
      }),
      (i = async (e) => {
        let { panZoom: n } = t.getState();
        return n ? n.scaleBy(0.8333333333333334, e) : !1;
      }),
      (a = async (e, n) => {
        let { panZoom: r } = t.getState();
        return r ? r.scaleTo(e, n) : !1;
      }),
      (e[0] = t),
      (e[1] = r),
      (e[2] = i),
      (e[3] = a));
  let o;
  e[4] === n
    ? (o = e[5])
    : ((o = () => n.getState().transform[2]), (e[4] = n), (e[5] = o));
  let s;
  e[6] !== t || e[7] !== n
    ? ((s = async (e, r) => {
        let { transform: i } = n.getState(),
          [a, o, s] = i,
          { panZoom: c } = t.getState();
        return c
          ? c.setViewport({ x: e.x ?? a, y: e.y ?? o, zoom: e.zoom ?? s }, r)
          : !1;
      }),
      (e[6] = t),
      (e[7] = n),
      (e[8] = s))
    : (s = e[8]);
  let c;
  e[9] === n
    ? (c = e[10])
    : ((c = () => {
        let [e, t, r] = n.getState().transform;
        return { x: e, y: t, zoom: r };
      }),
      (e[9] = n),
      (e[10] = c));
  let l;
  e[11] === t
    ? (l = e[12])
    : ((l = async (e, n, r) => t.getState().setCenter(e, n, r)),
      (e[11] = t),
      (e[12] = l));
  let u, d, f;
  e[13] !== t || e[14] !== n
    ? ((u = async (e, r) => {
        let { width: i, height: a } = n.getState(),
          { minZoom: o, maxZoom: s, panZoom: c } = t.getState(),
          l = Nu(e, i, a, o, s, r?.padding ?? `5%`);
        return c ? c.setViewport(l, r) : !1;
      }),
      (d = (e, r) => {
        let i = r === void 0 ? {} : r,
          { transform: a } = n.getState(),
          { snapGrid: o, snapToGrid: s, domNode: c } = t.getState();
        if (!c) return e;
        let { x: l, y: u } = c.getBoundingClientRect(),
          d = { x: e.x - l, y: e.y - u },
          f = i.snapGrid ?? o;
        return Ou(d, a, i.snapToGrid ?? s, f);
      }),
      (f = (e) => {
        let { transform: r } = n.getState(),
          { domNode: i } = t.getState();
        if (!i) return e;
        let { x: a, y: o } = i.getBoundingClientRect(),
          s = ku(e, r);
        return { x: s.x + a, y: s.y + o };
      }),
      (e[13] = t),
      (e[14] = n),
      (e[15] = u),
      (e[16] = d),
      (e[17] = f))
    : ((u = e[15]), (d = e[16]), (f = e[17]));
  let p;
  return (
    e[18] !== r ||
    e[19] !== i ||
    e[20] !== a ||
    e[21] !== o ||
    e[22] !== s ||
    e[23] !== c ||
    e[24] !== l ||
    e[25] !== u ||
    e[26] !== d ||
    e[27] !== f
      ? ((p = {
          zoomIn: r,
          zoomOut: i,
          zoomTo: a,
          getZoom: o,
          setViewport: s,
          getViewport: c,
          setCenter: l,
          fitBounds: u,
          screenToFlowPosition: d,
          flowToScreenPosition: f,
        }),
        (e[18] = r),
        (e[19] = i),
        (e[20] = a),
        (e[21] = o),
        (e[22] = s),
        (e[23] = c),
        (e[24] = l),
        (e[25] = u),
        (e[26] = d),
        (e[27] = f),
        (e[28] = p))
      : (p = e[28]),
    p
  );
};
function cm({ items: e = [], lookup: t }) {
  let n = [],
    r = new Map(e.map((e) => [e.id, e]));
  for (let [, r] of e.entries()) {
    let e = t.get(r.id),
      i = e?.internals?.userNode ?? e;
    (i !== void 0 && i !== r && n.push(ep({ ...r })),
      i === void 0 && n.push($f({ ...r })));
  }
  for (let [e] of t) r.get(e) === void 0 && n.push(Qf(e));
  return n;
}
var lm = Eu(`React Flow`, `https://reactflow.dev/`);
function um(e, t, n = {}) {
  return fd(e, t, { ...n, onError: n.onError ?? lm });
}
var dm = (e) => tu(e),
  fm = (e) => eu(e);
function pm(e) {
  return (0, X.forwardRef)(e);
}
var mm = typeof window < `u` ? X.useLayoutEffect : X.useEffect;
function hm(e) {
  let t = (0, Q.c)(7),
    n;
  t[0] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((n = BigInt(0)), (t[0] = n))
    : (n = t[0]);
  let [r, i] = (0, X.useState)(n),
    a;
  t[1] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((a = () => _m(() => i(gm))), (t[1] = a))
    : (a = t[1]);
  let [o] = (0, X.useState)(a),
    s;
  t[2] !== o || t[3] !== e
    ? ((s = () => {
        let t = o.get();
        t.length && (e(t), o.reset());
      }),
      (t[2] = o),
      (t[3] = e),
      (t[4] = s))
    : (s = t[4]);
  let c;
  return (
    t[5] === r ? (c = t[6]) : ((c = [r]), (t[5] = r), (t[6] = c)),
    mm(s, c),
    o
  );
}
function gm(e) {
  return e + BigInt(1);
}
function _m(e) {
  let t = [];
  return {
    get: () => t,
    reset: () => {
      t = [];
    },
    push: (n) => {
      (t.push(n), e());
    },
  };
}
var vm = (0, X.createContext)(null);
function ym(e) {
  let t = (0, Q.c)(12),
    { children: n } = e,
    { optionsStore: r, nodesStore: i, edgesStore: a } = Tp(),
    o;
  t[0] !== i || t[1] !== r
    ? ((o = (e) => {
        let { nodes: t, nodeLookup: n } = i.getState(),
          a = t === void 0 ? [] : t,
          {
            onNodesChange: o,
            fitViewQueued: s,
            onNodesChangeMiddlewareMap: c,
            setNodes: l,
            hasDefaultNodes: u,
          } = r.getState(),
          d = a;
        for (let t of e) d = typeof t == `function` ? t(d) : t;
        let f = cm({ items: d, lookup: n });
        for (let e of c.values()) f = e(f);
        (u && l(d),
          f.length > 0
            ? o?.(new sp(f))
            : s &&
              window.requestAnimationFrame(() => {
                let { fitViewQueued: e, setNodes: t } = r.getState(),
                  { nodes: n } = i.getState();
                e && t(n);
              }));
      }),
      (t[0] = i),
      (t[1] = r),
      (t[2] = o))
    : (o = t[2]);
  let s = hm(o),
    c;
  t[3] !== a || t[4] !== r
    ? ((c = (e) => {
        let { edges: t, edgeLookup: n } = a.getState(),
          i = t === void 0 ? [] : t,
          { setEdges: o, hasDefaultEdges: s, onEdgesChange: c } = r.getState(),
          l = i;
        for (let t of e) l = typeof t == `function` ? t(l) : t;
        if (s) o(l);
        else if (c) {
          let e = cm({ items: l, lookup: n });
          c?.(new cp(e));
        }
      }),
      (t[3] = a),
      (t[4] = r),
      (t[5] = c))
    : (c = t[5]);
  let l = hm(c),
    u;
  t[6] !== l || t[7] !== s
    ? ((u = { nodeQueue: s, edgeQueue: l }), (t[6] = l), (t[7] = s), (t[8] = u))
    : (u = t[8]);
  let d = u,
    f;
  return (
    t[9] !== n || t[10] !== d
      ? ((f = (0, Z.jsx)(vm.Provider, { value: d, children: n })),
        (t[9] = n),
        (t[10] = d),
        (t[11] = f))
      : (f = t[11]),
    f
  );
}
function bm() {
  let e = (0, X.useContext)(vm);
  if (!e) throw Error(`useBatchContext must be used within a BatchProvider`);
  return e;
}
var xm = (e) => !!e.panZoom;
function Sm() {
  let e = (0, Q.c)(79),
    t = sm(),
    { optionsStore: n, viewportStore: r, nodesStore: i, edgesStore: a } = Tp(),
    o = bm(),
    s = $(xm),
    c;
  e[0] === i
    ? (c = e[1])
    : ((c = (e) => i.getState().nodeLookup.get(e)), (e[0] = i), (e[1] = c));
  let l = c,
    u;
  e[2] === o
    ? (u = e[3])
    : ((u = (e) => {
        o.nodeQueue.push(e);
      }),
      (e[2] = o),
      (e[3] = u));
  let d = u,
    f;
  e[4] === o
    ? (f = e[5])
    : ((f = (e) => {
        o.edgeQueue.push(e);
      }),
      (e[4] = o),
      (e[5] = f));
  let p = f,
    m;
  e[6] !== i || e[7] !== n
    ? ((m = (e) => {
        let { nodeLookup: t } = i.getState(),
          { nodeOrigin: r } = n.getState(),
          a = dm(e) ? e : t.get(e.id),
          o = a.parentId
            ? Ru(a.position, a.measured, a.parentId, t, r)
            : a.position;
        return yu(
          {
            ...a,
            position: o,
            width: a.measured?.width ?? a.width,
            height: a.measured?.height ?? a.height,
          },
          a.parentId ? void 0 : r,
        );
      }),
      (e[6] = i),
      (e[7] = n),
      (e[8] = m))
    : (m = e[8]);
  let h = m,
    g;
  e[9] === d
    ? (g = e[10])
    : ((g = (e, t, n) => {
        let r = n === void 0 ? { replace: !1 } : n;
        d((n) =>
          n.map((n) => {
            if (n.id === e) {
              let e = typeof t == `function` ? t(n) : t;
              return r.replace && dm(e) ? e : { ...n, ...e };
            }
            return n;
          }),
        );
      }),
      (e[9] = d),
      (e[10] = g));
  let _ = g,
    v;
  e[11] === p
    ? (v = e[12])
    : ((v = (e, t, n) => {
        let r = n === void 0 ? { replace: !1 } : n;
        p((n) =>
          n.map((n) => {
            if (n.id === e) {
              let e = typeof t == `function` ? t(n) : t;
              return r.replace && fm(e) ? e : { ...n, ...e };
            }
            return n;
          }),
        );
      }),
      (e[11] = p),
      (e[12] = v));
  let y = v,
    b;
  e[13] === i
    ? (b = e[14])
    : ((b = () => i.getState().nodes.map(km)), (e[13] = i), (e[14] = b));
  let x;
  e[15] === l
    ? (x = e[16])
    : ((x = (e) => l(e)?.internals.userNode), (e[15] = l), (e[16] = x));
  let S, C;
  e[17] === a
    ? ((S = e[18]), (C = e[19]))
    : ((S = () => {
        let { edges: e } = a.getState();
        return (e === void 0 ? [] : e).map(Om);
      }),
      (C = (e) => a.getState().edgeLookup.get(e)),
      (e[17] = a),
      (e[18] = S),
      (e[19] = C));
  let w, T;
  e[20] === o
    ? ((w = e[21]), (T = e[22]))
    : ((w = (e) => {
        let t = Array.isArray(e) ? e : [e];
        o.nodeQueue.push((e) => [...e, ...t]);
      }),
      (T = (e) => {
        let t = Array.isArray(e) ? e : [e];
        o.edgeQueue.push((e) => [...e, ...t]);
      }),
      (e[20] = o),
      (e[21] = w),
      (e[22] = T));
  let E;
  e[23] !== a || e[24] !== i || e[25] !== r
    ? ((E = () => {
        let { nodes: e } = i.getState(),
          t = e === void 0 ? [] : e,
          { edges: n } = a.getState(),
          o = n === void 0 ? [] : n,
          { transform: s } = r.getState(),
          [c, l, u] = s;
        return {
          nodes: t.map(Dm),
          edges: o.map(Em),
          viewport: { x: c, y: l, zoom: u },
        };
      }),
      (e[23] = a),
      (e[24] = i),
      (e[25] = r),
      (e[26] = E))
    : (E = e[26]);
  let D;
  e[27] !== a || e[28] !== i || e[29] !== n
    ? ((D = async (e) => {
        let { nodes: t, edges: r } = e,
          o = t === void 0 ? [] : t,
          s = r === void 0 ? [] : r,
          { nodes: c } = i.getState(),
          { edges: l } = a.getState(),
          {
            onNodesDelete: u,
            onEdgesDelete: d,
            emitNodeChanges: f,
            emitEdgeChanges: p,
            onDelete: m,
            onBeforeDelete: h,
          } = n.getState(),
          { nodes: g, edges: _ } = await uu({
            nodesToRemove: o,
            edgesToRemove: s,
            nodes: c,
            edges: l,
            onBeforeDelete: h,
          }),
          v = _.length > 0,
          y = g.length > 0;
        if (v) {
          let e = _.map(Tm);
          (d?.(_), p(e));
        }
        if (y) {
          let e = g.map(wm);
          (u?.(g), f(e));
        }
        return (
          (y || v) && m?.({ nodes: g, edges: _ }),
          { deletedNodes: g, deletedEdges: _ }
        );
      }),
      (e[27] = a),
      (e[28] = i),
      (e[29] = n),
      (e[30] = D))
    : (D = e[30]);
  let O;
  e[31] !== h || e[32] !== i || e[33] !== n
    ? ((O = (e, t, r) => {
        let a = t === void 0 || t,
          o = wu(e),
          s = o ? e : h(e),
          c = r !== void 0;
        if (!s) return [];
        let { nodeOrigin: l } = n.getState();
        return (r || i.getState().nodes).filter((t) => {
          let n = i.getState().nodeLookup.get(t.id);
          if (n && !o && (t.id === e.id || !n.internals.positionAbsolute))
            return !1;
          let r = yu(c ? t : n, l),
            u = Cu(r, s);
          return (
            (a && u > 0) || u >= r.width * r.height || u >= s.width * s.height
          );
        });
      }),
      (e[31] = h),
      (e[32] = i),
      (e[33] = n),
      (e[34] = O))
    : (O = e[34]);
  let k;
  e[35] === h
    ? (k = e[36])
    : ((k = (e, t, n) => {
        let r = n === void 0 || n,
          i = wu(e) ? e : h(e);
        if (!i) return !1;
        let a = Cu(i, t);
        return (
          (r && a > 0) || a >= t.width * t.height || a >= i.width * i.height
        );
      }),
      (e[35] = h),
      (e[36] = k));
  let A;
  e[37] === _
    ? (A = e[38])
    : ((A = (e, t, n) => {
        let r = n === void 0 ? { replace: !1 } : n;
        _(
          e,
          (e) => {
            let n = typeof t == `function` ? t(e) : t;
            return r.replace
              ? { ...e, data: n }
              : { ...e, data: { ...e.data, ...n } };
          },
          r,
        );
      }),
      (e[37] = _),
      (e[38] = A));
  let j;
  e[39] !== i || e[40] !== n || e[41] !== _
    ? ((j = (e, t) => {
        Jd(e, i.getState().nodeLookup, t, n.getState().nodeOrigin, (e) => {
          let { nodeId: t, parentId: n, x: r, y: i } = e;
          _(t, { parentId: n ?? void 0, position: { x: r, y: i } });
        });
      }),
      (e[39] = i),
      (e[40] = n),
      (e[41] = _),
      (e[42] = j))
    : (j = e[42]);
  let M;
  e[43] === y
    ? (M = e[44])
    : ((M = (e, t, n) => {
        let r = n === void 0 ? { replace: !1 } : n;
        y(
          e,
          (e) => {
            let n = typeof t == `function` ? t(e) : t;
            return r.replace
              ? { ...e, data: n }
              : { ...e, data: { ...e.data, ...n } };
          },
          r,
        );
      }),
      (e[43] = y),
      (e[44] = M));
  let N;
  e[45] !== i || e[46] !== n
    ? ((N = (e) => {
        let { nodeLookup: t } = i.getState(),
          { nodeOrigin: r } = n.getState();
        return iu(e, { nodeLookup: t, nodeOrigin: r });
      }),
      (e[45] = i),
      (e[46] = n),
      (e[47] = N))
    : (N = e[47]);
  let P;
  e[48] === a
    ? (P = e[49])
    : ((P = (e) => {
        let { type: t, handleId: n, nodeId: r } = e;
        return Uu(a.getState().connectionLookup, {
          nodeId: r,
          type: t,
          handleId: n,
        });
      }),
      (e[48] = a),
      (e[49] = P));
  let F;
  e[50] !== o || e[51] !== n
    ? ((F = async (e) => {
        let t = n.getState().fitViewResolver ?? Bu();
        return (
          n.setState({
            fitViewQueued: !0,
            fitViewOptions: e,
            fitViewResolver: t,
          }),
          o.nodeQueue.push(Cm),
          t.promise
        );
      }),
      (e[50] = o),
      (e[51] = n),
      (e[52] = F))
    : (F = e[52]);
  let I;
  e[53] !== l ||
  e[54] !== p ||
  e[55] !== d ||
  e[56] !== w ||
  e[57] !== T ||
  e[58] !== E ||
  e[59] !== D ||
  e[60] !== O ||
  e[61] !== k ||
  e[62] !== A ||
  e[63] !== j ||
  e[64] !== M ||
  e[65] !== N ||
  e[66] !== P ||
  e[67] !== F ||
  e[68] !== b ||
  e[69] !== x ||
  e[70] !== S ||
  e[71] !== C ||
  e[72] !== y ||
  e[73] !== _
    ? ((I = {
        getNodes: b,
        getNode: x,
        getInternalNode: l,
        getEdges: S,
        getEdge: C,
        setNodes: d,
        setEdges: p,
        addNodes: w,
        addEdges: T,
        toObject: E,
        deleteElements: D,
        getIntersectingNodes: O,
        isNodeIntersecting: k,
        updateNode: _,
        updateNodeData: A,
        changeParent: j,
        updateEdge: y,
        updateEdgeData: M,
        getNodesBounds: N,
        getNodeConnections: P,
        fitView: F,
      }),
      (e[53] = l),
      (e[54] = p),
      (e[55] = d),
      (e[56] = w),
      (e[57] = T),
      (e[58] = E),
      (e[59] = D),
      (e[60] = O),
      (e[61] = k),
      (e[62] = A),
      (e[63] = j),
      (e[64] = M),
      (e[65] = N),
      (e[66] = P),
      (e[67] = F),
      (e[68] = b),
      (e[69] = x),
      (e[70] = S),
      (e[71] = C),
      (e[72] = y),
      (e[73] = _),
      (e[74] = I))
    : (I = e[74]);
  let L = I,
    R;
  return (
    e[75] !== L || e[76] !== t || e[77] !== s
      ? ((R = { ...L, ...t, viewportInitialized: s }),
        (e[75] = L),
        (e[76] = t),
        (e[77] = s),
        (e[78] = R))
      : (R = e[78]),
    R
  );
}
function Cm(e) {
  return [...e];
}
function wm(e) {
  return Qf(e.id);
}
function Tm(e) {
  return Qf(e.id);
}
function Em(e) {
  return { ...e };
}
function Dm(e) {
  return { ...e };
}
function Om(e) {
  return { ...e };
}
function km(e) {
  return { ...e };
}
var Am = (e) => e.selected,
  jm = typeof window < `u` ? window : void 0;
function Mm(e) {
  let t = (0, Q.c)(15),
    { deleteKeyCode: n, multiSelectionKeyCode: r } = e,
    { optionsStore: i, nodesStore: a, edgesStore: o } = Tp(),
    { deleteElements: s } = Sm(),
    c;
  t[0] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((c = { actInsideInputWithModifier: !1 }), (t[0] = c))
    : (c = t[0]);
  let l = rm(n, c),
    u;
  t[1] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((u = { target: jm }), (t[1] = u))
    : (u = t[1]);
  let d = rm(r, u),
    f;
  t[2] !== s || t[3] !== l || t[4] !== o || t[5] !== a || t[6] !== i
    ? ((f = () => {
        if (l) {
          let { edges: e } = o.getState(),
            { nodes: t } = a.getState();
          (s({ nodes: t.filter(Am), edges: e.filter(Am) }),
            i.getState().nodesSelectionActive &&
              i.setState({ nodesSelectionActive: !1 }));
        }
      }),
      (t[2] = s),
      (t[3] = l),
      (t[4] = o),
      (t[5] = a),
      (t[6] = i),
      (t[7] = f))
    : (f = t[7]);
  let p;
  (t[8] === l ? (p = t[9]) : ((p = [l]), (t[8] = l), (t[9] = p)),
    (0, X.useEffect)(f, p));
  let m;
  t[10] !== d || t[11] !== i
    ? ((m = () => {
        i.setState({ multiSelectionActive: d });
      }),
      (t[10] = d),
      (t[11] = i),
      (t[12] = m))
    : (m = t[12]);
  let h;
  (t[13] === d ? (h = t[14]) : ((h = [d]), (t[13] = d), (t[14] = h)),
    (0, X.useEffect)(m, h));
}
function Nm(e) {
  let t = (0, Q.c)(5),
    { optionsStore: n, viewportStore: r } = Tp(),
    i;
  t[0] !== e.current || t[1] !== n || t[2] !== r
    ? ((i = () => {
        let t = () => {
          if (!e.current || !(e.current.checkVisibility?.() ?? !0)) return !1;
          let t = Zu(e.current);
          ((t.height === 0 || t.width === 0) &&
            n.getState().onError?.(`004`, Hl.error004()),
            r.setState({ width: t.width || 500, height: t.height || 500 }));
        };
        if (e.current) {
          (t(), window.addEventListener(`resize`, t));
          let n = new ResizeObserver(() => t());
          return (
            n.observe(e.current),
            () => {
              (window.removeEventListener(`resize`, t), n.disconnect());
            }
          );
        }
      }),
      (t[0] = e.current),
      (t[1] = n),
      (t[2] = r),
      (t[3] = i))
    : (i = t[3]);
  let a;
  (t[4] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((a = []), (t[4] = a))
    : (a = t[4]),
    (0, X.useEffect)(i, a));
}
var Pm = {
  position: `absolute`,
  width: `100%`,
  height: `100%`,
  top: 0,
  left: 0,
};
function Fm(e) {
  let t = (0, Q.c)(35),
    {
      onPaneContextMenu: n,
      zoomOnScroll: r,
      zoomOnPinch: i,
      panOnScroll: a,
      panActivationKeyPressed: o,
      panOnScrollSpeed: s,
      panOnScrollMode: c,
      zoomOnDoubleClick: l,
      panOnDrag: u,
      defaultViewport: d,
      translateExtent: f,
      minZoom: p,
      maxZoom: m,
      zoomActivationKeyCode: h,
      preventScrolling: g,
      children: _,
      noWheelClassName: v,
      noPanClassName: y,
      onViewportChange: b,
      isControlledViewport: x,
      paneDragThreshold: S,
    } = e,
    C = r === void 0 || r,
    w = i === void 0 || i,
    T = a !== void 0 && a,
    E = s === void 0 ? 0.5 : s,
    D = c === void 0 ? ql.Free : c,
    O = l === void 0 || l,
    k = u === void 0 || u,
    A = g === void 0 || g,
    { optionsStore: j, viewportStore: M } = Tp(),
    N = $(Lm),
    P = Dp(Im),
    F = rm(h),
    I = (0, X.useRef)(null),
    L = (0, X.useRef)(),
    R;
  t[0] !== d || t[1] !== m || t[2] !== p || t[3] !== f
    ? ((R = () => ({
        minZoom: p,
        maxZoom: m,
        translateExtent: f,
        defaultViewport: d,
      })),
      (t[0] = d),
      (t[1] = m),
      (t[2] = p),
      (t[3] = f),
      (t[4] = R))
    : (R = t[4]);
  let [z] = (0, X.useState)(R);
  Nm(I);
  let B;
  t[5] !== x || t[6] !== b || t[7] !== M
    ? ((B = (e) => {
        (b?.({ x: e[0], y: e[1], zoom: e[2] }),
          x || M.setState({ transform: e }));
      }),
      (t[5] = x),
      (t[6] = b),
      (t[7] = M),
      (t[8] = B))
    : (B = t[8]);
  let V = B,
    H,
    U;
  (t[9] !== j || t[10] !== z || t[11] !== M
    ? ((H = () => {
        if (I.current) {
          L.current = jf({
            domNode: I.current,
            minZoom: z.minZoom,
            maxZoom: z.maxZoom,
            translateExtent: z.translateExtent,
            viewport: z.defaultViewport,
            onDraggingChange: (e) =>
              M.setState((t) =>
                t.paneDragging === e ? t : { paneDragging: e },
              ),
            onPanZoomStart: (e, t) => {
              let { onViewportChangeStart: n, onMoveStart: r } = j.getState();
              (r?.(e, t), n?.(t));
            },
            onPanZoom: (e, t) => {
              let { onViewportChange: n, onMove: r } = j.getState();
              (r?.(e, t), n?.(t));
            },
            onPanZoomEnd: (e, t) => {
              let { onViewportChangeEnd: n, onMoveEnd: r } = j.getState();
              (r?.(e, t), n?.(t));
            },
          });
          let { x: e, y: t, zoom: n } = L.current.getViewport();
          return (
            j.setState({
              panZoom: L.current,
              domNode: I.current.closest(`.react-flow`),
            }),
            M.setState({ transform: [e, t, n] }),
            () => {
              L.current?.destroy();
            }
          );
        }
      }),
      (U = [z, j, M]),
      (t[9] = j),
      (t[10] = z),
      (t[11] = M),
      (t[12] = H),
      (t[13] = U))
    : ((H = t[12]), (U = t[13])),
    (0, X.useEffect)(H, U));
  let W, G;
  (t[14] !== P ||
  t[15] !== y ||
  t[16] !== v ||
  t[17] !== n ||
  t[18] !== V ||
  t[19] !== o ||
  t[20] !== k ||
  t[21] !== T ||
  t[22] !== D ||
  t[23] !== E ||
  t[24] !== S ||
  t[25] !== A ||
  t[26] !== N ||
  t[27] !== F ||
  t[28] !== O ||
  t[29] !== w ||
  t[30] !== C
    ? ((W = () => {
        L.current?.update({
          onPaneContextMenu: n,
          zoomOnScroll: C,
          zoomOnPinch: w,
          panOnScroll: T,
          panActivationKeyPressed: o,
          panOnScrollSpeed: E,
          panOnScrollMode: D,
          zoomOnDoubleClick: O,
          panOnDrag: k,
          zoomActivationKeyPressed: F,
          preventScrolling: A,
          noPanClassName: y,
          userSelectionActive: N,
          noWheelClassName: v,
          lib: `react`,
          onTransformChange: V,
          connectionInProgress: P,
          paneDragThreshold: S,
        });
      }),
      (G = [n, C, w, T, o, E, D, O, k, F, A, y, N, v, V, P, S]),
      (t[14] = P),
      (t[15] = y),
      (t[16] = v),
      (t[17] = n),
      (t[18] = V),
      (t[19] = o),
      (t[20] = k),
      (t[21] = T),
      (t[22] = D),
      (t[23] = E),
      (t[24] = S),
      (t[25] = A),
      (t[26] = N),
      (t[27] = F),
      (t[28] = O),
      (t[29] = w),
      (t[30] = C),
      (t[31] = W),
      (t[32] = G))
    : ((W = t[31]), (G = t[32])),
    (0, X.useEffect)(W, G));
  let K;
  return (
    t[33] === _
      ? (K = t[34])
      : ((K = (0, Z.jsx)(`div`, {
          className: `react-flow__renderer`,
          ref: I,
          style: Pm,
          children: _,
        })),
        (t[33] = _),
        (t[34] = K)),
    K
  );
}
function Im(e) {
  return e.connection.inProgress;
}
function Lm(e) {
  return e.userSelectionActive;
}
function Rm() {
  let e = (0, Q.c)(4),
    t = $(Bm),
    n = Ap(Sp(zm));
  if (!(t && n)) return null;
  let r = `translate(${n.x}px, ${n.y}px)`,
    i;
  return (
    e[0] !== r || e[1] !== n.height || e[2] !== n.width
      ? ((i = (0, Z.jsx)(`div`, {
          className: `react-flow__selection react-flow__container`,
          style: { width: n.width, height: n.height, transform: r },
        })),
        (e[0] = r),
        (e[1] = n.height),
        (e[2] = n.width),
        (e[3] = i))
      : (i = e[3]),
    i
  );
}
function zm(e) {
  return e.userSelectionRect;
}
function Bm(e) {
  return e.userSelectionActive;
}
var Vm = (e, t, n) => {
  e.target === n.current && t?.(e);
};
function Hm(e) {
  let t = (0, Q.c)(79),
    {
      isSelecting: n,
      selectionKeyPressed: r,
      selectionMode: i,
      panOnDrag: a,
      autoPanOnSelection: o,
      paneDragThreshold: s,
      selectionOnDrag: c,
      onSelectionStart: l,
      onSelectionEnd: u,
      onPaneClick: d,
      onPaneContextMenu: f,
      onPaneScroll: p,
      onPaneMouseEnter: m,
      onPaneMouseMove: h,
      onPaneMouseLeave: g,
      children: _,
    } = e,
    v = i === void 0 ? Jl.Full : i,
    y = (0, X.useRef)(0),
    {
      optionsStore: b,
      viewportStore: x,
      connectionStore: S,
      nodesStore: C,
      edgesStore: w,
      selectionStore: T,
    } = Tp(),
    E = $(Ym),
    D = $(Jm),
    O = $(qm),
    k = $(Km),
    A = Ep(Gm),
    j = D && (n || E),
    M = (0, X.useRef)(null),
    N = (0, X.useRef)(),
    P;
  t[0] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((P = new Set()), (t[0] = P))
    : (P = t[0]);
  let F = (0, X.useRef)(P),
    I;
  t[1] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((I = new Set()), (t[1] = I))
    : (I = t[1]);
  let L = (0, X.useRef)(I),
    R = (0, X.useRef)(!1),
    z = (0, X.useRef)(!1),
    B;
  t[2] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((B = { x: 0, y: 0 }), (t[2] = B))
    : (B = t[2]);
  let V = (0, X.useRef)(B),
    H = (0, X.useRef)(!1),
    U;
  t[3] !== S || t[4] !== d || t[5] !== b
    ? ((U = (e) => {
        if (z.current || R.current || S.getState().connection.inProgress) {
          ((z.current = !1), (R.current = !1));
          return;
        }
        let {
            nodesSelectionActive: t,
            onClickConnectEnd: n,
            resetSelectedElements: r,
          } = b.getState(),
          { connectionClickStartHandle: i, connection: a } = S.getState();
        if (i) {
          let t = structuredClone(a);
          (delete t.inProgress,
            (t.toPosition = t.toHandle ? t.toHandle.position : null),
            n?.(e.nativeEvent, t),
            b.getState().updateConnectionClickStart(null));
        }
        (d?.(e), r(), t && b.setState({ nodesSelectionActive: !1 }));
      }),
      (t[3] = S),
      (t[4] = d),
      (t[5] = b),
      (t[6] = U))
    : (U = t[6]);
  let W = U,
    G;
  t[7] !== f || t[8] !== a
    ? ((G = (e) => {
        Array.isArray(a) && a?.includes(2) ? e.preventDefault() : f?.(e);
      }),
      (t[7] = f),
      (t[8] = a),
      (t[9] = G))
    : (G = t[9]);
  let K = G,
    q;
  t[10] === p
    ? (q = t[11])
    : ((q = p ? (e) => p(e) : void 0), (t[10] = p), (t[11] = q));
  let J = q,
    ee;
  t[12] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((ee = (e) => {
        z.current &&= (e.stopPropagation(), !1);
      }),
      (t[12] = ee))
    : (ee = t[12]);
  let te = ee,
    ne;
  t[13] !== n ||
  t[14] !== b ||
  t[15] !== a ||
  t[16] !== r ||
  t[17] !== c ||
  t[18] !== T ||
  t[19] !== x
    ? ((ne = (e) => {
        if (e.pointerType === `touch` && a !== !1 && !r) return;
        let { domNode: t } = b.getState(),
          { transform: i } = x.getState();
        if (((N.current = t?.getBoundingClientRect()), !N.current)) return;
        let o = e.target === M.current;
        if (
          (!o && e.target.closest(`.nokey`)) ||
          !n ||
          !((c && o) || r) ||
          e.button !== 0 ||
          !e.isPrimary
        )
          return;
        (e.target?.setPointerCapture?.(e.pointerId), (z.current = !1));
        let { x: s, y: l } = td(e.nativeEvent, N.current),
          u = Ou({ x: s, y: l }, i);
        (T.setState({
          userSelectionRect: {
            width: 0,
            height: 0,
            startX: u.x,
            startY: u.y,
            x: s,
            y: l,
          },
        }),
          o || (e.stopPropagation(), e.preventDefault()));
      }),
      (t[13] = n),
      (t[14] = b),
      (t[15] = a),
      (t[16] = r),
      (t[17] = c),
      (t[18] = T),
      (t[19] = x),
      (t[20] = ne))
    : (ne = t[20]);
  let re = ne,
    ie;
  t[21] !== w ||
  t[22] !== C ||
  t[23] !== b ||
  t[24] !== v ||
  t[25] !== T ||
  t[26] !== x
    ? ((ie = function (e, t) {
        let { userSelectionRect: n } = T.getState();
        if (!n) return;
        let { transform: r } = x.getState(),
          { nodeLookup: i } = C.getState(),
          { edgeLookup: a, connectionLookup: o } = w.getState(),
          {
            emitNodeChanges: s,
            emitEdgeChanges: c,
            defaultEdgeOptions: l,
          } = b.getState(),
          u = { x: n.startX, y: n.startY },
          { x: d, y: f } = ku(u, r),
          p = {
            startX: u.x,
            startY: u.y,
            x: e < d ? e : d,
            y: t < f ? t : f,
            width: Math.abs(e - d),
            height: Math.abs(t - f),
          },
          m = F.current,
          h = L.current;
        ((F.current = new Set(ou(i, p, r, v === Jl.Partial, !0).map(Wm))),
          (L.current = new Set()));
        let g = l?.selectable ?? !0;
        for (let e of F.current) {
          let t = o.get(e);
          if (t)
            for (let { edgeId: e } of t.values()) {
              let t = a.get(e);
              t && (t.selectable ?? g) && L.current.add(e);
            }
        }
        (zu(m, F.current) || s(lp(i, F.current)),
          zu(h, L.current) || c(lp(a, L.current)),
          T.setState({ userSelectionRect: p }),
          b.setState(Um));
      }),
      (t[21] = w),
      (t[22] = C),
      (t[23] = b),
      (t[24] = v),
      (t[25] = T),
      (t[26] = x),
      (t[27] = ie))
    : (ie = t[27]);
  let ae = ie,
    Y;
  t[28] !== o || t[29] !== k || t[30] !== ae || t[31] !== O
    ? ((Y = () => {
        if (!o || !N.current) return;
        let [e, t] = hu(V.current, N.current, k);
        O({ x: e, y: t }).then((e) => {
          if (!z.current || !e) {
            y.current = requestAnimationFrame(Y);
            return;
          }
          let { x: t, y: n } = V.current;
          (ae(t, n), (y.current = requestAnimationFrame(Y)));
        });
      }),
      (t[28] = o),
      (t[29] = k),
      (t[30] = ae),
      (t[31] = O),
      (t[32] = Y))
    : (Y = t[32]);
  let oe;
  t[33] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((oe = () => {
        (cancelAnimationFrame(y.current), (y.current = 0), (H.current = !1));
      }),
      (t[33] = oe))
    : (oe = t[33]);
  let se = oe,
    ce,
    le;
  (t[34] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((ce = () => () => se()), (le = []), (t[34] = ce), (t[35] = le))
    : ((ce = t[34]), (le = t[35])),
    (0, X.useEffect)(ce, le));
  let ue;
  t[36] !== Y ||
  t[37] !== ae ||
  t[38] !== l ||
  t[39] !== b ||
  t[40] !== s ||
  t[41] !== r ||
  t[42] !== T ||
  t[43] !== x
    ? ((ue = (e) => {
        let { userSelectionRect: t } = T.getState(),
          { transform: n } = x.getState(),
          { resetSelectedElements: i } = b.getState();
        if (!N.current || !t) return;
        let { x: a, y: o } = td(e.nativeEvent, N.current);
        V.current = { x: a, y: o };
        let c = ku({ x: t.startX, y: t.startY }, n);
        if (!z.current) {
          let t = r ? 0 : s;
          if (Math.hypot(a - c.x, o - c.y) <= t) return;
          (i(), l?.(e));
        }
        ((z.current = !0), (H.current ||= (Y(), !0)), ae(a, o));
      }),
      (t[36] = Y),
      (t[37] = ae),
      (t[38] = l),
      (t[39] = b),
      (t[40] = s),
      (t[41] = r),
      (t[42] = T),
      (t[43] = x),
      (t[44] = ue))
    : (ue = t[44]);
  let de = ue,
    fe;
  t[45] !== S ||
  t[46] !== j ||
  t[47] !== W ||
  t[48] !== u ||
  t[49] !== b ||
  t[50] !== T ||
  t[51] !== E
    ? ((fe = (e) => {
        if (!j)
          e.target === M.current &&
            S.getState().connection.inProgress &&
            (R.current = !0);
        else if (e.button === 0) {
          if (
            (e.target?.releasePointerCapture?.(e.pointerId),
            !E &&
              e.target === M.current &&
              T.getState().userSelectionRect &&
              W?.(e),
            b.setState({ userSelectionActive: !1 }),
            T.setState({ userSelectionRect: null }),
            z.current)
          ) {
            u?.(e);
            let t = F.current.size > 0;
            b.getState().nodesSelectionActive !== t &&
              b.setState({ nodesSelectionActive: t });
          }
          se();
        }
      }),
      (t[45] = S),
      (t[46] = j),
      (t[47] = W),
      (t[48] = u),
      (t[49] = b),
      (t[50] = T),
      (t[51] = E),
      (t[52] = fe))
    : (fe = t[52]);
  let pe = fe,
    me;
  t[53] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((me = (e) => {
        (e.target?.releasePointerCapture?.(e.pointerId), se());
      }),
      (t[53] = me))
    : (me = t[53]);
  let he = me,
    ge;
  t[54] !== A || t[55] !== n || t[56] !== a
    ? ((ge = cr([
        `react-flow__pane`,
        {
          draggable: a === !0 || (Array.isArray(a) && a.includes(0)),
          dragging: A,
          selection: n,
        },
      ])),
      (t[54] = A),
      (t[55] = n),
      (t[56] = a),
      (t[57] = ge))
    : (ge = t[57]);
  let _e;
  t[58] !== j || t[59] !== W
    ? ((_e = j ? void 0 : (e) => Vm(e, W, M)),
      (t[58] = j),
      (t[59] = W),
      (t[60] = _e))
    : (_e = t[60]);
  let ve;
  t[61] === K
    ? (ve = t[62])
    : ((ve = (e) => Vm(e, K, M)), (t[61] = K), (t[62] = ve));
  let ye;
  t[63] === J
    ? (ye = t[64])
    : ((ye = (e) => Vm(e, J, M)), (t[63] = J), (t[64] = ye));
  let be = j ? void 0 : m,
    xe = j ? de : h,
    Se = j ? he : void 0,
    Ce = j ? re : void 0,
    we = j ? te : void 0,
    Te;
  t[65] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((Te = (0, Z.jsx)(Rm, {})), (t[65] = Te))
    : (Te = t[65]);
  let Ee;
  return (
    t[66] !== _ ||
    t[67] !== g ||
    t[68] !== pe ||
    t[69] !== ge ||
    t[70] !== _e ||
    t[71] !== ve ||
    t[72] !== ye ||
    t[73] !== be ||
    t[74] !== xe ||
    t[75] !== Se ||
    t[76] !== Ce ||
    t[77] !== we
      ? ((Ee = (0, Z.jsxs)(`div`, {
          className: ge,
          onClick: _e,
          onContextMenu: ve,
          onWheel: ye,
          onPointerEnter: be,
          onPointerMove: xe,
          onPointerUp: pe,
          onPointerCancel: Se,
          onPointerDownCapture: Ce,
          onClickCapture: we,
          onPointerLeave: g,
          ref: M,
          style: Pm,
          children: [_, Te],
        })),
        (t[66] = _),
        (t[67] = g),
        (t[68] = pe),
        (t[69] = ge),
        (t[70] = _e),
        (t[71] = ve),
        (t[72] = ye),
        (t[73] = be),
        (t[74] = xe),
        (t[75] = Se),
        (t[76] = Ce),
        (t[77] = we),
        (t[78] = Ee))
      : (Ee = t[78]),
    Ee
  );
}
function Um(e) {
  return e.userSelectionActive && !e.nodesSelectionActive
    ? e
    : { userSelectionActive: !0, nodesSelectionActive: !1 };
}
function Wm(e) {
  return e.id;
}
function Gm(e) {
  return e.paneDragging;
}
function Km(e) {
  return e.autoPanSpeed;
}
function qm(e) {
  return e.panBy;
}
function Jm(e) {
  return e.elementsSelectable;
}
function Ym(e) {
  return e.userSelectionActive;
}
function Xm({
  id: e,
  optionsStore: t,
  nodesStore: n,
  unselect: r = !1,
  nodeRef: i,
}) {
  let {
      addSelectedNodes: a,
      unselectNodesAndEdges: o,
      multiSelectionActive: s,
      onError: c,
      nodesSelectionActive: l,
    } = t.getState(),
    { nodeLookup: u } = n.getState(),
    d = u.get(e);
  d
    ? (l && t.setState({ nodesSelectionActive: !1 }),
      d.selected
        ? (r || (d.selected && s)) &&
          (o({ nodes: [d], edges: [] }),
          requestAnimationFrame(() => i?.current?.blur()))
        : a([e]))
    : c?.(`012`, Hl.error012(e));
}
function Zm(e) {
  let t = (0, Q.c)(16),
    {
      nodeRef: n,
      disabled: r,
      noDragClassName: i,
      handleSelector: a,
      nodeId: o,
      isSelectable: s,
    } = e,
    c = r !== void 0 && r,
    { optionsStore: l, viewportStore: u, nodesStore: d, edgesStore: f } = Tp(),
    [p, m] = (0, X.useState)(!1),
    h = (0, X.useRef)(),
    g,
    _;
  (t[0] !== c ||
  t[1] !== f ||
  t[2] !== n ||
  t[3] !== d ||
  t[4] !== l ||
  t[5] !== u
    ? ((g = () => {
        if (!c)
          return (
            (h.current = ef({
              getStoreItems: () => {
                let { nodes: e, nodeLookup: t } = d.getState(),
                  { edges: n } = f.getState(),
                  { transform: r } = u.getState();
                return {
                  ...l.getState(),
                  nodes: e,
                  nodeLookup: t,
                  edges: n,
                  transform: r,
                };
              },
              onNodeMouseDown: (e) => {
                Xm({ id: e, optionsStore: l, nodesStore: d, nodeRef: n });
              },
              onDragStart: () => {
                m(!0);
              },
              onDragStop: () => {
                m(!1);
              },
            })),
            () => {
              (h.current?.destroy(), (h.current = void 0));
            }
          );
      }),
      (_ = [c, l, u, d, f, n]),
      (t[0] = c),
      (t[1] = f),
      (t[2] = n),
      (t[3] = d),
      (t[4] = l),
      (t[5] = u),
      (t[6] = g),
      (t[7] = _))
    : ((g = t[6]), (_ = t[7])),
    (0, X.useEffect)(g, _));
  let v, y;
  return (
    t[8] !== c ||
    t[9] !== a ||
    t[10] !== s ||
    t[11] !== i ||
    t[12] !== o ||
    t[13] !== n
      ? ((v = () => {
          !c &&
            n.current &&
            h.current &&
            h.current.update({
              noDragClassName: i,
              handleSelector: a,
              domNode: n.current,
              isSelectable: s,
              nodeId: o,
            });
        }),
        (y = [i, a, c, s, n, o]),
        (t[8] = c),
        (t[9] = a),
        (t[10] = s),
        (t[11] = i),
        (t[12] = o),
        (t[13] = n),
        (t[14] = v),
        (t[15] = y))
      : ((v = t[14]), (y = t[15])),
    (0, X.useEffect)(v, y),
    p
  );
}
var Qm = (e) => (t) =>
  t.selected && (t.draggable || (e && t.draggable === void 0));
function $m() {
  let e = (0, Q.c)(3),
    { optionsStore: t, nodesStore: n } = Tp(),
    r;
  return (
    e[0] !== n || e[1] !== t
      ? ((r = (e) => {
          let {
              nodeExtent: r,
              snapToGrid: i,
              snapGrid: a,
              nodesDraggable: o,
              onError: s,
              updateNodePositions: c,
              nodeOrigin: l,
            } = t.getState(),
            { nodeLookup: u } = n.getState(),
            d = new Map(),
            f = Qm(o),
            p = i ? a[0] : 5,
            m = i ? a[1] : 5,
            h = e.direction.x * p * e.factor,
            g = e.direction.y * m * e.factor;
          for (let [, e] of u) {
            if (!f(e)) continue;
            let t = {
              x: e.internals.positionAbsolute.x + h,
              y: e.internals.positionAbsolute.y + g,
            };
            i && (t = Du(t, a));
            let { position: n, positionAbsolute: o } = lu({
              nodeId: e.id,
              nextPosition: t,
              nodeLookup: u,
              nodeExtent: r,
              nodeOrigin: l,
              onError: s,
            });
            ((e.position = n),
              (e.internals.positionAbsolute = o),
              d.set(e.id, e));
          }
          c(d);
        }),
        (e[0] = n),
        (e[1] = t),
        (e[2] = r))
      : (r = e[2]),
    r
  );
}
var eh = (0, X.createContext)(null),
  th = eh.Provider;
eh.Consumer;
var nh = () => (0, X.useContext)(eh),
  rh = (0, X.createContext)(null);
function ih(e) {
  let t = (0, Q.c)(3),
    { children: n } = e,
    r = $(Sp(ah)),
    i;
  return (
    t[0] !== n || t[1] !== r
      ? ((i = (0, Z.jsx)(rh.Provider, { value: r, children: n })),
        (t[0] = n),
        (t[1] = r),
        (t[2] = i))
      : (i = t[2]),
    i
  );
}
function ah(e) {
  return {
    connectOnClick: e.connectOnClick,
    noPanClassName: e.noPanClassName,
    rfId: e.rfId,
    connectionMode: e.connectionMode,
  };
}
function oh() {
  let e = (0, X.useContext)(rh);
  if (!e)
    throw Error(`useHandleConfig must be used within a HandleConfigProvider`);
  return e;
}
function sh(e) {
  let t = (0, Q.c)(2),
    n;
  return (
    t[0] === e
      ? (n = t[1])
      : ((n = (t) => {
          let { connection: n } = t;
          return e ? e(n) : n;
        }),
        (t[0] = e),
        (t[1] = n)),
    Dp(Sp(n))
  );
}
function ch(e) {
  let t = (0, Q.c)(5),
    { optionsStore: n, connectionStore: r } = Tp(),
    i;
  t[0] !== e || t[1] !== n
    ? ((i = (t) => n.getState().pubSub.subscribeToConnectionForHandle(e, t)),
      (t[0] = e),
      (t[1] = n),
      (t[2] = i))
    : (i = t[2]);
  let a = i,
    o;
  t[3] === r ? (o = t[4]) : ((o = () => r.getState()), (t[3] = r), (t[4] = o));
  let s = o;
  return (0, X.useSyncExternalStore)(a, s, s);
}
var lh = {
    connectingFrom: !1,
    connectingTo: !1,
    clickConnecting: !1,
    isPossibleEndHandle: !0,
    connectionInProgress: !1,
    clickConnectionInProgress: !1,
    valid: !1,
  },
  uh = (e, t, n, r, i) => {
    let { connectionClickStartHandle: a, connection: o } = e,
      { fromHandle: s, toHandle: c, isValid: l } = o;
    if (!s && !a) return lh;
    let u = c?.nodeId === t && c?.id === n && c?.type === r;
    return {
      connectingFrom: s?.nodeId === t && s?.id === n && s?.type === r,
      connectingTo: u,
      clickConnecting: a?.nodeId === t && a?.id === n && a?.type === r,
      isPossibleEndHandle:
        i === Kl.Strict ? s?.type !== r : t !== s?.nodeId || n !== s?.id,
      connectionInProgress: o.inProgress,
      clickConnectionInProgress: !!a,
      valid: u && l,
    };
  };
function dh(e, t) {
  let n = (0, Q.c)(85),
    r,
    i,
    a,
    o,
    s,
    c,
    l,
    u,
    d,
    f,
    p,
    m,
    h;
  n[0] === e
    ? ((r = n[1]),
      (i = n[2]),
      (a = n[3]),
      (o = n[4]),
      (s = n[5]),
      (c = n[6]),
      (l = n[7]),
      (u = n[8]),
      (d = n[9]),
      (f = n[10]),
      (p = n[11]),
      (m = n[12]),
      (h = n[13]))
    : (({
        type: d,
        position: f,
        isValidConnection: o,
        isConnectable: p,
        isConnectableStart: m,
        isConnectableEnd: h,
        id: a,
        onConnect: s,
        children: r,
        className: i,
        onMouseDown: c,
        onTouchStart: l,
        ...u
      } = e),
      (n[0] = e),
      (n[1] = r),
      (n[2] = i),
      (n[3] = a),
      (n[4] = o),
      (n[5] = s),
      (n[6] = c),
      (n[7] = l),
      (n[8] = u),
      (n[9] = d),
      (n[10] = f),
      (n[11] = p),
      (n[12] = m),
      (n[13] = h));
  let g = d === void 0 ? `source` : d,
    _ = f === void 0 ? Ql.Top : f,
    v = p === void 0 || p,
    y = m === void 0 || m,
    b = h === void 0 || h,
    x = a || null,
    S = g === `target`,
    {
      optionsStore: C,
      viewportStore: w,
      connectionStore: T,
      nodesStore: E,
      edgesStore: D,
    } = Tp(),
    { connectOnClick: O, noPanClassName: k, rfId: A, connectionMode: j } = oh(),
    M = nh();
  M || C.getState().onError?.(`010`, Hl.error010());
  let N = M || ``,
    P;
  n[14] !== x || n[15] !== N || n[16] !== g
    ? ((P = { nodeId: N, type: g, id: x }),
      (n[14] = x),
      (n[15] = N),
      (n[16] = g),
      (n[17] = P))
    : (P = n[17]);
  let F = ch(P),
    I,
    L,
    R,
    z,
    B,
    V,
    H;
  if (
    n[18] !== i ||
    n[19] !== F ||
    n[20] !== j ||
    n[21] !== T ||
    n[22] !== D ||
    n[23] !== x ||
    n[24] !== v ||
    n[25] !== b ||
    n[26] !== y ||
    n[27] !== S ||
    n[28] !== o ||
    n[29] !== k ||
    n[30] !== M ||
    n[31] !== E ||
    n[32] !== s ||
    n[33] !== c ||
    n[34] !== l ||
    n[35] !== C ||
    n[36] !== _ ||
    n[37] !== A ||
    n[38] !== g ||
    n[39] !== w
  ) {
    let e = uh(F, M, x, g, j),
      t;
    n[47] !== D || n[48] !== s || n[49] !== C
      ? ((t = (e) => {
          let {
              defaultEdgeOptions: t,
              onConnect: n,
              hasDefaultEdges: r,
            } = C.getState(),
            i = { ...t, ...e };
          if (r) {
            let { edges: e } = D.getState(),
              { setEdges: t, onError: n } = C.getState();
            t(um(i, e, { onError: n }));
          }
          (n?.(i), s?.(i));
        }),
        (n[47] = D),
        (n[48] = s),
        (n[49] = C),
        (n[50] = t))
      : (t = n[50]);
    let r = t,
      a;
    (n[51] !== T ||
    n[52] !== x ||
    n[53] !== y ||
    n[54] !== S ||
    n[55] !== o ||
    n[56] !== M ||
    n[57] !== E ||
    n[58] !== r ||
    n[59] !== c ||
    n[60] !== l ||
    n[61] !== C ||
    n[62] !== w
      ? ((a = (e) => {
          if (!M) return;
          let t = Ju(e.nativeEvent);
          if (y && ((t && e.button === 0) || !t)) {
            let t = C.getState();
            df.onPointerDown(e.nativeEvent, {
              handleDomNode: e.currentTarget,
              autoPanOnConnect: t.autoPanOnConnect,
              connectionMode: t.connectionMode,
              connectionRadius: t.connectionRadius,
              domNode: t.domNode,
              nodeLookup: E.getState().nodeLookup,
              lib: `react`,
              isTarget: S,
              handleId: x,
              nodeId: M,
              flowId: t.rfId,
              panBy: t.panBy,
              cancelConnection: t.cancelConnection,
              onConnectStart: t.onConnectStart,
              onConnectEnd: (...e) => {
                let t = e;
                return C.getState().onConnectEnd?.(...t);
              },
              updateConnection: t.updateConnection,
              onConnect: r,
              isValidConnection:
                o ||
                ((...e) => {
                  let t = e;
                  return C.getState().isValidConnection?.(...t) ?? !0;
                }),
              getTransform: () => w.getState().transform,
              getFromHandle: () => T.getState().connection.fromHandle,
              autoPanSpeed: t.autoPanSpeed,
              dragThreshold: t.connectionDragThreshold,
            });
          }
          t ? c?.(e) : l?.(e);
        }),
        (n[51] = T),
        (n[52] = x),
        (n[53] = y),
        (n[54] = S),
        (n[55] = o),
        (n[56] = M),
        (n[57] = E),
        (n[58] = r),
        (n[59] = c),
        (n[60] = l),
        (n[61] = C),
        (n[62] = w),
        (n[63] = a))
      : (a = n[63]),
      (L = a));
    let u;
    (n[64] !== T ||
    n[65] !== x ||
    n[66] !== y ||
    n[67] !== o ||
    n[68] !== M ||
    n[69] !== E ||
    n[70] !== r ||
    n[71] !== C ||
    n[72] !== g
      ? ((u = (e) => {
          let {
              onClickConnectStart: t,
              onClickConnectEnd: n,
              updateConnectionClickStart: i,
              connectionMode: a,
              isValidConnection: s,
              rfId: c,
            } = C.getState(),
            { connectionClickStartHandle: l, connection: u } = T.getState(),
            { nodeLookup: d } = E.getState();
          if (!M || (!l && !y)) return;
          if (!l) {
            (t?.(e.nativeEvent, { nodeId: M, handleId: x, handleType: g }),
              i({ nodeId: M, type: g, id: x }));
            return;
          }
          let f = Qu(e.target),
            p = o || s,
            { connection: m, isValid: h } = df.isValid(e.nativeEvent, {
              handle: { nodeId: M, id: x, type: g },
              connectionMode: a,
              fromNodeId: l.nodeId,
              fromHandleId: l.id || null,
              fromType: l.type,
              isValidConnection: p,
              flowId: c,
              doc: f,
              lib: `react`,
              nodeLookup: d,
            });
          h && m && r(m);
          let _ = structuredClone(u);
          (delete _.inProgress,
            (_.toPosition = _.toHandle ? _.toHandle.position : null),
            n?.(e, _),
            i(null));
        }),
        (n[64] = T),
        (n[65] = x),
        (n[66] = y),
        (n[67] = o),
        (n[68] = M),
        (n[69] = E),
        (n[70] = r),
        (n[71] = C),
        (n[72] = g),
        (n[73] = u))
      : (u = n[73]),
      (I = u),
      (V = x),
      (H = M),
      (R = _),
      (z = `${A}-${M}-${x}-${g}`),
      (B = cr([
        `react-flow__handle`,
        `react-flow__handle-${_}`,
        `nodrag`,
        k,
        i,
        {
          source: !S,
          target: S,
          connectable: v,
          connectablestart: y,
          connectableend: b,
          clickconnecting: e.clickConnecting,
          connectingfrom: e.connectingFrom,
          connectingto: e.connectingTo,
          valid: e.valid,
          connectionindicator:
            v &&
            (!e.connectionInProgress || e.isPossibleEndHandle) &&
            (e.connectionInProgress || e.clickConnecting ? b : y),
        },
      ])),
      (n[18] = i),
      (n[19] = F),
      (n[20] = j),
      (n[21] = T),
      (n[22] = D),
      (n[23] = x),
      (n[24] = v),
      (n[25] = b),
      (n[26] = y),
      (n[27] = S),
      (n[28] = o),
      (n[29] = k),
      (n[30] = M),
      (n[31] = E),
      (n[32] = s),
      (n[33] = c),
      (n[34] = l),
      (n[35] = C),
      (n[36] = _),
      (n[37] = A),
      (n[38] = g),
      (n[39] = w),
      (n[40] = I),
      (n[41] = L),
      (n[42] = R),
      (n[43] = z),
      (n[44] = B),
      (n[45] = V),
      (n[46] = H));
  } else
    ((I = n[40]),
      (L = n[41]),
      (R = n[42]),
      (z = n[43]),
      (B = n[44]),
      (V = n[45]),
      (H = n[46]));
  let U = O ? I : void 0,
    W;
  return (
    n[74] !== r ||
    n[75] !== L ||
    n[76] !== t ||
    n[77] !== u ||
    n[78] !== R ||
    n[79] !== z ||
    n[80] !== B ||
    n[81] !== U ||
    n[82] !== V ||
    n[83] !== H
      ? ((W = (0, Z.jsx)(`div`, {
          "data-handleid": V,
          "data-nodeid": H,
          "data-handlepos": R,
          "data-id": z,
          className: B,
          onMouseDown: L,
          onTouchStart: L,
          onClick: U,
          ref: t,
          ...u,
          children: r,
        })),
        (n[74] = r),
        (n[75] = L),
        (n[76] = t),
        (n[77] = u),
        (n[78] = R),
        (n[79] = z),
        (n[80] = B),
        (n[81] = U),
        (n[82] = V),
        (n[83] = H),
        (n[84] = W))
      : (W = n[84]),
    W
  );
}
var fh = (0, X.memo)(pm(dh));
function ph(e) {
  let t = (0, Q.c)(6),
    { data: n, isConnectable: r, sourcePosition: i } = e,
    a = i === void 0 ? Ql.Bottom : i,
    o = n?.label,
    s;
  t[0] !== r || t[1] !== a
    ? ((s = (0, Z.jsx)(fh, { type: `source`, position: a, isConnectable: r })),
      (t[0] = r),
      (t[1] = a),
      (t[2] = s))
    : (s = t[2]);
  let c;
  return (
    t[3] !== o || t[4] !== s
      ? ((c = (0, Z.jsxs)(Z.Fragment, { children: [o, s] })),
        (t[3] = o),
        (t[4] = s),
        (t[5] = c))
      : (c = t[5]),
    c
  );
}
function mh(e) {
  let t = (0, Q.c)(10),
    { data: n, isConnectable: r, targetPosition: i, sourcePosition: a } = e,
    o = i === void 0 ? Ql.Top : i,
    s = a === void 0 ? Ql.Bottom : a,
    c;
  t[0] !== r || t[1] !== o
    ? ((c = (0, Z.jsx)(fh, { type: `target`, position: o, isConnectable: r })),
      (t[0] = r),
      (t[1] = o),
      (t[2] = c))
    : (c = t[2]);
  let l = n?.label,
    u;
  t[3] !== r || t[4] !== s
    ? ((u = (0, Z.jsx)(fh, { type: `source`, position: s, isConnectable: r })),
      (t[3] = r),
      (t[4] = s),
      (t[5] = u))
    : (u = t[5]);
  let d;
  return (
    t[6] !== c || t[7] !== l || t[8] !== u
      ? ((d = (0, Z.jsxs)(Z.Fragment, { children: [c, l, u] })),
        (t[6] = c),
        (t[7] = l),
        (t[8] = u),
        (t[9] = d))
      : (d = t[9]),
    d
  );
}
function hh() {
  return null;
}
function gh(e) {
  let t = (0, Q.c)(6),
    { data: n, isConnectable: r, targetPosition: i } = e,
    a = i === void 0 ? Ql.Top : i,
    o;
  t[0] !== r || t[1] !== a
    ? ((o = (0, Z.jsx)(fh, { type: `target`, position: a, isConnectable: r })),
      (t[0] = r),
      (t[1] = a),
      (t[2] = o))
    : (o = t[2]);
  let s = n?.label,
    c;
  return (
    t[3] !== o || t[4] !== s
      ? ((c = (0, Z.jsxs)(Z.Fragment, { children: [o, s] })),
        (t[3] = o),
        (t[4] = s),
        (t[5] = c))
      : (c = t[5]),
    c
  );
}
var _h = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
  },
  vh = { input: ph, default: mh, output: gh, group: hh };
function yh(e) {
  return e.internals.handleBounds === void 0
    ? {
        width: e.width ?? e.initialWidth ?? e.style?.width,
        height: e.height ?? e.initialHeight ?? e.style?.height,
      }
    : { width: e.width ?? e.style?.width, height: e.height ?? e.style?.height };
}
var bh = (e) => {
  let {
    width: t,
    height: n,
    x: r,
    y: i,
  } = au(e.nodeLookup, { filter: (e) => !!e.selected });
  return { width: Tu(t) ? t : null, height: Tu(n) ? n : null, x: r, y: i };
};
function xh(e) {
  let t = (0, Q.c)(26),
    {
      onSelectionContextMenu: n,
      noPanClassName: r,
      disableKeyboardA11y: i,
    } = e,
    { nodesStore: a } = Tp(),
    { width: o, height: s, x: c, y: l } = Op(Sp(bh)),
    u = $(Ch),
    { transform: d } = Ep(),
    f = `translate(${d[0]}px,${d[1]}px) scale(${d[2]}) translate(${c}px,${l}px)`,
    p = $m(),
    m = (0, X.useRef)(null),
    h,
    g;
  (t[0] === i
    ? ((h = t[1]), (g = t[2]))
    : ((h = () => {
        i || m.current?.focus({ preventScroll: !0 });
      }),
      (g = [i]),
      (t[0] = i),
      (t[1] = h),
      (t[2] = g)),
    (0, X.useEffect)(h, g));
  let _ = !u && o !== null && s !== null,
    v = !_,
    y;
  if (
    (t[3] === v
      ? (y = t[4])
      : ((y = { nodeRef: m, disabled: v }), (t[3] = v), (t[4] = y)),
    Zm(y),
    !_)
  )
    return null;
  let b;
  t[5] !== a || t[6] !== n
    ? ((b = n
        ? (e) => {
            let t = a.getState().nodes.filter(Sh);
            n(e, t);
          }
        : void 0),
      (t[5] = a),
      (t[6] = n),
      (t[7] = b))
    : (b = t[7]);
  let x = b,
    S;
  t[8] === p
    ? (S = t[9])
    : ((S = (e) => {
        Object.prototype.hasOwnProperty.call(_h, e.key) &&
          (e.preventDefault(),
          p({ direction: _h[e.key], factor: e.shiftKey ? 4 : 1 }));
      }),
      (t[8] = p),
      (t[9] = S));
  let C = S,
    w;
  t[10] === r
    ? (w = t[11])
    : ((w = cr([`react-flow__nodesselection`, `react-flow__container`, r])),
      (t[10] = r),
      (t[11] = w));
  let T;
  t[12] === f
    ? (T = t[13])
    : ((T = { transform: f }), (t[12] = f), (t[13] = T));
  let E = i ? void 0 : -1,
    D = i ? void 0 : C,
    O;
  t[14] !== s || t[15] !== o
    ? ((O = { width: o, height: s }), (t[14] = s), (t[15] = o), (t[16] = O))
    : (O = t[16]);
  let k;
  t[17] !== x || t[18] !== D || t[19] !== O || t[20] !== E
    ? ((k = (0, Z.jsx)(`div`, {
        ref: m,
        className: `react-flow__nodesselection-rect`,
        onContextMenu: x,
        tabIndex: E,
        onKeyDown: D,
        style: O,
      })),
      (t[17] = x),
      (t[18] = D),
      (t[19] = O),
      (t[20] = E),
      (t[21] = k))
    : (k = t[21]);
  let A;
  return (
    t[22] !== k || t[23] !== w || t[24] !== T
      ? ((A = (0, Z.jsx)(`div`, { className: w, style: T, children: k })),
        (t[22] = k),
        (t[23] = w),
        (t[24] = T),
        (t[25] = A))
      : (A = t[25]),
    A
  );
}
function Sh(e) {
  return e.selected;
}
function Ch(e) {
  return e.userSelectionActive;
}
var wh = typeof window < `u` ? window : void 0;
function Th(e) {
  let t = (0, Q.c)(54),
    {
      children: n,
      onPaneClick: r,
      onPaneMouseEnter: i,
      onPaneMouseMove: a,
      onPaneMouseLeave: o,
      onPaneContextMenu: s,
      onPaneScroll: c,
      paneDragThreshold: l,
      deleteKeyCode: u,
      selectionKeyCode: d,
      selectionOnDrag: f,
      selectionMode: p,
      onSelectionStart: m,
      onSelectionEnd: h,
      multiSelectionKeyCode: g,
      panActivationKeyCode: _,
      zoomActivationKeyCode: v,
      elementsSelectable: y,
      zoomOnScroll: b,
      zoomOnPinch: x,
      panOnScroll: S,
      panOnScrollSpeed: C,
      panOnScrollMode: w,
      zoomOnDoubleClick: T,
      panOnDrag: E,
      autoPanOnSelection: D,
      defaultViewport: O,
      translateExtent: k,
      minZoom: A,
      maxZoom: j,
      preventScrolling: M,
      onSelectionContextMenu: N,
      noWheelClassName: P,
      noPanClassName: F,
      disableKeyboardA11y: I,
      onViewportChange: L,
      isControlledViewport: R,
    } = e,
    z = $(Dh),
    B = $(Eh),
    V;
  t[0] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((V = { target: wh }), (t[0] = V))
    : (V = t[0]);
  let H = rm(d, V),
    U;
  t[1] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((U = { target: wh }), (t[1] = U))
    : (U = t[1]);
  let W = rm(_, U),
    G = W || E,
    K = W || S,
    q;
  t[2] !== G || t[3] !== f
    ? ((q = f && !gf(G ?? !0)), (t[2] = G), (t[3] = f), (t[4] = q))
    : (q = t[4]);
  let J = q,
    ee = H || B || J,
    te;
  (t[5] !== u || t[6] !== g
    ? ((te = { deleteKeyCode: u, multiSelectionKeyCode: g }),
      (t[5] = u),
      (t[6] = g),
      (t[7] = te))
    : (te = t[7]),
    Mm(te));
  let ne = !H && G,
    re = !!ee,
    ie;
  t[8] !== I || t[9] !== F || t[10] !== z || t[11] !== N
    ? ((ie =
        z &&
        (0, Z.jsx)(xh, {
          onSelectionContextMenu: N,
          noPanClassName: F,
          disableKeyboardA11y: I,
        })),
      (t[8] = I),
      (t[9] = F),
      (t[10] = z),
      (t[11] = N),
      (t[12] = ie))
    : (ie = t[12]);
  let ae;
  t[13] !== J ||
  t[14] !== D ||
  t[15] !== n ||
  t[16] !== r ||
  t[17] !== s ||
  t[18] !== i ||
  t[19] !== o ||
  t[20] !== a ||
  t[21] !== c ||
  t[22] !== h ||
  t[23] !== m ||
  t[24] !== G ||
  t[25] !== l ||
  t[26] !== H ||
  t[27] !== p ||
  t[28] !== re ||
  t[29] !== ie
    ? ((ae = (0, Z.jsxs)(Hm, {
        onSelectionStart: m,
        onSelectionEnd: h,
        onPaneClick: r,
        onPaneMouseEnter: i,
        onPaneMouseMove: a,
        onPaneMouseLeave: o,
        onPaneContextMenu: s,
        onPaneScroll: c,
        panOnDrag: G,
        autoPanOnSelection: D,
        isSelecting: re,
        selectionMode: p,
        selectionKeyPressed: H,
        paneDragThreshold: l,
        selectionOnDrag: J,
        children: [n, ie],
      })),
      (t[13] = J),
      (t[14] = D),
      (t[15] = n),
      (t[16] = r),
      (t[17] = s),
      (t[18] = i),
      (t[19] = o),
      (t[20] = a),
      (t[21] = c),
      (t[22] = h),
      (t[23] = m),
      (t[24] = G),
      (t[25] = l),
      (t[26] = H),
      (t[27] = p),
      (t[28] = re),
      (t[29] = ie),
      (t[30] = ae))
    : (ae = t[30]);
  let Y;
  return (
    t[31] !== O ||
    t[32] !== y ||
    t[33] !== R ||
    t[34] !== j ||
    t[35] !== A ||
    t[36] !== F ||
    t[37] !== P ||
    t[38] !== s ||
    t[39] !== L ||
    t[40] !== W ||
    t[41] !== K ||
    t[42] !== w ||
    t[43] !== C ||
    t[44] !== l ||
    t[45] !== M ||
    t[46] !== ne ||
    t[47] !== ae ||
    t[48] !== k ||
    t[49] !== v ||
    t[50] !== T ||
    t[51] !== x ||
    t[52] !== b
      ? ((Y = (0, Z.jsx)(Fm, {
          onPaneContextMenu: s,
          elementsSelectable: y,
          zoomOnScroll: b,
          zoomOnPinch: x,
          panOnScroll: K,
          panActivationKeyPressed: W,
          panOnScrollSpeed: C,
          panOnScrollMode: w,
          zoomOnDoubleClick: T,
          panOnDrag: ne,
          defaultViewport: O,
          translateExtent: k,
          minZoom: A,
          maxZoom: j,
          zoomActivationKeyCode: v,
          preventScrolling: M,
          noWheelClassName: P,
          noPanClassName: F,
          onViewportChange: L,
          isControlledViewport: R,
          paneDragThreshold: l,
          children: ae,
        })),
        (t[31] = O),
        (t[32] = y),
        (t[33] = R),
        (t[34] = j),
        (t[35] = A),
        (t[36] = F),
        (t[37] = P),
        (t[38] = s),
        (t[39] = L),
        (t[40] = W),
        (t[41] = K),
        (t[42] = w),
        (t[43] = C),
        (t[44] = l),
        (t[45] = M),
        (t[46] = ne),
        (t[47] = ae),
        (t[48] = k),
        (t[49] = v),
        (t[50] = T),
        (t[51] = x),
        (t[52] = b),
        (t[53] = Y))
      : (Y = t[53]),
    Y
  );
}
function Eh(e) {
  return e.userSelectionActive;
}
function Dh(e) {
  return e.nodesSelectionActive;
}
Th.displayName = `FlowRenderer`;
var Oh = Th,
  kh = (e, t) => (n) =>
    e
      ? ou(
          n.nodeLookup,
          { x: 0, y: 0, width: t.width, height: t.height },
          t.transform,
          !0,
        ).map((e) => e.id)
      : Array.from(n.nodeLookup.keys());
function Ah(e) {
  let t = (0, Q.c)(5),
    n;
  t[0] === e
    ? (n = t[1])
    : ((n = (t) => (e ? t : void 0)), (t[0] = e), (t[1] = n));
  let r = Ep(n),
    i;
  return (
    t[2] !== e || t[3] !== r
      ? ((i = kh(e, r)), (t[2] = e), (t[3] = r), (t[4] = i))
      : (i = t[4]),
    Op(Sp(i))
  );
}
function jh() {
  let e = (0, Q.c)(5),
    { optionsStore: t } = Tp(),
    n;
  e[0] === t
    ? (n = e[1])
    : ((n = () =>
        typeof ResizeObserver > `u`
          ? null
          : new ResizeObserver((e) => {
              let n = new Map();
              (e.forEach((e) => {
                let t = e.target.getAttribute(`data-id`);
                n.set(t, { id: t, nodeElement: e.target, force: !0 });
              }),
                t.getState().updateNodeInternals(n));
            })),
      (e[0] = t),
      (e[1] = n));
  let [r] = (0, X.useState)(n),
    i,
    a;
  return (
    e[2] === r
      ? ((i = e[3]), (a = e[4]))
      : ((i = () => () => {
          r?.disconnect();
        }),
        (a = [r]),
        (e[2] = r),
        (e[3] = i),
        (e[4] = a)),
    (0, X.useEffect)(i, a),
    r
  );
}
function Mh(e) {
  let t = (0, Q.c)(6),
    { optionsStore: n, nodesStore: r } = Tp(),
    i;
  t[0] !== e || t[1] !== n
    ? ((i = (t) => n.getState().pubSub.subscribeToNode(e, t)),
      (t[0] = e),
      (t[1] = n),
      (t[2] = i))
    : (i = t[2]);
  let a = i,
    o;
  t[3] !== e || t[4] !== r
    ? ((o = () => r.getState().nodeLookup.get(e)),
      (t[3] = e),
      (t[4] = r),
      (t[5] = o))
    : (o = t[5]);
  let s = o;
  return (0, X.useSyncExternalStore)(a, s, s);
}
function Nh(e) {
  let t = (0, Q.c)(23),
    { node: n, nodeType: r, hasDimensions: i, resizeObserver: a } = e,
    { optionsStore: o } = Tp(),
    s = (0, X.useRef)(null),
    c = (0, X.useRef)(null),
    l = (0, X.useRef)(n.sourcePosition),
    u = (0, X.useRef)(n.targetPosition),
    d = (0, X.useRef)(r),
    f = i && !!n.internals.handleBounds,
    p;
  t[0] !== f || t[1] !== n.hidden || t[2] !== a
    ? ((p = () => {
        !s.current ||
          n.hidden ||
          (f && c.current === s.current) ||
          (c.current && a?.unobserve(c.current),
          a?.observe(s.current),
          (c.current = s.current));
      }),
      (t[0] = f),
      (t[1] = n.hidden),
      (t[2] = a),
      (t[3] = p))
    : (p = t[3]);
  let m;
  (t[4] !== f ||
  t[5] !== n.hidden ||
  t[6] !== n.measured.height ||
  t[7] !== n.measured.width
    ? ((m = [f, n.hidden, n.measured.width, n.measured.height]),
      (t[4] = f),
      (t[5] = n.hidden),
      (t[6] = n.measured.height),
      (t[7] = n.measured.width),
      (t[8] = m))
    : (m = t[8]),
    (0, X.useEffect)(p, m));
  let h;
  t[9] === a
    ? (h = t[10])
    : ((h = () => () => {
        c.current &&= (a?.unobserve(c.current), null);
      }),
      (t[9] = a),
      (t[10] = h));
  let g;
  (t[11] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((g = []), (t[11] = g))
    : (g = t[11]),
    (0, X.useEffect)(h, g));
  let _;
  t[12] !== n.id ||
  t[13] !== n.sourcePosition ||
  t[14] !== n.targetPosition ||
  t[15] !== r ||
  t[16] !== o
    ? ((_ = () => {
        if (s.current) {
          let e = d.current !== r,
            t = l.current !== n.sourcePosition,
            i = u.current !== n.targetPosition;
          (e || t || i) &&
            ((d.current = r),
            (l.current = n.sourcePosition),
            (u.current = n.targetPosition),
            o
              .getState()
              .updateNodeInternals(
                new Map([
                  [n.id, { id: n.id, nodeElement: s.current, force: !0 }],
                ]),
              ));
        }
      }),
      (t[12] = n.id),
      (t[13] = n.sourcePosition),
      (t[14] = n.targetPosition),
      (t[15] = r),
      (t[16] = o),
      (t[17] = _))
    : (_ = t[17]);
  let v;
  return (
    t[18] !== n.id ||
    t[19] !== n.sourcePosition ||
    t[20] !== n.targetPosition ||
    t[21] !== r
      ? ((v = [n.id, r, n.sourcePosition, n.targetPosition]),
        (t[18] = n.id),
        (t[19] = n.sourcePosition),
        (t[20] = n.targetPosition),
        (t[21] = r),
        (t[22] = v))
      : (v = t[22]),
    (0, X.useEffect)(_, v),
    s
  );
}
function Ph(e) {
  let t = (0, Q.c)(119),
    {
      id: n,
      onClick: r,
      onMouseEnter: i,
      onMouseMove: a,
      onMouseLeave: o,
      onContextMenu: s,
      onDoubleClick: c,
      nodesDraggable: l,
      elementsSelectable: u,
      nodesConnectable: d,
      nodesFocusable: f,
      resizeObserver: p,
      noDragClassName: m,
      noPanClassName: h,
      disableKeyboardA11y: g,
      rfId: _,
      nodeTypes: v,
      onError: y,
    } = e,
    b = Mh(n),
    { internals: x } = b,
    S = b.type || `default`,
    C = v?.[S] || vh[S];
  C === void 0 &&
    (y?.(`003`, Hl.error003(S)),
    (S = `default`),
    (C = v?.default || vh.default));
  let w = !!(b.draggable || (l && b.draggable === void 0)),
    T = !!(b.selectable || (u && b.selectable === void 0)),
    E = !!(b.connectable || (d && b.connectable === void 0)),
    D = !!(b.focusable || (f && b.focusable === void 0)),
    { optionsStore: O, viewportStore: k, nodesStore: A } = Tp(),
    j;
  t[0] === b ? (j = t[1]) : ((j = Lu(b)), (t[0] = b), (t[1] = j));
  let M = j,
    N;
  t[2] !== M || t[3] !== b || t[4] !== S || t[5] !== p
    ? ((N = { node: b, nodeType: S, hasDimensions: M, resizeObserver: p }),
      (t[2] = M),
      (t[3] = b),
      (t[4] = S),
      (t[5] = p),
      (t[6] = N))
    : (N = t[6]);
  let P = Nh(N),
    F = b.hidden || !w,
    I;
  t[7] !== n ||
  t[8] !== T ||
  t[9] !== m ||
  t[10] !== b.dragHandle ||
  t[11] !== P ||
  t[12] !== F
    ? ((I = {
        nodeRef: P,
        disabled: F,
        noDragClassName: m,
        handleSelector: b.dragHandle,
        nodeId: n,
        isSelectable: T,
      }),
      (t[7] = n),
      (t[8] = T),
      (t[9] = m),
      (t[10] = b.dragHandle),
      (t[11] = P),
      (t[12] = F),
      (t[13] = I))
    : (I = t[13]);
  let L = Zm(I),
    R = $m();
  if (b.hidden) return null;
  let z;
  t[14] === b ? (z = t[15]) : ((z = Iu(b)), (t[14] = b), (t[15] = z));
  let B = z,
    V;
  t[16] === b ? (V = t[17]) : ((V = yh(b)), (t[16] = b), (t[17] = V));
  let H = V,
    U = T || w || r || i || a || o,
    W;
  t[18] !== x.userNode || t[19] !== i
    ? ((W = i ? (e) => i(e, { ...x.userNode }) : void 0),
      (t[18] = x.userNode),
      (t[19] = i),
      (t[20] = W))
    : (W = t[20]);
  let G = W,
    K;
  t[21] !== x.userNode || t[22] !== a
    ? ((K = a ? (e) => a(e, { ...x.userNode }) : void 0),
      (t[21] = x.userNode),
      (t[22] = a),
      (t[23] = K))
    : (K = t[23]);
  let q = K,
    J;
  t[24] !== x.userNode || t[25] !== o
    ? ((J = o ? (e) => o(e, { ...x.userNode }) : void 0),
      (t[24] = x.userNode),
      (t[25] = o),
      (t[26] = J))
    : (J = t[26]);
  let ee = J,
    te;
  t[27] !== x.userNode || t[28] !== s
    ? ((te = s ? (e) => s(e, { ...x.userNode }) : void 0),
      (t[27] = x.userNode),
      (t[28] = s),
      (t[29] = te))
    : (te = t[29]);
  let ne = te,
    re;
  t[30] !== x.userNode || t[31] !== c
    ? ((re = c ? (e) => c(e, { ...x.userNode }) : void 0),
      (t[30] = x.userNode),
      (t[31] = c),
      (t[32] = re))
    : (re = t[32]);
  let ie = re,
    ae;
  t[33] !== n ||
  t[34] !== x.userNode ||
  t[35] !== w ||
  t[36] !== T ||
  t[37] !== P ||
  t[38] !== A ||
  t[39] !== r ||
  t[40] !== O
    ? ((ae = (e) => {
        let { selectNodesOnDrag: t, nodeDragThreshold: i } = O.getState();
        (T &&
          (!t || !w || i > 0) &&
          Xm({ id: n, optionsStore: O, nodesStore: A, nodeRef: P }),
          r && r(e, { ...x.userNode }));
      }),
      (t[33] = n),
      (t[34] = x.userNode),
      (t[35] = w),
      (t[36] = T),
      (t[37] = P),
      (t[38] = A),
      (t[39] = r),
      (t[40] = O),
      (t[41] = ae))
    : (ae = t[41]);
  let Y = ae,
    oe;
  t[42] !== g ||
  t[43] !== n ||
  t[44] !== x.positionAbsolute ||
  t[45] !== w ||
  t[46] !== T ||
  t[47] !== R ||
  t[48] !== b.selected ||
  t[49] !== P ||
  t[50] !== A ||
  t[51] !== O
    ? ((oe = (e) => {
        if (!(ed(e.nativeEvent) || g)) {
          if (Wl.includes(e.key) && T) {
            let t = e.key === `Escape`;
            Xm({
              id: n,
              optionsStore: O,
              nodesStore: A,
              unselect: t,
              nodeRef: P,
            });
          } else if (
            w &&
            b.selected &&
            Object.prototype.hasOwnProperty.call(_h, e.key)
          ) {
            (e.preventDefault(),
              R({ direction: _h[e.key], factor: e.shiftKey ? 4 : 1 }));
            let { ariaLabelConfig: t } = O.getState(),
              { nodeLookup: r } = A.getState(),
              i = r.get(n)?.internals.positionAbsolute ?? x.positionAbsolute;
            O.setState({
              ariaLiveMessage: t[`node.a11yDescription.ariaLiveMessage`]({
                direction: e.key.replace(`Arrow`, ``).toLowerCase(),
                x: ~~i.x,
                y: ~~i.y,
              }),
            });
          }
        }
      }),
      (t[42] = g),
      (t[43] = n),
      (t[44] = x.positionAbsolute),
      (t[45] = w),
      (t[46] = T),
      (t[47] = R),
      (t[48] = b.selected),
      (t[49] = P),
      (t[50] = A),
      (t[51] = O),
      (t[52] = oe))
    : (oe = t[52]);
  let se = oe,
    ce;
  t[53] !== g ||
  t[54] !== n ||
  t[55] !== b ||
  t[56] !== B ||
  t[57] !== P ||
  t[58] !== O ||
  t[59] !== k
    ? ((ce = () => {
        if (g || !P.current?.matches(`:focus-visible`)) return;
        let { transform: e, width: t, height: r } = k.getState(),
          { autoPanOnNodeFocus: i, setCenter: a } = O.getState();
        i &&
          (ou(new Map([[n, b]]), { x: 0, y: 0, width: t, height: r }, e, !0)
            .length > 0 ||
            a(b.position.x + B.width / 2, b.position.y + B.height / 2, {
              zoom: e[2],
            }));
      }),
      (t[53] = g),
      (t[54] = n),
      (t[55] = b),
      (t[56] = B),
      (t[57] = P),
      (t[58] = O),
      (t[59] = k),
      (t[60] = ce))
    : (ce = t[60]);
  let le = ce,
    ue = `react-flow__node-${S}`,
    de;
  t[61] !== L ||
  t[62] !== x.isParent ||
  t[63] !== w ||
  t[64] !== T ||
  t[65] !== h ||
  t[66] !== b.className ||
  t[67] !== b.selected ||
  t[68] !== ue
    ? ((de = cr([
        `react-flow__node`,
        ue,
        { [h]: w },
        b.className,
        {
          selected: b.selected,
          selectable: T,
          parent: x.isParent,
          draggable: w,
          dragging: L,
        },
      ])),
      (t[61] = L),
      (t[62] = x.isParent),
      (t[63] = w),
      (t[64] = T),
      (t[65] = h),
      (t[66] = b.className),
      (t[67] = b.selected),
      (t[68] = ue),
      (t[69] = de))
    : (de = t[69]);
  let fe = `translate(${x.positionAbsolute.x}px,${x.positionAbsolute.y}px)`,
    pe = U ? `all` : `none`,
    me = M ? `visible` : `hidden`,
    he;
  t[70] !== H ||
  t[71] !== x.z ||
  t[72] !== b.style ||
  t[73] !== fe ||
  t[74] !== pe ||
  t[75] !== me
    ? ((he = {
        zIndex: x.z,
        transform: fe,
        pointerEvents: pe,
        visibility: me,
        ...b.style,
        ...H,
      }),
      (t[70] = H),
      (t[71] = x.z),
      (t[72] = b.style),
      (t[73] = fe),
      (t[74] = pe),
      (t[75] = me),
      (t[76] = he))
    : (he = t[76]);
  let ge = `rf__node-${n}`,
    _e = D ? se : void 0,
    ve = D ? 0 : void 0,
    ye = D ? le : void 0,
    be = b.ariaRole ?? (D ? `group` : void 0),
    xe = g ? void 0 : `${Pp}-${_}`,
    Se = b.selected ?? !1,
    Ce = b.deletable ?? !0,
    we;
  t[77] !== C ||
  t[78] !== L ||
  t[79] !== n ||
  t[80] !== x.positionAbsolute.x ||
  t[81] !== x.positionAbsolute.y ||
  t[82] !== x.z ||
  t[83] !== E ||
  t[84] !== w ||
  t[85] !== T ||
  t[86] !== b.data ||
  t[87] !== b.dragHandle ||
  t[88] !== b.parentId ||
  t[89] !== b.sourcePosition ||
  t[90] !== b.targetPosition ||
  t[91] !== B ||
  t[92] !== S ||
  t[93] !== Se ||
  t[94] !== Ce
    ? ((we = (0, Z.jsx)(C, {
        id: n,
        data: b.data,
        type: S,
        positionAbsoluteX: x.positionAbsolute.x,
        positionAbsoluteY: x.positionAbsolute.y,
        selected: Se,
        selectable: T,
        draggable: w,
        deletable: Ce,
        isConnectable: E,
        sourcePosition: b.sourcePosition,
        targetPosition: b.targetPosition,
        dragging: L,
        dragHandle: b.dragHandle,
        zIndex: x.z,
        parentId: b.parentId,
        ...B,
      })),
      (t[77] = C),
      (t[78] = L),
      (t[79] = n),
      (t[80] = x.positionAbsolute.x),
      (t[81] = x.positionAbsolute.y),
      (t[82] = x.z),
      (t[83] = E),
      (t[84] = w),
      (t[85] = T),
      (t[86] = b.data),
      (t[87] = b.dragHandle),
      (t[88] = b.parentId),
      (t[89] = b.sourcePosition),
      (t[90] = b.targetPosition),
      (t[91] = B),
      (t[92] = S),
      (t[93] = Se),
      (t[94] = Ce),
      (t[95] = we))
    : (we = t[95]);
  let Te;
  t[96] !== n || t[97] !== we
    ? ((Te = (0, Z.jsx)(th, { value: n, children: we })),
      (t[96] = n),
      (t[97] = we),
      (t[98] = Te))
    : (Te = t[98]);
  let Ee;
  return (
    t[99] !== n ||
    t[100] !== b.ariaLabel ||
    t[101] !== b.domAttributes ||
    t[102] !== P ||
    t[103] !== ne ||
    t[104] !== ie ||
    t[105] !== G ||
    t[106] !== ee ||
    t[107] !== q ||
    t[108] !== Y ||
    t[109] !== de ||
    t[110] !== he ||
    t[111] !== ge ||
    t[112] !== _e ||
    t[113] !== ve ||
    t[114] !== ye ||
    t[115] !== be ||
    t[116] !== xe ||
    t[117] !== Te
      ? ((Ee = (0, Z.jsx)(`div`, {
          className: de,
          ref: P,
          style: he,
          "data-id": n,
          "data-testid": ge,
          onMouseEnter: G,
          onMouseMove: q,
          onMouseLeave: ee,
          onContextMenu: ne,
          onClick: Y,
          onDoubleClick: ie,
          onKeyDown: _e,
          tabIndex: ve,
          onFocus: ye,
          role: be,
          "aria-roledescription": `node`,
          "aria-describedby": xe,
          "aria-label": b.ariaLabel,
          ...b.domAttributes,
          children: Te,
        })),
        (t[99] = n),
        (t[100] = b.ariaLabel),
        (t[101] = b.domAttributes),
        (t[102] = P),
        (t[103] = ne),
        (t[104] = ie),
        (t[105] = G),
        (t[106] = ee),
        (t[107] = q),
        (t[108] = Y),
        (t[109] = de),
        (t[110] = he),
        (t[111] = ge),
        (t[112] = _e),
        (t[113] = ve),
        (t[114] = ye),
        (t[115] = be),
        (t[116] = xe),
        (t[117] = Te),
        (t[118] = Ee))
      : (Ee = t[118]),
    Ee
  );
}
var Fh = (0, X.memo)(Ph);
function Ih(e) {
  let t = (0, Q.c)(41),
    n = $(Bh),
    r = $(zh),
    i = $(Rh),
    a = $(Lh),
    o = Ah(e.onlyRenderVisibleElements),
    s = jh(),
    c;
  if (
    t[0] !== i ||
    t[1] !== o ||
    t[2] !== n ||
    t[3] !== r ||
    t[4] !== a ||
    t[5] !== e.disableKeyboardA11y ||
    t[6] !== e.noDragClassName ||
    t[7] !== e.noPanClassName ||
    t[8] !== e.nodeExtent ||
    t[9] !== e.nodeTypes ||
    t[10] !== e.nodesDraggable ||
    t[11] !== e.onNodeClick ||
    t[12] !== e.onNodeContextMenu ||
    t[13] !== e.onNodeDoubleClick ||
    t[14] !== e.onNodeMouseEnter ||
    t[15] !== e.onNodeMouseLeave ||
    t[16] !== e.onNodeMouseMove ||
    t[17] !== e.rfId ||
    t[18] !== s
  ) {
    let l;
    (t[20] !== i ||
    t[21] !== n ||
    t[22] !== r ||
    t[23] !== a ||
    t[24] !== e.disableKeyboardA11y ||
    t[25] !== e.noDragClassName ||
    t[26] !== e.noPanClassName ||
    t[27] !== e.nodeExtent ||
    t[28] !== e.nodeTypes ||
    t[29] !== e.nodesDraggable ||
    t[30] !== e.onNodeClick ||
    t[31] !== e.onNodeContextMenu ||
    t[32] !== e.onNodeDoubleClick ||
    t[33] !== e.onNodeMouseEnter ||
    t[34] !== e.onNodeMouseLeave ||
    t[35] !== e.onNodeMouseMove ||
    t[36] !== e.rfId ||
    t[37] !== s
      ? ((l = (t) =>
          (0, Z.jsx)(
            Fh,
            {
              id: t,
              nodeTypes: e.nodeTypes,
              nodeExtent: e.nodeExtent,
              onClick: e.onNodeClick,
              onMouseEnter: e.onNodeMouseEnter,
              onMouseMove: e.onNodeMouseMove,
              onMouseLeave: e.onNodeMouseLeave,
              onContextMenu: e.onNodeContextMenu,
              onDoubleClick: e.onNodeDoubleClick,
              noDragClassName: e.noDragClassName,
              noPanClassName: e.noPanClassName,
              rfId: e.rfId,
              disableKeyboardA11y: e.disableKeyboardA11y,
              resizeObserver: s,
              nodesDraggable: e.nodesDraggable ?? !0,
              nodesConnectable: n,
              nodesFocusable: r,
              elementsSelectable: i,
              onError: a,
            },
            t,
          )),
        (t[20] = i),
        (t[21] = n),
        (t[22] = r),
        (t[23] = a),
        (t[24] = e.disableKeyboardA11y),
        (t[25] = e.noDragClassName),
        (t[26] = e.noPanClassName),
        (t[27] = e.nodeExtent),
        (t[28] = e.nodeTypes),
        (t[29] = e.nodesDraggable),
        (t[30] = e.onNodeClick),
        (t[31] = e.onNodeContextMenu),
        (t[32] = e.onNodeDoubleClick),
        (t[33] = e.onNodeMouseEnter),
        (t[34] = e.onNodeMouseLeave),
        (t[35] = e.onNodeMouseMove),
        (t[36] = e.rfId),
        (t[37] = s),
        (t[38] = l))
      : (l = t[38]),
      (c = o.map(l)),
      (t[0] = i),
      (t[1] = o),
      (t[2] = n),
      (t[3] = r),
      (t[4] = a),
      (t[5] = e.disableKeyboardA11y),
      (t[6] = e.noDragClassName),
      (t[7] = e.noPanClassName),
      (t[8] = e.nodeExtent),
      (t[9] = e.nodeTypes),
      (t[10] = e.nodesDraggable),
      (t[11] = e.onNodeClick),
      (t[12] = e.onNodeContextMenu),
      (t[13] = e.onNodeDoubleClick),
      (t[14] = e.onNodeMouseEnter),
      (t[15] = e.onNodeMouseLeave),
      (t[16] = e.onNodeMouseMove),
      (t[17] = e.rfId),
      (t[18] = s),
      (t[19] = c));
  } else c = t[19];
  let l;
  return (
    t[39] === c
      ? (l = t[40])
      : ((l = (0, Z.jsx)(`div`, {
          className: `react-flow__nodes`,
          style: Pm,
          children: c,
        })),
        (t[39] = c),
        (t[40] = l)),
    l
  );
}
function Lh(e) {
  return e.onError;
}
function Rh(e) {
  return e.elementsSelectable;
}
function zh(e) {
  return e.nodesFocusable;
}
function Bh(e) {
  return e.nodesConnectable;
}
Ih.displayName = `NodeRenderer`;
var Vh = (0, X.memo)(Ih);
function Hh(e) {
  let t = (0, Q.c)(8),
    n;
  t[0] === e
    ? (n = t[1])
    : ((n = (t) => (e ? t : void 0)), (t[0] = e), (t[1] = n));
  let r = Ep(n),
    i;
  t[2] === e
    ? (i = t[3])
    : ((i = (t) => (e ? t : void 0)), (t[2] = e), (t[3] = i));
  let a = Op(i),
    o;
  return (
    t[4] !== a || t[5] !== e || t[6] !== r
      ? ((o = (t) => {
          if (!e) return t.edges.map(Uh);
          let n = [];
          if (r.width && r.height)
            for (let e of t.edges) {
              let t = a.nodeLookup.get(e.source),
                i = a.nodeLookup.get(e.target);
              t &&
                i &&
                ld({
                  sourceNode: t,
                  targetNode: i,
                  width: r.width,
                  height: r.height,
                  transform: r.transform,
                }) &&
                n.push(e.id);
            }
          return n;
        }),
        (t[4] = a),
        (t[5] = e),
        (t[6] = r),
        (t[7] = o))
      : (o = t[7]),
    kp(Sp(o))
  );
}
function Uh(e) {
  return e.id;
}
var Wh = (e) => {
    let t = (0, Q.c)(5),
      { color: n, strokeWidth: r } = e,
      i = n === void 0 ? `none` : n,
      a = r === void 0 ? 1 : r,
      o;
    t[0] === i
      ? (o = t[1])
      : ((o = i && { stroke: i }), (t[0] = i), (t[1] = o));
    let s;
    if (t[2] !== a || t[3] !== o) {
      let e = { strokeWidth: a, ...o };
      ((s = (0, Z.jsx)(`polyline`, {
        className: `arrow`,
        style: e,
        strokeLinecap: `round`,
        fill: `none`,
        strokeLinejoin: `round`,
        points: `-5,-4 0,0 -5,4`,
      })),
        (t[2] = a),
        (t[3] = o),
        (t[4] = s));
    } else s = t[4];
    return s;
  },
  Gh = (e) => {
    let t = (0, Q.c)(5),
      { color: n, strokeWidth: r } = e,
      i = n === void 0 ? `none` : n,
      a = r === void 0 ? 1 : r,
      o;
    t[0] === i
      ? (o = t[1])
      : ((o = i && { stroke: i, fill: i }), (t[0] = i), (t[1] = o));
    let s;
    if (t[2] !== a || t[3] !== o) {
      let e = { strokeWidth: a, ...o };
      ((s = (0, Z.jsx)(`polyline`, {
        className: `arrowclosed`,
        style: e,
        strokeLinecap: `round`,
        strokeLinejoin: `round`,
        points: `-5,-4 0,0 -5,4 -5,-4`,
      })),
        (t[2] = a),
        (t[3] = o),
        (t[4] = s));
    } else s = t[4];
    return s;
  },
  Kh = { [Zl.Arrow]: Wh, [Zl.ArrowClosed]: Gh },
  qh = (e) => {
    let t = (0, Q.c)(11),
      {
        id: n,
        type: r,
        color: i,
        width: a,
        height: o,
        markerUnits: s,
        strokeWidth: c,
        orient: l,
        onError: u,
      } = e,
      d = a === void 0 ? 12.5 : a,
      f = o === void 0 ? 12.5 : o,
      p = s === void 0 ? `strokeWidth` : s,
      m = l === void 0 ? `auto-start-reverse` : l;
    if (!Object.hasOwn(Kh, r)) return (u?.(`009`, Hl.error009(r)), null);
    let h = Kh[r],
      g = `${d}`,
      _ = `${f}`,
      v;
    t[0] !== h || t[1] !== i || t[2] !== c
      ? ((v = (0, Z.jsx)(h, { color: i, strokeWidth: c })),
        (t[0] = h),
        (t[1] = i),
        (t[2] = c),
        (t[3] = v))
      : (v = t[3]);
    let y;
    return (
      t[4] !== n ||
      t[5] !== p ||
      t[6] !== m ||
      t[7] !== g ||
      t[8] !== _ ||
      t[9] !== v
        ? ((y = (0, Z.jsx)(`marker`, {
            className: `react-flow__arrowhead`,
            id: n,
            markerWidth: g,
            markerHeight: _,
            viewBox: `-10 -10 20 20`,
            markerUnits: p,
            orient: m,
            refX: `0`,
            refY: `0`,
            children: v,
          })),
          (t[4] = n),
          (t[5] = p),
          (t[6] = m),
          (t[7] = g),
          (t[8] = _),
          (t[9] = v),
          (t[10] = y))
        : (y = t[10]),
      y
    );
  },
  Jh = (e) => {
    let t = (0, Q.c)(18),
      { defaultColor: n, rfId: r, onError: i } = e,
      a = $(Xh),
      { edges: o } = kp(),
      s,
      c,
      l,
      u;
    if (
      t[0] !== n ||
      t[1] !== a?.markerEnd ||
      t[2] !== a?.markerStart ||
      t[3] !== o ||
      t[4] !== i ||
      t[5] !== r
    ) {
      u = Symbol.for(`react.early_return_sentinel`);
      e: {
        let e = Ed(o, {
          id: r,
          defaultColor: n,
          defaultMarkerStart: a?.markerStart,
          defaultMarkerEnd: a?.markerEnd,
        });
        if (!e.length) {
          u = null;
          break e;
        }
        ((c = `react-flow__marker`), (l = `true`));
        let d;
        (t[10] === i
          ? (d = t[11])
          : ((d = (e) =>
              (0, Z.jsx)(
                qh,
                {
                  id: e.id,
                  type: e.type,
                  color: e.color,
                  width: e.width,
                  height: e.height,
                  markerUnits: e.markerUnits,
                  strokeWidth: e.strokeWidth,
                  orient: e.orient,
                  onError: i,
                },
                e.id,
              )),
            (t[10] = i),
            (t[11] = d)),
          (s = e.map(d)));
      }
      ((t[0] = n),
        (t[1] = a?.markerEnd),
        (t[2] = a?.markerStart),
        (t[3] = o),
        (t[4] = i),
        (t[5] = r),
        (t[6] = s),
        (t[7] = c),
        (t[8] = l),
        (t[9] = u));
    } else ((s = t[6]), (c = t[7]), (l = t[8]), (u = t[9]));
    if (u !== Symbol.for(`react.early_return_sentinel`)) return u;
    let d;
    t[12] === s
      ? (d = t[13])
      : ((d = (0, Z.jsx)(`defs`, { children: s })), (t[12] = s), (t[13] = d));
    let f;
    return (
      t[14] !== c || t[15] !== l || t[16] !== d
        ? ((f = (0, Z.jsx)(`svg`, {
            className: c,
            "aria-hidden": l,
            children: d,
          })),
          (t[14] = c),
          (t[15] = l),
          (t[16] = d),
          (t[17] = f))
        : (f = t[17]),
      f
    );
  };
Jh.displayName = `MarkerDefinitions`;
var Yh = (0, X.memo)(Jh);
function Xh(e) {
  return e.defaultEdgeOptions;
}
function Zh(e) {
  let t = (0, Q.c)(6),
    { optionsStore: n, edgesStore: r } = Tp(),
    i;
  t[0] !== e || t[1] !== n
    ? ((i = (t) => n.getState().pubSub.subscribeToEdge(e, t)),
      (t[0] = e),
      (t[1] = n),
      (t[2] = i))
    : (i = t[2]);
  let a = i,
    o;
  t[3] !== r || t[4] !== e
    ? ((o = () => r.getState().edgeLookup.get(e)),
      (t[3] = r),
      (t[4] = e),
      (t[5] = o))
    : (o = t[5]);
  let s = o;
  return (0, X.useSyncExternalStore)(a, s, s);
}
var Qh = [2, 4];
function $h(e) {
  let t = (0, Q.c)(37),
    n,
    r,
    i,
    a,
    o,
    s,
    c,
    l,
    u,
    d,
    f;
  t[0] === e
    ? ((n = t[1]),
      (r = t[2]),
      (i = t[3]),
      (a = t[4]),
      (o = t[5]),
      (s = t[6]),
      (c = t[7]),
      (l = t[8]),
      (u = t[9]),
      (d = t[10]),
      (f = t[11]))
    : (({
        x: d,
        y: f,
        label: i,
        labelStyle: o,
        labelShowBg: c,
        labelBgStyle: a,
        labelBgPadding: l,
        labelBgBorderRadius: u,
        children: n,
        className: r,
        ...s
      } = e),
      (t[0] = e),
      (t[1] = n),
      (t[2] = r),
      (t[3] = i),
      (t[4] = a),
      (t[5] = o),
      (t[6] = s),
      (t[7] = c),
      (t[8] = l),
      (t[9] = u),
      (t[10] = d),
      (t[11] = f));
  let p = c === void 0 || c,
    m = l === void 0 ? Qh : l,
    h = u === void 0 ? 2 : u,
    g;
  t[12] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((g = { x: 1, y: 0, width: 0, height: 0 }), (t[12] = g))
    : (g = t[12]);
  let [_, v] = (0, X.useState)(g),
    y;
  t[13] === r
    ? (y = t[14])
    : ((y = cr([`react-flow__edge-textwrapper`, r])), (t[13] = r), (t[14] = y));
  let b = y,
    x = (0, X.useRef)(null),
    S;
  t[15] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((S = () => {
        if (x.current) {
          let e = x.current.getBBox();
          v({ x: e.x, y: e.y, width: e.width, height: e.height });
        }
      }),
      (t[15] = S))
    : (S = t[15]);
  let C;
  if (
    (t[16] === i ? (C = t[17]) : ((C = [i]), (t[16] = i), (t[17] = C)),
    (0, X.useEffect)(S, C),
    !i)
  )
    return null;
  let w = `translate(${d - _.width / 2} ${f - _.height / 2})`,
    T = _.width ? `visible` : `hidden`,
    E;
  t[18] !== _.height ||
  t[19] !== _.width ||
  t[20] !== h ||
  t[21] !== m ||
  t[22] !== a ||
  t[23] !== p
    ? ((E =
        p &&
        (0, Z.jsx)(`rect`, {
          width: _.width + 2 * m[0],
          x: -m[0],
          y: -m[1],
          height: _.height + 2 * m[1],
          className: `react-flow__edge-textbg`,
          style: a,
          rx: h,
          ry: h,
        })),
      (t[18] = _.height),
      (t[19] = _.width),
      (t[20] = h),
      (t[21] = m),
      (t[22] = a),
      (t[23] = p),
      (t[24] = E))
    : (E = t[24]);
  let D = _.height / 2,
    O;
  t[25] !== i || t[26] !== o || t[27] !== D
    ? ((O = (0, Z.jsx)(`text`, {
        className: `react-flow__edge-text`,
        y: D,
        dy: `0.3em`,
        ref: x,
        style: o,
        children: i,
      })),
      (t[25] = i),
      (t[26] = o),
      (t[27] = D),
      (t[28] = O))
    : (O = t[28]);
  let k;
  return (
    t[29] !== n ||
    t[30] !== b ||
    t[31] !== s ||
    t[32] !== E ||
    t[33] !== O ||
    t[34] !== w ||
    t[35] !== T
      ? ((k = (0, Z.jsxs)(`g`, {
          transform: w,
          className: b,
          visibility: T,
          ...s,
          children: [E, O, n],
        })),
        (t[29] = n),
        (t[30] = b),
        (t[31] = s),
        (t[32] = E),
        (t[33] = O),
        (t[34] = w),
        (t[35] = T),
        (t[36] = k))
      : (k = t[36]),
    k
  );
}
$h.displayName = `EdgeText`;
var eg = (0, X.memo)($h);
function tg(e) {
  let t = (0, Q.c)(36),
    n,
    r,
    i,
    a,
    o,
    s,
    c,
    l,
    u,
    d,
    f,
    p,
    m,
    h;
  if (t[0] !== e) {
    let {
      path: g,
      labelX: _,
      labelY: v,
      label: y,
      labelStyle: b,
      labelShowBg: x,
      labelBgStyle: S,
      labelBgPadding: C,
      labelBgBorderRadius: w,
      interactionWidth: T,
      ...E
    } = e;
    ((d = g),
      (l = _),
      (u = v),
      (r = y),
      (c = b),
      (s = x),
      (o = S),
      (a = C),
      (i = w),
      (n = T === void 0 ? 20 : T),
      (f = E),
      (p = d),
      (m = `none`),
      (h = cr([`react-flow__edge-path`, E.className])),
      (t[0] = e),
      (t[1] = n),
      (t[2] = r),
      (t[3] = i),
      (t[4] = a),
      (t[5] = o),
      (t[6] = s),
      (t[7] = c),
      (t[8] = l),
      (t[9] = u),
      (t[10] = d),
      (t[11] = f),
      (t[12] = p),
      (t[13] = m),
      (t[14] = h));
  } else
    ((n = t[1]),
      (r = t[2]),
      (i = t[3]),
      (a = t[4]),
      (o = t[5]),
      (s = t[6]),
      (c = t[7]),
      (l = t[8]),
      (u = t[9]),
      (d = t[10]),
      (f = t[11]),
      (p = t[12]),
      (m = t[13]),
      (h = t[14]));
  let g;
  t[15] !== f || t[16] !== p || t[17] !== m || t[18] !== h
    ? ((g = (0, Z.jsx)(`path`, { ...f, d: p, fill: m, className: h })),
      (t[15] = f),
      (t[16] = p),
      (t[17] = m),
      (t[18] = h),
      (t[19] = g))
    : (g = t[19]);
  let _;
  t[20] !== n || t[21] !== d
    ? ((_ = n
        ? (0, Z.jsx)(`path`, {
            d,
            fill: `none`,
            strokeOpacity: 0,
            strokeWidth: n,
            className: `react-flow__edge-interaction`,
          })
        : null),
      (t[20] = n),
      (t[21] = d),
      (t[22] = _))
    : (_ = t[22]);
  let v;
  t[23] !== r ||
  t[24] !== i ||
  t[25] !== a ||
  t[26] !== o ||
  t[27] !== s ||
  t[28] !== c ||
  t[29] !== l ||
  t[30] !== u
    ? ((v =
        r && Tu(l) && Tu(u)
          ? (0, Z.jsx)(eg, {
              x: l,
              y: u,
              label: r,
              labelStyle: c,
              labelShowBg: s,
              labelBgStyle: o,
              labelBgPadding: a,
              labelBgBorderRadius: i,
            })
          : null),
      (t[23] = r),
      (t[24] = i),
      (t[25] = a),
      (t[26] = o),
      (t[27] = s),
      (t[28] = c),
      (t[29] = l),
      (t[30] = u),
      (t[31] = v))
    : (v = t[31]);
  let y;
  return (
    t[32] !== g || t[33] !== _ || t[34] !== v
      ? ((y = (0, Z.jsxs)(Z.Fragment, { children: [g, _, v] })),
        (t[32] = g),
        (t[33] = _),
        (t[34] = v),
        (t[35] = y))
      : (y = t[35]),
    y
  );
}
function ng({ pos: e, x1: t, y1: n, x2: r, y2: i }) {
  return e === Ql.Left || e === Ql.Right
    ? [0.5 * (t + r), n]
    : [t, 0.5 * (n + i)];
}
function rg({
  sourceX: e,
  sourceY: t,
  sourcePosition: n = Ql.Bottom,
  targetX: r,
  targetY: i,
  targetPosition: a = Ql.Top,
}) {
  let [o, s] = ng({ pos: n, x1: e, y1: t, x2: r, y2: i }),
    [c, l] = ng({ pos: a, x1: r, y1: i, x2: e, y2: t }),
    [u, d, f, p] = rd({
      sourceX: e,
      sourceY: t,
      targetX: r,
      targetY: i,
      sourceControlX: o,
      sourceControlY: s,
      targetControlX: c,
      targetControlY: l,
    });
  return [`M${e},${t} C${o},${s} ${c},${l} ${r},${i}`, u, d, f, p];
}
function ig(e) {
  function t(t) {
    let n = (0, Q.c)(22),
      {
        id: r,
        sourceX: i,
        sourceY: a,
        targetX: o,
        targetY: s,
        sourcePosition: c,
        targetPosition: l,
        label: u,
        labelStyle: d,
        labelShowBg: f,
        labelBgStyle: p,
        labelBgPadding: m,
        labelBgBorderRadius: h,
        style: g,
        markerEnd: _,
        markerStart: v,
        interactionWidth: y,
      } = t,
      b;
    n[0] !== c ||
    n[1] !== i ||
    n[2] !== a ||
    n[3] !== l ||
    n[4] !== o ||
    n[5] !== s
      ? ((b = rg({
          sourceX: i,
          sourceY: a,
          sourcePosition: c,
          targetX: o,
          targetY: s,
          targetPosition: l,
        })),
        (n[0] = c),
        (n[1] = i),
        (n[2] = a),
        (n[3] = l),
        (n[4] = o),
        (n[5] = s),
        (n[6] = b))
      : (b = n[6]);
    let [x, S, C] = b,
      w = e.isInternal ? void 0 : r,
      T;
    return (
      n[7] !== w ||
      n[8] !== y ||
      n[9] !== u ||
      n[10] !== h ||
      n[11] !== m ||
      n[12] !== p ||
      n[13] !== f ||
      n[14] !== d ||
      n[15] !== S ||
      n[16] !== C ||
      n[17] !== _ ||
      n[18] !== v ||
      n[19] !== x ||
      n[20] !== g
        ? ((T = (0, Z.jsx)(tg, {
            id: w,
            path: x,
            labelX: S,
            labelY: C,
            label: u,
            labelStyle: d,
            labelShowBg: f,
            labelBgStyle: p,
            labelBgPadding: m,
            labelBgBorderRadius: h,
            style: g,
            markerEnd: _,
            markerStart: v,
            interactionWidth: y,
          })),
          (n[7] = w),
          (n[8] = y),
          (n[9] = u),
          (n[10] = h),
          (n[11] = m),
          (n[12] = p),
          (n[13] = f),
          (n[14] = d),
          (n[15] = S),
          (n[16] = C),
          (n[17] = _),
          (n[18] = v),
          (n[19] = x),
          (n[20] = g),
          (n[21] = T))
        : (T = n[21]),
      T
    );
  }
  return (
    (t.displayName = e.isInternal
      ? `SimpleBezierEdgeInternal`
      : `SimpleBezierEdge`),
    (0, X.memo)(t)
  );
}
ig({ isInternal: !1 });
var ag = ig({ isInternal: !0 });
function og(e) {
  function t(t) {
    let n = (0, Q.c)(25),
      {
        id: r,
        sourceX: i,
        sourceY: a,
        targetX: o,
        targetY: s,
        label: c,
        labelStyle: l,
        labelShowBg: u,
        labelBgStyle: d,
        labelBgPadding: f,
        labelBgBorderRadius: p,
        style: m,
        sourcePosition: h,
        targetPosition: g,
        markerEnd: _,
        markerStart: v,
        pathOptions: y,
        interactionWidth: b,
      } = t,
      x = h === void 0 ? Ql.Bottom : h,
      S = g === void 0 ? Ql.Top : g,
      C = y?.borderRadius,
      w = y?.offset,
      T = y?.stepPosition,
      E;
    n[0] !== x ||
    n[1] !== i ||
    n[2] !== a ||
    n[3] !== C ||
    n[4] !== w ||
    n[5] !== T ||
    n[6] !== S ||
    n[7] !== o ||
    n[8] !== s
      ? ((E = bd({
          sourceX: i,
          sourceY: a,
          sourcePosition: x,
          targetX: o,
          targetY: s,
          targetPosition: S,
          borderRadius: C,
          offset: w,
          stepPosition: T,
        })),
        (n[0] = x),
        (n[1] = i),
        (n[2] = a),
        (n[3] = C),
        (n[4] = w),
        (n[5] = T),
        (n[6] = S),
        (n[7] = o),
        (n[8] = s),
        (n[9] = E))
      : (E = n[9]);
    let [D, O, k] = E,
      A = e.isInternal ? void 0 : r,
      j;
    return (
      n[10] !== A ||
      n[11] !== b ||
      n[12] !== c ||
      n[13] !== p ||
      n[14] !== f ||
      n[15] !== d ||
      n[16] !== u ||
      n[17] !== l ||
      n[18] !== O ||
      n[19] !== k ||
      n[20] !== _ ||
      n[21] !== v ||
      n[22] !== D ||
      n[23] !== m
        ? ((j = (0, Z.jsx)(tg, {
            id: A,
            path: D,
            labelX: O,
            labelY: k,
            label: c,
            labelStyle: l,
            labelShowBg: u,
            labelBgStyle: d,
            labelBgPadding: f,
            labelBgBorderRadius: p,
            style: m,
            markerEnd: _,
            markerStart: v,
            interactionWidth: b,
          })),
          (n[10] = A),
          (n[11] = b),
          (n[12] = c),
          (n[13] = p),
          (n[14] = f),
          (n[15] = d),
          (n[16] = u),
          (n[17] = l),
          (n[18] = O),
          (n[19] = k),
          (n[20] = _),
          (n[21] = v),
          (n[22] = D),
          (n[23] = m),
          (n[24] = j))
        : (j = n[24]),
      j
    );
  }
  return (
    (t.displayName = e.isInternal
      ? `SmoothStepEdgeInternal`
      : `SmoothStepEdge`),
    (0, X.memo)(t)
  );
}
var sg = og({ isInternal: !1 }),
  cg = og({ isInternal: !0 });
function lg(e) {
  function t(t) {
    let n = (0, Q.c)(9),
      r,
      i;
    n[0] === t
      ? ((r = n[1]), (i = n[2]))
      : (({ id: r, ...i } = t), (n[0] = t), (n[1] = r), (n[2] = i));
    let a = e.isInternal ? void 0 : r,
      o = i.pathOptions?.offset,
      s;
    n[3] === o
      ? (s = n[4])
      : ((s = { borderRadius: 0, offset: o }), (n[3] = o), (n[4] = s));
    let c;
    return (
      n[5] !== a || n[6] !== i || n[7] !== s
        ? ((c = (0, Z.jsx)(sg, { ...i, id: a, pathOptions: s })),
          (n[5] = a),
          (n[6] = i),
          (n[7] = s),
          (n[8] = c))
        : (c = n[8]),
      c
    );
  }
  return (
    (t.displayName = e.isInternal ? `StepEdgeInternal` : `StepEdge`),
    (0, X.memo)(t)
  );
}
lg({ isInternal: !1 });
var ug = lg({ isInternal: !0 });
function dg(e) {
  function t(t) {
    let n = (0, Q.c)(20),
      {
        id: r,
        sourceX: i,
        sourceY: a,
        targetX: o,
        targetY: s,
        label: c,
        labelStyle: l,
        labelShowBg: u,
        labelBgStyle: d,
        labelBgPadding: f,
        labelBgBorderRadius: p,
        style: m,
        markerEnd: h,
        markerStart: g,
        interactionWidth: _,
      } = t,
      v;
    n[0] !== i || n[1] !== a || n[2] !== o || n[3] !== s
      ? ((v = pd({ sourceX: i, sourceY: a, targetX: o, targetY: s })),
        (n[0] = i),
        (n[1] = a),
        (n[2] = o),
        (n[3] = s),
        (n[4] = v))
      : (v = n[4]);
    let [y, b, x] = v,
      S = e.isInternal ? void 0 : r,
      C;
    return (
      n[5] !== S ||
      n[6] !== _ ||
      n[7] !== c ||
      n[8] !== p ||
      n[9] !== f ||
      n[10] !== d ||
      n[11] !== u ||
      n[12] !== l ||
      n[13] !== b ||
      n[14] !== x ||
      n[15] !== h ||
      n[16] !== g ||
      n[17] !== y ||
      n[18] !== m
        ? ((C = (0, Z.jsx)(tg, {
            id: S,
            path: y,
            labelX: b,
            labelY: x,
            label: c,
            labelStyle: l,
            labelShowBg: u,
            labelBgStyle: d,
            labelBgPadding: f,
            labelBgBorderRadius: p,
            style: m,
            markerEnd: h,
            markerStart: g,
            interactionWidth: _,
          })),
          (n[5] = S),
          (n[6] = _),
          (n[7] = c),
          (n[8] = p),
          (n[9] = f),
          (n[10] = d),
          (n[11] = u),
          (n[12] = l),
          (n[13] = b),
          (n[14] = x),
          (n[15] = h),
          (n[16] = g),
          (n[17] = y),
          (n[18] = m),
          (n[19] = C))
        : (C = n[19]),
      C
    );
  }
  return (
    (t.displayName = e.isInternal ? `StraightEdgeInternal` : `StraightEdge`),
    (0, X.memo)(t)
  );
}
dg({ isInternal: !1 });
var fg = dg({ isInternal: !0 });
function pg(e) {
  function t(t) {
    let n = (0, Q.c)(23),
      {
        id: r,
        sourceX: i,
        sourceY: a,
        targetX: o,
        targetY: s,
        sourcePosition: c,
        targetPosition: l,
        label: u,
        labelStyle: d,
        labelShowBg: f,
        labelBgStyle: p,
        labelBgPadding: m,
        labelBgBorderRadius: h,
        style: g,
        markerEnd: _,
        markerStart: v,
        pathOptions: y,
        interactionWidth: b,
      } = t,
      x = c === void 0 ? Ql.Bottom : c,
      S = l === void 0 ? Ql.Top : l,
      C = y?.curvature,
      w;
    n[0] !== x ||
    n[1] !== i ||
    n[2] !== a ||
    n[3] !== C ||
    n[4] !== S ||
    n[5] !== o ||
    n[6] !== s
      ? ((w = od({
          sourceX: i,
          sourceY: a,
          sourcePosition: x,
          targetX: o,
          targetY: s,
          targetPosition: S,
          curvature: C,
        })),
        (n[0] = x),
        (n[1] = i),
        (n[2] = a),
        (n[3] = C),
        (n[4] = S),
        (n[5] = o),
        (n[6] = s),
        (n[7] = w))
      : (w = n[7]);
    let [T, E, D] = w,
      O = e.isInternal ? void 0 : r,
      k;
    return (
      n[8] !== O ||
      n[9] !== b ||
      n[10] !== u ||
      n[11] !== h ||
      n[12] !== m ||
      n[13] !== p ||
      n[14] !== f ||
      n[15] !== d ||
      n[16] !== E ||
      n[17] !== D ||
      n[18] !== _ ||
      n[19] !== v ||
      n[20] !== T ||
      n[21] !== g
        ? ((k = (0, Z.jsx)(tg, {
            id: O,
            path: T,
            labelX: E,
            labelY: D,
            label: u,
            labelStyle: d,
            labelShowBg: f,
            labelBgStyle: p,
            labelBgPadding: m,
            labelBgBorderRadius: h,
            style: g,
            markerEnd: _,
            markerStart: v,
            interactionWidth: b,
          })),
          (n[8] = O),
          (n[9] = b),
          (n[10] = u),
          (n[11] = h),
          (n[12] = m),
          (n[13] = p),
          (n[14] = f),
          (n[15] = d),
          (n[16] = E),
          (n[17] = D),
          (n[18] = _),
          (n[19] = v),
          (n[20] = T),
          (n[21] = g),
          (n[22] = k))
        : (k = n[22]),
      k
    );
  }
  return (
    (t.displayName = e.isInternal ? `BezierEdgeInternal` : `BezierEdge`),
    (0, X.memo)(t)
  );
}
pg({ isInternal: !1 });
var mg = {
    default: pg({ isInternal: !0 }),
    straight: fg,
    step: ug,
    smoothstep: cg,
    simplebezier: ag,
  },
  hg = {
    sourceX: null,
    sourceY: null,
    targetX: null,
    targetY: null,
    sourcePosition: null,
    targetPosition: null,
    zIndex: void 0,
  },
  gg = (e, t, n) => (n === Ql.Left ? e - t : n === Ql.Right ? e + t : e),
  _g = (e, t, n) => (n === Ql.Top ? e - t : n === Ql.Bottom ? e + t : e),
  vg = `react-flow__edgeupdater`;
function yg(e) {
  let t = (0, Q.c)(18),
    {
      position: n,
      centerX: r,
      centerY: i,
      radius: a,
      onMouseDown: o,
      onMouseEnter: s,
      onMouseOut: c,
      type: l,
    } = e,
    u = a === void 0 ? 10 : a,
    d = `${vg}-${l}`,
    f;
  t[0] === d ? (f = t[1]) : ((f = cr([vg, d])), (t[0] = d), (t[1] = f));
  let p;
  t[2] !== r || t[3] !== n || t[4] !== u
    ? ((p = gg(r, u, n)), (t[2] = r), (t[3] = n), (t[4] = u), (t[5] = p))
    : (p = t[5]);
  let m;
  t[6] !== i || t[7] !== n || t[8] !== u
    ? ((m = _g(i, u, n)), (t[6] = i), (t[7] = n), (t[8] = u), (t[9] = m))
    : (m = t[9]);
  let h;
  return (
    t[10] !== o ||
    t[11] !== s ||
    t[12] !== c ||
    t[13] !== u ||
    t[14] !== f ||
    t[15] !== p ||
    t[16] !== m
      ? ((h = (0, Z.jsx)(`circle`, {
          onMouseDown: o,
          onMouseEnter: s,
          onMouseOut: c,
          className: f,
          cx: p,
          cy: m,
          r: u,
          stroke: `transparent`,
          fill: `transparent`,
        })),
        (t[10] = o),
        (t[11] = s),
        (t[12] = c),
        (t[13] = u),
        (t[14] = f),
        (t[15] = p),
        (t[16] = m),
        (t[17] = h))
      : (h = t[17]),
    h
  );
}
function bg(e) {
  let t = (0, Q.c)(43),
    {
      isReconnectable: n,
      reconnectRadius: r,
      edge: i,
      sourceX: a,
      sourceY: o,
      targetX: s,
      targetY: c,
      sourcePosition: l,
      targetPosition: u,
      onReconnect: d,
      onReconnectStart: f,
      onReconnectEnd: p,
      setReconnecting: m,
      setUpdateHover: h,
    } = e,
    {
      optionsStore: g,
      viewportStore: _,
      connectionStore: v,
      nodesStore: y,
    } = Tp(),
    b;
  t[0] !== v ||
  t[1] !== i ||
  t[2] !== y ||
  t[3] !== d ||
  t[4] !== p ||
  t[5] !== f ||
  t[6] !== g ||
  t[7] !== m ||
  t[8] !== _
    ? ((b = (e, t) => {
        if (e.button !== 0) return;
        let {
            autoPanOnConnect: n,
            domNode: r,
            connectionMode: a,
            connectionRadius: o,
            onConnectStart: s,
            cancelConnection: c,
            rfId: l,
            panBy: u,
            updateConnection: h,
          } = g.getState(),
          { nodeLookup: b } = y.getState(),
          x = t.type === `target`;
        df.onPointerDown(e.nativeEvent, {
          autoPanOnConnect: n,
          connectionMode: a,
          connectionRadius: o,
          domNode: r,
          handleId: t.id,
          nodeId: t.nodeId,
          nodeLookup: b,
          isTarget: x,
          edgeUpdaterType: t.type,
          lib: `react`,
          flowId: l,
          cancelConnection: c,
          panBy: u,
          isValidConnection: (...e) => {
            let t = e;
            return g.getState().isValidConnection?.(...t) ?? !0;
          },
          onConnect: (e) => d?.(i, e),
          onConnectStart: (n, r) => {
            (m(!0), f?.(e, i, t.type), s?.(n, r));
          },
          onConnectEnd: (...e) => {
            let t = e;
            return g.getState().onConnectEnd?.(...t);
          },
          onReconnectEnd: (e, n) => {
            (m(!1), p?.(e, i, t.type, n));
          },
          updateConnection: h,
          getTransform: () => _.getState().transform,
          getFromHandle: () => v.getState().connection.fromHandle,
          dragThreshold: g.getState().connectionDragThreshold,
          handleDomNode: e.currentTarget,
        });
      }),
      (t[0] = v),
      (t[1] = i),
      (t[2] = y),
      (t[3] = d),
      (t[4] = p),
      (t[5] = f),
      (t[6] = g),
      (t[7] = m),
      (t[8] = _),
      (t[9] = b))
    : (b = t[9]);
  let x = b,
    S;
  t[10] !== i.target || t[11] !== i.targetHandle || t[12] !== x
    ? ((S = (e) =>
        x(e, { nodeId: i.target, id: i.targetHandle ?? null, type: `target` })),
      (t[10] = i.target),
      (t[11] = i.targetHandle),
      (t[12] = x),
      (t[13] = S))
    : (S = t[13]);
  let C = S,
    w;
  t[14] !== i.source || t[15] !== i.sourceHandle || t[16] !== x
    ? ((w = (e) =>
        x(e, { nodeId: i.source, id: i.sourceHandle ?? null, type: `source` })),
      (t[14] = i.source),
      (t[15] = i.sourceHandle),
      (t[16] = x),
      (t[17] = w))
    : (w = t[17]);
  let T = w,
    E;
  t[18] === h ? (E = t[19]) : ((E = () => h(!0)), (t[18] = h), (t[19] = E));
  let D = E,
    O;
  t[20] === h ? (O = t[21]) : ((O = () => h(!1)), (t[20] = h), (t[21] = O));
  let k = O,
    A;
  t[22] !== n ||
  t[23] !== D ||
  t[24] !== k ||
  t[25] !== C ||
  t[26] !== r ||
  t[27] !== l ||
  t[28] !== a ||
  t[29] !== o
    ? ((A =
        (n === !0 || n === `source`) &&
        (0, Z.jsx)(yg, {
          position: l,
          centerX: a,
          centerY: o,
          radius: r,
          onMouseDown: C,
          onMouseEnter: D,
          onMouseOut: k,
          type: `source`,
        })),
      (t[22] = n),
      (t[23] = D),
      (t[24] = k),
      (t[25] = C),
      (t[26] = r),
      (t[27] = l),
      (t[28] = a),
      (t[29] = o),
      (t[30] = A))
    : (A = t[30]);
  let j;
  t[31] !== n ||
  t[32] !== D ||
  t[33] !== k ||
  t[34] !== T ||
  t[35] !== r ||
  t[36] !== u ||
  t[37] !== s ||
  t[38] !== c
    ? ((j =
        (n === !0 || n === `target`) &&
        (0, Z.jsx)(yg, {
          position: u,
          centerX: s,
          centerY: c,
          radius: r,
          onMouseDown: T,
          onMouseEnter: D,
          onMouseOut: k,
          type: `target`,
        })),
      (t[31] = n),
      (t[32] = D),
      (t[33] = k),
      (t[34] = T),
      (t[35] = r),
      (t[36] = u),
      (t[37] = s),
      (t[38] = c),
      (t[39] = j))
    : (j = t[39]);
  let M;
  return (
    t[40] !== A || t[41] !== j
      ? ((M = (0, Z.jsxs)(Z.Fragment, { children: [A, j] })),
        (t[40] = A),
        (t[41] = j),
        (t[42] = M))
      : (M = t[42]),
    M
  );
}
function xg(e) {
  let t = (0, Q.c)(110),
    {
      id: n,
      edgesFocusable: r,
      edgesReconnectable: i,
      elementsSelectable: a,
      onClick: o,
      onDoubleClick: s,
      onContextMenu: c,
      onMouseEnter: l,
      onMouseMove: u,
      onMouseLeave: d,
      reconnectRadius: f,
      onReconnect: p,
      onReconnectStart: m,
      onReconnectEnd: h,
      rfId: g,
      edgeTypes: _,
      noPanClassName: v,
      onError: y,
      disableKeyboardA11y: b,
      connectionMode: x,
      elevateEdgesOnSelect: S,
      zIndexMode: C,
      defaultEdgeOptions: w,
    } = e,
    T = Zh(n);
  T = w ? { ...w, ...T } : T;
  let E = T.type || `default`,
    D = _?.[E] || mg[E];
  D === void 0 &&
    (y?.(`011`, Hl.error011(E)),
    (E = `default`),
    (D = _?.default || mg.default));
  let O = !!(T.focusable || (r && T.focusable === void 0)),
    k = p !== void 0 && (T.reconnectable || (i && T.reconnectable === void 0)),
    A = !!(T.selectable || (a && T.selectable === void 0)),
    j = (0, X.useRef)(null),
    [M, N] = (0, X.useState)(!1),
    [P, F] = (0, X.useState)(!1),
    { optionsStore: I } = Tp(),
    L = Mh(T.source),
    R = Mh(T.target),
    z = T.zIndex,
    B;
  e: {
    if (!L || !R) {
      B = hg;
      break e;
    }
    let e = T.sourceHandle || null,
      r = T.targetHandle || null,
      i;
    t[0] !== x ||
    t[1] !== n ||
    t[2] !== y ||
    t[3] !== L ||
    t[4] !== e ||
    t[5] !== r ||
    t[6] !== R
      ? ((i = Sd({
          id: n,
          sourceNode: L,
          targetNode: R,
          sourceHandle: e,
          targetHandle: r,
          connectionMode: x,
          onError: y,
        })),
        (t[0] = x),
        (t[1] = n),
        (t[2] = y),
        (t[3] = L),
        (t[4] = e),
        (t[5] = r),
        (t[6] = R),
        (t[7] = i))
      : (i = t[7]);
    let a = i,
      o;
    t[8] !== T.selected ||
    t[9] !== T.zIndex ||
    t[10] !== S ||
    t[11] !== L ||
    t[12] !== R ||
    t[13] !== C
      ? ((o = cd({
          selected: T.selected,
          zIndex: T.zIndex,
          sourceNode: L,
          targetNode: R,
          elevateOnSelect: S,
          zIndexMode: C,
        })),
        (t[8] = T.selected),
        (t[9] = T.zIndex),
        (t[10] = S),
        (t[11] = L),
        (t[12] = R),
        (t[13] = C),
        (t[14] = o))
      : (o = t[14]);
    let s = o,
      c = a || hg,
      l;
    (t[15] !== c || t[16] !== s
      ? ((l = { ...c, zIndex: s }), (t[15] = c), (t[16] = s), (t[17] = l))
      : (l = t[17]),
      (B = l));
  }
  let {
      zIndex: V,
      sourceX: H,
      sourceY: U,
      targetX: W,
      targetY: G,
      sourcePosition: K,
      targetPosition: q,
    } = B,
    J = V === void 0 ? z : V,
    ee;
  t[18] !== T.markerStart || t[19] !== g
    ? ((ee = T.markerStart ? `url('#${Td(T.markerStart, g)}')` : void 0),
      (t[18] = T.markerStart),
      (t[19] = g),
      (t[20] = ee))
    : (ee = t[20]);
  let te = ee,
    ne;
  t[21] !== T.markerEnd || t[22] !== g
    ? ((ne = T.markerEnd ? `url('#${Td(T.markerEnd, g)}')` : void 0),
      (t[21] = T.markerEnd),
      (t[22] = g),
      (t[23] = ne))
    : (ne = t[23]);
  let re = ne;
  if (T.hidden || H === null || U === null || W === null || G === null)
    return null;
  let ie;
  t[24] !== T || t[25] !== n || t[26] !== A || t[27] !== o || t[28] !== I
    ? ((ie = (e) => {
        let {
          addSelectedEdges: t,
          unselectNodesAndEdges: r,
          multiSelectionActive: i,
          nodesSelectionActive: a,
        } = I.getState();
        (A &&
          (a && I.setState({ nodesSelectionActive: !1 }),
          T.selected && i
            ? (r({ nodes: [], edges: [T] }), j.current?.blur())
            : t([n])),
          o && o(e, T));
      }),
      (t[24] = T),
      (t[25] = n),
      (t[26] = A),
      (t[27] = o),
      (t[28] = I),
      (t[29] = ie))
    : (ie = t[29]);
  let ae = ie,
    Y;
  t[30] !== T || t[31] !== s
    ? ((Y = s
        ? (e) => {
            s(e, { ...T });
          }
        : void 0),
      (t[30] = T),
      (t[31] = s),
      (t[32] = Y))
    : (Y = t[32]);
  let oe = Y,
    se;
  t[33] !== T || t[34] !== c
    ? ((se = c
        ? (e) => {
            c(e, { ...T });
          }
        : void 0),
      (t[33] = T),
      (t[34] = c),
      (t[35] = se))
    : (se = t[35]);
  let ce = se,
    le;
  t[36] !== T || t[37] !== l
    ? ((le = l
        ? (e) => {
            l(e, { ...T });
          }
        : void 0),
      (t[36] = T),
      (t[37] = l),
      (t[38] = le))
    : (le = t[38]);
  let ue = le,
    de;
  t[39] !== T || t[40] !== u
    ? ((de = u
        ? (e) => {
            u(e, { ...T });
          }
        : void 0),
      (t[39] = T),
      (t[40] = u),
      (t[41] = de))
    : (de = t[41]);
  let fe = de,
    pe;
  t[42] !== T || t[43] !== d
    ? ((pe = d
        ? (e) => {
            d(e, { ...T });
          }
        : void 0),
      (t[42] = T),
      (t[43] = d),
      (t[44] = pe))
    : (pe = t[44]);
  let me = pe,
    he;
  t[45] !== b || t[46] !== T || t[47] !== n || t[48] !== A || t[49] !== I
    ? ((he = (e) => {
        if (!b && Wl.includes(e.key) && A) {
          let { unselectNodesAndEdges: t, addSelectedEdges: r } = I.getState();
          e.key === `Escape` ? (j.current?.blur(), t({ edges: [T] })) : r([n]);
        }
      }),
      (t[45] = b),
      (t[46] = T),
      (t[47] = n),
      (t[48] = A),
      (t[49] = I),
      (t[50] = he))
    : (he = t[50]);
  let ge = he,
    _e;
  t[51] === J
    ? (_e = t[52])
    : ((_e = { zIndex: J }), (t[51] = J), (t[52] = _e));
  let ve = `react-flow__edge-${E}`,
    ye = !A && !o,
    be;
  t[53] !== T.animated ||
  t[54] !== T.className ||
  t[55] !== T.selected ||
  t[56] !== A ||
  t[57] !== v ||
  t[58] !== ve ||
  t[59] !== ye ||
  t[60] !== M
    ? ((be = cr([
        `react-flow__edge`,
        ve,
        T.className,
        v,
        {
          selected: T.selected,
          animated: T.animated,
          inactive: ye,
          updating: M,
          selectable: A,
        },
      ])),
      (t[53] = T.animated),
      (t[54] = T.className),
      (t[55] = T.selected),
      (t[56] = A),
      (t[57] = v),
      (t[58] = ve),
      (t[59] = ye),
      (t[60] = M),
      (t[61] = be))
    : (be = t[61]);
  let xe = O ? ge : void 0,
    Se = O ? 0 : void 0,
    Ce = T.ariaRole ?? (O ? `group` : `img`),
    we = `rf__edge-${n}`,
    Te =
      T.ariaLabel === null
        ? void 0
        : T.ariaLabel || `Edge from ${T.source} to ${T.target}`,
    Ee = O ? `${Fp}-${g}` : void 0,
    De;
  t[62] !== D ||
  t[63] !== T ||
  t[64] !== n ||
  t[65] !== A ||
  t[66] !== re ||
  t[67] !== te ||
  t[68] !== P ||
  t[69] !== K ||
  t[70] !== H ||
  t[71] !== U ||
  t[72] !== q ||
  t[73] !== W ||
  t[74] !== G
    ? ((De =
        !P &&
        (0, Z.jsx)(D, {
          id: n,
          source: T.source,
          target: T.target,
          type: T.type,
          selected: T.selected,
          animated: T.animated,
          selectable: A,
          deletable: T.deletable ?? !0,
          label: T.label,
          labelStyle: T.labelStyle,
          labelShowBg: T.labelShowBg,
          labelBgStyle: T.labelBgStyle,
          labelBgPadding: T.labelBgPadding,
          labelBgBorderRadius: T.labelBgBorderRadius,
          sourceX: H,
          sourceY: U,
          targetX: W,
          targetY: G,
          sourcePosition: K,
          targetPosition: q,
          data: T.data,
          style: T.style,
          sourceHandleId: T.sourceHandle,
          targetHandleId: T.targetHandle,
          markerStart: te,
          markerEnd: re,
          pathOptions: `pathOptions` in T ? T.pathOptions : void 0,
          interactionWidth: T.interactionWidth,
        })),
      (t[62] = D),
      (t[63] = T),
      (t[64] = n),
      (t[65] = A),
      (t[66] = re),
      (t[67] = te),
      (t[68] = P),
      (t[69] = K),
      (t[70] = H),
      (t[71] = U),
      (t[72] = q),
      (t[73] = W),
      (t[74] = G),
      (t[75] = De))
    : (De = t[75]);
  let Oe;
  t[76] !== T ||
  t[77] !== k ||
  t[78] !== p ||
  t[79] !== h ||
  t[80] !== m ||
  t[81] !== f ||
  t[82] !== K ||
  t[83] !== H ||
  t[84] !== U ||
  t[85] !== q ||
  t[86] !== W ||
  t[87] !== G
    ? ((Oe =
        k &&
        (0, Z.jsx)(bg, {
          edge: T,
          isReconnectable: k,
          reconnectRadius: f,
          onReconnect: p,
          onReconnectStart: m,
          onReconnectEnd: h,
          sourceX: H,
          sourceY: U,
          targetX: W,
          targetY: G,
          sourcePosition: K,
          targetPosition: q,
          setUpdateHover: N,
          setReconnecting: F,
        })),
      (t[76] = T),
      (t[77] = k),
      (t[78] = p),
      (t[79] = h),
      (t[80] = m),
      (t[81] = f),
      (t[82] = K),
      (t[83] = H),
      (t[84] = U),
      (t[85] = q),
      (t[86] = W),
      (t[87] = G),
      (t[88] = Oe))
    : (Oe = t[88]);
  let ke;
  t[89] !== T.domAttributes ||
  t[90] !== n ||
  t[91] !== ae ||
  t[92] !== ce ||
  t[93] !== oe ||
  t[94] !== ue ||
  t[95] !== me ||
  t[96] !== fe ||
  t[97] !== be ||
  t[98] !== xe ||
  t[99] !== Se ||
  t[100] !== Ce ||
  t[101] !== we ||
  t[102] !== Te ||
  t[103] !== Ee ||
  t[104] !== De ||
  t[105] !== Oe
    ? ((ke = (0, Z.jsxs)(`g`, {
        className: be,
        onClick: ae,
        onDoubleClick: oe,
        onContextMenu: ce,
        onMouseEnter: ue,
        onMouseMove: fe,
        onMouseLeave: me,
        onKeyDown: xe,
        tabIndex: Se,
        role: Ce,
        "aria-roledescription": `edge`,
        "data-id": n,
        "data-testid": we,
        "aria-label": Te,
        "aria-describedby": Ee,
        ref: j,
        ...T.domAttributes,
        children: [De, Oe],
      })),
      (t[89] = T.domAttributes),
      (t[90] = n),
      (t[91] = ae),
      (t[92] = ce),
      (t[93] = oe),
      (t[94] = ue),
      (t[95] = me),
      (t[96] = fe),
      (t[97] = be),
      (t[98] = xe),
      (t[99] = Se),
      (t[100] = Ce),
      (t[101] = we),
      (t[102] = Te),
      (t[103] = Ee),
      (t[104] = De),
      (t[105] = Oe),
      (t[106] = ke))
    : (ke = t[106]);
  let Ae;
  return (
    t[107] !== _e || t[108] !== ke
      ? ((Ae = (0, Z.jsx)(`svg`, { style: _e, children: ke })),
        (t[107] = _e),
        (t[108] = ke),
        (t[109] = Ae))
      : (Ae = t[109]),
    Ae
  );
}
var Sg = (0, X.memo)(xg);
function Cg(e) {
  let t = (0, Q.c)(54),
    {
      defaultMarkerColor: n,
      onlyRenderVisibleElements: r,
      rfId: i,
      edgeTypes: a,
      noPanClassName: o,
      onReconnect: s,
      onEdgeContextMenu: c,
      onEdgeMouseEnter: l,
      onEdgeMouseMove: u,
      onEdgeMouseLeave: d,
      onEdgeClick: f,
      reconnectRadius: p,
      onEdgeDoubleClick: m,
      onReconnectStart: h,
      onReconnectEnd: g,
      disableKeyboardA11y: _,
    } = e,
    v = $(jg),
    y = $(Ag),
    b = $(kg),
    x = $(Og),
    S = $(Dg),
    C = $(Eg),
    w = $(Tg),
    T = $(wg),
    E = Hh(r),
    D;
  t[0] !== n || t[1] !== x || t[2] !== i
    ? ((D = (0, Z.jsx)(Yh, { defaultColor: n, rfId: i, onError: x })),
      (t[0] = n),
      (t[1] = x),
      (t[2] = i),
      (t[3] = D))
    : (D = t[3]);
  let O;
  if (
    t[4] !== S ||
    t[5] !== T ||
    t[6] !== _ ||
    t[7] !== E ||
    t[8] !== a ||
    t[9] !== v ||
    t[10] !== y ||
    t[11] !== b ||
    t[12] !== C ||
    t[13] !== o ||
    t[14] !== f ||
    t[15] !== c ||
    t[16] !== m ||
    t[17] !== l ||
    t[18] !== d ||
    t[19] !== u ||
    t[20] !== x ||
    t[21] !== s ||
    t[22] !== g ||
    t[23] !== h ||
    t[24] !== p ||
    t[25] !== i ||
    t[26] !== w
  ) {
    let e;
    (t[28] !== S ||
    t[29] !== T ||
    t[30] !== _ ||
    t[31] !== a ||
    t[32] !== v ||
    t[33] !== y ||
    t[34] !== b ||
    t[35] !== C ||
    t[36] !== o ||
    t[37] !== f ||
    t[38] !== c ||
    t[39] !== m ||
    t[40] !== l ||
    t[41] !== d ||
    t[42] !== u ||
    t[43] !== x ||
    t[44] !== s ||
    t[45] !== g ||
    t[46] !== h ||
    t[47] !== p ||
    t[48] !== i ||
    t[49] !== w
      ? ((e = (e) =>
          (0, Z.jsx)(
            Sg,
            {
              id: e,
              edgesFocusable: v,
              edgesReconnectable: y,
              elementsSelectable: b,
              noPanClassName: o,
              onReconnect: s,
              onContextMenu: c,
              onMouseEnter: l,
              onMouseMove: u,
              onMouseLeave: d,
              onClick: f,
              reconnectRadius: p,
              onDoubleClick: m,
              onReconnectStart: h,
              onReconnectEnd: g,
              rfId: i,
              onError: x,
              edgeTypes: a,
              disableKeyboardA11y: _,
              connectionMode: S,
              elevateEdgesOnSelect: C,
              zIndexMode: w,
              defaultEdgeOptions: T,
            },
            e,
          )),
        (t[28] = S),
        (t[29] = T),
        (t[30] = _),
        (t[31] = a),
        (t[32] = v),
        (t[33] = y),
        (t[34] = b),
        (t[35] = C),
        (t[36] = o),
        (t[37] = f),
        (t[38] = c),
        (t[39] = m),
        (t[40] = l),
        (t[41] = d),
        (t[42] = u),
        (t[43] = x),
        (t[44] = s),
        (t[45] = g),
        (t[46] = h),
        (t[47] = p),
        (t[48] = i),
        (t[49] = w),
        (t[50] = e))
      : (e = t[50]),
      (O = E.map(e)),
      (t[4] = S),
      (t[5] = T),
      (t[6] = _),
      (t[7] = E),
      (t[8] = a),
      (t[9] = v),
      (t[10] = y),
      (t[11] = b),
      (t[12] = C),
      (t[13] = o),
      (t[14] = f),
      (t[15] = c),
      (t[16] = m),
      (t[17] = l),
      (t[18] = d),
      (t[19] = u),
      (t[20] = x),
      (t[21] = s),
      (t[22] = g),
      (t[23] = h),
      (t[24] = p),
      (t[25] = i),
      (t[26] = w),
      (t[27] = O));
  } else O = t[27];
  let k;
  return (
    t[51] !== D || t[52] !== O
      ? ((k = (0, Z.jsxs)(`div`, {
          className: `react-flow__edges`,
          children: [D, O],
        })),
        (t[51] = D),
        (t[52] = O),
        (t[53] = k))
      : (k = t[53]),
    k
  );
}
function wg(e) {
  return e.defaultEdgeOptions;
}
function Tg(e) {
  return e.zIndexMode;
}
function Eg(e) {
  return e.elevateEdgesOnSelect;
}
function Dg(e) {
  return e.connectionMode;
}
function Og(e) {
  return e.onError;
}
function kg(e) {
  return e.elementsSelectable;
}
function Ag(e) {
  return e.edgesReconnectable;
}
function jg(e) {
  return e.edgesFocusable;
}
Cg.displayName = `EdgeRenderer`;
var Mg = (0, X.memo)(Cg),
  Ng = (e) => `translate(${e[0]}px,${e[1]}px) scale(${e[2]})`;
function Pg(e) {
  let t = (0, Q.c)(12),
    { children: n } = e,
    { viewportStore: r } = Tp(),
    i = (0, X.useRef)(null),
    a;
  t[0] === r
    ? (a = t[1])
    : ((a = () => r.getState().transform), (t[0] = r), (t[1] = a));
  let [o] = (0, X.useState)(a),
    s,
    c;
  (t[2] === r
    ? ((s = t[3]), (c = t[4]))
    : ((s = () => {
        let e = null,
          t = () => {
            let t = r.getState().transform;
            (e && t[0] === e[0] && t[1] === e[1] && t[2] === e[2]) ||
              ((e = t), i.current && (i.current.style.transform = Ng(t)));
          };
        return (t(), r.subscribe(t));
      }),
      (c = [r]),
      (t[2] = r),
      (t[3] = s),
      (t[4] = c)),
    mm(s, c));
  let l;
  t[5] === o ? (l = t[6]) : ((l = Ng(o)), (t[5] = o), (t[6] = l));
  let u;
  t[7] === l ? (u = t[8]) : ((u = { transform: l }), (t[7] = l), (t[8] = u));
  let d;
  return (
    t[9] !== n || t[10] !== u
      ? ((d = (0, Z.jsx)(`div`, {
          ref: i,
          className: `react-flow__viewport xyflow__viewport react-flow__container`,
          style: u,
          children: n,
        })),
        (t[9] = n),
        (t[10] = u),
        (t[11] = d))
      : (d = t[11]),
    d
  );
}
function Fg(e) {
  let t = (0, Q.c)(6),
    n = Sm(),
    r = (0, X.useRef)(!1),
    i;
  t[0] !== e || t[1] !== n
    ? ((i = () => {
        !r.current &&
          n.viewportInitialized &&
          e &&
          (setTimeout(() => e(n), 1), (r.current = !0));
      }),
      (t[0] = e),
      (t[1] = n),
      (t[2] = i))
    : (i = t[2]);
  let a;
  (t[3] !== e || t[4] !== n.viewportInitialized
    ? ((a = [e, n.viewportInitialized]),
      (t[3] = e),
      (t[4] = n.viewportInitialized),
      (t[5] = a))
    : (a = t[5]),
    (0, X.useEffect)(i, a));
}
function Ig(e) {
  let t = (0, Q.c)(5),
    n = $(Lg)?.syncViewport,
    { viewportStore: r } = Tp(),
    i,
    a;
  return (
    t[0] !== n || t[1] !== e || t[2] !== r
      ? ((i = () => {
          e && (n?.(e), r.setState({ transform: [e.x, e.y, e.zoom] }));
        }),
        (a = [e, n, r]),
        (t[0] = n),
        (t[1] = e),
        (t[2] = r),
        (t[3] = i),
        (t[4] = a))
      : ((i = t[3]), (a = t[4])),
    (0, X.useEffect)(i, a),
    null
  );
}
function Lg(e) {
  return e.panZoom;
}
function Rg(e) {
  let t = (0, Q.c)(15),
    { containerStyle: n, style: r, type: i, component: a } = e,
    o = $(Vg),
    s = Ep(Bg),
    c = Ep(zg),
    { connection: l } = Dp(),
    { isValid: u, inProgress: d } = l;
  if (!(s && o && d)) return null;
  let f;
  t[0] === u
    ? (f = t[1])
    : ((f = cr([`react-flow__connection`, Wu(u)])), (t[0] = u), (t[1] = f));
  let p;
  t[2] !== a || t[3] !== u || t[4] !== r || t[5] !== i
    ? ((p = (0, Z.jsx)(Hg, {
        style: r,
        type: i,
        CustomComponent: a,
        isValid: u,
      })),
      (t[2] = a),
      (t[3] = u),
      (t[4] = r),
      (t[5] = i),
      (t[6] = p))
    : (p = t[6]);
  let m;
  t[7] !== f || t[8] !== p
    ? ((m = (0, Z.jsx)(`g`, { className: f, children: p })),
      (t[7] = f),
      (t[8] = p),
      (t[9] = m))
    : (m = t[9]);
  let h;
  return (
    t[10] !== n || t[11] !== c || t[12] !== m || t[13] !== s
      ? ((h = (0, Z.jsx)(`svg`, {
          style: n,
          width: s,
          height: c,
          className: `react-flow__connectionline react-flow__container`,
          children: m,
        })),
        (t[10] = n),
        (t[11] = c),
        (t[12] = m),
        (t[13] = s),
        (t[14] = h))
      : (h = t[14]),
    h
  );
}
function zg(e) {
  return e.height;
}
function Bg(e) {
  return e.width;
}
function Vg(e) {
  return e.nodesConnectable;
}
var Hg = (e) => {
  let t = (0, Q.c)(29),
    { style: n, type: r, CustomComponent: i, isValid: a } = e,
    o = r === void 0 ? Xl.Bezier : r,
    {
      inProgress: s,
      from: c,
      fromNode: l,
      fromHandle: u,
      fromPosition: d,
      to: f,
      toNode: p,
      toHandle: m,
      toPosition: h,
      pointer: g,
    } = sh();
  if (!s) return;
  if (i) {
    let e = c.x,
      r = c.y,
      s = f.x,
      _ = f.y,
      v;
    t[0] === a ? (v = t[1]) : ((v = Wu(a)), (t[0] = a), (t[1] = v));
    let y;
    return (
      t[2] !== i ||
      t[3] !== c.x ||
      t[4] !== c.y ||
      t[5] !== u ||
      t[6] !== l ||
      t[7] !== d ||
      t[8] !== g ||
      t[9] !== n ||
      t[10] !== v ||
      t[11] !== f.x ||
      t[12] !== f.y ||
      t[13] !== m ||
      t[14] !== p ||
      t[15] !== h ||
      t[16] !== o
        ? ((y = (0, Z.jsx)(i, {
            connectionLineType: o,
            connectionLineStyle: n,
            fromNode: l,
            fromHandle: u,
            fromX: e,
            fromY: r,
            toX: s,
            toY: _,
            fromPosition: d,
            toPosition: h,
            connectionStatus: v,
            toNode: p,
            toHandle: m,
            pointer: g,
          })),
          (t[2] = i),
          (t[3] = c.x),
          (t[4] = c.y),
          (t[5] = u),
          (t[6] = l),
          (t[7] = d),
          (t[8] = g),
          (t[9] = n),
          (t[10] = v),
          (t[11] = f.x),
          (t[12] = f.y),
          (t[13] = m),
          (t[14] = p),
          (t[15] = h),
          (t[16] = o),
          (t[17] = y))
        : (y = t[17]),
      y
    );
  }
  let _;
  if (
    t[18] !== c.x ||
    t[19] !== c.y ||
    t[20] !== d ||
    t[21] !== f.x ||
    t[22] !== f.y ||
    t[23] !== h ||
    t[24] !== o
  ) {
    let e = {
      sourceX: c.x,
      sourceY: c.y,
      sourcePosition: d,
      targetX: f.x,
      targetY: f.y,
      targetPosition: h,
    };
    switch (o) {
      case Xl.Bezier:
        [_] = od(e);
        break;
      case Xl.SimpleBezier:
        [_] = rg(e);
        break;
      case Xl.Step:
        [_] = bd({ ...e, borderRadius: 0 });
        break;
      case Xl.SmoothStep:
        [_] = bd(e);
        break;
      default:
        [_] = pd(e);
    }
    ((t[18] = c.x),
      (t[19] = c.y),
      (t[20] = d),
      (t[21] = f.x),
      (t[22] = f.y),
      (t[23] = h),
      (t[24] = o),
      (t[25] = _));
  } else _ = t[25];
  let v;
  return (
    t[26] !== _ || t[27] !== n
      ? ((v = (0, Z.jsx)(`path`, {
          d: _,
          fill: `none`,
          className: `react-flow__connection-path`,
          style: n,
        })),
        (t[26] = _),
        (t[27] = n),
        (t[28] = v))
      : (v = t[28]),
    v
  );
};
Hg.displayName = `ConnectionLine`;
var Ug = {};
function Wg(e) {
  let t = (0, Q.c)(5),
    n = e === void 0 ? Ug : e;
  (0, X.useRef)(n);
  let { optionsStore: r } = Tp(),
    i;
  t[0] !== n || t[1] !== r
    ? ((i = () => {}), (t[0] = n), (t[1] = r), (t[2] = i))
    : (i = t[2]);
  let a;
  (t[3] === n ? (a = t[4]) : ((a = [n]), (t[3] = n), (t[4] = a)),
    (0, X.useEffect)(i, a));
}
function Gg() {
  let e = (0, Q.c)(3),
    { optionsStore: t } = Tp();
  (0, X.useRef)(!1);
  let n;
  e[0] === t ? (n = e[1]) : ((n = () => {}), (e[0] = t), (e[1] = n));
  let r;
  (e[2] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((r = []), (e[2] = r))
    : (r = e[2]),
    (0, X.useEffect)(n, r));
}
function Kg(e) {
  let t = (0, Q.c)(82),
    {
      nodeTypes: n,
      edgeTypes: r,
      onInit: i,
      onNodeClick: a,
      onEdgeClick: o,
      onNodeDoubleClick: s,
      onEdgeDoubleClick: c,
      onNodeMouseEnter: l,
      onNodeMouseMove: u,
      onNodeMouseLeave: d,
      onNodeContextMenu: f,
      onSelectionContextMenu: p,
      onSelectionStart: m,
      onSelectionEnd: h,
      connectionLineType: g,
      connectionLineStyle: _,
      connectionLineComponent: v,
      connectionLineContainerStyle: y,
      selectionKeyCode: b,
      selectionOnDrag: x,
      selectionMode: S,
      multiSelectionKeyCode: C,
      panActivationKeyCode: w,
      zoomActivationKeyCode: T,
      deleteKeyCode: E,
      onlyRenderVisibleElements: D,
      elementsSelectable: O,
      defaultViewport: k,
      translateExtent: A,
      minZoom: j,
      maxZoom: M,
      preventScrolling: N,
      defaultMarkerColor: P,
      zoomOnScroll: F,
      zoomOnPinch: I,
      panOnScroll: L,
      panOnScrollSpeed: R,
      panOnScrollMode: z,
      zoomOnDoubleClick: B,
      panOnDrag: V,
      autoPanOnSelection: H,
      onPaneClick: U,
      onPaneMouseEnter: W,
      onPaneMouseMove: G,
      onPaneMouseLeave: K,
      onPaneScroll: q,
      onPaneContextMenu: J,
      paneDragThreshold: ee,
      onEdgeContextMenu: te,
      onEdgeMouseEnter: ne,
      onEdgeMouseMove: re,
      onEdgeMouseLeave: ie,
      reconnectRadius: ae,
      onReconnect: Y,
      onReconnectStart: oe,
      onReconnectEnd: se,
      noDragClassName: ce,
      noWheelClassName: le,
      noPanClassName: ue,
      disableKeyboardA11y: de,
      nodeExtent: fe,
      rfId: pe,
      viewport: me,
      onViewportChange: he,
      nodesDraggable: ge,
    } = e;
  (Wg(n), Wg(r), Gg(), Fg(i), Ig(me));
  let _e = !!me,
    ve;
  t[0] !== P ||
  t[1] !== de ||
  t[2] !== r ||
  t[3] !== ue ||
  t[4] !== o ||
  t[5] !== te ||
  t[6] !== c ||
  t[7] !== ne ||
  t[8] !== ie ||
  t[9] !== re ||
  t[10] !== Y ||
  t[11] !== se ||
  t[12] !== oe ||
  t[13] !== D ||
  t[14] !== ae ||
  t[15] !== pe
    ? ((ve = (0, Z.jsx)(Mg, {
        edgeTypes: r,
        onEdgeClick: o,
        onEdgeDoubleClick: c,
        onReconnect: Y,
        onReconnectStart: oe,
        onReconnectEnd: se,
        onlyRenderVisibleElements: D,
        onEdgeContextMenu: te,
        onEdgeMouseEnter: ne,
        onEdgeMouseMove: re,
        onEdgeMouseLeave: ie,
        reconnectRadius: ae,
        defaultMarkerColor: P,
        noPanClassName: ue,
        disableKeyboardA11y: de,
        rfId: pe,
      })),
      (t[0] = P),
      (t[1] = de),
      (t[2] = r),
      (t[3] = ue),
      (t[4] = o),
      (t[5] = te),
      (t[6] = c),
      (t[7] = ne),
      (t[8] = ie),
      (t[9] = re),
      (t[10] = Y),
      (t[11] = se),
      (t[12] = oe),
      (t[13] = D),
      (t[14] = ae),
      (t[15] = pe),
      (t[16] = ve))
    : (ve = t[16]);
  let ye;
  t[17] !== v || t[18] !== y || t[19] !== _ || t[20] !== g
    ? ((ye = (0, Z.jsx)(Rg, {
        style: _,
        type: g,
        component: v,
        containerStyle: y,
      })),
      (t[17] = v),
      (t[18] = y),
      (t[19] = _),
      (t[20] = g),
      (t[21] = ye))
    : (ye = t[21]);
  let be;
  t[22] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((be = (0, Z.jsx)(`div`, {
        className: `react-flow__edgelabel-renderer`,
      })),
      (t[22] = be))
    : (be = t[22]);
  let xe;
  t[23] !== de ||
  t[24] !== ce ||
  t[25] !== ue ||
  t[26] !== fe ||
  t[27] !== n ||
  t[28] !== ge ||
  t[29] !== a ||
  t[30] !== f ||
  t[31] !== s ||
  t[32] !== l ||
  t[33] !== d ||
  t[34] !== u ||
  t[35] !== D ||
  t[36] !== pe
    ? ((xe = (0, Z.jsx)(Vh, {
        nodeTypes: n,
        onNodeClick: a,
        onNodeDoubleClick: s,
        onNodeMouseEnter: l,
        onNodeMouseMove: u,
        onNodeMouseLeave: d,
        onNodeContextMenu: f,
        onlyRenderVisibleElements: D,
        noPanClassName: ue,
        noDragClassName: ce,
        disableKeyboardA11y: de,
        nodeExtent: fe,
        rfId: pe,
        nodesDraggable: ge,
      })),
      (t[23] = de),
      (t[24] = ce),
      (t[25] = ue),
      (t[26] = fe),
      (t[27] = n),
      (t[28] = ge),
      (t[29] = a),
      (t[30] = f),
      (t[31] = s),
      (t[32] = l),
      (t[33] = d),
      (t[34] = u),
      (t[35] = D),
      (t[36] = pe),
      (t[37] = xe))
    : (xe = t[37]);
  let Se;
  t[38] === Symbol.for(`react.memo_cache_sentinel`)
    ? ((Se = (0, Z.jsx)(`div`, { className: `react-flow__viewport-portal` })),
      (t[38] = Se))
    : (Se = t[38]);
  let Ce;
  t[39] !== ve || t[40] !== ye || t[41] !== xe
    ? ((Ce = (0, Z.jsxs)(Pg, { children: [ve, ye, be, xe, Se] })),
      (t[39] = ve),
      (t[40] = ye),
      (t[41] = xe),
      (t[42] = Ce))
    : (Ce = t[42]);
  let we;
  return (
    t[43] !== H ||
    t[44] !== k ||
    t[45] !== E ||
    t[46] !== de ||
    t[47] !== O ||
    t[48] !== M ||
    t[49] !== j ||
    t[50] !== C ||
    t[51] !== ce ||
    t[52] !== ue ||
    t[53] !== le ||
    t[54] !== U ||
    t[55] !== J ||
    t[56] !== W ||
    t[57] !== K ||
    t[58] !== G ||
    t[59] !== q ||
    t[60] !== p ||
    t[61] !== h ||
    t[62] !== m ||
    t[63] !== he ||
    t[64] !== w ||
    t[65] !== V ||
    t[66] !== L ||
    t[67] !== z ||
    t[68] !== R ||
    t[69] !== ee ||
    t[70] !== N ||
    t[71] !== b ||
    t[72] !== S ||
    t[73] !== x ||
    t[74] !== _e ||
    t[75] !== Ce ||
    t[76] !== A ||
    t[77] !== T ||
    t[78] !== B ||
    t[79] !== I ||
    t[80] !== F
      ? ((we = (0, Z.jsx)(Oh, {
          onPaneClick: U,
          onPaneMouseEnter: W,
          onPaneMouseMove: G,
          onPaneMouseLeave: K,
          onPaneContextMenu: J,
          onPaneScroll: q,
          paneDragThreshold: ee,
          deleteKeyCode: E,
          selectionKeyCode: b,
          selectionOnDrag: x,
          selectionMode: S,
          onSelectionStart: m,
          onSelectionEnd: h,
          multiSelectionKeyCode: C,
          panActivationKeyCode: w,
          zoomActivationKeyCode: T,
          elementsSelectable: O,
          zoomOnScroll: F,
          zoomOnPinch: I,
          zoomOnDoubleClick: B,
          panOnScroll: L,
          panOnScrollSpeed: R,
          panOnScrollMode: z,
          panOnDrag: V,
          autoPanOnSelection: H,
          defaultViewport: k,
          translateExtent: A,
          minZoom: j,
          maxZoom: M,
          onSelectionContextMenu: p,
          preventScrolling: N,
          noDragClassName: ce,
          noWheelClassName: le,
          noPanClassName: ue,
          disableKeyboardA11y: de,
          onViewportChange: he,
          isControlledViewport: _e,
          children: Ce,
        })),
        (t[43] = H),
        (t[44] = k),
        (t[45] = E),
        (t[46] = de),
        (t[47] = O),
        (t[48] = M),
        (t[49] = j),
        (t[50] = C),
        (t[51] = ce),
        (t[52] = ue),
        (t[53] = le),
        (t[54] = U),
        (t[55] = J),
        (t[56] = W),
        (t[57] = K),
        (t[58] = G),
        (t[59] = q),
        (t[60] = p),
        (t[61] = h),
        (t[62] = m),
        (t[63] = he),
        (t[64] = w),
        (t[65] = V),
        (t[66] = L),
        (t[67] = z),
        (t[68] = R),
        (t[69] = ee),
        (t[70] = N),
        (t[71] = b),
        (t[72] = S),
        (t[73] = x),
        (t[74] = _e),
        (t[75] = Ce),
        (t[76] = A),
        (t[77] = T),
        (t[78] = B),
        (t[79] = I),
        (t[80] = F),
        (t[81] = we))
      : (we = t[81]),
    we
  );
}
Kg.displayName = `GraphView`;
var qg = (0, X.memo)(Kg);
function Jg(e) {
  "@babel/helpers - typeof";
  return (
    (Jg =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    Jg(e)
  );
}
function Yg(e, t) {
  if (Jg(e) != `object` || !e) return e;
  var n;
  if (typeof Symbol < `u` && (n = e[Symbol.toPrimitive]) !== void 0) {
    var r = n.call(e, t || `default`);
    if (Jg(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
function Xg(e) {
  var t = Yg(e, `string`);
  return Jg(t) == `symbol` ? t : t + ``;
}
function Zg(e, t, n) {
  return (
    (t = Xg(t)) in e
      ? Object.defineProperty(e, t, {
          value: n,
          enumerable: !0,
          configurable: !0,
          writable: !0,
        })
      : (e[t] = n),
    e
  );
}
function Qg(e) {
  return e ? `${e.nodeId}-${e.id}-${e.type}` : ``;
}
function $g(e, t) {
  return (
    e === t ||
    (e && t && e.nodeId === t.nodeId && e.id === t.id && e.type === t.type)
  );
}
var e_ = class {
    constructor() {
      (Zg(this, `nodeListeners`, new Map()),
        Zg(this, `edgeListeners`, new Map()),
        Zg(this, `handleListeners`, new Map()));
    }
    subscribeToNode(e, t) {
      return this.subscribe(this.nodeListeners, e, t);
    }
    subscribeToNodes(e, t) {
      let n = Array.from(new Set(e), (e) => this.subscribeToNode(e, t));
      return () => n.forEach((e) => e());
    }
    publishNodes(e) {
      this.notify(this.nodeListeners, e);
    }
    subscribeToEdge(e, t) {
      return this.subscribe(this.edgeListeners, e, t);
    }
    subscribeToEdges(e, t) {
      let n = Array.from(new Set(e), (e) => this.subscribeToEdge(e, t));
      return () => n.forEach((e) => e());
    }
    publishEdges(e) {
      this.notify(this.edgeListeners, e);
    }
    subscribeToConnectionForHandle(e, t) {
      return this.subscribe(this.handleListeners, Qg(e), t);
    }
    publishConnectionClickStart() {
      this.notifyAll(this.handleListeners);
    }
    publishConnection(e, t) {
      let n = new Set();
      $g(e.fromHandle, t.fromHandle)
        ? (n.add(Qg(e.fromHandle)),
          n.add(Qg(e.toHandle)),
          n.add(Qg(t.fromHandle)),
          n.add(Qg(t.toHandle)),
          n.delete(Qg(null)),
          this.notify(this.handleListeners, n))
        : this.notifyAll(this.handleListeners);
    }
    reset() {
      (this.notifyAll(this.nodeListeners),
        this.notifyAll(this.edgeListeners),
        this.notifyAll(this.handleListeners));
    }
    subscribe(e, t, n) {
      let r = e.get(t);
      return (
        r || ((r = new Set()), e.set(t, r)),
        r.add(n),
        () => {
          (r.delete(n), r.size === 0 && e.delete(t));
        }
      );
    }
    notify(e, t) {
      for (let n of t) {
        let t = e.get(n);
        if (t) for (let e of t) e();
      }
    }
    notifyAll(e) {
      for (let t of e.values()) for (let e of t) e();
    }
  },
  t_ = Eu(`React Flow`, `https://reactflow.dev/`),
  n_ = ({
    nodes: e,
    edges: t,
    defaultNodes: n,
    defaultEdges: r,
    width: i,
    height: a,
    fitView: o,
    fitViewOptions: s,
    minZoom: c = 0.5,
    maxZoom: l = 2,
    nodeOrigin: u,
    nodeExtent: d,
    zIndexMode: f = `basic`,
  } = {}) => {
    let p = new Map(),
      m = new Map(),
      h = new Map(),
      g = new Map(),
      _ = r ?? t ?? [],
      v = n ?? e ?? [],
      y = u ?? [0, 0],
      b = d ?? Ul;
    qd(h, g, _);
    let { nodesInitialized: x } = Pd(v, p, m, {
        nodeOrigin: y,
        nodeExtent: b,
        zIndexMode: f,
      }),
      S = [0, 0, 1];
    if (o && i && a) {
      let {
        x: e,
        y: t,
        zoom: n,
      } = Nu(
        au(p, {
          filter: (e) =>
            !((!e.width && !e.initialWidth) || (!e.height && !e.initialHeight)),
        }),
        i,
        a,
        c,
        l,
        s?.padding ?? `5%`,
      );
      S = [e, t, n];
    }
    return {
      optionsStore: {
        rfId: `1`,
        onNodesChange: null,
        onEdgesChange: null,
        hasDefaultNodes: n !== void 0,
        hasDefaultEdges: r !== void 0,
        panZoom: null,
        minZoom: c,
        maxZoom: l,
        translateExtent: Ul,
        nodeExtent: b,
        nodesSelectionActive: !1,
        userSelectionActive: !1,
        connectionMode: Kl.Strict,
        domNode: null,
        noPanClassName: `nopan`,
        nodeOrigin: y,
        nodeDragThreshold: 1,
        connectionDragThreshold: 1,
        snapGrid: [15, 15],
        snapToGrid: !1,
        nodesDraggable: !0,
        nodesConnectable: !0,
        nodesFocusable: !0,
        edgesFocusable: !0,
        edgesReconnectable: !0,
        elementsSelectable: !0,
        elevateNodesOnSelect: !0,
        elevateEdgesOnSelect: !0,
        selectNodesOnDrag: !0,
        multiSelectionActive: !1,
        fitViewQueued: o ?? !1,
        fitViewOptions: s,
        fitViewResolver: null,
        connectOnClick: !0,
        ariaLiveMessage: ``,
        autoPanOnConnect: !0,
        autoPanOnNodeDrag: !0,
        autoPanOnNodeFocus: !0,
        autoPanSpeed: 15,
        connectionRadius: 20,
        onError: t_,
        isValidConnection: void 0,
        onSelectionChangeHandlers: [],
        debug: !1,
        ariaLabelConfig: Gl,
        zIndexMode: f,
        onNodesChangeMiddlewareMap: new Map(),
        onEdgesChangeMiddlewareMap: new Map(),
        pubSub: new e_(),
        defaultEdgeOptions: void 0,
        onNodesDelete: void 0,
        onEdgesDelete: void 0,
        onDelete: void 0,
        onBeforeDelete: void 0,
        onViewportChangeStart: void 0,
        onViewportChange: void 0,
        onViewportChangeEnd: void 0,
        onNodeDragStart: void 0,
        onNodeDrag: void 0,
        onNodeDragStop: void 0,
        onSelectionDragStart: void 0,
        onSelectionDrag: void 0,
        onSelectionDragStop: void 0,
        onMoveStart: void 0,
        onMove: void 0,
        onMoveEnd: void 0,
        onConnect: void 0,
        onConnectStart: void 0,
        onConnectEnd: void 0,
        onClickConnectStart: void 0,
        onClickConnectEnd: void 0,
      },
      viewportStore: {
        paneDragging: !1,
        width: i ?? 0,
        height: a ?? 0,
        transform: S,
      },
      connectionStore: {
        connection: { ...Yl },
        connectionClickStartHandle: null,
      },
      nodesStore: {
        nodes: v,
        nodesInitialized: x,
        nodeLookup: p,
        parentLookup: m,
      },
      edgesStore: { edges: _, edgeLookup: g, connectionLookup: h },
      selectionStore: { userSelectionRect: null },
    };
  },
  r_ = (e) => {
    let t = n_(e),
      n = dp(() => t.viewportStore),
      r = dp(() => t.connectionStore),
      i = dp(() => t.nodesStore),
      a = dp(() => t.edgesStore),
      o = dp(() => t.selectionStore),
      s = Yl;
    function c(e) {
      return s.inProgress ? { ...s, to: Ou(s.to, e) } : s;
    }
    function l(e) {
      let { connection: t } = r.getState();
      s = e;
      let i = c(n.getState().transform);
      (r.setState({ connection: i }),
        u.getState().pubSub.publishConnection(t, i));
    }
    n.subscribe(({ transform: e }, t) => {
      e !== t.transform && s.inProgress && r.setState({ connection: c(e) });
    });
    let u = dp((e, c) => {
      let u = 0;
      async function d() {
        let { nodeLookup: t } = i.getState(),
          {
            panZoom: r,
            fitViewOptions: a,
            fitViewResolver: o,
            minZoom: s,
            maxZoom: l,
          } = c(),
          { width: d, height: f } = n.getState();
        if (!r) return;
        let p = ++u,
          m = await cu(
            {
              nodes: t,
              width: d,
              height: f,
              panZoom: r,
              minZoom: s,
              maxZoom: l,
            },
            a,
          );
        p === u &&
          (o?.resolve(m),
          c().fitViewResolver === o && e({ fitViewResolver: null }));
      }
      return {
        ...t.optionsStore,
        setNodes: (t) => {
          let { nodeLookup: n, parentLookup: r } = i.getState(),
            {
              nodeOrigin: a,
              nodeExtent: o,
              elevateNodesOnSelect: s,
              fitViewQueued: l,
              zIndexMode: u,
              nodesSelectionActive: f,
              pubSub: p,
            } = c(),
            {
              nodesInitialized: m,
              hasSelectedNodes: h,
              updatedNodes: g,
            } = Pd(t, n, r, {
              nodeOrigin: a,
              nodeExtent: o,
              elevateNodesOnSelect: s,
              checkEquality: !0,
              zIndexMode: u,
            }),
            _ = f && h;
          (l && m
            ? (d(),
              e({
                fitViewQueued: !1,
                fitViewOptions: void 0,
                nodesSelectionActive: _,
              }))
            : f !== _ && e({ nodesSelectionActive: _ }),
            i.setState({ nodes: t, nodesInitialized: m }),
            p.publishNodes(g));
        },
        setEdges: (e) => {
          let { connectionLookup: t, edgeLookup: n } = a.getState(),
            { updatedEdges: r } = qd(t, n, e);
          (a.setState({ edges: e }), c().pubSub.publishEdges(r));
        },
        setDefaultNodesAndEdges: (t, n) => {
          if (t) {
            let { setNodes: n } = c();
            (n(t), e({ hasDefaultNodes: !0 }));
          }
          if (n) {
            let { setEdges: t } = c();
            (t(n), e({ hasDefaultEdges: !0 }));
          }
        },
        updateNodeInternals: (t) => {
          let {
              emitNodeChanges: n,
              domNode: r,
              nodeOrigin: a,
              nodeExtent: o,
              fitViewQueued: s,
              zIndexMode: l,
              pubSub: u,
            } = c(),
            { nodeLookup: f, parentLookup: p } = i.getState(),
            {
              changes: m,
              updatedInternals: h,
              updatedNodes: g,
            } = Hd(t, f, p, r, a, o, l);
          h &&
            (s && (d(), e({ fitViewQueued: !1, fitViewOptions: void 0 })),
            i.setState({}),
            u.publishNodes(g),
            n(m));
        },
        updateNodePositions: (e, t = !1) => {
          let n = [],
            r = [],
            { nodeLookup: a } = i.getState(),
            { emitNodeChanges: o, onNodesChangeMiddlewareMap: u } = c();
          for (let [i, o] of e) {
            let e = a.get(i),
              c = !!(e?.expandParent && e?.parentId && o?.position),
              u = {
                id: i,
                type: `position`,
                position: c
                  ? {
                      x: Math.max(0, o.position.x),
                      y: Math.max(0, o.position.y),
                    }
                  : o.position,
                dragging: t,
              };
            if (e && s.inProgress && s.fromNode.id === e.id) {
              let t = Cd(e, s.fromHandle, Ql.Left, !0);
              l({ ...s, from: t });
            }
            (c &&
              e.parentId &&
              n.push({
                id: i,
                parentId: e.parentId,
                rect: {
                  ...o.internals.positionAbsolute,
                  width: o.measured.width ?? 0,
                  height: o.measured.height ?? 0,
                },
              }),
              r.push(u));
          }
          if (n.length > 0) {
            let { parentLookup: e } = i.getState(),
              { nodeOrigin: t } = c(),
              o = Vd(n, a, e, t);
            r.push(...o);
          }
          for (let e of u.values()) r = e(r);
          o(r);
        },
        emitNodeChanges: (e) => {
          if (e.length === 0) return;
          let { debug: t, onNodesChange: n, hasDefaultNodes: r } = c(),
            a = new sp(e);
          if ((t && console.log(`React Flow: queue node changes`, e), r)) {
            let { nodes: e } = i.getState(),
              { setNodes: t } = c();
            t(a.applyTo(e));
          }
          n?.(a);
        },
        emitEdgeChanges: (e) => {
          if (e.length === 0) return;
          let { debug: t, hasDefaultEdges: n, onEdgesChange: r } = c(),
            i = new cp(e);
          if ((t && console.log(`React Flow: queue edge changes`, e), n)) {
            let { setEdges: e } = c(),
              { edges: t } = a.getState();
            e(i.applyTo(t));
          }
          r?.(i);
        },
        addSelectedNodes: (e) => {
          let {
              multiSelectionActive: t,
              emitNodeChanges: n,
              emitEdgeChanges: r,
            } = c(),
            { edgeLookup: o } = a.getState(),
            { nodeLookup: s } = i.getState();
          t
            ? n(e.map((e) => Yf(e, !0)))
            : (n(lp(s, new Set([...e]))), r(lp(o)));
        },
        addSelectedEdges: (e) => {
          let {
              multiSelectionActive: t,
              emitNodeChanges: n,
              emitEdgeChanges: r,
            } = c(),
            { edgeLookup: o } = a.getState(),
            { nodeLookup: s } = i.getState();
          t
            ? r(e.map((e) => Yf(e, !0)))
            : (r(lp(o, new Set([...e]))), n(lp(s, new Set())));
        },
        unselectNodesAndEdges: ({ nodes: e, edges: t } = {}) => {
          let { edges: n } = a.getState(),
            { nodes: r } = i.getState(),
            { emitNodeChanges: o, emitEdgeChanges: s } = c(),
            l = e || r,
            u = t || n,
            d = [];
          for (let e of l) e.selected && d.push(Yf(e.id, !1));
          let f = [];
          for (let e of u) e.selected && f.push(Yf(e.id, !1));
          (o(d), s(f));
        },
        setMinZoom: (t) => {
          let { panZoom: n, maxZoom: r } = c();
          (n?.setScaleExtent([t, r]), e({ minZoom: t }));
        },
        setMaxZoom: (t) => {
          let { panZoom: n, minZoom: r } = c();
          (n?.setScaleExtent([r, t]), e({ maxZoom: t }));
        },
        setTranslateExtent: (t) => {
          (c().panZoom?.setTranslateExtent(t), e({ translateExtent: t }));
        },
        resetSelectedElements: () => {
          let { edges: e } = a.getState(),
            { nodes: t } = i.getState(),
            {
              emitNodeChanges: n,
              emitEdgeChanges: r,
              elementsSelectable: o,
            } = c();
          if (!o) return;
          let s = t.reduce(
              (e, t) => (t.selected ? [...e, Yf(t.id, !1)] : e),
              [],
            ),
            l = e.reduce((e, t) => (t.selected ? [...e, Yf(t.id, !1)] : e), []);
          (n(s), r(l));
        },
        setNodeExtent: (t) => {
          let { nodes: n, nodeLookup: r, parentLookup: a } = i.getState(),
            {
              nodeOrigin: o,
              elevateNodesOnSelect: s,
              nodeExtent: l,
              zIndexMode: u,
              pubSub: d,
            } = c();
          if (
            t[0][0] === l[0][0] &&
            t[0][1] === l[0][1] &&
            t[1][0] === l[1][0] &&
            t[1][1] === l[1][1]
          )
            return;
          let { updatedNodes: f } = Pd(n, r, a, {
            nodeOrigin: o,
            nodeExtent: t,
            elevateNodesOnSelect: s,
            checkEquality: !1,
            zIndexMode: u,
          });
          (e({ nodeExtent: t }), i.setState({}), d.publishNodes(f));
        },
        panBy: (e) => {
          let { transform: t, width: r, height: i } = n.getState(),
            { panZoom: a, translateExtent: o } = c();
          return Ud({
            delta: e,
            panZoom: a,
            transform: t,
            translateExtent: o,
            width: r,
            height: i,
          });
        },
        setCenter: async (e, t, r) => {
          let { width: i, height: a } = n.getState(),
            { maxZoom: o, panZoom: s } = c();
          if (!s) return !1;
          let l = r?.zoom === void 0 ? o : r.zoom;
          return s.setViewport(
            { x: i / 2 - e * l, y: a / 2 - t * l, zoom: l },
            {
              duration: r?.duration,
              ease: r?.ease,
              interpolate: r?.interpolate,
            },
          );
        },
        cancelConnection: () => l(Yl),
        updateConnection: (e) => l(e),
        updateConnectionClickStart: (e) => {
          (r.setState({ connectionClickStartHandle: e }),
            c().pubSub.publishConnectionClickStart());
        },
        reset: () => {
          let t = n_();
          (n.setState(t.viewportStore),
            (s = Yl),
            r.setState(t.connectionStore),
            i.setState(t.nodesStore),
            a.setState(t.edgesStore),
            o.setState(t.selectionStore));
          let { pubSub: l } = c();
          (e({ ...t.optionsStore, pubSub: l }), l.reset());
        },
      };
    });
    return {
      optionsStore: u,
      viewportStore: n,
      connectionStore: r,
      nodesStore: i,
      edgesStore: a,
      selectionStore: o,
    };
  };
function i_(e) {
  let t = (0, Q.c)(19),
    {
      initialNodes: n,
      initialEdges: r,
      defaultNodes: i,
      defaultEdges: a,
      initialWidth: o,
      initialHeight: s,
      initialMinZoom: c,
      initialMaxZoom: l,
      initialFitViewOptions: u,
      fitView: d,
      nodeOrigin: f,
      nodeExtent: p,
      zIndexMode: m,
      children: h,
    } = e,
    g;
  t[0] !== a ||
  t[1] !== i ||
  t[2] !== r ||
  t[3] !== d ||
  t[4] !== u ||
  t[5] !== s ||
  t[6] !== l ||
  t[7] !== c ||
  t[8] !== p ||
  t[9] !== f ||
  t[10] !== n ||
  t[11] !== o ||
  t[12] !== m
    ? ((g = () =>
        r_({
          nodes: n,
          edges: r,
          defaultNodes: i,
          defaultEdges: a,
          width: o,
          height: s,
          fitView: d,
          minZoom: c,
          maxZoom: l,
          fitViewOptions: u,
          nodeOrigin: f,
          nodeExtent: p,
          zIndexMode: m,
        })),
      (t[0] = a),
      (t[1] = i),
      (t[2] = r),
      (t[3] = d),
      (t[4] = u),
      (t[5] = s),
      (t[6] = l),
      (t[7] = c),
      (t[8] = p),
      (t[9] = f),
      (t[10] = n),
      (t[11] = o),
      (t[12] = m),
      (t[13] = g))
    : (g = t[13]);
  let [_] = (0, X.useState)(g),
    v;
  t[14] === h
    ? (v = t[15])
    : ((v = (0, Z.jsx)(ym, { children: (0, Z.jsx)(ih, { children: h }) })),
      (t[14] = h),
      (t[15] = v));
  let y;
  return (
    t[16] !== _ || t[17] !== v
      ? ((y = (0, Z.jsx)(bp, { value: _, children: v })),
        (t[16] = _),
        (t[17] = v),
        (t[18] = y))
      : (y = t[18]),
    y
  );
}
function a_(e) {
  let t = (0, Q.c)(17),
    {
      children: n,
      nodes: r,
      edges: i,
      defaultNodes: a,
      defaultEdges: o,
      width: s,
      height: c,
      fitView: l,
      fitViewOptions: u,
      minZoom: d,
      maxZoom: f,
      nodeOrigin: p,
      nodeExtent: m,
      zIndexMode: h,
    } = e;
  if ((0, X.useContext)(yp)) {
    let e;
    return (
      t[0] === n
        ? (e = t[1])
        : ((e = (0, Z.jsx)(Z.Fragment, { children: n })),
          (t[0] = n),
          (t[1] = e)),
      e
    );
  }
  let g;
  return (
    t[2] !== n ||
    t[3] !== o ||
    t[4] !== a ||
    t[5] !== i ||
    t[6] !== l ||
    t[7] !== u ||
    t[8] !== c ||
    t[9] !== f ||
    t[10] !== d ||
    t[11] !== m ||
    t[12] !== p ||
    t[13] !== r ||
    t[14] !== s ||
    t[15] !== h
      ? ((g = (0, Z.jsx)(i_, {
          initialNodes: r,
          initialEdges: i,
          defaultNodes: a,
          defaultEdges: o,
          initialWidth: s,
          initialHeight: c,
          fitView: l,
          initialFitViewOptions: u,
          initialMinZoom: d,
          initialMaxZoom: f,
          nodeOrigin: p,
          nodeExtent: m,
          zIndexMode: h,
          children: n,
        })),
        (t[2] = n),
        (t[3] = o),
        (t[4] = a),
        (t[5] = i),
        (t[6] = l),
        (t[7] = u),
        (t[8] = c),
        (t[9] = f),
        (t[10] = d),
        (t[11] = m),
        (t[12] = p),
        (t[13] = r),
        (t[14] = s),
        (t[15] = h),
        (t[16] = g))
      : (g = t[16]),
    g
  );
}
var o_ = {
  width: `100%`,
  height: `100%`,
  overflow: `hidden`,
  position: `relative`,
  zIndex: 0,
};
function s_(e, t) {
  let n = (0, Q.c)(294),
    r,
    i,
    a,
    o,
    s,
    c,
    l,
    u,
    d,
    f,
    p,
    m,
    h,
    g,
    _,
    v,
    y,
    b,
    x,
    S,
    C,
    w,
    T,
    E,
    D,
    O,
    k,
    A,
    j,
    M,
    N,
    P,
    F,
    I,
    L,
    R,
    z,
    B,
    V,
    H,
    U,
    W,
    G,
    K,
    q,
    J,
    ee,
    te,
    ne,
    re,
    ie,
    ae,
    Y,
    oe,
    se,
    ce,
    le,
    ue,
    de,
    fe,
    pe,
    me,
    he,
    ge,
    _e,
    ve,
    ye,
    be,
    xe,
    Se,
    Ce,
    we,
    Te,
    Ee,
    De,
    Oe,
    ke,
    Ae,
    je,
    Me,
    Ne,
    Pe,
    Fe,
    Ie,
    Le,
    Re,
    ze,
    Be,
    Ve,
    He,
    Ue,
    We,
    Ge,
    Ke,
    qe,
    Je,
    Ye,
    Xe,
    Ze,
    Qe,
    $e,
    et,
    tt,
    nt,
    rt,
    it,
    at,
    ot,
    st,
    ct,
    lt,
    ut,
    dt,
    ft,
    pt,
    mt,
    ht,
    gt,
    _t,
    vt,
    yt,
    bt,
    xt,
    St,
    Ct,
    wt,
    Tt;
  n[0] === e
    ? ((r = n[1]),
      (i = n[2]),
      (a = n[3]),
      (o = n[4]),
      (s = n[5]),
      (c = n[6]),
      (l = n[7]),
      (u = n[8]),
      (d = n[9]),
      (f = n[10]),
      (p = n[11]),
      (m = n[12]),
      (h = n[13]),
      (g = n[14]),
      (_ = n[15]),
      (v = n[16]),
      (y = n[17]),
      (b = n[18]),
      (x = n[19]),
      (S = n[20]),
      (C = n[21]),
      (w = n[22]),
      (T = n[23]),
      (E = n[24]),
      (D = n[25]),
      (O = n[26]),
      (k = n[27]),
      (A = n[28]),
      (j = n[29]),
      (M = n[30]),
      (N = n[31]),
      (P = n[32]),
      (F = n[33]),
      (I = n[34]),
      (L = n[35]),
      (R = n[36]),
      (z = n[37]),
      (B = n[38]),
      (V = n[39]),
      (H = n[40]),
      (U = n[41]),
      (W = n[42]),
      (G = n[43]),
      (K = n[44]),
      (q = n[45]),
      (J = n[46]),
      (ee = n[47]),
      (te = n[48]),
      (ne = n[49]),
      (re = n[50]),
      (ie = n[51]),
      (ae = n[52]),
      (Y = n[53]),
      (oe = n[54]),
      (se = n[55]),
      (ce = n[56]),
      (le = n[57]),
      (ue = n[58]),
      (de = n[59]),
      (fe = n[60]),
      (pe = n[61]),
      (me = n[62]),
      (he = n[63]),
      (ge = n[64]),
      (_e = n[65]),
      (ve = n[66]),
      (ye = n[67]),
      (be = n[68]),
      (xe = n[69]),
      (Se = n[70]),
      (Ce = n[71]),
      (we = n[72]),
      (Te = n[73]),
      (Ee = n[74]),
      (De = n[75]),
      (Oe = n[76]),
      (ke = n[77]),
      (Ae = n[78]),
      (je = n[79]),
      (Me = n[80]),
      (Ne = n[81]),
      (Pe = n[82]),
      (Fe = n[83]),
      (Ie = n[84]),
      (Le = n[85]),
      (Re = n[86]),
      (ze = n[87]),
      (Be = n[88]),
      (Ve = n[89]),
      (He = n[90]),
      (Ue = n[91]),
      (We = n[92]),
      (Ge = n[93]),
      (Ke = n[94]),
      (qe = n[95]),
      (Je = n[96]),
      (Ye = n[97]),
      (Xe = n[98]),
      (Ze = n[99]),
      (Qe = n[100]),
      ($e = n[101]),
      (et = n[102]),
      (tt = n[103]),
      (nt = n[104]),
      (rt = n[105]),
      (it = n[106]),
      (at = n[107]),
      (ot = n[108]),
      (st = n[109]),
      (ct = n[110]),
      (lt = n[111]),
      (ut = n[112]),
      (dt = n[113]),
      (ft = n[114]),
      (pt = n[115]),
      (mt = n[116]),
      (ht = n[117]),
      (gt = n[118]),
      (_t = n[119]),
      (vt = n[120]),
      (yt = n[121]),
      (bt = n[122]),
      (xt = n[123]),
      (St = n[124]),
      (Ct = n[125]),
      (wt = n[126]),
      (Tt = n[127]))
    : (({
        nodes: F,
        edges: C,
        defaultNodes: x,
        defaultEdges: b,
        className: u,
        nodeTypes: P,
        edgeTypes: S,
        onNodeClick: le,
        onEdgeClick: K,
        onInit: Y,
        onMove: oe,
        onMoveStart: ce,
        onMoveEnd: se,
        onConnect: H,
        onConnectStart: W,
        onConnectEnd: U,
        onClickConnectStart: V,
        onClickConnectEnd: B,
        onNodeMouseEnter: he,
        onNodeMouseMove: _e,
        onNodeMouseLeave: ge,
        onNodeContextMenu: ue,
        onNodeDoubleClick: de,
        onNodeDragStart: pe,
        onNodeDrag: fe,
        onNodeDragStop: me,
        onNodesDelete: ye,
        onEdgesDelete: ie,
        onDelete: G,
        onSelectionChange: Ae,
        onSelectionDragStart: Ne,
        onSelectionDrag: Me,
        onSelectionDragStop: Pe,
        onSelectionContextMenu: je,
        onSelectionStart: Ie,
        onSelectionEnd: Fe,
        onBeforeDelete: z,
        connectionMode: g,
        connectionLineType: We,
        connectionLineStyle: h,
        connectionLineComponent: p,
        connectionLineContainerStyle: m,
        deleteKeyCode: tt,
        selectionKeyCode: ft,
        selectionOnDrag: vt,
        selectionMode: yt,
        panActivationKeyCode: bt,
        multiSelectionKeyCode: xt,
        zoomActivationKeyCode: St,
        snapToGrid: He,
        snapGrid: Ve,
        onlyRenderVisibleElements: Ct,
        selectNodesOnDrag: Be,
        nodesDraggable: L,
        autoPanOnNodeFocus: s,
        nodesConnectable: I,
        nodesFocusable: R,
        nodeOrigin: Ge,
        edgesFocusable: w,
        edgesReconnectable: T,
        elementsSelectable: Ke,
        defaultViewport: qe,
        minZoom: Je,
        maxZoom: Ye,
        translateExtent: Xe,
        preventScrolling: Ze,
        nodeExtent: N,
        defaultMarkerColor: Qe,
        zoomOnScroll: $e,
        zoomOnPinch: et,
        panOnScroll: nt,
        panOnScrollSpeed: rt,
        panOnScrollMode: it,
        zoomOnDoubleClick: at,
        panOnDrag: ot,
        onPaneClick: be,
        onPaneMouseEnter: Se,
        onPaneMouseMove: we,
        onPaneMouseLeave: Ce,
        onPaneScroll: Te,
        onPaneContextMenu: xe,
        paneDragThreshold: st,
        children: l,
        onReconnect: Ee,
        onReconnectStart: Oe,
        onReconnectEnd: De,
        onEdgeContextMenu: q,
        onEdgeDoubleClick: J,
        onEdgeMouseEnter: ee,
        onEdgeMouseMove: ne,
        onEdgeMouseLeave: te,
        reconnectRadius: ct,
        onNodesChange: ve,
        onEdgesChange: re,
        noDragClassName: lt,
        noWheelClassName: ut,
        noPanClassName: dt,
        fitView: E,
        fitViewOptions: D,
        connectOnClick: d,
        attributionPosition: i,
        proOptions: Re,
        defaultEdgeOptions: y,
        elevateNodesOnSelect: pt,
        elevateEdgesOnSelect: mt,
        disableKeyboardA11y: ht,
        autoPanOnConnect: a,
        autoPanOnNodeDrag: o,
        autoPanOnSelection: gt,
        autoPanSpeed: c,
        connectionRadius: _,
        isValidConnection: j,
        onError: ae,
        style: Ue,
        id: A,
        nodeDragThreshold: M,
        connectionDragThreshold: f,
        viewport: wt,
        onViewportChange: Le,
        width: Tt,
        height: k,
        forceColorMode: O,
        debug: v,
        onScroll: ke,
        ariaLabelConfig: r,
        zIndexMode: _t,
        ...ze
      } = e),
      (n[0] = e),
      (n[1] = r),
      (n[2] = i),
      (n[3] = a),
      (n[4] = o),
      (n[5] = s),
      (n[6] = c),
      (n[7] = l),
      (n[8] = u),
      (n[9] = d),
      (n[10] = f),
      (n[11] = p),
      (n[12] = m),
      (n[13] = h),
      (n[14] = g),
      (n[15] = _),
      (n[16] = v),
      (n[17] = y),
      (n[18] = b),
      (n[19] = x),
      (n[20] = S),
      (n[21] = C),
      (n[22] = w),
      (n[23] = T),
      (n[24] = E),
      (n[25] = D),
      (n[26] = O),
      (n[27] = k),
      (n[28] = A),
      (n[29] = j),
      (n[30] = M),
      (n[31] = N),
      (n[32] = P),
      (n[33] = F),
      (n[34] = I),
      (n[35] = L),
      (n[36] = R),
      (n[37] = z),
      (n[38] = B),
      (n[39] = V),
      (n[40] = H),
      (n[41] = U),
      (n[42] = W),
      (n[43] = G),
      (n[44] = K),
      (n[45] = q),
      (n[46] = J),
      (n[47] = ee),
      (n[48] = te),
      (n[49] = ne),
      (n[50] = re),
      (n[51] = ie),
      (n[52] = ae),
      (n[53] = Y),
      (n[54] = oe),
      (n[55] = se),
      (n[56] = ce),
      (n[57] = le),
      (n[58] = ue),
      (n[59] = de),
      (n[60] = fe),
      (n[61] = pe),
      (n[62] = me),
      (n[63] = he),
      (n[64] = ge),
      (n[65] = _e),
      (n[66] = ve),
      (n[67] = ye),
      (n[68] = be),
      (n[69] = xe),
      (n[70] = Se),
      (n[71] = Ce),
      (n[72] = we),
      (n[73] = Te),
      (n[74] = Ee),
      (n[75] = De),
      (n[76] = Oe),
      (n[77] = ke),
      (n[78] = Ae),
      (n[79] = je),
      (n[80] = Me),
      (n[81] = Ne),
      (n[82] = Pe),
      (n[83] = Fe),
      (n[84] = Ie),
      (n[85] = Le),
      (n[86] = Re),
      (n[87] = ze),
      (n[88] = Be),
      (n[89] = Ve),
      (n[90] = He),
      (n[91] = Ue),
      (n[92] = We),
      (n[93] = Ge),
      (n[94] = Ke),
      (n[95] = qe),
      (n[96] = Je),
      (n[97] = Ye),
      (n[98] = Xe),
      (n[99] = Ze),
      (n[100] = Qe),
      (n[101] = $e),
      (n[102] = et),
      (n[103] = tt),
      (n[104] = nt),
      (n[105] = rt),
      (n[106] = it),
      (n[107] = at),
      (n[108] = ot),
      (n[109] = st),
      (n[110] = ct),
      (n[111] = lt),
      (n[112] = ut),
      (n[113] = dt),
      (n[114] = ft),
      (n[115] = pt),
      (n[116] = mt),
      (n[117] = ht),
      (n[118] = gt),
      (n[119] = _t),
      (n[120] = vt),
      (n[121] = yt),
      (n[122] = bt),
      (n[123] = xt),
      (n[124] = St),
      (n[125] = Ct),
      (n[126] = wt),
      (n[127] = Tt));
  let X = We === void 0 ? Xl.Bezier : We,
    Et = tt === void 0 ? `Backspace` : tt,
    Dt = ft === void 0 ? `Shift` : ft,
    Ot = vt !== void 0 && vt,
    kt = yt === void 0 ? Jl.Full : yt,
    At = bt === void 0 ? `Space` : bt,
    jt = xt === void 0 ? (Pu() ? `Meta` : `Control`) : xt,
    Mt = St === void 0 ? (Pu() ? `Meta` : `Control`) : St,
    Nt = Ct !== void 0 && Ct,
    Pt = Ge === void 0 ? Zp : Ge,
    Ft = Ke === void 0 || Ke,
    It = qe === void 0 ? Qp : qe,
    Lt = Je === void 0 ? 0.5 : Je,
    Rt = Ye === void 0 ? 2 : Ye,
    zt = Xe === void 0 ? Ul : Xe,
    Bt = Ze === void 0 || Ze,
    Vt = Qe === void 0 ? `#b1b1b7` : Qe,
    Ht = $e === void 0 || $e,
    Ut = et === void 0 || et,
    Wt = nt !== void 0 && nt,
    Gt = rt === void 0 ? 0.5 : rt,
    Kt = it === void 0 ? ql.Free : it,
    qt = at === void 0 || at,
    Jt = ot === void 0 || ot,
    Yt = st === void 0 ? 1 : st,
    Xt = ct === void 0 ? 10 : ct,
    Zt = lt === void 0 ? `nodrag` : lt,
    Qt = ut === void 0 ? `nowheel` : ut,
    $t = dt === void 0 ? `nopan` : dt,
    en = pt === void 0 || pt,
    tn = mt === void 0 || mt,
    nn = ht !== void 0 && ht,
    rn = gt === void 0 || gt,
    an = _t === void 0 ? `basic` : _t,
    on = A || `1`,
    sn;
  n[128] === ke
    ? (sn = n[129])
    : ((sn = (e) => {
        (e.currentTarget.scrollTo({ top: 0, left: 0, behavior: `instant` }),
          ke?.(e));
      }),
      (n[128] = ke),
      (n[129] = sn));
  let cn = sn,
    ln;
  n[130] === Ue
    ? (ln = n[131])
    : ((ln = { ...Ue, ...o_ }), (n[130] = Ue), (n[131] = ln));
  let un;
  n[132] !== u || n[133] !== O
    ? ((un = cr([`react-flow`, O, u])),
      (n[132] = u),
      (n[133] = O),
      (n[134] = un))
    : (un = n[134]);
  let dn;
  n[135] !== r ||
  n[136] !== a ||
  n[137] !== o ||
  n[138] !== s ||
  n[139] !== c ||
  n[140] !== d ||
  n[141] !== f ||
  n[142] !== g ||
  n[143] !== _ ||
  n[144] !== v ||
  n[145] !== y ||
  n[146] !== b ||
  n[147] !== x ||
  n[148] !== C ||
  n[149] !== w ||
  n[150] !== T ||
  n[151] !== Ft ||
  n[152] !== tn ||
  n[153] !== en ||
  n[154] !== E ||
  n[155] !== D ||
  n[156] !== j ||
  n[157] !== Rt ||
  n[158] !== Lt ||
  n[159] !== $t ||
  n[160] !== M ||
  n[161] !== N ||
  n[162] !== Pt ||
  n[163] !== F ||
  n[164] !== I ||
  n[165] !== L ||
  n[166] !== R ||
  n[167] !== z ||
  n[168] !== B ||
  n[169] !== V ||
  n[170] !== H ||
  n[171] !== U ||
  n[172] !== W ||
  n[173] !== G ||
  n[174] !== re ||
  n[175] !== ie ||
  n[176] !== ae ||
  n[177] !== oe ||
  n[178] !== se ||
  n[179] !== ce ||
  n[180] !== fe ||
  n[181] !== pe ||
  n[182] !== me ||
  n[183] !== ve ||
  n[184] !== ye ||
  n[185] !== Me ||
  n[186] !== Ne ||
  n[187] !== Pe ||
  n[188] !== on ||
  n[189] !== Be ||
  n[190] !== Ve ||
  n[191] !== He ||
  n[192] !== zt ||
  n[193] !== an
    ? ((dn = (0, Z.jsx)(tm, {
        nodes: F,
        edges: C,
        defaultNodes: x,
        defaultEdges: b,
        onConnect: H,
        onConnectStart: W,
        onConnectEnd: U,
        onClickConnectStart: V,
        onClickConnectEnd: B,
        nodesDraggable: L,
        autoPanOnNodeFocus: s,
        nodesConnectable: I,
        nodesFocusable: R,
        edgesFocusable: w,
        edgesReconnectable: T,
        elementsSelectable: Ft,
        elevateNodesOnSelect: en,
        elevateEdgesOnSelect: tn,
        minZoom: Lt,
        maxZoom: Rt,
        nodeExtent: N,
        onNodesChange: ve,
        onEdgesChange: re,
        snapToGrid: He,
        snapGrid: Ve,
        connectionMode: g,
        translateExtent: zt,
        connectOnClick: d,
        defaultEdgeOptions: y,
        fitView: E,
        fitViewOptions: D,
        onNodesDelete: ye,
        onEdgesDelete: ie,
        onDelete: G,
        onNodeDragStart: pe,
        onNodeDrag: fe,
        onNodeDragStop: me,
        onSelectionDrag: Me,
        onSelectionDragStart: Ne,
        onSelectionDragStop: Pe,
        onMove: oe,
        onMoveStart: ce,
        onMoveEnd: se,
        noPanClassName: $t,
        nodeOrigin: Pt,
        rfId: on,
        autoPanOnConnect: a,
        autoPanOnNodeDrag: o,
        autoPanSpeed: c,
        onError: ae,
        connectionRadius: _,
        isValidConnection: j,
        selectNodesOnDrag: Be,
        nodeDragThreshold: M,
        connectionDragThreshold: f,
        onBeforeDelete: z,
        debug: v,
        ariaLabelConfig: r,
        zIndexMode: an,
      })),
      (n[135] = r),
      (n[136] = a),
      (n[137] = o),
      (n[138] = s),
      (n[139] = c),
      (n[140] = d),
      (n[141] = f),
      (n[142] = g),
      (n[143] = _),
      (n[144] = v),
      (n[145] = y),
      (n[146] = b),
      (n[147] = x),
      (n[148] = C),
      (n[149] = w),
      (n[150] = T),
      (n[151] = Ft),
      (n[152] = tn),
      (n[153] = en),
      (n[154] = E),
      (n[155] = D),
      (n[156] = j),
      (n[157] = Rt),
      (n[158] = Lt),
      (n[159] = $t),
      (n[160] = M),
      (n[161] = N),
      (n[162] = Pt),
      (n[163] = F),
      (n[164] = I),
      (n[165] = L),
      (n[166] = R),
      (n[167] = z),
      (n[168] = B),
      (n[169] = V),
      (n[170] = H),
      (n[171] = U),
      (n[172] = W),
      (n[173] = G),
      (n[174] = re),
      (n[175] = ie),
      (n[176] = ae),
      (n[177] = oe),
      (n[178] = se),
      (n[179] = ce),
      (n[180] = fe),
      (n[181] = pe),
      (n[182] = me),
      (n[183] = ve),
      (n[184] = ye),
      (n[185] = Me),
      (n[186] = Ne),
      (n[187] = Pe),
      (n[188] = on),
      (n[189] = Be),
      (n[190] = Ve),
      (n[191] = He),
      (n[192] = zt),
      (n[193] = an),
      (n[194] = dn))
    : (dn = n[194]);
  let fn;
  n[195] !== rn ||
  n[196] !== p ||
  n[197] !== m ||
  n[198] !== h ||
  n[199] !== X ||
  n[200] !== Vt ||
  n[201] !== It ||
  n[202] !== Et ||
  n[203] !== nn ||
  n[204] !== S ||
  n[205] !== Rt ||
  n[206] !== Lt ||
  n[207] !== jt ||
  n[208] !== Zt ||
  n[209] !== $t ||
  n[210] !== Qt ||
  n[211] !== N ||
  n[212] !== P ||
  n[213] !== L ||
  n[214] !== K ||
  n[215] !== q ||
  n[216] !== J ||
  n[217] !== ee ||
  n[218] !== te ||
  n[219] !== ne ||
  n[220] !== Y ||
  n[221] !== le ||
  n[222] !== ue ||
  n[223] !== de ||
  n[224] !== he ||
  n[225] !== ge ||
  n[226] !== _e ||
  n[227] !== be ||
  n[228] !== xe ||
  n[229] !== Se ||
  n[230] !== Ce ||
  n[231] !== we ||
  n[232] !== Te ||
  n[233] !== Ee ||
  n[234] !== De ||
  n[235] !== Oe ||
  n[236] !== je ||
  n[237] !== Fe ||
  n[238] !== Ie ||
  n[239] !== Le ||
  n[240] !== Nt ||
  n[241] !== At ||
  n[242] !== Jt ||
  n[243] !== Wt ||
  n[244] !== Kt ||
  n[245] !== Gt ||
  n[246] !== Yt ||
  n[247] !== Bt ||
  n[248] !== Xt ||
  n[249] !== on ||
  n[250] !== Dt ||
  n[251] !== kt ||
  n[252] !== Ot ||
  n[253] !== zt ||
  n[254] !== wt ||
  n[255] !== Mt ||
  n[256] !== qt ||
  n[257] !== Ut ||
  n[258] !== Ht
    ? ((fn = (0, Z.jsx)(qg, {
        onInit: Y,
        onNodeClick: le,
        onEdgeClick: K,
        onNodeMouseEnter: he,
        onNodeMouseMove: _e,
        onNodeMouseLeave: ge,
        onNodeContextMenu: ue,
        onNodeDoubleClick: de,
        nodeTypes: P,
        edgeTypes: S,
        connectionLineType: X,
        connectionLineStyle: h,
        connectionLineComponent: p,
        connectionLineContainerStyle: m,
        selectionKeyCode: Dt,
        selectionOnDrag: Ot,
        selectionMode: kt,
        deleteKeyCode: Et,
        multiSelectionKeyCode: jt,
        panActivationKeyCode: At,
        zoomActivationKeyCode: Mt,
        onlyRenderVisibleElements: Nt,
        defaultViewport: It,
        translateExtent: zt,
        minZoom: Lt,
        maxZoom: Rt,
        preventScrolling: Bt,
        zoomOnScroll: Ht,
        zoomOnPinch: Ut,
        zoomOnDoubleClick: qt,
        panOnScroll: Wt,
        panOnScrollSpeed: Gt,
        panOnScrollMode: Kt,
        panOnDrag: Jt,
        autoPanOnSelection: rn,
        onPaneClick: be,
        onPaneMouseEnter: Se,
        onPaneMouseMove: we,
        onPaneMouseLeave: Ce,
        onPaneScroll: Te,
        onPaneContextMenu: xe,
        paneDragThreshold: Yt,
        onSelectionContextMenu: je,
        onSelectionStart: Ie,
        onSelectionEnd: Fe,
        onReconnect: Ee,
        onReconnectStart: Oe,
        onReconnectEnd: De,
        onEdgeContextMenu: q,
        onEdgeDoubleClick: J,
        onEdgeMouseEnter: ee,
        onEdgeMouseMove: ne,
        onEdgeMouseLeave: te,
        reconnectRadius: Xt,
        defaultMarkerColor: Vt,
        noDragClassName: Zt,
        noWheelClassName: Qt,
        noPanClassName: $t,
        rfId: on,
        disableKeyboardA11y: nn,
        nodeExtent: N,
        viewport: wt,
        onViewportChange: Le,
        nodesDraggable: L,
      })),
      (n[195] = rn),
      (n[196] = p),
      (n[197] = m),
      (n[198] = h),
      (n[199] = X),
      (n[200] = Vt),
      (n[201] = It),
      (n[202] = Et),
      (n[203] = nn),
      (n[204] = S),
      (n[205] = Rt),
      (n[206] = Lt),
      (n[207] = jt),
      (n[208] = Zt),
      (n[209] = $t),
      (n[210] = Qt),
      (n[211] = N),
      (n[212] = P),
      (n[213] = L),
      (n[214] = K),
      (n[215] = q),
      (n[216] = J),
      (n[217] = ee),
      (n[218] = te),
      (n[219] = ne),
      (n[220] = Y),
      (n[221] = le),
      (n[222] = ue),
      (n[223] = de),
      (n[224] = he),
      (n[225] = ge),
      (n[226] = _e),
      (n[227] = be),
      (n[228] = xe),
      (n[229] = Se),
      (n[230] = Ce),
      (n[231] = we),
      (n[232] = Te),
      (n[233] = Ee),
      (n[234] = De),
      (n[235] = Oe),
      (n[236] = je),
      (n[237] = Fe),
      (n[238] = Ie),
      (n[239] = Le),
      (n[240] = Nt),
      (n[241] = At),
      (n[242] = Jt),
      (n[243] = Wt),
      (n[244] = Kt),
      (n[245] = Gt),
      (n[246] = Yt),
      (n[247] = Bt),
      (n[248] = Xt),
      (n[249] = on),
      (n[250] = Dt),
      (n[251] = kt),
      (n[252] = Ot),
      (n[253] = zt),
      (n[254] = wt),
      (n[255] = Mt),
      (n[256] = qt),
      (n[257] = Ut),
      (n[258] = Ht),
      (n[259] = fn))
    : (fn = n[259]);
  let pn;
  n[260] === Ae
    ? (pn = n[261])
    : ((pn = (0, Z.jsx)(Xp, { onSelectionChange: Ae })),
      (n[260] = Ae),
      (n[261] = pn));
  let mn;
  n[262] !== i || n[263] !== Re
    ? ((mn = (0, Z.jsx)(Hp, { proOptions: Re, position: i })),
      (n[262] = i),
      (n[263] = Re),
      (n[264] = mn))
    : (mn = n[264]);
  let hn;
  n[265] !== nn || n[266] !== on
    ? ((hn = (0, Z.jsx)(Rp, { rfId: on, disableKeyboardA11y: nn })),
      (n[265] = nn),
      (n[266] = on),
      (n[267] = hn))
    : (hn = n[267]);
  let gn;
  n[268] !== l ||
  n[269] !== C ||
  n[270] !== E ||
  n[271] !== D ||
  n[272] !== k ||
  n[273] !== Rt ||
  n[274] !== Lt ||
  n[275] !== N ||
  n[276] !== Pt ||
  n[277] !== F ||
  n[278] !== dn ||
  n[279] !== fn ||
  n[280] !== pn ||
  n[281] !== mn ||
  n[282] !== hn ||
  n[283] !== Tt ||
  n[284] !== an
    ? ((gn = (0, Z.jsxs)(a_, {
        nodes: F,
        edges: C,
        width: Tt,
        height: k,
        fitView: E,
        fitViewOptions: D,
        minZoom: Lt,
        maxZoom: Rt,
        nodeOrigin: Pt,
        nodeExtent: N,
        zIndexMode: an,
        children: [dn, fn, pn, l, mn, hn],
      })),
      (n[268] = l),
      (n[269] = C),
      (n[270] = E),
      (n[271] = D),
      (n[272] = k),
      (n[273] = Rt),
      (n[274] = Lt),
      (n[275] = N),
      (n[276] = Pt),
      (n[277] = F),
      (n[278] = dn),
      (n[279] = fn),
      (n[280] = pn),
      (n[281] = mn),
      (n[282] = hn),
      (n[283] = Tt),
      (n[284] = an),
      (n[285] = gn))
    : (gn = n[285]);
  let _n;
  return (
    n[286] !== A ||
    n[287] !== t ||
    n[288] !== ze ||
    n[289] !== ln ||
    n[290] !== un ||
    n[291] !== gn ||
    n[292] !== cn
      ? ((_n = (0, Z.jsx)(`div`, {
          "data-testid": `rf__wrapper`,
          ...ze,
          onScroll: cn,
          style: ln,
          ref: t,
          className: un,
          id: A,
          role: `application`,
          children: gn,
        })),
        (n[286] = A),
        (n[287] = t),
        (n[288] = ze),
        (n[289] = ln),
        (n[290] = un),
        (n[291] = gn),
        (n[292] = cn),
        (n[293] = _n))
      : (_n = n[293]),
    _n
  );
}
var c_ = pm(s_);
Hl.error014();
function l_(e) {
  let t = (0, Q.c)(7),
    { dimensions: n, lineWidth: r, variant: i, className: a } = e,
    o = `M${n[0] / 2} 0 V${n[1]} M0 ${n[1] / 2} H${n[0]}`,
    s;
  t[0] !== a || t[1] !== i
    ? ((s = cr([`react-flow__background-pattern`, i, a])),
      (t[0] = a),
      (t[1] = i),
      (t[2] = s))
    : (s = t[2]);
  let c;
  return (
    t[3] !== r || t[4] !== o || t[5] !== s
      ? ((c = (0, Z.jsx)(`path`, { strokeWidth: r, d: o, className: s })),
        (t[3] = r),
        (t[4] = o),
        (t[5] = s),
        (t[6] = c))
      : (c = t[6]),
    c
  );
}
function u_(e) {
  let t = (0, Q.c)(5),
    { radius: n, className: r } = e,
    i;
  t[0] === r
    ? (i = t[1])
    : ((i = cr([`react-flow__background-pattern`, `dots`, r])),
      (t[0] = r),
      (t[1] = i));
  let a;
  return (
    t[2] !== n || t[3] !== i
      ? ((a = (0, Z.jsx)(`circle`, { cx: n, cy: n, r: n, className: i })),
        (t[2] = n),
        (t[3] = i),
        (t[4] = a))
      : (a = t[4]),
    a
  );
}
var d_ = { dots: 1, lines: 1, cross: 6 };
function f_(e) {
  let t = (0, Q.c)(42),
    {
      id: n,
      variant: r,
      gap: i,
      size: a,
      lineWidth: o,
      offset: s,
      color: c,
      bgColor: l,
      style: u,
      className: d,
      patternClassName: f,
    } = e,
    p = r === void 0 ? `dots` : r,
    m = i === void 0 ? 20 : i,
    h = o === void 0 ? 1 : o,
    g = s === void 0 ? 0 : s,
    _ = (0, X.useRef)(null),
    v = `pattern-${$(m_)}`,
    y = Ep(p_),
    b = a || d_[p],
    x = p === `dots`,
    S = p === `cross`,
    C;
  t[0] === m
    ? (C = t[1])
    : ((C = Array.isArray(m) ? m : [m, m]), (t[0] = m), (t[1] = C));
  let w = C,
    T = w[0] * y[2] || 1,
    E = w[1] * y[2] || 1,
    D;
  t[2] !== T || t[3] !== E
    ? ((D = [T, E]), (t[2] = T), (t[3] = E), (t[4] = D))
    : (D = t[4]);
  let O = D,
    k = b * y[2],
    A;
  t[5] === g
    ? (A = t[6])
    : ((A = Array.isArray(g) ? g : [g, g]), (t[5] = g), (t[6] = A));
  let j = A,
    M;
  t[7] !== S || t[8] !== O || t[9] !== k
    ? ((M = S ? [k, k] : O), (t[7] = S), (t[8] = O), (t[9] = k), (t[10] = M))
    : (M = t[10]);
  let N = M,
    P = j[0] * y[2] + N[0] / 2,
    F = j[1] * y[2] + N[1] / 2,
    I;
  t[11] !== P || t[12] !== F
    ? ((I = [P, F]), (t[11] = P), (t[12] = F), (t[13] = I))
    : (I = t[13]);
  let L = I,
    R = `${v}${n || ``}`,
    z;
  t[14] === d
    ? (z = t[15])
    : ((z = cr([`react-flow__background`, d])), (t[14] = d), (t[15] = z));
  let B;
  t[16] !== l || t[17] !== c || t[18] !== u
    ? ((B = {
        ...u,
        ...Pm,
        "--xy-background-color-props": l,
        "--xy-background-pattern-color-props": c,
      }),
      (t[16] = l),
      (t[17] = c),
      (t[18] = u),
      (t[19] = B))
    : (B = t[19]);
  let V = B,
    H = y[0] % O[0],
    U = y[1] % O[1],
    W = `translate(-${L[0]},-${L[1]})`,
    G;
  t[20] !== x ||
  t[21] !== h ||
  t[22] !== f ||
  t[23] !== N ||
  t[24] !== k ||
  t[25] !== p
    ? ((G = x
        ? (0, Z.jsx)(u_, { radius: k / 2, className: f })
        : (0, Z.jsx)(l_, {
            dimensions: N,
            lineWidth: h,
            variant: p,
            className: f,
          })),
      (t[20] = x),
      (t[21] = h),
      (t[22] = f),
      (t[23] = N),
      (t[24] = k),
      (t[25] = p),
      (t[26] = G))
    : (G = t[26]);
  let K;
  t[27] !== R ||
  t[28] !== O[0] ||
  t[29] !== O[1] ||
  t[30] !== H ||
  t[31] !== U ||
  t[32] !== W ||
  t[33] !== G
    ? ((K = (0, Z.jsx)(`pattern`, {
        id: R,
        x: H,
        y: U,
        width: O[0],
        height: O[1],
        patternUnits: `userSpaceOnUse`,
        patternTransform: W,
        children: G,
      })),
      (t[27] = R),
      (t[28] = O[0]),
      (t[29] = O[1]),
      (t[30] = H),
      (t[31] = U),
      (t[32] = W),
      (t[33] = G),
      (t[34] = K))
    : (K = t[34]);
  let q = `url(#${R})`,
    J;
  t[35] === q
    ? (J = t[36])
    : ((J = (0, Z.jsx)(`rect`, {
        x: `0`,
        y: `0`,
        width: `100%`,
        height: `100%`,
        fill: q,
      })),
      (t[35] = q),
      (t[36] = J));
  let ee;
  return (
    t[37] !== z || t[38] !== V || t[39] !== K || t[40] !== J
      ? ((ee = (0, Z.jsxs)(`svg`, {
          className: z,
          style: V,
          ref: _,
          "data-testid": `rf__background`,
          children: [K, J],
        })),
        (t[37] = z),
        (t[38] = V),
        (t[39] = K),
        (t[40] = J),
        (t[41] = ee))
      : (ee = t[41]),
    ee
  );
}
function p_(e) {
  return e.transform;
}
function m_(e) {
  return e.rfId;
}
f_.displayName = `Background`;
var h_ = (0, X.memo)(f_);
function g_() {
  let e = (0, Q.c)(1),
    t;
  return (
    e[0] === Symbol.for(`react.memo_cache_sentinel`)
      ? ((t = (0, Z.jsx)(`svg`, {
          xmlns: `http://www.w3.org/2000/svg`,
          viewBox: `0 0 32 32`,
          children: (0, Z.jsx)(`path`, {
            d: `M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z`,
          }),
        })),
        (e[0] = t))
      : (t = e[0]),
    t
  );
}
function __() {
  let e = (0, Q.c)(1),
    t;
  return (
    e[0] === Symbol.for(`react.memo_cache_sentinel`)
      ? ((t = (0, Z.jsx)(`svg`, {
          xmlns: `http://www.w3.org/2000/svg`,
          viewBox: `0 0 32 5`,
          children: (0, Z.jsx)(`path`, { d: `M0 0h32v4.2H0z` }),
        })),
        (e[0] = t))
      : (t = e[0]),
    t
  );
}
function v_() {
  let e = (0, Q.c)(1),
    t;
  return (
    e[0] === Symbol.for(`react.memo_cache_sentinel`)
      ? ((t = (0, Z.jsx)(`svg`, {
          xmlns: `http://www.w3.org/2000/svg`,
          viewBox: `0 0 32 30`,
          children: (0, Z.jsx)(`path`, {
            d: `M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0027.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94c-.531 0-.939-.4-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z`,
          }),
        })),
        (e[0] = t))
      : (t = e[0]),
    t
  );
}
function y_() {
  let e = (0, Q.c)(1),
    t;
  return (
    e[0] === Symbol.for(`react.memo_cache_sentinel`)
      ? ((t = (0, Z.jsx)(`svg`, {
          xmlns: `http://www.w3.org/2000/svg`,
          viewBox: `0 0 25 32`,
          children: (0, Z.jsx)(`path`, {
            d: `M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0 8 0 4.571 3.429 4.571 7.619v3.048H3.048A3.056 3.056 0 000 13.714v15.238A3.056 3.056 0 003.048 32h18.285a3.056 3.056 0 003.048-3.048V13.714a3.056 3.056 0 00-3.048-3.047zM12.19 24.533a3.056 3.056 0 01-3.047-3.047 3.056 3.056 0 013.047-3.048 3.056 3.056 0 013.048 3.048 3.056 3.056 0 01-3.048 3.047zm4.724-13.866H7.467V7.619c0-2.59 2.133-4.724 4.723-4.724 2.591 0 4.724 2.133 4.724 4.724v3.048z`,
          }),
        })),
        (e[0] = t))
      : (t = e[0]),
    t
  );
}
function b_() {
  let e = (0, Q.c)(1),
    t;
  return (
    e[0] === Symbol.for(`react.memo_cache_sentinel`)
      ? ((t = (0, Z.jsx)(`svg`, {
          xmlns: `http://www.w3.org/2000/svg`,
          viewBox: `0 0 25 32`,
          children: (0, Z.jsx)(`path`, {
            d: `M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0c-4.114 1.828-1.37 2.133.305 2.438 1.676.305 4.42 2.59 4.42 5.181v3.048H3.047A3.056 3.056 0 000 13.714v15.238A3.056 3.056 0 003.048 32h18.285a3.056 3.056 0 003.048-3.048V13.714a3.056 3.056 0 00-3.048-3.047zM12.19 24.533a3.056 3.056 0 01-3.047-3.047 3.056 3.056 0 013.047-3.048 3.056 3.056 0 013.048 3.048 3.056 3.056 0 01-3.048 3.047z`,
          }),
        })),
        (e[0] = t))
      : (t = e[0]),
    t
  );
}
function x_(e) {
  let t = (0, Q.c)(10),
    n,
    r,
    i;
  t[0] === e
    ? ((n = t[1]), (r = t[2]), (i = t[3]))
    : (({ children: n, className: r, ...i } = e),
      (t[0] = e),
      (t[1] = n),
      (t[2] = r),
      (t[3] = i));
  let a;
  t[4] === r
    ? (a = t[5])
    : ((a = cr([`react-flow__controls-button`, r])), (t[4] = r), (t[5] = a));
  let o;
  return (
    t[6] !== n || t[7] !== i || t[8] !== a
      ? ((o = (0, Z.jsx)(`button`, {
          type: `button`,
          className: a,
          ...i,
          children: n,
        })),
        (t[6] = n),
        (t[7] = i),
        (t[8] = a),
        (t[9] = o))
      : (o = t[9]),
    o
  );
}
function S_(e) {
  let t = (0, Q.c)(46),
    {
      style: n,
      showZoom: r,
      showFitView: i,
      showInteractive: a,
      fitViewOptions: o,
      onZoomIn: s,
      onZoomOut: c,
      onFitView: l,
      onInteractiveChange: u,
      className: d,
      children: f,
      position: p,
      orientation: m,
      "aria-label": h,
    } = e,
    g = r === void 0 || r,
    _ = i === void 0 || i,
    v = a === void 0 || a,
    y = p === void 0 ? `bottom-left` : p,
    b = m === void 0 ? `vertical` : m,
    { optionsStore: x } = Tp(),
    S = $(O_),
    C = $(D_),
    w = $(E_),
    T = $(T_),
    E = $(w_),
    D = $(C_),
    O = S || C || w,
    k;
  t[0] === T
    ? (k = t[1])
    : ((k = (e) => e.transform[2] <= T), (t[0] = T), (t[1] = k));
  let A = Ep(k),
    j;
  t[2] === E
    ? (j = t[3])
    : ((j = (e) => e.transform[2] >= E), (t[2] = E), (t[3] = j));
  let M = Ep(j),
    { zoomIn: N, zoomOut: P, fitView: F } = Sm(),
    I;
  t[4] !== s || t[5] !== N
    ? ((I = () => {
        (N(), s?.());
      }),
      (t[4] = s),
      (t[5] = N),
      (t[6] = I))
    : (I = t[6]);
  let L = I,
    R;
  t[7] !== c || t[8] !== P
    ? ((R = () => {
        (P(), c?.());
      }),
      (t[7] = c),
      (t[8] = P),
      (t[9] = R))
    : (R = t[9]);
  let z = R,
    B;
  t[10] !== F || t[11] !== o || t[12] !== l
    ? ((B = () => {
        (F(o), l?.());
      }),
      (t[10] = F),
      (t[11] = o),
      (t[12] = l),
      (t[13] = B))
    : (B = t[13]);
  let V = B,
    H;
  t[14] !== O || t[15] !== u || t[16] !== x
    ? ((H = () => {
        (x.setState({
          nodesDraggable: !O,
          nodesConnectable: !O,
          elementsSelectable: !O,
        }),
          u?.(!O));
      }),
      (t[14] = O),
      (t[15] = u),
      (t[16] = x),
      (t[17] = H))
    : (H = t[17]);
  let U = H,
    W = b === `horizontal` ? `horizontal` : `vertical`,
    G;
  t[18] !== d || t[19] !== W
    ? ((G = cr([`react-flow__controls`, W, d])),
      (t[18] = d),
      (t[19] = W),
      (t[20] = G))
    : (G = t[20]);
  let K = h ?? D[`controls.ariaLabel`],
    q;
  t[21] !== D ||
  t[22] !== M ||
  t[23] !== A ||
  t[24] !== L ||
  t[25] !== z ||
  t[26] !== g
    ? ((q =
        g &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(x_, {
              onClick: L,
              className: `react-flow__controls-zoomin`,
              title: D[`controls.zoomIn.ariaLabel`],
              "aria-label": D[`controls.zoomIn.ariaLabel`],
              disabled: M,
              children: (0, Z.jsx)(g_, {}),
            }),
            (0, Z.jsx)(x_, {
              onClick: z,
              className: `react-flow__controls-zoomout`,
              title: D[`controls.zoomOut.ariaLabel`],
              "aria-label": D[`controls.zoomOut.ariaLabel`],
              disabled: A,
              children: (0, Z.jsx)(__, {}),
            }),
          ],
        })),
      (t[21] = D),
      (t[22] = M),
      (t[23] = A),
      (t[24] = L),
      (t[25] = z),
      (t[26] = g),
      (t[27] = q))
    : (q = t[27]);
  let J;
  t[28] !== D || t[29] !== V || t[30] !== _
    ? ((J =
        _ &&
        (0, Z.jsx)(x_, {
          className: `react-flow__controls-fitview`,
          onClick: V,
          title: D[`controls.fitView.ariaLabel`],
          "aria-label": D[`controls.fitView.ariaLabel`],
          children: (0, Z.jsx)(v_, {}),
        })),
      (t[28] = D),
      (t[29] = V),
      (t[30] = _),
      (t[31] = J))
    : (J = t[31]);
  let ee;
  t[32] !== D || t[33] !== O || t[34] !== U || t[35] !== v
    ? ((ee =
        v &&
        (0, Z.jsx)(x_, {
          className: `react-flow__controls-interactive`,
          onClick: U,
          title: D[`controls.interactive.ariaLabel`],
          "aria-label": D[`controls.interactive.ariaLabel`],
          children: (0, Z.jsx)(O ? b_ : y_, {}),
        })),
      (t[32] = D),
      (t[33] = O),
      (t[34] = U),
      (t[35] = v),
      (t[36] = ee))
    : (ee = t[36]);
  let te;
  return (
    t[37] !== f ||
    t[38] !== y ||
    t[39] !== n ||
    t[40] !== G ||
    t[41] !== K ||
    t[42] !== q ||
    t[43] !== J ||
    t[44] !== ee
      ? ((te = (0, Z.jsxs)(Bp, {
          className: G,
          position: y,
          style: n,
          "data-testid": `rf__controls`,
          "aria-label": K,
          children: [q, J, ee, f],
        })),
        (t[37] = f),
        (t[38] = y),
        (t[39] = n),
        (t[40] = G),
        (t[41] = K),
        (t[42] = q),
        (t[43] = J),
        (t[44] = ee),
        (t[45] = te))
      : (te = t[45]),
    te
  );
}
function C_(e) {
  return e.ariaLabelConfig;
}
function w_(e) {
  return e.maxZoom;
}
function T_(e) {
  return e.minZoom;
}
function E_(e) {
  return e.elementsSelectable;
}
function D_(e) {
  return e.nodesConnectable;
}
function O_(e) {
  return e.nodesDraggable;
}
S_.displayName = `Controls`;
var k_ = (0, X.memo)(S_);
function A_(e) {
  let t = (0, Q.c)(22),
    {
      id: n,
      x: r,
      y: i,
      width: a,
      height: o,
      style: s,
      color: c,
      strokeColor: l,
      strokeWidth: u,
      className: d,
      borderRadius: f,
      shapeRendering: p,
      selected: m,
      onClick: h,
    } = e,
    g;
  t[0] === s ? (g = t[1]) : ((g = s || {}), (t[0] = s), (t[1] = g));
  let { background: _, backgroundColor: v } = g,
    y = c || _ || v,
    b;
  t[2] !== d || t[3] !== m
    ? ((b = cr([`react-flow__minimap-node`, { selected: m }, d])),
      (t[2] = d),
      (t[3] = m),
      (t[4] = b))
    : (b = t[4]);
  let x;
  t[5] !== y || t[6] !== l || t[7] !== u
    ? ((x = { fill: y, stroke: l, strokeWidth: u }),
      (t[5] = y),
      (t[6] = l),
      (t[7] = u),
      (t[8] = x))
    : (x = t[8]);
  let S;
  t[9] !== n || t[10] !== h
    ? ((S = h ? (e) => h(e, n) : void 0), (t[9] = n), (t[10] = h), (t[11] = S))
    : (S = t[11]);
  let C;
  return (
    t[12] !== f ||
    t[13] !== o ||
    t[14] !== p ||
    t[15] !== b ||
    t[16] !== x ||
    t[17] !== S ||
    t[18] !== a ||
    t[19] !== r ||
    t[20] !== i
      ? ((C = (0, Z.jsx)(`rect`, {
          className: b,
          x: r,
          y: i,
          rx: f,
          ry: f,
          width: a,
          height: o,
          style: x,
          shapeRendering: p,
          onClick: S,
        })),
        (t[12] = f),
        (t[13] = o),
        (t[14] = p),
        (t[15] = b),
        (t[16] = x),
        (t[17] = S),
        (t[18] = a),
        (t[19] = r),
        (t[20] = i),
        (t[21] = C))
      : (C = t[21]),
    C
  );
}
var j_ = (0, X.memo)(A_),
  M_ = (e) => e.nodes.map((e) => e.id),
  N_ = (e) => (e instanceof Function ? e : () => e);
function P_(e) {
  let t = (0, Q.c)(25),
    {
      nodeStrokeColor: n,
      nodeColor: r,
      nodeClassName: i,
      nodeBorderRadius: a,
      nodeStrokeWidth: o,
      nodeComponent: s,
      onClick: c,
    } = e,
    l = i === void 0 ? `` : i,
    u = a === void 0 ? 5 : a,
    d = s === void 0 ? j_ : s,
    f = Op(Sp(M_)),
    p;
  t[0] === r ? (p = t[1]) : ((p = N_(r)), (t[0] = r), (t[1] = p));
  let m = p,
    h;
  t[2] === n ? (h = t[3]) : ((h = N_(n)), (t[2] = n), (t[3] = h));
  let g = h,
    _;
  t[4] === l ? (_ = t[5]) : ((_ = N_(l)), (t[4] = l), (t[5] = _));
  let v = _,
    y =
      typeof window > `u` || (`chrome` in window && window.chrome)
        ? `crispEdges`
        : `geometricPrecision`,
    b;
  if (
    t[6] !== d ||
    t[7] !== u ||
    t[8] !== v ||
    t[9] !== m ||
    t[10] !== f ||
    t[11] !== g ||
    t[12] !== o ||
    t[13] !== c
  ) {
    let e;
    (t[15] !== d ||
    t[16] !== u ||
    t[17] !== v ||
    t[18] !== m ||
    t[19] !== g ||
    t[20] !== o ||
    t[21] !== c
      ? ((e = (e) =>
          (0, Z.jsx)(
            I_,
            {
              id: e,
              nodeColorFunc: m,
              nodeStrokeColorFunc: g,
              nodeClassNameFunc: v,
              nodeBorderRadius: u,
              nodeStrokeWidth: o,
              NodeComponent: d,
              onClick: c,
              shapeRendering: y,
            },
            e,
          )),
        (t[15] = d),
        (t[16] = u),
        (t[17] = v),
        (t[18] = m),
        (t[19] = g),
        (t[20] = o),
        (t[21] = c),
        (t[22] = e))
      : (e = t[22]),
      (b = f.map(e)),
      (t[6] = d),
      (t[7] = u),
      (t[8] = v),
      (t[9] = m),
      (t[10] = f),
      (t[11] = g),
      (t[12] = o),
      (t[13] = c),
      (t[14] = b));
  } else b = t[14];
  let x;
  return (
    t[23] === b
      ? (x = t[24])
      : ((x = (0, Z.jsx)(Z.Fragment, { children: b })),
        (t[23] = b),
        (t[24] = x)),
    x
  );
}
function F_(e) {
  let t = (0, Q.c)(27),
    {
      id: n,
      nodeColorFunc: r,
      nodeStrokeColorFunc: i,
      nodeClassNameFunc: a,
      nodeBorderRadius: o,
      nodeStrokeWidth: s,
      shapeRendering: c,
      NodeComponent: l,
      onClick: u,
    } = e,
    d = Mh(n);
  if (!d || d.hidden) return null;
  let f;
  t[0] === d ? (f = t[1]) : ((f = Iu(d)), (t[0] = d), (t[1] = f));
  let { width: p, height: m } = f;
  if (p === 0 || m === 0) return null;
  let h = d.internals.userNode,
    { x: g, y: _ } = d.internals.positionAbsolute,
    v = h.style,
    y = !!h.selected,
    b;
  t[2] !== h || t[3] !== a
    ? ((b = a(h)), (t[2] = h), (t[3] = a), (t[4] = b))
    : (b = t[4]);
  let x;
  t[5] !== h || t[6] !== r
    ? ((x = r(h)), (t[5] = h), (t[6] = r), (t[7] = x))
    : (x = t[7]);
  let S;
  t[8] !== h || t[9] !== i
    ? ((S = i(h)), (t[8] = h), (t[9] = i), (t[10] = S))
    : (S = t[10]);
  let C;
  return (
    t[11] !== l ||
    t[12] !== m ||
    t[13] !== h.id ||
    t[14] !== h.style ||
    t[15] !== o ||
    t[16] !== s ||
    t[17] !== u ||
    t[18] !== c ||
    t[19] !== y ||
    t[20] !== b ||
    t[21] !== x ||
    t[22] !== S ||
    t[23] !== p ||
    t[24] !== g ||
    t[25] !== _
      ? ((C = (0, Z.jsx)(l, {
          x: g,
          y: _,
          width: p,
          height: m,
          style: v,
          selected: y,
          className: b,
          color: x,
          borderRadius: o,
          strokeColor: S,
          strokeWidth: s,
          shapeRendering: c,
          onClick: u,
          id: h.id,
        })),
        (t[11] = l),
        (t[12] = m),
        (t[13] = h.id),
        (t[14] = h.style),
        (t[15] = o),
        (t[16] = s),
        (t[17] = u),
        (t[18] = c),
        (t[19] = y),
        (t[20] = b),
        (t[21] = x),
        (t[22] = S),
        (t[23] = p),
        (t[24] = g),
        (t[25] = _),
        (t[26] = C))
      : (C = t[26]),
    C
  );
}
var I_ = (0, X.memo)(F_),
  L_ = (0, X.memo)(P_),
  R_ = (e) => !e.hidden,
  z_ = ({ transform: e, width: t, height: n }) => ({
    transform: e,
    width: t,
    height: n,
  }),
  B_ = (e, t) => {
    let n = {
        x: -t.transform[0] / t.transform[2],
        y: -t.transform[1] / t.transform[2],
        width: t.width / t.transform[2],
        height: t.height / t.transform[2],
      },
      r = !1;
    for (let t of e.nodeLookup.values())
      if (!t.hidden) {
        r = !0;
        break;
      }
    return {
      viewBB: n,
      boundingRect: r ? xu(au(e.nodeLookup, { filter: R_ }), n) : n,
      flowWidth: t.width,
      flowHeight: t.height,
    };
  },
  V_ = (e, t) =>
    e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height,
  H_ = (e, t) =>
    V_(e.viewBB, t.viewBB) &&
    V_(e.boundingRect, t.boundingRect) &&
    e.flowWidth === t.flowWidth &&
    e.flowHeight === t.flowHeight;
function U_(e) {
  let t = (0, Q.c)(64),
    {
      style: n,
      className: r,
      nodeStrokeColor: i,
      nodeColor: a,
      nodeClassName: o,
      nodeBorderRadius: s,
      nodeStrokeWidth: c,
      nodeComponent: l,
      bgColor: u,
      maskColor: d,
      maskStrokeColor: f,
      maskStrokeWidth: p,
      position: m,
      onClick: h,
      onNodeClick: g,
      pannable: _,
      zoomable: v,
      ariaLabel: y,
      inversePan: b,
      zoomStep: x,
      offsetScale: S,
    } = e,
    C = o === void 0 ? `` : o,
    w = s === void 0 ? 5 : s,
    T = m === void 0 ? `bottom-right` : m,
    E = _ !== void 0 && _,
    D = v !== void 0 && v,
    O = x === void 0 ? 1 : x,
    k = S === void 0 ? 5 : S,
    { optionsStore: A, viewportStore: j, nodesStore: M } = Tp(),
    N = (0, X.useRef)(null),
    P = $(q_),
    F = $(K_),
    I = $(G_),
    L = $(W_),
    R = Ep(Sp(z_)),
    z;
  t[0] === R ? (z = t[1]) : ((z = (e) => B_(e, R)), (t[0] = R), (t[1] = z));
  let {
      viewBB: B,
      boundingRect: V,
      flowWidth: H,
      flowHeight: U,
    } = Op(jp(z, H_)),
    W = n?.width ?? 200,
    G = n?.height ?? 150,
    K = V.width / W,
    q = V.height / G,
    J = Math.max(K, q),
    ee = J * W,
    te = J * G,
    ne = k * J,
    re = V.x - (ee - V.width) / 2 - ne,
    ie = V.y - (te - V.height) / 2 - ne,
    ae = ee + ne * 2,
    Y = te + ne * 2,
    oe = `react-flow__minimap-desc-${P}`,
    se = (0, X.useRef)(),
    ce = (0, X.useRef)(J),
    le,
    ue;
  (t[2] === J
    ? ((le = t[3]), (ue = t[4]))
    : ((ue = () => {
        ce.current = J;
      }),
      (le = [J]),
      (t[2] = J),
      (t[3] = le),
      (t[4] = ue)),
    mm(ue, le));
  let de;
  t[5] !== A || t[6] !== j
    ? ((de = () => {
        let e = A.getState().panZoom;
        if (N.current && e)
          return (
            (se.current = ff({
              domNode: N.current,
              panZoom: e,
              getTransform: () => j.getState().transform,
              getViewScale: () => ce.current,
            })),
            () => {
              se.current?.destroy();
            }
          );
      }),
      (t[5] = A),
      (t[6] = j),
      (t[7] = de))
    : (de = t[7]);
  let fe;
  (t[8] !== A || t[9] !== F || t[10] !== j
    ? ((fe = [F, A, j]), (t[8] = A), (t[9] = F), (t[10] = j), (t[11] = fe))
    : (fe = t[11]),
    (0, X.useEffect)(de, fe));
  let pe, me;
  (t[12] !== U ||
  t[13] !== H ||
  t[14] !== b ||
  t[15] !== E ||
  t[16] !== I ||
  t[17] !== O ||
  t[18] !== D
    ? ((pe = () => {
        se.current?.update({
          translateExtent: I,
          width: H,
          height: U,
          inversePan: b,
          pannable: E,
          zoomStep: O,
          zoomable: D,
        });
      }),
      (me = [E, D, b, O, I, H, U]),
      (t[12] = U),
      (t[13] = H),
      (t[14] = b),
      (t[15] = E),
      (t[16] = I),
      (t[17] = O),
      (t[18] = D),
      (t[19] = pe),
      (t[20] = me))
    : ((pe = t[19]), (me = t[20])),
    (0, X.useEffect)(pe, me));
  let he;
  t[21] === h
    ? (he = t[22])
    : ((he = h
        ? (e) => {
            let [t, n] = se.current?.pointer(e) || [0, 0];
            h(e, { x: t, y: n });
          }
        : void 0),
      (t[21] = h),
      (t[22] = he));
  let ge = he,
    _e;
  t[23] !== M || t[24] !== g
    ? ((_e = (e, t) => {
        let n = M.getState().nodeLookup.get(t);
        n && g && g(e, n.internals.userNode);
      }),
      (t[23] = M),
      (t[24] = g),
      (t[25] = _e))
    : (_e = t[25]);
  let ve = g ? _e : void 0,
    ye = y ?? L[`minimap.ariaLabel`],
    be = typeof u == `string` ? u : void 0,
    xe = typeof d == `string` ? d : void 0,
    Se = typeof f == `string` ? f : void 0,
    Ce = typeof p == `number` ? p * J : void 0,
    we = typeof a == `string` ? a : void 0,
    Te = typeof i == `string` ? i : void 0,
    Ee = typeof c == `number` ? c : void 0,
    De;
  t[26] !== n ||
  t[27] !== be ||
  t[28] !== xe ||
  t[29] !== Se ||
  t[30] !== Ce ||
  t[31] !== we ||
  t[32] !== Te ||
  t[33] !== Ee
    ? ((De = {
        ...n,
        "--xy-minimap-background-color-props": be,
        "--xy-minimap-mask-background-color-props": xe,
        "--xy-minimap-mask-stroke-color-props": Se,
        "--xy-minimap-mask-stroke-width-props": Ce,
        "--xy-minimap-node-background-color-props": we,
        "--xy-minimap-node-stroke-color-props": Te,
        "--xy-minimap-node-stroke-width-props": Ee,
      }),
      (t[26] = n),
      (t[27] = be),
      (t[28] = xe),
      (t[29] = Se),
      (t[30] = Ce),
      (t[31] = we),
      (t[32] = Te),
      (t[33] = Ee),
      (t[34] = De))
    : (De = t[34]);
  let Oe = De,
    ke;
  t[35] === r
    ? (ke = t[36])
    : ((ke = cr([`react-flow__minimap`, r])), (t[35] = r), (t[36] = ke));
  let Ae = `${re} ${ie} ${ae} ${Y}`,
    je;
  t[37] !== ye || t[38] !== oe
    ? ((je = ye && (0, Z.jsx)(`title`, { id: oe, children: ye })),
      (t[37] = ye),
      (t[38] = oe),
      (t[39] = je))
    : (je = t[39]);
  let Me = g ? ve : void 0,
    Ne;
  t[40] !== w ||
  t[41] !== C ||
  t[42] !== a ||
  t[43] !== l ||
  t[44] !== i ||
  t[45] !== c ||
  t[46] !== Me
    ? ((Ne = (0, Z.jsx)(L_, {
        onClick: Me,
        nodeColor: a,
        nodeStrokeColor: i,
        nodeBorderRadius: w,
        nodeClassName: C,
        nodeStrokeWidth: c,
        nodeComponent: l,
      })),
      (t[40] = w),
      (t[41] = C),
      (t[42] = a),
      (t[43] = l),
      (t[44] = i),
      (t[45] = c),
      (t[46] = Me),
      (t[47] = Ne))
    : (Ne = t[47]);
  let Pe = `M${re - ne},${ie - ne}h${ae + ne * 2}v${Y + ne * 2}h${-ae - ne * 2}z
        M${B.x},${B.y}h${B.width}v${B.height}h${-B.width}z`,
    Fe;
  t[48] === Pe
    ? (Fe = t[49])
    : ((Fe = (0, Z.jsx)(`path`, {
        className: `react-flow__minimap-mask`,
        d: Pe,
        fillRule: `evenodd`,
        pointerEvents: `none`,
      })),
      (t[48] = Pe),
      (t[49] = Fe));
  let Ie;
  t[50] !== G ||
  t[51] !== W ||
  t[52] !== oe ||
  t[53] !== ge ||
  t[54] !== Ae ||
  t[55] !== je ||
  t[56] !== Ne ||
  t[57] !== Fe
    ? ((Ie = (0, Z.jsxs)(`svg`, {
        width: W,
        height: G,
        viewBox: Ae,
        className: `react-flow__minimap-svg`,
        role: `img`,
        "aria-labelledby": oe,
        ref: N,
        onClick: ge,
        children: [je, Ne, Fe],
      })),
      (t[50] = G),
      (t[51] = W),
      (t[52] = oe),
      (t[53] = ge),
      (t[54] = Ae),
      (t[55] = je),
      (t[56] = Ne),
      (t[57] = Fe),
      (t[58] = Ie))
    : (Ie = t[58]);
  let Le;
  return (
    t[59] !== T || t[60] !== Oe || t[61] !== ke || t[62] !== Ie
      ? ((Le = (0, Z.jsx)(Bp, {
          position: T,
          style: Oe,
          className: ke,
          "data-testid": `rf__minimap`,
          children: Ie,
        })),
        (t[59] = T),
        (t[60] = Oe),
        (t[61] = ke),
        (t[62] = Ie),
        (t[63] = Le))
      : (Le = t[63]),
    Le
  );
}
function W_(e) {
  return e.ariaLabelConfig;
}
function G_(e) {
  return e.translateExtent;
}
function K_(e) {
  return e.panZoom;
}
function q_(e) {
  return e.rfId;
}
((U_.displayName = `MiniMap`), (0, X.memo)(U_));
var J_ = { [Mf.Line]: `right`, [Mf.Handle]: `bottom-right` };
function Y_(e) {
  let t = (0, Q.c)(37),
    {
      nodeId: n,
      position: r,
      variant: i,
      className: a,
      style: o,
      children: s,
      color: c,
      minWidth: l,
      minHeight: u,
      maxWidth: d,
      maxHeight: f,
      keepAspectRatio: p,
      resizeDirection: m,
      autoScale: h,
      shouldResize: g,
      onResizeStart: _,
      onResize: v,
      onResizeEnd: y,
    } = e,
    b = i === void 0 ? Mf.Handle : i,
    x = o === void 0 ? void 0 : o,
    S = l === void 0 ? 10 : l,
    C = u === void 0 ? 10 : u,
    w = d === void 0 ? Number.MAX_VALUE : d,
    T = f === void 0 ? Number.MAX_VALUE : f,
    E = p !== void 0 && p,
    D = h === void 0 || h,
    O = nh(),
    k = typeof n == `string` ? n : O,
    { optionsStore: A, viewportStore: j, nodesStore: M } = Tp(),
    N = (0, X.useRef)(null),
    P = b === Mf.Handle,
    F;
  t[0] !== D || t[1] !== P
    ? ((F = (e) => (P && D ? `${Math.max(1 / e.transform[2], 1)}` : void 0)),
      (t[0] = D),
      (t[1] = P),
      (t[2] = F))
    : (F = t[2]);
  let I = Ep(F),
    L = (0, X.useRef)(null),
    R = r ?? J_[b],
    z,
    B;
  (t[3] !== R ||
  t[4] !== k ||
  t[5] !== E ||
  t[6] !== T ||
  t[7] !== w ||
  t[8] !== C ||
  t[9] !== S ||
  t[10] !== M ||
  t[11] !== v ||
  t[12] !== y ||
  t[13] !== _ ||
  t[14] !== A ||
  t[15] !== m ||
  t[16] !== g ||
  t[17] !== j
    ? ((z = () => {
        if (N.current && k)
          return (
            (L.current ||= Uf({
              domNode: N.current,
              nodeId: k,
              getStoreItems: () => {
                let { nodeLookup: e } = M.getState(),
                  { transform: t } = j.getState(),
                  {
                    snapGrid: n,
                    snapToGrid: r,
                    nodeOrigin: i,
                    domNode: a,
                  } = A.getState();
                return {
                  nodeLookup: e,
                  transform: t,
                  snapGrid: n,
                  snapToGrid: r,
                  nodeOrigin: i,
                  paneDomNode: a,
                };
              },
              onChange: (e, t) => {
                let { emitNodeChanges: n, nodeOrigin: r } = A.getState(),
                  { nodeLookup: i, parentLookup: a } = M.getState(),
                  o = [],
                  s = { x: e.x, y: e.y },
                  c = i.get(k);
                if (c && c.expandParent && c.parentId) {
                  let t = c.origin ?? r,
                    n = e.width ?? c.measured.width ?? 0,
                    l = e.height ?? c.measured.height ?? 0,
                    u = Vd(
                      [
                        {
                          id: c.id,
                          parentId: c.parentId,
                          rect: {
                            width: n,
                            height: l,
                            ...Ru(
                              {
                                x: e.x ?? c.position.x,
                                y: e.y ?? c.position.y,
                              },
                              { width: n, height: l },
                              c.parentId,
                              i,
                              t,
                            ),
                          },
                        },
                      ],
                      i,
                      a,
                      r,
                    );
                  (o.push(...u),
                    (s.x = e.x ? Math.max(t[0] * n, e.x) : void 0),
                    (s.y = e.y ? Math.max(t[1] * l, e.y) : void 0));
                }
                if (
                  (s.x !== void 0 && s.y !== void 0 && o.push(Xf(k, s)),
                  e.width !== void 0 && e.height !== void 0)
                ) {
                  let t = {
                    id: k,
                    type: `dimensions`,
                    resizing: !0,
                    setAttributes: m
                      ? m === `horizontal`
                        ? `width`
                        : `height`
                      : !0,
                    dimensions: { width: e.width, height: e.height },
                  };
                  o.push(t);
                }
                for (let e of t) {
                  let t = { ...e, type: `position` };
                  o.push(t);
                }
                n(o);
              },
              onEnd: (e) => {
                let { width: t, height: n } = e,
                  r = {
                    id: k,
                    type: `dimensions`,
                    resizing: !1,
                    dimensions: { width: t, height: n },
                  };
                A.getState().emitNodeChanges([r]);
              },
            })),
            L.current.update({
              controlPosition: R,
              boundaries: {
                minWidth: S,
                minHeight: C,
                maxWidth: w,
                maxHeight: T,
              },
              keepAspectRatio: E,
              resizeDirection: m,
              onResizeStart: _,
              onResize: v,
              onResizeEnd: y,
              shouldResize: g,
            }),
            () => {
              L.current?.destroy();
            }
          );
      }),
      (B = [R, S, C, w, T, E, _, v, y, g, k, m, A, M, j]),
      (t[3] = R),
      (t[4] = k),
      (t[5] = E),
      (t[6] = T),
      (t[7] = w),
      (t[8] = C),
      (t[9] = S),
      (t[10] = M),
      (t[11] = v),
      (t[12] = y),
      (t[13] = _),
      (t[14] = A),
      (t[15] = m),
      (t[16] = g),
      (t[17] = j),
      (t[18] = z),
      (t[19] = B))
    : ((z = t[18]), (B = t[19])),
    (0, X.useEffect)(z, B));
  let V, H;
  if (t[20] !== a || t[21] !== R || t[22] !== P || t[23] !== b) {
    let e = R.split(`-`);
    ((V = P ? `backgroundColor` : `borderColor`),
      (H = cr([`react-flow__resize-control`, `nodrag`, ...e, b, a])),
      (t[20] = a),
      (t[21] = R),
      (t[22] = P),
      (t[23] = b),
      (t[24] = V),
      (t[25] = H));
  } else ((V = t[24]), (H = t[25]));
  let U;
  t[26] !== c || t[27] !== V
    ? ((U = c && { [V]: c }), (t[26] = c), (t[27] = V), (t[28] = U))
    : (U = t[28]);
  let W;
  t[29] !== I || t[30] !== x || t[31] !== U
    ? ((W = { ...x, scale: I, ...U }),
      (t[29] = I),
      (t[30] = x),
      (t[31] = U),
      (t[32] = W))
    : (W = t[32]);
  let G;
  return (
    t[33] !== s || t[34] !== H || t[35] !== W
      ? ((G = (0, Z.jsx)(`div`, {
          className: H,
          ref: N,
          style: W,
          children: s,
        })),
        (t[33] = s),
        (t[34] = H),
        (t[35] = W),
        (t[36] = G))
      : (G = t[36]),
    G
  );
}
(0, X.memo)(Y_);
function X_(e) {
  switch (e.type) {
    case `menu`:
      return e.options.map((e, t) => `opt-${t}`);
    case `condicao`:
      return [`yes`, `no`];
    case `transferencia`:
    case `conclusao`:
    case `encerrar`:
      return [];
    default:
      return [`next`];
  }
}
function Z_(e, t) {
  switch (e.type) {
    case `menu`:
      return e.options[Number(t.slice(4))]?.next ?? ``;
    case `condicao`:
      return t === `yes` ? e.yes : e.no;
    case `transferencia`:
    case `conclusao`:
    case `encerrar`:
      return ``;
    default:
      return e.next;
  }
}
function Q_(e, t, n) {
  switch (e.type) {
    case `menu`:
      return {
        ...e,
        options: e.options.map((e, r) =>
          `opt-${r}` === t ? { ...e, next: n } : e,
        ),
      };
    case `condicao`:
      return t === `yes` ? { ...e, yes: n } : { ...e, no: n };
    case `transferencia`:
    case `conclusao`:
    case `encerrar`:
      return e;
    default:
      return { ...e, next: n };
  }
}
function $_(e) {
  let t = e.blocks.map((e) => ({
      id: e.id,
      type: e.type,
      position: { ...e.position },
      data: { block: e },
    })),
    n = [];
  for (let t of e.blocks)
    for (let e of X_(t)) {
      let r = Z_(t, e);
      r &&
        n.push({
          id: `${t.id}:${e}`,
          source: t.id,
          sourceHandle: e,
          target: r,
        });
    }
  return { nodes: t, edges: n };
}
function e1(e, t, n) {
  let r = e.map((e) => {
    let n = { ...e.data.block, position: { x: e.position.x, y: e.position.y } };
    for (let r of X_(n)) {
      let i = t.find((t) => t.source === e.id && t.sourceHandle === r);
      n = Q_(n, r, i?.target ?? ``);
    }
    return n;
  });
  return {
    version: 1,
    id: n.id,
    name: n.name,
    startId: n.startId,
    blocks: r,
    fallback: n.fallback,
  };
}
function t1(e) {
  return `atendeai-fluxo-${
    e.name
      .normalize(`NFD`)
      .replace(/[̀-ͯ]/g, ``)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, `-`)
      .replace(/^-+|-+$/g, ``) || `fluxo`
  }.json`;
}
function n1(e) {
  return new Blob([JSON.stringify(e, null, 2)], { type: `application/json` });
}
function r1(e, t) {
  let n;
  try {
    n = JSON.parse(e);
  } catch {
    return {
      ok: !1,
      errors: [{ code: `formato`, message: `O arquivo não é um JSON válido.` }],
    };
  }
  return Ke(n, t);
}
var i1 = {
    mensagem: `Mensagem`,
    menu: `Menu`,
    pergunta: `Pergunta`,
    condicao: `Condição`,
    acao: `Ação`,
    ia: `IA`,
    transferencia: `Transferir para atendente`,
    conclusao: `Concluir`,
    encerrar: `Encerrar conversa`,
  },
  a1 = Object.keys(i1);
function o1(e, t, n) {
  switch (e) {
    case `mensagem`:
      return { id: t, position: n, type: e, text: ``, next: `` };
    case `menu`:
      return {
        id: t,
        position: n,
        type: e,
        text: ``,
        options: [{ key: `1`, label: ``, keywords: [], next: `` }],
      };
    case `pergunta`:
      return {
        id: t,
        position: n,
        type: e,
        text: ``,
        variable: `resposta`,
        next: ``,
      };
    case `condicao`:
      return {
        id: t,
        position: n,
        type: e,
        variable: `resposta`,
        op: `igual`,
        value: ``,
        yes: ``,
        no: ``,
      };
    case `acao`:
      return {
        id: t,
        position: n,
        type: e,
        action: `etapa`,
        value: ``,
        next: ``,
      };
    case `ia`:
      return { id: t, position: n, type: e, prompt: ``, next: `` };
    case `transferencia`:
      return { id: t, position: n, type: e, reason: `` };
    case `conclusao`:
    case `encerrar`:
      return { id: t, position: n, type: e };
  }
}
function s1(e, t) {
  let n = new Set(e.blocks.map((e) => e.id)),
    r = e.blocks.length + 1;
  for (; n.has(`${t}-${r}`);) r++;
  return `${t}-${r}`;
}
function c1(e) {
  let t = [];
  return (
    `next` in e && t.push(e.next),
    e.type === `menu` && t.push(...e.options.map((e) => e.next)),
    e.type === `condicao` && t.push(e.yes, e.no),
    t
  );
}
function l1(e) {
  if (e.blocks.length < 2) return e;
  let t = e.blocks[0].position;
  if (!e.blocks.every((e) => e.position.x === t.x && e.position.y === t.y))
    return e;
  let n = new Map(e.blocks.map((e) => [e.id, e])),
    r = new Map(),
    i = [n.has(e.startId) ? e.startId : e.blocks[0].id];
  r.set(i[0], 0);
  for (let e = 0; e < i.length; e++)
    for (let t of c1(n.get(i[e])))
      n.has(t) && !r.has(t) && (r.set(t, r.get(i[e]) + 1), i.push(t));
  let a = Math.max(-1, ...r.values()) + 1;
  for (let t of e.blocks) r.has(t.id) || r.set(t.id, a);
  let o = new Map();
  return {
    ...e,
    blocks: e.blocks.map((e) => {
      let t = r.get(e.id),
        n = o.get(t) ?? 0;
      return (o.set(t, n + 1), { ...e, position: { x: n * 300, y: t * 180 } });
    }),
  };
}
function u1(e) {
  return e.replace(
    /^O bloco "([^"]*)" leva a "", que não existe\.$/,
    `O bloco "$1" tem uma saída sem conexão.`,
  );
}
function d1(e) {
  switch (e.type) {
    case `mensagem`:
    case `pergunta`:
    case `menu`:
      return e.text;
    case `ia`:
      return e.prompt;
    case `acao`:
      return e.value;
    case `condicao`:
      return `${e.variable} ${e.op} ${e.value}`.trim();
    case `transferencia`:
      return e.reason;
    case `conclusao`:
    case `encerrar`:
      return e.text ?? ``;
  }
}
var f1 = { yes: `sim`, no: `não` };
function p1({ data: e, selected: t }) {
  let n = e.block,
    r = X_(n),
    i = !!e.errors?.length;
  return (0, Z.jsxs)(`div`, {
    "data-testid": `node-${n.id}`,
    className: `w-56 rounded-md border bg-white text-xs shadow-sm ${i ? `border-red-500 ring-2 ring-red-300` : t ? `border-primary ring-2 ring-primary/40` : `border-gray-300`}`,
    children: [
      (0, Z.jsx)(fh, { type: `target`, position: Ql.Top }),
      (0, Z.jsx)(`div`, {
        className: `truncate border-b border-gray-200 px-2 py-1 font-semibold`,
        children: n.title || i1[n.type],
      }),
      (0, Z.jsx)(`div`, {
        className: `truncate px-2 py-1 text-gray-600`,
        children: d1(n) || `(vazio)`,
      }),
      i &&
        (0, Z.jsx)(`div`, {
          className: `px-2 pb-1 text-red-700`,
          children: e.errors[0],
        }),
      r.length > 0 &&
        (0, Z.jsx)(`div`, {
          className: `flex justify-around px-1 pb-3 pt-1`,
          children: r.map((e, t) =>
            (0, Z.jsxs)(
              `span`,
              {
                className: `relative text-[10px] text-gray-500`,
                children: [
                  n.type === `menu`
                    ? n.options[t].label || n.options[t].key
                    : (f1[e] ?? ``),
                  (0, Z.jsx)(fh, {
                    id: e,
                    type: `source`,
                    position: Ql.Bottom,
                    style: { left: `50%`, bottom: -14 },
                  }),
                ],
              },
              e,
            ),
          ),
        }),
    ],
  });
}
var m1 = Object.fromEntries(a1.map((e) => [e, p1])),
  h1 = `application/x-atendeai-block`;
function g1({
  flow: e,
  onChange: t,
  selectedId: n,
  onSelect: r,
  errorsByBlock: i,
}) {
  let a = Sm(),
    o = (0, X.useRef)(e);
  o.current = e;
  let { nodes: s, edges: c } = (0, X.useMemo)(() => {
      let t = $_(e);
      return {
        edges: t.edges,
        nodes: t.nodes.map((e) => ({
          ...e,
          selected: e.id === n,
          data: { ...e.data, errors: i[e.id] },
        })),
      };
    }, [e, n, i]),
    l = (0, X.useCallback)(
      (e, n) => {
        let r = o.current,
          i = new Set(e.map((e) => e.id)),
          a = n.filter((e) => i.has(e.source) && i.has(e.target)),
          s = i.has(r.startId) ? r.startId : (e[0]?.id ?? ``),
          c = e1(e, a, {
            id: r.id,
            name: r.name,
            fallback: r.fallback,
            startId: s,
          });
        ((o.current = c), t(c));
      },
      [t],
    ),
    u = () => $_(o.current),
    d = (0, X.useCallback)(
      (e) => {
        let t = e.toArray(),
          i = u(),
          a = t.find((e) => e.type === `select` && e.selected);
        a && a.type === `select` && r(a.id);
        let o = t.filter((e) => e.type !== `select` && e.type !== `dimensions`);
        o.length &&
          (o.some((e) => e.type === `remove` && e.id === n) && r(null),
          l(new sp(o).applyTo(i.nodes), i.edges));
      },
      [l, r, n],
    ),
    f = (0, X.useCallback)(
      (e) => {
        let t = e.toArray().filter((e) => e.type === `remove`);
        if (!t.length) return;
        let n = u();
        l(n.nodes, new cp(t).applyTo(n.edges));
      },
      [l],
    ),
    p = (0, X.useCallback)(
      (e) => {
        if (!e.source || !e.target) return;
        let t = u(),
          n = t.edges.filter(
            (t) => t.source !== e.source || t.sourceHandle !== e.sourceHandle,
          );
        (n.push({
          id: `${e.source}:${e.sourceHandle ?? `next`}`,
          source: e.source,
          sourceHandle: e.sourceHandle ?? `next`,
          target: e.target,
        }),
          l(t.nodes, n));
      },
      [l],
    ),
    m = (e, n) => {
      let i = o.current,
        a = o1(e, s1(i, e), n),
        s = {
          ...i,
          startId: i.blocks.length ? i.startId : a.id,
          blocks: [...i.blocks, a],
        };
      ((o.current = s), t(s), r(a.id));
    };
  return (0, Z.jsxs)(`div`, {
    className: `flex h-full`,
    children: [
      (0, Z.jsxs)(`div`, {
        className: `w-44 shrink-0 space-y-1 overflow-auto border-r border-gray-200 bg-white p-2`,
        "aria-label": `Blocos`,
        children: [
          (0, Z.jsx)(`p`, {
            className: `text-xs font-medium text-gray-500`,
            children: `Arraste para o quadro (ou clique)`,
          }),
          a1.map((e) =>
            (0, Z.jsx)(
              `button`,
              {
                type: `button`,
                draggable: !0,
                onDragStart: (t) => {
                  (t.dataTransfer.setData(h1, e),
                    (t.dataTransfer.effectAllowed = `move`));
                },
                onClick: () =>
                  m(e, {
                    x: 40 + o.current.blocks.length * 20,
                    y: 40 + o.current.blocks.length * 20,
                  }),
                className: `w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-left text-sm hover:bg-gray-50`,
                children: i1[e],
              },
              e,
            ),
          ),
        ],
      }),
      (0, Z.jsx)(`div`, {
        className: `h-full flex-1`,
        onDragOver: (e) => {
          (e.preventDefault(), (e.dataTransfer.dropEffect = `move`));
        },
        onDrop: (e) => {
          e.preventDefault();
          let t = e.dataTransfer.getData(h1);
          a1.includes(t) &&
            m(t, a.screenToFlowPosition({ x: e.clientX, y: e.clientY }));
        },
        children: (0, Z.jsxs)(c_, {
          nodes: s,
          edges: c,
          nodeTypes: m1,
          onNodesChange: d,
          onEdgesChange: f,
          onConnect: p,
          onPaneClick: () => r(null),
          fitView: !0,
          deleteKeyCode: [`Delete`, `Backspace`],
          // 1.1.0 (item 17): apagar blocos pelo teclado pede confirmação (ligações soltas não perguntam).
          onBeforeDelete: async ({ nodes: e }) =>
            !e.length ||
            window.confirm(
              e.length === 1
                ? `Excluir o bloco selecionado?`
                : `Excluir os ${e.length} blocos selecionados?`,
            ),
          children: [
            (0, Z.jsx)(h_, {}),
            (0, Z.jsx)(k_, { showInteractive: !1 }),
          ],
        }),
      }),
    ],
  });
}
function _1(e) {
  return (0, Z.jsx)(i_, { children: (0, Z.jsx)(g1, { ...e }) });
}
var v1 = `w-full rounded-md border border-gray-300 bg-white p-1.5 text-sm`;
function y1({ label: e, children: t }) {
  return (0, Z.jsxs)(`label`, {
    className: `block space-y-1`,
    children: [
      (0, Z.jsx)(`span`, { className: `text-xs font-medium`, children: e }),
      t,
    ],
  });
}
function b1({
  block: t,
  isStart: n,
  onChange: r,
  onSetStart: i,
  onDelete: a,
  funnel: o = c,
}) {
  let s = (e) => r({ ...t, ...e });
  return (0, Z.jsxs)(`aside`, {
    "aria-label": `Editar bloco`,
    className: `w-72 shrink-0 space-y-3 overflow-auto border-l border-gray-200 bg-white p-3`,
    children: [
      (0, Z.jsx)(`h2`, {
        className: `text-sm font-semibold`,
        children: i1[t.type],
      }),
      (0, Z.jsx)(y1, {
        label: `Título`,
        children: (0, Z.jsx)(`input`, {
          className: v1,
          value: t.title ?? ``,
          placeholder: i1[t.type],
          onChange: (e) => s({ title: e.target.value || void 0 }),
        }),
      }),
      (t.type === `mensagem` || t.type === `menu` || t.type === `pergunta`) &&
        (0, Z.jsx)(y1, {
          label: `Texto que o cliente vai receber`,
          children: (0, Z.jsx)(aaCampoTexto, {
            rows: 4,
            value: t.text,
            onChange: (e) => s({ text: e }),
          }),
        }),
      t.type === `menu` &&
        (0, Z.jsxs)(`div`, {
          className: `space-y-2`,
          children: [
            (0, Z.jsx)(`p`, {
              className: `text-xs font-medium`,
              children: `Opções do menu`,
            }),
            (0, Z.jsx)(`p`, {
              className: `text-xs text-gray-600`,
              children: `O cliente pode responder com o número, o nome da opção (ou parte dele) ou uma das palavras.`,
            }),
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2 text-xs`,
              children: [
                (0, Z.jsx)(`input`, {
                  type: `checkbox`,
                  checked: t.wholeWords !== !1,
                  onChange: (e) => s({ wholeWords: e.target.checked ? !0 : !1 }),
                }),
                `Palavras só como palavra inteira ("preço" não casa com "apreço")`,
              ],
            }),
            t.options.map((n, r) =>
              (0, Z.jsxs)(
                `div`,
                {
                  className: `space-y-1 rounded-md border border-gray-200 p-2`,
                  children: [
                    (0, Z.jsxs)(`div`, {
                      className: `flex gap-1`,
                      children: [
                        (0, Z.jsx)(`input`, {
                          "aria-label": `Número da opção ${r + 1}`,
                          className: `${v1} w-14`,
                          value: n.key,
                          onChange: (e) =>
                            s({
                              options: t.options.map((t, n) =>
                                n === r ? { ...t, key: e.target.value } : t,
                              ),
                            }),
                        }),
                        (0, Z.jsx)(`input`, {
                          "aria-label": `Nome da opção ${r + 1}`,
                          className: v1,
                          value: n.label,
                          placeholder: `Nome`,
                          onChange: (e) =>
                            s({
                              options: t.options.map((t, n) =>
                                n === r ? { ...t, label: e.target.value } : t,
                              ),
                            }),
                        }),
                      ],
                    }),
                    (0, Z.jsx)(`input`, {
                      "aria-label": `Palavras da opção ${r + 1}`,
                      className: v1,
                      placeholder: `Palavras que o cliente pode digitar, separadas por vírgula`,
                      value: n.keywords.join(`, `),
                      onChange: (e) =>
                        s({
                          options: t.options.map((t, n) =>
                            n === r
                              ? {
                                  ...t,
                                  keywords: e.target.value
                                    .split(`,`)
                                    .map((e) => e.trim())
                                    .filter(Boolean),
                                }
                              : t,
                          ),
                        }),
                    }),
                    t.options.length > 1 &&
                      (0, Z.jsx)(e, {
                        variant: `danger`,
                        onClick: () =>
                          window.confirm(
                            `Remover a opção ${n.key}${n.label ? ` (${n.label})` : ``}?`,
                          ) &&
                          s({ options: t.options.filter((e, t) => t !== r) }),
                        title: `Remover opção`,
                        "aria-label": `Remover opção`,
                        className: `aa-icon-btn`,
                        children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                      }),
                  ],
                },
                r,
              ),
            ),
            (0, Z.jsx)(e, {
              variant: `ghost`,
              onClick: () =>
                s({
                  options: [
                    ...t.options,
                    {
                      key: String(t.options.length + 1),
                      label: ``,
                      keywords: [],
                      next: ``,
                    },
                  ],
                }),
              title: `Adicionar opção`,
              "aria-label": `Adicionar opção`,
              className: `aa-icon-btn`,
              children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
            }),
          ],
        }),
      t.type === `pergunta` &&
        (0, Z.jsx)(y1, {
          label: `Guardar a resposta em (nome sem espaços)`,
          children: (0, Z.jsx)(`input`, {
            className: v1,
            value: t.variable,
            onChange: (e) => s({ variable: e.target.value }),
          }),
        }),
      t.type === `condicao` &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(y1, {
              label: `Resposta guardada a verificar`,
              children: (0, Z.jsx)(`input`, {
                className: v1,
                value: t.variable,
                onChange: (e) => s({ variable: e.target.value }),
              }),
            }),
            (0, Z.jsx)(y1, {
              label: `Verificar se`,
              children: (0, Z.jsxs)(`select`, {
                className: v1,
                value: t.op,
                onChange: (e) => s({ op: e.target.value }),
                children: [
                  (0, Z.jsx)(`option`, {
                    value: `igual`,
                    children: `É igual a`,
                  }),
                  (0, Z.jsx)(`option`, { value: `contem`, children: `Contém` }),
                  (0, Z.jsx)(`option`, {
                    value: `vazio`,
                    children: `Está vazia`,
                  }),
                ],
              }),
            }),
            t.op !== `vazio` &&
              (0, Z.jsx)(y1, {
                label: `Valor`,
                children: (0, Z.jsx)(`input`, {
                  className: v1,
                  value: t.value,
                  onChange: (e) => s({ value: e.target.value }),
                }),
              }),
          ],
        }),
      t.type === `acao` &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(y1, {
              label: `O que fazer`,
              children: (0, Z.jsxs)(`select`, {
                className: v1,
                value: t.action,
                onChange: (e) => s({ action: e.target.value, value: `` }),
                children: [
                  t.action === `etiqueta` &&
                    (0, Z.jsx)(`option`, {
                      value: `etiqueta`,
                      children: `Colocar uma etiqueta (antiga)`,
                    }),
                  (0, Z.jsx)(`option`, {
                    value: `etapa`,
                    children: `Mudar a etapa do cliente`,
                  }),
                  (0, Z.jsx)(`option`, {
                    value: `campo`,
                    children: `Preencher um campo`,
                  }),
                ],
              }),
            }),
            t.action === `campo` &&
              (0, Z.jsx)(y1, {
                label: `Nome do campo`,
                children: (0, Z.jsx)(`input`, {
                  className: v1,
                  value: t.field ?? ``,
                  onChange: (e) => s({ field: e.target.value }),
                }),
              }),
            t.action === `etapa`
              ? (0, Z.jsxs)(Z.Fragment, {
                  children: [
                    (0, Z.jsx)(y1, {
                      label: `Etapa`,
                      children: (0, Z.jsxs)(`select`, {
                        className: v1,
                        value: t.value,
                        onChange: (e) => s({ value: e.target.value }),
                        children: [
                          (0, Z.jsx)(`option`, {
                            value: ``,
                            children: `Escolha...`,
                          }),
                          t.value &&
                            !y(o, t.value) &&
                            (0, Z.jsx)(`option`, {
                              value: t.value,
                              disabled: !0,
                              children: `Etapa excluída do funil`,
                            }),
                          o.map((e) =>
                            (0, Z.jsx)(
                              `option`,
                              { value: e.id, children: e.name },
                              e.id,
                            ),
                          ),
                        ],
                      }),
                    }),
                    t.value &&
                      !y(o, t.value) &&
                      (0, Z.jsx)(`p`, {
                        role: `alert`,
                        className: `text-xs text-red-700`,
                        children: `Esta etapa foi excluída do funil. Escolha outra.`,
                      }),
                  ],
                })
              : (0, Z.jsx)(y1, {
                  label: t.action === `etiqueta` ? `Etiqueta` : `Valor`,
                  children: (0, Z.jsx)(`input`, {
                    className: v1,
                    value: t.value,
                    onChange: (e) => s({ value: e.target.value }),
                  }),
                }),
          ],
        }),
      t.type === `ia` &&
        (0, Z.jsx)(y1, {
          label: `Instrução para a IA (o que ela deve responder)`,
          children: (0, Z.jsx)(`textarea`, {
            className: v1,
            rows: 5,
            value: t.prompt,
            onChange: (e) => s({ prompt: e.target.value }),
          }),
        }),
      t.type === `transferencia` &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(y1, {
              label: `Motivo (aparece para o atendente)`,
              children: (0, Z.jsx)(`input`, {
                className: v1,
                value: t.reason,
                onChange: (e) => s({ reason: e.target.value }),
              }),
            }),
            (0, Z.jsx)(y1, {
              label: `Mensagem ao cliente (opcional)`,
              children: (0, Z.jsx)(aaCampoTexto, {
                rows: 3,
                value: t.text ?? ``,
                onChange: (e) => s({ text: e }),
              }),
            }),
          ],
        }),
      (t.type === `conclusao` || t.type === `encerrar`) &&
        (0, Z.jsx)(y1, {
          label: `Mensagem final (opcional)`,
          children: (0, Z.jsx)(aaCampoTexto, {
            rows: 3,
            value: t.text ?? ``,
            onChange: (e) => s({ text: e }),
          }),
        }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap gap-2 pt-1`,
        children: [
          (0, Z.jsx)(e, {
            variant: `ghost`,
            onClick: i,
            disabled: n,
            children: n ? `É o início do fluxo` : `Começar por aqui`,
          }),
          (0, Z.jsx)(e, {
            variant: `danger`,
            onClick: a,
            title: `Excluir bloco`,
            "aria-label": `Excluir bloco`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
          }),
        ],
      }),
    ],
  });
}
var x1 = {
  version: 1,
  id: `fluxo-1`,
  name: `Meu fluxo`,
  startId: ``,
  blocks: [],
  fallback: {
    repeat: 2,
    then: `transferir`,
    message: `Desculpe, não entendi. Pode repetir?`,
  },
};
function S1(e, t, n) {
  return `${e} ${e === 1 ? t : n}`;
}
// 1.1.0 (item 17): `embutido` (página Bot) esconde o liga/desliga do cabeçalho, que fica no cartão Geral;
// `onAtivado` avisa a página quando um fluxo é ativado. Excluir bloco e trocar o fluxo em edição pedem confirmação.
function C1({ embutido: aaEmbutido = !1, onAtivado: aaOnAtivado } = {}) {
  let [t, n] = (0, X.useState)(void 0),
    [r, i] = (0, X.useState)(x1),
    [a, o] = (0, X.useState)(!1),
    [s, c] = (0, X.useState)(null),
    [l, u] = (0, X.useState)(!1),
    [d, f] = (0, X.useState)(!1),
    [p, m] = (0, X.useState)(null),
    [h, g] = (0, X.useState)(() => v(null)),
    _ = (0, X.useRef)(null);
  ((0, X.useEffect)(() => {
    chrome.storage.local.get(`role`).then((e) => n(e.role ?? null));
  }, []),
    (0, X.useEffect)(() => {
      t === `gerente` &&
        (async () => {
          await Me(R);
          let [e, t, n, r] = await Promise.all([
            R.kv.get(`flow:draft`),
            R.kv.get(`flow:active`),
            Y(),
            R.kv.get(`group`),
          ]);
          g(v(r?.value));
          let a = [e, t].map((e) => (e ? y(e.value) : null)).find(Boolean);
          (a && i(a), f(!!t), u(n.botEnabled), o(!0));
        })().catch(() => o(!0));
    }, [t]));
  function y(e) {
    let t = e;
    return t &&
      t.version === 1 &&
      Array.isArray(t.blocks) &&
      typeof t.name == `string`
      ? t
      : null;
  }
  function b(e) {
    (i(e), R.kv.put({ key: `flow:draft`, value: e }).catch(() => {}));
  }
  let x = (0, X.useMemo)(() => h.map((e) => e.id), [h]),
    S = (0, X.useMemo)(() => Ke(r, x), [r, x]),
    C = S.ok ? [] : S.errors,
    w = C.filter((e) => e.code === `orfao`).length,
    T = C.filter((e) => e.code !== `orfao`),
    E = (0, X.useMemo)(() => {
      let e = {};
      for (let t of C) t.blockId && (e[t.blockId] ??= []).push(u1(t.message));
      return e;
    }, [C]),
    D = r.blocks.find((e) => e.id === s) ?? null,
    O = S.ok ? `` : `Corrija os problemas da lista abaixo para ativar o fluxo.`;
  async function k() {
    S.ok &&
      (await R.kv.put({ key: `flow:active`, value: S.flow }),
      f(!0),
      m({ kind: `ok`, lines: [`Fluxo ativado.`] }),
      aaOnAtivado?.(S.flow));
  }
  async function A(e) {
    (await G({ botEnabled: e }), u(e));
  }
  function j() {
    let e = URL.createObjectURL(n1(r)),
      t = document.createElement(`a`);
    ((t.href = e), (t.download = t1(r)), t.click(), URL.revokeObjectURL(e));
  }
  let aaTrocaOk = () =>
    !r.blocks.length ||
    window.confirm(
      `Isto substitui o fluxo em edição ("${r.name}"). O fluxo ativo só muda quando você clicar em Ativar fluxo. Continuar?`,
    );
  async function M(e) {
    if (!e) return;
    let t = r1(await e.text(), x);
    (t.ok
      ? (b(l1(t.flow)), c(null), m({ kind: `ok`, lines: [`Fluxo importado.`] }))
      : m({
          kind: `erro`,
          lines: [
            `Não foi possível importar este arquivo:`,
            ...t.errors.map((e) => u1(e.message)),
          ],
        }),
      _.current && (_.current.value = ``));
  }
  if (t === void 0)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: `Carregando...`,
    });
  if (t !== `gerente`)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-center text-sm`,
      children: `Somente o gerente pode editar fluxos.`,
    });
  if (!a)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: `Carregando...`,
    });
  let N = (e) =>
      b({ ...r, blocks: r.blocks.map((t) => (t.id === e.id ? e : t)) }),
    P = (e) => {
      let aaB = r.blocks.find((t) => t.id === e);
      if (
        !window.confirm(
          `Excluir o bloco "${aaB?.title || i1[aaB?.type] || e}"?`,
        )
      )
        return;
      let t = r.blocks.filter((t) => t.id !== e);
      (b({
        ...r,
        blocks: t,
        startId: r.startId === e ? (t[0]?.id ?? ``) : r.startId,
      }),
        c(null));
    };
  return (0, Z.jsxs)(aaEmbutido ? `div` : `main`, {
    className: `flex h-screen flex-col`,
    children: [
      (0, Z.jsxs)(`header`, {
        className: `flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white p-3`,
        children: [
          (0, Z.jsx)(aaEmbutido ? `h3` : `h1`, {
            className: `text-lg font-semibold`,
            children: `Fluxos de atendimento`,
          }),
          (0, Z.jsx)(`input`, {
            "aria-label": `Nome do fluxo`,
            className: `rounded-md border border-gray-300 p-1.5 text-sm`,
            value: r.name,
            onChange: (e) => b({ ...r, name: e.target.value }),
          }),
          !aaEmbutido &&
          (0, Z.jsxs)(`label`, {
            className: `flex items-center gap-1 text-sm`,
            children: [
              (0, Z.jsx)(`input`, {
                type: `checkbox`,
                role: `switch`,
                checked: l,
                onChange: (e) => {
                  A(e.target.checked).catch(() => {});
                },
              }),
              `Bot ligado`,
            ],
          }),
          !d &&
            (0, Z.jsx)(`span`, {
              className: `text-xs text-gray-500`,
              children: `Ative um fluxo para o bot responder.`,
            }),
          (0, Z.jsxs)(`div`, {
            className: `ml-auto flex flex-wrap gap-2`,
            children: [
              (0, Z.jsx)(e, {
                variant: `ghost`,
                onClick: () => {
                  aaTrocaOk() && (b(We), c(null));
                },
                children: `Carregar exemplo`,
              }),
              (0, Z.jsx)(e, {
                variant: `ghost`,
                onClick: () => aaTrocaOk() && _.current?.click(),
                children: `Importar`,
              }),
              (0, Z.jsx)(e, {
                variant: `ghost`,
                onClick: j,
                children: `Exportar`,
              }),
              (0, Z.jsx)(`span`, {
                title: O,
                children: (0, Z.jsx)(e, {
                  onClick: () => {
                    k().catch(() => {});
                  },
                  disabled: !S.ok,
                  "aria-describedby": O ? `motivo-ativar` : void 0,
                  children: `Ativar fluxo`,
                }),
              }),
            ],
          }),
          (0, Z.jsx)(`input`, {
            ref: _,
            type: `file`,
            accept: `application/json,.json`,
            "aria-label": `Arquivo do fluxo`,
            className: `hidden`,
            onChange: (e) => {
              M(e.target.files?.[0]).catch(() => {});
            },
          }),
        ],
      }),
      (0, Z.jsx)(`div`, {
        className: `min-h-0 flex-1`,
        children: (0, Z.jsxs)(`div`, {
          className: `flex h-full`,
          children: [
            (0, Z.jsx)(`div`, {
              className: `min-w-0 flex-1`,
              children: (0, Z.jsx)(_1, {
                flow: r,
                onChange: b,
                selectedId: s,
                onSelect: c,
                errorsByBlock: E,
              }),
            }),
            D &&
              (0, Z.jsx)(b1, {
                funnel: h,
                block: D,
                isStart: r.startId === D.id,
                onChange: N,
                onSetStart: () => b({ ...r, startId: D.id }),
                onDelete: () => P(D.id),
              }),
          ],
        }),
      }),
      (0, Z.jsxs)(`footer`, {
        className: `max-h-48 space-y-2 overflow-auto border-t border-gray-200 bg-white p-3 text-sm`,
        children: [
          (0, Z.jsxs)(`details`, {
            children: [
              (0, Z.jsx)(`summary`, {
                className: `cursor-pointer text-xs font-medium`,
                children: `Se o cliente não entender a resposta`,
              }),
              (0, Z.jsxs)(`div`, {
                className: `mt-2 flex flex-wrap items-center gap-2 text-xs`,
                children: [
                  (0, Z.jsxs)(`label`, {
                    children: [
                      `Perguntar de novo até`,
                      (0, Z.jsx)(`input`, {
                        type: `number`,
                        min: 0,
                        "aria-label": `Repetições`,
                        className: `mx-1 w-14 rounded-md border border-gray-300 p-1`,
                        value: r.fallback.repeat,
                        onChange: (e) =>
                          b({
                            ...r,
                            fallback: {
                              ...r.fallback,
                              repeat: Math.max(
                                0,
                                Math.floor(Number(e.target.value) || 0),
                              ),
                            },
                          }),
                      }),
                      ` vezes`,
                    ],
                  }),
                  (0, Z.jsxs)(`label`, {
                    children: [
                      `Depois`,
                      (0, Z.jsxs)(`select`, {
                        "aria-label": `Depois das repetições`,
                        className: `mx-1 rounded-md border border-gray-300 p-1`,
                        value: r.fallback.then,
                        onChange: (e) =>
                          b({
                            ...r,
                            fallback: { ...r.fallback, then: e.target.value },
                          }),
                        children: [
                          (0, Z.jsx)(`option`, {
                            value: `transferir`,
                            children: `Transferir para atendente`,
                          }),
                          (0, Z.jsx)(`option`, {
                            value: `concluir`,
                            children: `Concluir`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, Z.jsx)(`input`, {
                    "aria-label": `Mensagem quando não entende`,
                    className: `min-w-64 flex-1 rounded-md border border-gray-300 p-1`,
                    value: r.fallback.message,
                    onChange: (e) =>
                      b({
                        ...r,
                        fallback: { ...r.fallback, message: e.target.value },
                      }),
                  }),
                ],
              }),
            ],
          }),
          p &&
            (0, Z.jsx)(`div`, {
              role: p.kind === `erro` ? `alert` : `status`,
              className: p.kind === `erro` ? `text-red-700` : `text-green-700`,
              children: p.lines.map((e, t) =>
                (0, Z.jsx)(`p`, { children: e }, t),
              ),
            }),
          S.ok
            ? (0, Z.jsx)(`p`, {
                className: `text-green-700`,
                children: `Tudo certo: o fluxo está pronto para ativar.`,
              })
            : (0, Z.jsxs)(`div`, {
                children: [
                  (0, Z.jsx)(`p`, {
                    id: `motivo-ativar`,
                    className: `font-medium text-red-700`,
                    children: O,
                  }),
                  (0, Z.jsxs)(`ul`, {
                    "aria-label": `Problemas do fluxo`,
                    className: `list-disc pl-5 text-red-700`,
                    children: [
                      w > 0 &&
                        (0, Z.jsxs)(`li`, {
                          children: [
                            S1(w, `bloco solto`, `blocos soltos`),
                            ` (não `,
                            w === 1 ? `está ligado` : `estão ligados`,
                            ` ao início do fluxo)`,
                          ],
                        }),
                      T.map((e, t) =>
                        (0, Z.jsx)(`li`, { children: u1(e.message) }, t),
                      ),
                    ],
                  }),
                ],
              }),
        ],
      }),
    ],
  });
}
var w1 = [`Dom`, `Seg`, `Ter`, `Qua`, `Qui`, `Sex`, `Sáb`],
  T1 = `rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
  E1 = `Etapa excluída do funil`,
  D1 = (e) =>
    `rounded-full border px-3 py-1 text-sm ${e ? `border-primary bg-primary text-white` : `border-gray-300 bg-white`}`;
function O1({
  label: e,
  all: t,
  options: n,
  chosen: r,
  onAll: i,
  onToggle: a,
}) {
  return (0, Z.jsxs)(`div`, {
    role: `group`,
    "aria-label": e,
    className: `flex flex-wrap items-center gap-2`,
    children: [
      (0, Z.jsx)(`span`, {
        className: `w-full text-xs text-gray-600`,
        children: e,
      }),
      (0, Z.jsx)(`button`, {
        type: `button`,
        "aria-pressed": t,
        className: D1(t),
        onClick: i,
        children: `Todas`,
      }),
      n.map((e) =>
        (0, Z.jsx)(
          `button`,
          {
            type: `button`,
            "aria-pressed": r(e.id),
            className: D1(r(e.id)),
            onClick: () => a(e.id),
            children: e.name,
          },
          e.id,
        ),
      ),
    ],
  });
}
function k1({ label: e, value: t, funnel: n, onChange: r, off: i }) {
  let a = t !== null && !y(n, t);
  return (0, Z.jsxs)(`select`, {
    "aria-label": e,
    className: `${T1} ml-2`,
    value: t ?? ``,
    onChange: (e) => r(e.target.value || null),
    children: [
      i !== void 0 && (0, Z.jsx)(`option`, { value: ``, children: i }),
      a && (0, Z.jsx)(`option`, { value: t, disabled: !0, children: E1 }),
      n.map((e) =>
        (0, Z.jsx)(`option`, { value: e.id, children: e.name }, e.id),
      ),
    ],
  });
}
function A1({ data: t, folder: n, onSaved: r }) {
  let [i, a] = (0, X.useState)(t.automations),
    [o, s] = (0, X.useState)(null);
  (0, X.useEffect)(() => a(t.automations), [t.automations]);
  let c = (e) => {
    (a((t) => ({ ...t, ...e })), s(null));
  };
  async function l() {
    if (!(await n().catch(() => null))) {
      s({
        ok: !1,
        text: `Conecte a pasta de trabalho para mudar as automações.`,
      });
      return;
    }
    let e = await vt({ t: `setAutomations`, automations: i });
    (s(
      e.ok
        ? { ok: !0, text: `Automações salvas.` }
        : { ok: !1, text: e.error ?? `Não foi possível salvar.` },
    ),
      e.ok && r());
  }
  return (0, Z.jsxs)(`section`, {
    "aria-label": `Automações do funil`,
    className: `space-y-2 rounded-lg border border-gray-200 bg-white p-4 text-sm`,
    children: [
      (0, Z.jsx)(`h2`, {
        className: `font-medium`,
        children: `Automações do funil (valem para todos os computadores)`,
      }),
      t.warnings.map((e) =>
        (0, Z.jsx)(
          `p`,
          { role: `alert`, className: `text-red-700`, children: e },
          e,
        ),
      ),
      (0, Z.jsxs)(`label`, {
        className: `block`,
        children: [
          `Cliente sem responder (dias abaixo, na campanha) → mover para`,
          (0, Z.jsx)(k1, {
            label: `Etapa quando o cliente não responde`,
            value: i.lostStageId,
            funnel: t.funnel,
            off: `Desligada`,
            onChange: (e) => c({ lostStageId: e }),
          }),
        ],
      }),
      (0, Z.jsxs)(`label`, {
        className: `block`,
        children: [
          `Acabaram as tentativas sem resposta → mover para`,
          (0, Z.jsx)(k1, {
            label: `Etapa quando acabam as tentativas`,
            value: i.exhaustedStageId,
            funnel: t.funnel,
            onChange: (e) => e && c({ exhaustedStageId: e }),
          }),
        ],
      }),
      (0, Z.jsxs)(`label`, {
        className: `block`,
        children: [
          `Cliente respondeu → voltar para`,
          (0, Z.jsx)(k1, {
            label: `Etapa quando o cliente responde`,
            value: i.replyStageId,
            funnel: t.funnel,
            onChange: (e) => e && c({ replyStageId: e }),
          }),
        ],
      }),
      o &&
        (0, Z.jsx)(`p`, {
          role: o.ok ? `status` : `alert`,
          className: o.ok ? `text-gray-600` : `text-red-700`,
          children: o.text,
        }),
      (0, Z.jsx)(e, {
        variant: `ghost`,
        onClick: () => void l(),
        title: `Salvar automações`,
        "aria-label": `Salvar automações`,
        className: `aa-icon-btn`,
        children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
      }),
    ],
  });
}
function j1(e, t) {
  let [n, r] = e.window.end.split(`:`).map(Number),
    i = new Date(t.getFullYear(), t.getMonth(), t.getDate(), n, (r || 0) - 1);
  return i > t ? i : t;
}
function M1({ index: t, msg: n, onChange: r, onRemove: i }) {
  let a = (e) => {
    if (!e) return;
    let t = Array.from(e).map((e) => ({
      id: re(),
      name: e.name,
      mime: e.type,
      size: e.size,
      blob: e,
    }));
    r({ ...n, attachments: [...n.attachments, ...t] });
  };
  return (0, Z.jsxs)(`div`, {
    className: `space-y-1 rounded-md border border-gray-200 p-2`,
    children: [
      (0, Z.jsxs)(`label`, {
        className: `block text-xs font-medium`,
        children: [
          `Mensagem `,
          t + 1,
          (0, Z.jsx)(`textarea`, {
            "aria-label": `Mensagem ${t + 1}`,
            rows: 3,
            className: `${T1} w-full`,
            value: n.text,
            onChange: (e) => r({ ...n, text: e.target.value }),
          }),
        ],
      }),
      (0, Z.jsxs)(`label`, {
        className: `block text-xs`,
        children: [
          `Anexar arquivos`,
          (0, Z.jsx)(`input`, {
            "aria-label": `Anexos da mensagem ${t + 1}`,
            type: `file`,
            multiple: !0,
            className: `block text-xs`,
            onChange: (e) => {
              (a(e.target.files), (e.target.value = ``));
            },
          }),
        ],
      }),
      n.attachments.map((e) =>
        (0, Z.jsxs)(
          `p`,
          {
            className: `flex justify-between text-xs`,
            children: [
              (0, Z.jsx)(`span`, { className: `truncate`, children: e.name }),
              (0, Z.jsx)(`button`, {
                type: `button`,
                "aria-label": `Remover ${e.name}`,
                onClick: () =>
                  r({
                    ...n,
                    attachments: n.attachments.filter((t) => t.id !== e.id),
                  }),
                children: `×`,
              }),
            ],
          },
          e.id,
        ),
      ),
      (0, Z.jsx)(e, {
        variant: `ghost`,
        onClick: i,
        children: `Tirar esta mensagem`,
      }),
    ],
  });
}
function N1({ cfg: t, sellers: n, folder: r, onClose: i }) {
  let [a, o] = (0, X.useState)([]),
    [s, c] = (0, X.useState)(``),
    [l, u] = (0, X.useState)(!1);
  async function d() {
    (u(!0), c(``));
    try {
      let e = await r();
      if (!e) throw Error(`sem pasta`);
      (await Ct(e, t, a), i());
    } catch {
      (c(`Não foi possível enviar. Confira a pasta de trabalho.`), u(!1));
    }
  }
  return (0, Z.jsxs)(ht, {
    title: `Enviar como sugestão`,
    onClose: i,
    children: [
      n.length === 0
        ? (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-600`,
            children: `Nenhum vendedor no grupo ainda.`,
          })
        : (0, Z.jsxs)(`fieldset`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsx)(`legend`, {
                className: `mb-1 text-sm`,
                children: `Para quem?`,
              }),
              n.map((e) =>
                (0, Z.jsxs)(
                  `label`,
                  {
                    className: `flex items-center gap-2 text-sm`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        type: `checkbox`,
                        checked: a.includes(e.id),
                        onChange: (t) =>
                          o(
                            t.target.checked
                              ? [...a, e.id]
                              : a.filter((t) => t !== e.id),
                          ),
                      }),
                      ` `,
                      e.name,
                    ],
                  },
                  e.id,
                ),
              ),
            ],
          }),
      s &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `mt-2 text-xs text-red-700`,
          children: s,
        }),
      (0, Z.jsxs)(`div`, {
        className: `mt-3 flex gap-2`,
        children: [
          (0, Z.jsx)(e, {
            disabled: !a.length || l,
            onClick: () => void d(),
            children: `Enviar sugestão`,
          }),
          (0, Z.jsx)(e, { variant: `ghost`, onClick: i, children: `Cancelar` }),
        ],
      }),
    ],
  });
}
function P1({ opts: t = {} }) {
  let n = t.folder ?? Le,
    r = t.now ?? (() => new Date()),
    [i, a] = (0, X.useState)(null),
    [o, c] = (0, X.useState)([]),
    [l, u] = (0, X.useState)(null),
    [d, f] = (0, X.useState)(null),
    [m, h] = (0, X.useState)(10),
    [g, _] = (0, X.useState)(null),
    [S, C] = (0, X.useState)(!1),
    w = (0, X.useCallback)(async () => {
      let [{ role: e }, t, n, r, i, o] = await Promise.all([
          chrome.storage.local.get(`role`),
          Y(),
          R.kv.get(`group`),
          R.leads.toArray(),
          bt(),
          St(),
        ]),
        l = n?.value ?? {};
      return (
        a({
          role: e ?? null,
          sellerId: t.sellerId,
          kits: Object.values(l.kits ?? {}),
          sellers: l.sellers ?? [],
          leads: r,
          cap: o,
          funnel: v(l),
          automations: p(l),
          warnings: s(l),
        }),
        c(i),
        i
      );
    }, []);
  if (
    ((0, X.useEffect)(() => {
      w().then((e) => {
        e.length && (u(e[0].id), f(e[0]), h(e[0].perHour));
      });
    }, [w]),
    (0, X.useEffect)(() => {
      i?.cap !== void 0 && h(i.cap);
    }, [i?.cap]),
    !i)
  )
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: `Carregando…`,
    });
  let T = i.role === `gerente`,
    E = { sellerId: i.sellerId, role: i.role ?? `vendedor` },
    D = (e) => {
      (u(e.id), f(e), _(null));
    },
    O = (e) => {
      let t = { ...Ae(re(), e), perHour: i.cap ?? 10 };
      (u(t.id), f(t), _(null));
    },
    k = (e) => {
      (f((t) => t && { ...t, ...e }), _(null));
    };
  async function A() {
    if (!d) return;
    let e = je({ ...d, perHour: T ? m : d.perHour }),
      t = wt(e, i.funnel);
    if (e.enabled && t) {
      _({ ok: !1, text: t });
      return;
    }
    let r = o.some((t) => t.id === e.id)
      ? o.map((t) => (t.id === e.id ? e : t))
      : [...o, e];
    if (
      (await me(r),
      c(r),
      f(e),
      T && e.perHour !== i.cap && (await n().catch(() => null)))
    ) {
      let t = await vt({ t: `setFollowupCap`, perHour: e.perHour });
      if (!t.ok) {
        _({
          ok: !1,
          text: `Salvo neste computador, mas o limite por hora não chegou aos vendedores: ${t.error ?? `tente de novo.`}`,
        });
        return;
      }
    }
    (_({ ok: !0, text: t ? `Salvo (desligado): ${t}` : `Salvo.` }), w());
  }
  async function j() {
    if (!d) return;
    let e = o.filter((e) => e.id !== d.id);
    (await me(e), c(e), e[0] ? D(e[0]) : (u(null), f(null)));
  }
  let M = d,
    N = b({ funnel: i.funnel, automations: i.automations }),
    P = M ? ve(i.leads, je(M), E, j1(M, r()), i.funnel) : [],
    F = M ? Ee(M, i.funnel) : [],
    I = F.filter((e) => !y(i.funnel, e)),
    L = M ? M.kitIds.filter((e) => !i.kits.some((t) => t.id === e)) : [],
    z = (e, t) => (e.includes(t) ? e.filter((e) => e !== t) : [...e, t]),
    B = (e) => {
      let t =
        M.allStages &&
        M.kind === `followup` &&
        (M.stageIds.includes(e) ||
          i.funnel.find((t) => t.id === e)?.mark !== `aberto`);
      k(
        t
          ? { stageIds: z(M.stageIds, e) }
          : { allStages: !1, stageIds: z(F, e) },
      );
    },
    V = (e) => {
      let t = M.tags.filter((t) => t !== e);
      k({
        tags: t,
        ...(M.kind === `comunicado` && !t.length
          ? { allStages: !1, stageIds: [], enabled: !1 }
          : {}),
      });
    },
    H = (e) =>
      e.filter((e) => y(i.funnel, e)).map((e) => `“${x(i.funnel, e)}”`),
    U = M?.allStages
      ? [`qualquer etapa em aberto`, ...H(M.stageIds)].join(`, `)
      : H(F).join(`, `) || `nenhuma etapa`,
    W = r().getDay(),
    G = i.cap ?? M?.perHour ?? 10;
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-2xl space-y-5 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Follow-up`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Mensagens automáticas para quem parou de responder (follow-up) ou um aviso para um grupo de contatos (comunicado). Elas saem deste computador, só para os seus contatos. Quem responder “sair”, “parar” ou “não quero” nunca mais recebe.`,
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap gap-2`,
        role: `group`,
        "aria-label": `Campanhas`,
        children: [
          o.map((e) =>
            (0, Z.jsxs)(
              `button`,
              {
                type: `button`,
                "aria-pressed": l === e.id,
                onClick: () => D(e),
                className: `rounded-md border px-3 py-1 text-sm ${l === e.id ? `border-primary bg-primary text-white` : `border-gray-300 bg-white`}`,
                children: [e.name, e.enabled ? `` : ` (desligado)`],
              },
              e.id,
            ),
          ),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            onClick: () => O(`followup`),
            children: `Novo follow-up`,
          }),
          (0, Z.jsx)(e, {
            variant: `ghost`,
            onClick: () => O(`comunicado`),
            children: `Novo comunicado`,
          }),
        ],
      }),
      !M &&
        (0, Z.jsx)(`p`, {
          className: `text-sm text-gray-500`,
          children: `Nenhuma campanha ainda. Crie um follow-up ou um comunicado.`,
        }),
      M &&
        (0, Z.jsxs)(`section`, {
          className: `space-y-4 rounded-lg border border-gray-200 bg-white p-4`,
          "aria-label": `Campanha`,
          children: [
            (0, Z.jsx)(`p`, {
              className: `text-xs text-gray-500`,
              children:
                M.kind === `comunicado`
                  ? `Comunicado: uma mensagem, uma vez, para quem está nas etapas e kits escolhidos.`
                  : `Follow-up: até 3 tentativas para contatos em ${U}. ${N.reply ? `Se o cliente responder, ele volta para “${x(i.funnel, N.reply)}”.` : `A volta quando o cliente responde está desligada.`}`,
            }),
            (0, Z.jsxs)(`label`, {
              className: `block text-sm`,
              children: [
                `Nome`,
                (0, Z.jsx)(`input`, {
                  "aria-label": `Nome`,
                  className: `${T1} ml-2`,
                  value: M.name,
                  onChange: (e) => k({ name: e.target.value }),
                }),
              ],
            }),
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2 text-sm font-medium`,
              children: [
                (0, Z.jsx)(`input`, {
                  type: `checkbox`,
                  checked: M.enabled,
                  onChange: (e) => k({ enabled: e.target.checked }),
                }),
                ` Ligado`,
              ],
            }),
            (0, Z.jsxs)(`fieldset`, {
              className: `space-y-2`,
              children: [
                (0, Z.jsx)(`legend`, {
                  className: `text-sm font-medium`,
                  children: `Quem recebe`,
                }),
                (0, Z.jsx)(O1, {
                  label: `Etapas`,
                  all: M.allStages,
                  options: i.funnel,
                  chosen: (e) => F.includes(e),
                  onAll: () => k({ allStages: !M.allStages, stageIds: [] }),
                  onToggle: B,
                }),
                M.kind === `followup` &&
                  M.allStages &&
                  (0, Z.jsx)(`p`, {
                    className: `text-xs text-gray-600`,
                    children: `Com “Todas”, a automação “sem resposta” não move contatos das etapas em aberto.`,
                  }),
                I.map((e) =>
                  (0, Z.jsxs)(
                    `p`,
                    {
                      className: `text-xs text-gray-600`,
                      children: [
                        E1,
                        ` `,
                        (0, Z.jsx)(`button`, {
                          type: `button`,
                          className: `aa-icon-inline`,
                          onClick: () => B(e),
                          title: `Remover etapa excluída`,
                          "aria-label": `Remover etapa excluída`,
                          children: (0, Z.jsx)(aaIcon, { name: `trash`, size: 14 }),
                        }),
                      ],
                    },
                    e,
                  ),
                ),
                M.kind === `followup` &&
                  !M.allStages &&
                  M.stageIds.length > 0 &&
                  I.length === M.stageIds.length &&
                  (0, Z.jsx)(`p`, {
                    role: `alert`,
                    className: `text-xs text-red-700`,
                    children: `A etapa deste follow-up foi excluída do funil. Escolha outra etapa.`,
                  }),
                (0, Z.jsx)(O1, {
                  label: `Kit / etiqueta`,
                  all: !M.kitIds.length,
                  options: i.kits,
                  chosen: (e) => M.kitIds.includes(e),
                  onAll: () => k({ kitIds: [] }),
                  onToggle: (e) => k({ kitIds: z(M.kitIds, e) }),
                }),
                L.map((e) =>
                  (0, Z.jsxs)(
                    `p`,
                    {
                      className: `text-xs text-gray-600`,
                      children: [
                        `Kit excluído`,
                        ` `,
                        (0, Z.jsx)(`button`, {
                          type: `button`,
                          className: `aa-icon-inline`,
                          onClick: () => k({ kitIds: z(M.kitIds, e) }),
                          title: `Remover kit excluído`,
                          "aria-label": `Remover kit excluído`,
                          children: (0, Z.jsx)(aaIcon, { name: `trash`, size: 14 }),
                        }),
                      ],
                    },
                    e,
                  ),
                ),
                M.tags.map((e) =>
                  (0, Z.jsxs)(
                    `p`,
                    {
                      className: `flex items-center gap-2 text-xs text-gray-600`,
                      children: [
                        (0, Z.jsxs)(`span`, {
                          children: [e, ` (etiqueta antiga)`],
                        }),
                        (0, Z.jsx)(`button`, {
                          type: `button`,
                          "aria-label": `Remover etiqueta antiga ${e}`,
                          className: `aa-icon-inline`,
                          onClick: () => V(e),
                          title: `Remover etiqueta antiga ${e}`,
                          children: (0, Z.jsx)(aaIcon, { name: `trash`, size: 14 }),
                        }),
                      ],
                    },
                    e,
                  ),
                ),
              ],
            }),
            (0, Z.jsxs)(`fieldset`, {
              className: `space-y-2`,
              children: [
                (0, Z.jsxs)(`legend`, {
                  className: `text-sm font-medium`,
                  children: [
                    `Mensagens (até `,
                    4,
                    `; o sistema sorteia uma e não repete a última)`,
                  ],
                }),
                M.messages.map((e, t) =>
                  (0, Z.jsx)(
                    M1,
                    {
                      index: t,
                      msg: e,
                      onChange: (t) =>
                        k({
                          messages: M.messages.map((n) =>
                            n.id === e.id ? t : n,
                          ),
                        }),
                      onRemove: () =>
                        k({
                          messages: M.messages.filter((t) => t.id !== e.id),
                        }),
                    },
                    e.id,
                  ),
                ),
                M.messages.length < 4 &&
                  (0, Z.jsx)(e, {
                    variant: `ghost`,
                    onClick: () =>
                      k({
                        messages: [
                          ...M.messages,
                          { id: re(), text: ``, attachments: [] },
                        ],
                      }),
                    title: `Adicionar mensagem`,
                    "aria-label": `Adicionar mensagem`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(aaIcon, { name: `plus`, size: 16 }),
                  }),
              ],
            }),
            (0, Z.jsxs)(`fieldset`, {
              children: [
                (0, Z.jsx)(`legend`, {
                  className: `text-sm font-medium`,
                  children: `Dias da semana`,
                }),
                (0, Z.jsx)(`div`, {
                  className: `flex flex-wrap gap-3`,
                  children: w1.map((e, t) => {
                    let n = t;
                    return (0, Z.jsxs)(
                      `label`,
                      {
                        className: `flex items-center gap-1 text-sm`,
                        children: [
                          (0, Z.jsx)(`input`, {
                            type: `checkbox`,
                            checked: M.days.includes(n),
                            onChange: (e) =>
                              k({
                                days: e.target.checked
                                  ? [...M.days, n].sort()
                                  : M.days.filter((e) => e !== n),
                              }),
                          }),
                          ` `,
                          e,
                        ],
                      },
                      e,
                    );
                  }),
                }),
              ],
            }),
            (0, Z.jsxs)(`div`, {
              className: `flex flex-wrap items-center gap-2 text-sm`,
              children: [
                (0, Z.jsx)(`span`, { children: `Enviar das` }),
                (0, Z.jsx)(`input`, {
                  "aria-label": `Início`,
                  type: `time`,
                  className: T1,
                  value: M.window.start,
                  onChange: (e) =>
                    k({ window: { ...M.window, start: e.target.value } }),
                }),
                (0, Z.jsx)(`span`, { children: `às` }),
                (0, Z.jsx)(`input`, {
                  "aria-label": `Fim`,
                  type: `time`,
                  className: T1,
                  value: M.window.end,
                  onChange: (e) =>
                    k({ window: { ...M.window, end: e.target.value } }),
                }),
              ],
            }),
            (0, Z.jsxs)(`div`, {
              className: `flex flex-wrap items-center gap-2 text-sm`,
              children: [
                (0, Z.jsx)(`span`, {
                  children: `Esperar entre um envio e outro: de`,
                }),
                (0, Z.jsx)(`input`, {
                  "aria-label": `Espera mínima (segundos)`,
                  type: `number`,
                  min: 0,
                  className: `${T1} w-20`,
                  value: M.gapSec.min,
                  onChange: (e) =>
                    k({ gapSec: { ...M.gapSec, min: Number(e.target.value) } }),
                }),
                (0, Z.jsx)(`span`, { children: `a` }),
                (0, Z.jsx)(`input`, {
                  "aria-label": `Espera máxima (segundos)`,
                  type: `number`,
                  min: 0,
                  className: `${T1} w-20`,
                  value: M.gapSec.max,
                  onChange: (e) =>
                    k({ gapSec: { ...M.gapSec, max: Number(e.target.value) } }),
                }),
                (0, Z.jsx)(`span`, { children: `segundos` }),
              ],
            }),
            M.kind === `followup` &&
              (0, Z.jsxs)(`div`, {
                className: `space-y-2 text-sm`,
                children: [
                  T
                    ? (0, Z.jsxs)(`label`, {
                        className: `block`,
                        children: [
                          `Dias sem resposta do cliente para o contato ir para “`,
                          N.lost ? x(i.funnel, N.lost) : `outra etapa`,
                          `”`,
                          N.lost ? `` : ` (automação desligada)`,
                          (0, Z.jsx)(`input`, {
                            "aria-label": `Dias para virar perdido`,
                            type: `number`,
                            min: 1,
                            className: `${T1} ml-2 w-20`,
                            value: M.lostAfterDays,
                            onChange: (e) =>
                              k({ lostAfterDays: Number(e.target.value) }),
                          }),
                        ],
                      })
                    : (0, Z.jsx)(`p`, {
                        className: `text-xs text-gray-500`,
                        children: `Quem decide quando um contato muda de etapa por falta de resposta é o gerente.`,
                      }),
                  (0, Z.jsxs)(`label`, {
                    className: `block`,
                    children: [
                      `Dias entre uma tentativa e outra`,
                      (0, Z.jsx)(`input`, {
                        "aria-label": `Dias entre tentativas`,
                        type: `number`,
                        min: 1,
                        className: `${T1} ml-2 w-20`,
                        value: M.attemptEveryDays,
                        onChange: (e) =>
                          k({ attemptEveryDays: Number(e.target.value) }),
                      }),
                    ],
                  }),
                  (0, Z.jsxs)(`label`, {
                    className: `block`,
                    children: [
                      `Tentativas`,
                      (0, Z.jsxs)(`select`, {
                        "aria-label": `Tentativas`,
                        className: `${T1} ml-2`,
                        value: M.maxAttempts,
                        onChange: (e) =>
                          k({
                            maxAttempts: Number(e.target.value) === 1 ? 1 : 3,
                          }),
                        children: [
                          (0, Z.jsx)(`option`, { value: 1, children: `1` }),
                          (0, Z.jsx)(`option`, { value: 3, children: `3` }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            T
              ? (0, Z.jsxs)(`label`, {
                  className: `block text-sm`,
                  children: [
                    `Limite de envios por hora em cada computador (máximo `,
                    30,
                    `; vale para todos)`,
                    (0, Z.jsx)(`input`, {
                      "aria-label": `Limite por hora`,
                      type: `number`,
                      min: 1,
                      max: 30,
                      className: `${T1} ml-2 w-20`,
                      value: m,
                      onChange: (e) => {
                        (h(Number(e.target.value)), _(null));
                      },
                    }),
                  ],
                })
              : (0, Z.jsxs)(`p`, {
                  className: `text-sm`,
                  children: [
                    `Limite por hora: `,
                    (0, Z.jsx)(`strong`, { children: G }),
                    ` (definido pelo gerente)`,
                  ],
                }),
            g &&
              (0, Z.jsx)(`p`, {
                role: g.ok ? `status` : `alert`,
                className: `text-sm ${g.ok ? `text-gray-600` : `text-red-700`}`,
                children: g.text,
              }),
            (0, Z.jsxs)(`div`, {
              className: `flex flex-wrap gap-2`,
              children: [
                (0, Z.jsx)(e, { onClick: () => void A(), children: `Salvar` }),
                T &&
                  (0, Z.jsx)(e, {
                    variant: `ghost`,
                    disabled: !M.messages.length,
                    onClick: () => C(!0),
                    children: `Enviar como sugestão`,
                  }),
                o.some((e) => e.id === M.id) &&
                  (0, Z.jsx)(e, {
                    variant: `danger`,
                    onClick: () => void j(),
                    title: `Excluir campanha`,
                    "aria-label": `Excluir campanha`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(aaIcon, { name: `trash`, size: 16 }),
                  }),
              ],
            }),
          ],
        }),
      M &&
        (0, Z.jsxs)(`section`, {
          className: `rounded-lg border border-gray-200 bg-white p-4`,
          "aria-label": `Quem recebe hoje`,
          children: [
            (0, Z.jsx)(`h2`, {
              className: `mb-2 text-sm font-medium`,
              children: `Quem recebe hoje`,
            }),
            M.enabled
              ? M.days.includes(W)
                ? P.length === 0
                  ? (0, Z.jsx)(`p`, {
                      className: `text-sm text-gray-500`,
                      children: `Ninguém na fila hoje.`,
                    })
                  : (0, Z.jsx)(`ul`, {
                      className: `space-y-1 text-sm`,
                      children: P.map((e) =>
                        (0, Z.jsx)(`li`, { children: e.name || e.phone }, e.id),
                      ),
                    })
                : (0, Z.jsx)(`p`, {
                    className: `text-sm text-gray-500`,
                    children: `Hoje não é dia de envio.`,
                  })
              : (0, Z.jsx)(`p`, {
                  className: `text-sm text-gray-500`,
                  children: `Esta campanha está desligada.`,
                }),
          ],
        }),
      T && (0, Z.jsx)(A1, { data: i, folder: n, onSaved: () => void w() }),
      S &&
        M &&
        (0, Z.jsx)(N1, {
          cfg: M,
          sellers: J(i.sellers).filter((e) => e.id !== i.sellerId),
          folder: n,
          onClose: () => C(!1),
        }),
    ],
  });
}
function F1({ label: e, value: t, onCommit: n }) {
  let [r, i] = (0, X.useState)(t);
  return (
    (0, X.useEffect)(() => i(t), [t]),
    (0, Z.jsx)(`input`, {
      type: `color`,
      "aria-label": e,
      value: r,
      className: `h-7 w-7 cursor-pointer border-0 bg-transparent p-0`,
      onChange: (e) => i(e.target.value),
      onBlur: () => {
        r.toLowerCase() !== t.toLowerCase() && n(r);
      },
    })
  );
}
var I1 = `rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
  L1 = (e) => (e === 1 ? `1 contato` : `${e} contatos`);
function R1({ stage: e, onCommit: t }) {
  let [n, r] = (0, X.useState)(e.name);
  return (
    (0, X.useEffect)(() => r(e.name), [e.name]),
    (0, Z.jsx)(`input`, {
      "aria-label": `Nome da etapa ${e.name}`,
      className: `${I1} min-w-0 flex-1`,
      maxLength: 40,
      value: n,
      onChange: (e) => r(e.target.value),
      onBlur: () => {
        let i = n.trim();
        i ? i !== e.name && t(i) : r(e.name);
      },
      onKeyDown: (e) => {
        e.key === `Enter` && e.currentTarget.blur();
      },
    })
  );
}
function z1({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    [i, a] = (0, X.useState)(!1),
    [o, c] = (0, X.useState)(null),
    u = n.state;
  if (!u)
    return (0, Z.jsxs)(`main`, {
      className: `mx-auto max-w-2xl p-6`,
      children: [
        (0, Z.jsx)(`h1`, {
          className: `text-xl font-semibold`,
          children: `Funil`,
        }),
        n.error
          ? (0, Z.jsx)(`p`, {
              role: `alert`,
              className: `mt-3 text-sm text-red-700`,
              children: n.error,
            })
          : (0, Z.jsx)(`p`, {
              className: `mt-3 text-sm text-gray-500`,
              children: `Carregando…`,
            }),
      ],
    });
  let d = v(u),
    p = (e) => Object.values(u.leads).filter((t) => t.stage === e).length,
    m = (e) =>
      Object.values(u.leads)
        .filter((t) => t.stage === e)
        .reduce((e, t) => e + (t.value ?? 0), 0),
    h = s(u);
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-2xl space-y-5 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Funil`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `As etapas por onde cada contato passa. Vale para todos os computadores do grupo. Contatos novos entram na primeira etapa. A marca de cada etapa é usada no Dashboard: taxa de conversão = ganhos ÷ (ganhos + perdidos).`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      h.length > 0 &&
        (0, Z.jsxs)(`div`, {
          role: `status`,
          className: `rounded-md border border-amber-300 bg-amber-100 p-2 text-sm text-amber-900`,
          children: [
            h.map((e) => (0, Z.jsx)(`p`, { children: e }, e)),
            (0, Z.jsx)(`p`, {
              children: `Escolha outra etapa na página Follow-up.`,
            }),
          ],
        }),
      (0, Z.jsxs)(`section`, {
        "aria-label": `Etapas`,
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`ol`, {
            className: `space-y-2`,
            children: d.map((t, n) =>
              (0, Z.jsxs)(
                `li`,
                {
                  className: `rounded-md border border-gray-200 bg-white p-3`,
                  children: [
                    (0, Z.jsxs)(`div`, {
                      className: `flex flex-wrap items-center gap-2`,
                      children: [
                        (0, Z.jsx)(F1, {
                          label: `Cor da etapa ${t.name}`,
                          value: t.color,
                          onCommit: (e) => {
                            r({
                              t: `updateStage`,
                              id: t.id,
                              patch: { color: e },
                            });
                          },
                        }),
                        (0, Z.jsx)(R1, {
                          stage: t,
                          onCommit: (e) => {
                            r({
                              t: `updateStage`,
                              id: t.id,
                              patch: { name: e },
                            });
                          },
                        }),
                        (0, Z.jsx)(`select`, {
                          "aria-label": `Marca da etapa ${t.name}`,
                          className: I1,
                          value: t.mark,
                          onChange: (e) => {
                            r({
                              t: `updateStage`,
                              id: t.id,
                              patch: { mark: e.target.value },
                            });
                          },
                          children: l.map((e) =>
                            (0, Z.jsx)(
                              `option`,
                              { value: e, children: f[e] },
                              e,
                            ),
                          ),
                        }),
                      ],
                    }),
                    (0, Z.jsxs)(`div`, {
                      className: `mt-2 flex flex-wrap items-center gap-1`,
                      children: [
                        (0, Z.jsxs)(`span`, {
                          className: `mr-auto text-xs text-gray-600`,
                          children: [
                            L1(p(t.id)),
                            ` · `,
                            te(m(t.id)),
                            n === 0 ? ` · contatos novos entram aqui` : ``,
                          ],
                        }),
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          "aria-label": `Subir ${t.name}`,
                          disabled: n === 0,
                          onClick: () => {
                            r({ t: `moveStage`, id: t.id, dir: -1 });
                          },
                          title: `Subir`,
                          className: `aa-icon-btn`,
                          children: (0, Z.jsx)(N, { name: `arrowUp`, size: 16 }),
                        }),
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          "aria-label": `Descer ${t.name}`,
                          disabled: n === d.length - 1,
                          onClick: () => {
                            r({ t: `moveStage`, id: t.id, dir: 1 });
                          },
                          title: `Descer`,
                          className: `aa-icon-btn`,
                          children: (0, Z.jsx)(N, { name: `arrowDown`, size: 16 }),
                        }),
                        (0, Z.jsx)(e, {
                          variant: `danger`,
                          "aria-label": `Excluir ${t.name}`,
                          disabled: d.length <= 1,
                          onClick: () => c(t),
                          title: `Excluir ${t.name}`,
                          className: `aa-icon-btn`,
                          children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                        }),
                      ],
                    }),
                  ],
                },
                t.id,
              ),
            ),
          }),
          d.length <= 1 &&
            (0, Z.jsx)(`p`, {
              className: `text-xs text-gray-500`,
              children: `O funil precisa ter pelo menos uma etapa.`,
            }),
          (0, Z.jsx)(e, { onClick: () => a(!0), children: `Adicionar etapa` }),
        ],
      }),
      i &&
        (0, Z.jsx)(B1, {
          onClose: () => a(!1),
          onAdd: async (e, t, n) => {
            (await r({ t: `addStage`, name: e, color: t, mark: n })) && a(!1);
          },
        }),
      o &&
        (0, Z.jsx)(V1, {
          stage: o,
          state: u,
          count: p(o.id),
          onClose: () => c(null),
          onConfirm: async (e) => {
            (await r({ t: `deleteStage`, id: o.id, targetId: e })) && c(null);
          },
        }),
    ],
  });
}
function B1({ onClose: t, onAdd: n }) {
  let [r, i] = (0, X.useState)(``),
    [a, o] = (0, X.useState)(`#5B8DEF`),
    [s, c] = (0, X.useState)(`aberto`);
  return (0, Z.jsx)(ht, {
    title: `Adicionar etapa`,
    onClose: t,
    children: (0, Z.jsxs)(`div`, {
      className: `space-y-3`,
      children: [
        (0, Z.jsxs)(`div`, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-stage-name`,
              className: `block text-sm font-medium`,
              children: `Nome`,
            }),
            (0, Z.jsx)(`input`, {
              id: `aa-stage-name`,
              className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
              maxLength: 40,
              value: r,
              onChange: (e) => i(e.target.value),
            }),
          ],
        }),
        (0, Z.jsxs)(`div`, {
          className: `flex items-center gap-2`,
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-stage-color`,
              className: `text-sm font-medium`,
              children: `Cor`,
            }),
            (0, Z.jsx)(`input`, {
              id: `aa-stage-color`,
              type: `color`,
              value: a,
              onChange: (e) => o(e.target.value),
            }),
          ],
        }),
        (0, Z.jsxs)(`div`, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-stage-mark`,
              className: `block text-sm font-medium`,
              children: `Marca (para o Dashboard)`,
            }),
            (0, Z.jsx)(`select`, {
              id: `aa-stage-mark`,
              className: I1,
              value: s,
              onChange: (e) => c(e.target.value),
              children: l.map((e) =>
                (0, Z.jsx)(`option`, { value: e, children: f[e] }, e),
              ),
            }),
          ],
        }),
        (0, Z.jsx)(`p`, {
          className: `text-xs text-gray-500`,
          children: `A etapa nova entra no fim da lista; use Subir para mudar a posição.`,
        }),
        (0, Z.jsxs)(`div`, {
          className: `flex gap-2`,
          children: [
            (0, Z.jsx)(e, {
              disabled: !r.trim(),
              onClick: () => n(r, a, s),
              children: `Adicionar`,
            }),
            (0, Z.jsx)(e, {
              variant: `ghost`,
              onClick: t,
              children: `Cancelar`,
            }),
          ],
        }),
      ],
    }),
  });
}
function V1({ stage: t, state: n, count: r, onClose: i, onConfirm: a }) {
  let [o, s] = (0, X.useState)(``),
    c = v(n).filter((e) => e.id !== t.id);
  return (0, Z.jsxs)(ht, {
    title: `Excluir a etapa ${t.name}`,
    onClose: i,
    children: [
      r > 0
        ? (0, Z.jsxs)(`fieldset`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsxs)(`legend`, {
                className: `mb-1 text-sm font-medium`,
                children: [
                  `Para qual etapa `,
                  r === 1 ? `vai o 1 contato` : `vão os ${r} contatos`,
                  ` desta etapa?`,
                ],
              }),
              c.map((e) =>
                (0, Z.jsxs)(
                  `label`,
                  {
                    className: `flex items-center gap-2 text-sm`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        type: `radio`,
                        name: `aa-stage-dest`,
                        checked: o === e.id,
                        onChange: () => s(e.id),
                      }),
                      ` `,
                      e.name,
                    ],
                  },
                  e.id,
                ),
              ),
            ],
          })
        : (0, Z.jsx)(`p`, {
            className: `text-sm`,
            children: `Esta etapa não tem contatos.`,
          }),
      (0, Z.jsx)(`p`, {
        className: `mt-2 text-xs text-gray-600`,
        children: `Fluxos do bot, campanhas de follow-up e automações que usam esta etapa param até você escolher outra etapa neles.`,
      }),
      (0, Z.jsxs)(`div`, {
        className: `mt-3 flex gap-2`,
        children: [
          (0, Z.jsx)(e, {
            variant: `danger`,
            disabled: r > 0 && !o,
            onClick: () => a(r > 0 ? o : null),
            children: `Excluir etapa`,
          }),
          (0, Z.jsx)(e, { variant: `ghost`, onClick: i, children: `Cancelar` }),
        ],
      }),
    ],
  });
}
var H1 = `rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
  U1 = (e) => (e === 1 ? `1 contato` : `${e} contatos`),
  W1 = 0,
  G1 = (e = ``, t) => ({ key: ++W1, text: e, ...(t ? { id: t } : {}) });
function K1({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    [i, a] = (0, X.useState)(null),
    [o, s] = (0, X.useState)(null),
    c = n.state;
  if (!c)
    return (0, Z.jsxs)(`main`, {
      className: `mx-auto max-w-2xl p-6`,
      children: [
        (0, Z.jsx)(`h1`, {
          className: `text-xl font-semibold`,
          children: `Kits de documentos`,
        }),
        n.error
          ? (0, Z.jsx)(`p`, {
              role: `alert`,
              className: `mt-3 text-sm text-red-700`,
              children: n.error,
            })
          : (0, Z.jsx)(`p`, {
              className: `mt-3 text-sm text-gray-500`,
              children: `Carregando…`,
            }),
      ],
    });
  let l = Object.values(c.kits ?? {}),
    u = (e) =>
      Object.values(c.leads).filter((t) => Object.hasOwn(t.kits ?? {}, e))
        .length,
    d = o === null ? void 0 : c.kits?.[o],
    f =
      !!i &&
      !!i.name.trim() &&
      i.items.length > 0 &&
      i.items.every((e) => e.text.trim()),
    p = (e, t) =>
      a(
        (n) =>
          n && {
            ...n,
            items: n.items.map((n) => (n.key === e ? { ...n, text: t } : n)),
          },
      );
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-2xl space-y-5 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Kits de documentos`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Listas de documentos para marcar no card do contato. Editar ou excluir um kit vale para todos os contatos.`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      i
        ? (0, Z.jsxs)(`form`, {
            "aria-label": `Kit`,
            className: `space-y-2 rounded-md border border-gray-200 bg-white p-3`,
            onSubmit: async (e) => {
              if ((e.preventDefault(), !f)) return;
              let t = {
                ...(i.id ? { id: i.id } : {}),
                name: i.name,
                items: i.items.map(({ id: e, text: t }) => ({
                  ...(e ? { id: e } : {}),
                  text: t,
                })),
              };
              (await r({ t: `saveKit`, kit: t })) && a(null);
            },
            children: [
              (0, Z.jsxs)(`label`, {
                className: `block text-sm font-medium`,
                children: [
                  `Nome do kit`,
                  (0, Z.jsx)(`input`, {
                    className: `${H1} block w-full`,
                    maxLength: 60,
                    value: i.name,
                    onChange: (e) => a({ ...i, name: e.target.value }),
                  }),
                ],
              }),
              i.items.map((t, n) =>
                (0, Z.jsxs)(
                  `div`,
                  {
                    className: `flex gap-2`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        "aria-label": `Item ${n + 1}`,
                        className: `${H1} min-w-0 flex-1`,
                        maxLength: 80,
                        value: t.text,
                        onChange: (e) => p(t.key, e.target.value),
                      }),
                      (0, Z.jsx)(e, {
                        variant: `ghost`,
                        type: `button`,
                        "aria-label": `Remover item ${n + 1}`,
                        disabled: i.items.length === 1,
                        onClick: () =>
                          a({
                            ...i,
                            items: i.items.filter((e) => e.key !== t.key),
                          }),
                        title: `Remover item ${n + 1}`,
                        className: `aa-icon-btn`,
                        children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                      }),
                    ],
                  },
                  t.key,
                ),
              ),
              (0, Z.jsx)(e, {
                variant: `ghost`,
                type: `button`,
                disabled: i.items.length >= 30,
                onClick: () => a({ ...i, items: [...i.items, G1()] }),
                title: `Adicionar item`,
                "aria-label": `Adicionar item`,
                className: `aa-icon-btn`,
                children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
              }),
              (0, Z.jsxs)(`div`, {
                className: `flex gap-2`,
                children: [
                  (0, Z.jsx)(e, {
                    type: `submit`,
                    disabled: !f,
                    title: `Salvar kit`,
                    "aria-label": `Salvar kit`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
                  }),
                  (0, Z.jsx)(e, {
                    variant: `ghost`,
                    type: `button`,
                    onClick: () => a(null),
                    title: `Cancelar`,
                    "aria-label": `Cancelar`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
                  }),
                ],
              }),
            ],
          })
        : (0, Z.jsx)(e, {
            onClick: () => a({ name: ``, items: [G1()] }),
            title: `Novo kit`,
            "aria-label": `Novo kit`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
          }),
      l.length === 0
        ? (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-500`,
            children: `Nenhum kit criado ainda.`,
          })
        : (0, Z.jsx)(`ul`, {
            className: `space-y-2`,
            children: l.map((t) =>
              (0, Z.jsxs)(
                `li`,
                {
                  className: `space-y-1 rounded-md border border-gray-200 bg-white p-3`,
                  children: [
                    (0, Z.jsxs)(`div`, {
                      className: `flex flex-wrap items-center gap-2`,
                      children: [
                        (0, Z.jsx)(`h2`, {
                          className: `min-w-0 flex-1 text-sm font-semibold`,
                          children: t.name,
                        }),
                        (0, Z.jsx)(`span`, {
                          className: `text-xs text-gray-600`,
                          children: U1(u(t.id)),
                        }),
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          "aria-label": `Editar ${t.name}`,
                          onClick: () =>
                            a({
                              id: t.id,
                              name: t.name,
                              items: t.items.map((e) => G1(e.text, e.id)),
                            }),
                          title: `Editar ${t.name}`,
                          className: `aa-icon-btn`,
                          children: (0, Z.jsx)(N, { name: `pencil`, size: 16 }),
                        }),
                        (0, Z.jsx)(e, {
                          variant: `danger`,
                          "aria-label": `Excluir ${t.name}`,
                          onClick: () => s(t.id),
                          title: `Excluir ${t.name}`,
                          className: `aa-icon-btn`,
                          children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                        }),
                      ],
                    }),
                    (0, Z.jsx)(`ul`, {
                      className: `list-disc pl-5 text-sm text-gray-600`,
                      children: t.items.map((e) =>
                        (0, Z.jsx)(`li`, { children: e.text }, e.id),
                      ),
                    }),
                  ],
                },
                t.id,
              ),
            ),
          }),
      d &&
        (0, Z.jsxs)(ht, {
          title: `Excluir o kit ${d.name}`,
          onClose: () => s(null),
          children: [
            (0, Z.jsxs)(`p`, {
              className: `text-sm`,
              children: [
                `Ele sai de `,
                U1(u(d.id)),
                `, com o que já foi marcado.`,
              ],
            }),
            (0, Z.jsxs)(`div`, {
              className: `mt-3 flex gap-2`,
              children: [
                (0, Z.jsx)(e, {
                  variant: `danger`,
                  onClick: async () => {
                    (await r({ t: `deleteKit`, id: d.id })) &&
                      (s(null), a((e) => (e?.id === d.id ? null : e)));
                  },
                  children: `Excluir kit`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => s(null),
                  children: `Cancelar`,
                }),
              ],
            }),
          ],
        }),
    ],
  });
}
var q1 = {
  whatsapp: `5531997980757`,
  whatsappDisplay: `(31) 99798-0757`,
  email: `lucasmendonca@gmail.com`,
  site: `lucasmendonca.ia.br`,
};
function J1(e, t) {
  return `Olá! Quero ${e === `comprar` ? `comprar` : `renovar`} a licença do AtendeAI. Chave do PC: ${t}`;
}
function Y1() {
  let [e, t] = (0, X.useState)(``);
  return (
    (0, X.useEffect)(() => {
      let e = !0;
      return (
        tt()
          .then(Ve)
          .then((n) => {
            e && t(n);
          })
          .catch(() => {}),
        () => {
          e = !1;
        }
      );
    }, []),
    e
  );
}
var X1 = (e, t) =>
    `https://wa.me/${q1.whatsapp}?text=${encodeURIComponent(J1(e, t))}`,
  Z1 = (e, t) =>
    `mailto:${q1.email}?subject=Licen%C3%A7a%20do%20AtendeAI&body=${encodeURIComponent(J1(e, t))}`;
function Q1(e, t) {
  window.open(X1(e, t), `_blank`);
}
function $1({ kind: e, machineKey: t }) {
  return (0, Z.jsxs)(`p`, {
    className: `mt-4 text-center text-xs text-gray-500`,
    children: [
      `Dúvidas? WhatsApp`,
      ` `,
      (0, Z.jsx)(`a`, {
        className: `text-primary underline`,
        href: X1(e, t),
        target: `_blank`,
        rel: `noreferrer`,
        children: q1.whatsappDisplay,
      }),
      ` · `,
      (0, Z.jsx)(`a`, {
        className: `text-primary underline`,
        href: Z1(e, t),
        children: q1.email,
      }),
      ` · `,
      (0, Z.jsx)(`a`, {
        className: `text-primary underline`,
        href: `https://${q1.site}`,
        target: `_blank`,
        rel: `noreferrer`,
        children: q1.site,
      }),
    ],
  });
}
async function e0(e) {
  let t = (await chrome.storage.local.get(`lastSeen`)).lastSeen ?? null,
    n = await ot(e.trim(), {
      publicKey: Qe,
      product: ft,
      machineRaw: await tt(),
      lastSeen: t,
    });
  return n.ok
    ? (await chrome.storage.local.set({
        license: e.trim(),
        // 1.1.0: licença digitada é conferida com este PC (só a restaurada de backup vale em qualquer PC)
        licenseAnyPc: !1,
        lastSeen: n.lastSeen,
      }),
      null)
    : n.message;
}
function t0({ onActivated: t }) {
  let [n, r] = (0, X.useState)(``),
    [i, a] = (0, X.useState)(null),
    [o, s] = (0, X.useState)(!1);
  async function c() {
    s(!0);
    try {
      let e = await e0(n);
      (a(e), e || t());
    } catch {
      a(`Não foi possível validar o código. Tente de novo.`);
    } finally {
      s(!1);
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `space-y-2`,
    children: [
      (0, Z.jsx)(`label`, {
        className: `block text-sm font-medium`,
        htmlFor: `aa-code`,
        children: `Código da licença`,
      }),
      (0, Z.jsx)(`textarea`, {
        id: `aa-code`,
        className: `h-20 w-full rounded-md border border-gray-300 p-2 text-xs`,
        value: n,
        onChange: (e) => r(e.target.value),
        placeholder: `Cole aqui o código que começa com LIC1.`,
      }),
      i &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: i,
        }),
      (0, Z.jsx)(e, {
        onClick: c,
        disabled: o || !n.trim(),
        children: `Ativar`,
      }),
    ],
  });
}
function n0({ folder: t }) {
  let n = Y1(),
    [r, i] = (0, X.useState)(``),
    [a, o] = (0, X.useState)(null),
    [s, c] = (0, X.useState)(!1);
  async function l() {
    (o(null), c(!0));
    try {
      let e = await cn(t, r);
      if (`error` in e) {
        o({ ok: !1, text: e.error });
        return;
      }
      if (e.kind !== `vendedor`) {
        o({ ok: !1, text: `Aqui vale só o código de vendedor.` });
        return;
      }
      let a = (await chrome.storage.local.get(`pcId`)).pcId;
      (a || ((a = re()), await chrome.storage.local.set({ pcId: a })),
        await ln(e, a, n),
        await chrome.storage.local.set({ userName: e.sellerName }),
        i(``),
        o({
          ok: !0,
          text: `Código aceito. Este computador entra no setor na próxima sincronização do gerente (com o WhatsApp Web dele aberto).`,
        }));
    } catch {
      o({
        ok: !1,
        text: `A pasta de trabalho está fora do alcance. Tente de novo em instantes.`,
      });
    } finally {
      c(!1);
    }
  }
  return (0, Z.jsxs)(`section`, {
    "aria-label": `Entrar com código`,
    className: `space-y-2 rounded-md border border-gray-200 p-3`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-sm font-medium`,
        children: `Entrar com código`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Peça ao gerente o seu código de acesso (ex.: COM1-MARIA-4821) e digite aqui.`,
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-lic-join`,
        className: `block text-sm font-medium`,
        children: `Código de acesso`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-lic-join`,
        className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
        value: r,
        onChange: (e) => {
          (o(null), i(e.target.value));
        },
      }),
      (0, Z.jsx)(e, {
        disabled: s || !r.trim(),
        onClick: () => void l(),
        children: `Enviar código`,
      }),
      a &&
        (0, Z.jsx)(`p`, {
          role: a.ok ? `status` : `alert`,
          className: `text-sm ${a.ok ? `text-green-700` : `text-red-700`}`,
          children: a.text,
        }),
    ],
  });
}
function r0({ status: e }) {
  let [t, n] = (0, X.useState)(null);
  return (
    (0, X.useEffect)(() => {
      let e = !0;
      return (
        Le()
          .then(async (t) => {
            e && t && (await W(t)) && n(t);
          })
          .catch(() => {}),
        () => {
          e = !1;
        }
      );
    }, []),
    (0, Z.jsxs)(`main`, {
      className: `mx-auto max-w-md space-y-5 p-6`,
      children: [
        (0, Z.jsx)(`h1`, {
          className: `text-xl font-semibold`,
          children: `Licença`,
        }),
        (0, Z.jsx)(`p`, {
          className: `text-sm text-gray-600`,
          children: `A licença é do setor: o gerente ativa no computador dele e ela libera toda a equipe.`,
        }),
        e &&
          (0, Z.jsxs)(`section`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsxs)(`p`, {
                className: `text-sm`,
                children: [
                  (0, Z.jsx)(`span`, {
                    className: `font-medium`,
                    children: `Situação:`,
                  }),
                  ` `,
                  e.message,
                ],
              }),
              e.expires &&
                (0, Z.jsxs)(`p`, {
                  className: `text-sm`,
                  children: [
                    (0, Z.jsx)(`span`, {
                      className: `font-medium`,
                      children: `Vencimento:`,
                    }),
                    ` `,
                    e.expires,
                  ],
                }),
            ],
          }),
        t &&
          e?.message === `Este PC ainda não foi liberado na equipe. Abra o WhatsApp Web: o painel da AtendeAI mostra o motivo e o que fazer.` &&
          (0, Z.jsx)(n0, { folder: t }),
      ],
    })
  );
}
function i0() {
  let t = Y1(),
    [n, r] = (0, X.useState)(null),
    [i, a] = (0, X.useState)(!1),
    [o, s] = (0, X.useState)(void 0);
  (0, X.useEffect)(() => {
    chrome.storage.local
      .get(`role`)
      .then((e) => s(e.role ?? null))
      .catch(() => s(null));
  }, []);
  let c = (0, X.useCallback)(async () => {
    r(await it({ folder: () => Le().catch(() => null) }));
  }, []);
  (0, X.useEffect)(() => {
    c().catch(() => {});
  }, [c]);
  async function l() {
    (await navigator.clipboard.writeText(t), a(!0));
  }
  return o === void 0
    ? null
    : o === `vendedor`
      ? (0, Z.jsx)(r0, { status: n })
      : (0, Z.jsxs)(`main`, {
          className: `mx-auto max-w-md space-y-5 p-6`,
          children: [
            (0, Z.jsx)(`h1`, {
              className: `text-xl font-semibold`,
              children: `Licença`,
            }),
            o === `gerente` &&
              (0, Z.jsx)(`p`, {
                className: `text-sm text-gray-600`,
                children: `Esta licença libera o setor inteiro (até 4 computadores).`,
              }),
            (0, Z.jsxs)(`section`, {
              className: `space-y-1`,
              children: [
                (0, Z.jsx)(`p`, {
                  className: `text-sm font-medium`,
                  children: `Chave deste computador`,
                }),
                (0, Z.jsxs)(`div`, {
                  className: `flex items-center gap-2`,
                  children: [
                    (0, Z.jsx)(`code`, {
                      className: `flex-1 rounded-md bg-gray-100 p-2 text-xs`,
                      children: t || `...`,
                    }),
                    (0, Z.jsx)(e, {
                      variant: `ghost`,
                      onClick: l,
                      disabled: !t,
                      children: i ? `Copiado` : `Copiar`,
                    }),
                  ],
                }),
              ],
            }),
            n &&
              (0, Z.jsxs)(`section`, {
                className: `space-y-1`,
                children: [
                  (0, Z.jsxs)(`p`, {
                    className: `text-sm`,
                    children: [
                      (0, Z.jsx)(`span`, {
                        className: `font-medium`,
                        children: `Situação:`,
                      }),
                      ` `,
                      n.message,
                    ],
                  }),
                  n.expires &&
                    (0, Z.jsxs)(`p`, {
                      className: `text-sm`,
                      children: [
                        (0, Z.jsx)(`span`, {
                          className: `font-medium`,
                          children: `Vencimento:`,
                        }),
                        ` `,
                        n.expires,
                      ],
                    }),
                  (0, Z.jsx)(e, {
                    disabled: !t,
                    onClick: () => Q1(`renovar`, t),
                    children: `Renovar`,
                  }),
                ],
              }),
            (0, Z.jsx)(`section`, {
              children: (0, Z.jsx)(t0, {
                onActivated: () => {
                  c().catch(() => {});
                },
              }),
            }),
            (0, Z.jsx)($1, { kind: `renovar`, machineKey: t }),
          ],
        });
}
var a0 = `w-full rounded-md border border-gray-300 p-2 text-sm`,
  o0 = (e, t) => e?.message || t,
  s0 = (e) => e?.name === `AbortError`;
async function c0() {
  let e = (await chrome.storage.local.get(`pcId`)).pcId,
    t = e ?? re();
  return (e || (await chrome.storage.local.set({ pcId: t })), t);
}
var l0 = (e, t) => (t ? e.getDirectoryHandle(t) : Promise.resolve(e));
async function u0(e) {
  let t = e ? await Ht(e).catch(() => null) : null;
  t &&
    (await chrome.storage.local.set({
      empresa: {
        nome: t.nome,
        razaoSocial: t.razaoSocial,
        cnpj: t.cnpj,
        cidadeUf: t.cidadeUf,
      },
    }));
}
function d0({ text: e }) {
  return e
    ? (0, Z.jsx)(`p`, {
        role: `alert`,
        className: `text-sm text-red-700`,
        children: e,
      })
    : null;
}
function f0({ onCreated: t, onBack: n }) {
  let [r, i] = (0, X.useState)(null),
    [a, o] = (0, X.useState)(null),
    [s, c] = (0, X.useState)({
      nome: ``,
      razaoSocial: ``,
      cnpj: ``,
      cidadeUf: ``,
    }),
    [l, u] = (0, X.useState)(``),
    [d, f] = (0, X.useState)(``),
    [p, m] = (0, X.useState)(``),
    [h, g] = (0, X.useState)(``),
    [_, v] = (0, X.useState)(!1);
  async function y() {
    g(``);
    try {
      let e = await $e(),
        t = await an(at(e));
      (o(t.company), i(e));
    } catch (e) {
      if (s0(e)) return;
      (i(null), g(o0(e, `Não foi possível usar esta pasta.`)));
    }
  }
  async function b() {
    if (r) {
      (g(``), v(!0));
      try {
        let e = await c0(),
          n = await sn(at(r), {
            prefix: l,
            name: d,
            whatsapp: p,
            company: a ? null : s,
            pcId: e,
          }),
          i = await r.getDirectoryHandle(n.dirName);
        (await ze(i),
          await chrome.storage.local.set({ empresa: n.company }),
          t(
            {
              manager: n.managerCode,
              master: n.masterCode,
              setor: n.dirName,
              share: !0,
            },
            at(i),
          ));
      } catch (e) {
        g(o0(e, `Não foi possível criar o setor.`));
      } finally {
        v(!1);
      }
    }
  }
  let x = (e, t, n, r) =>
    (0, Z.jsxs)(`div`, {
      children: [
        (0, Z.jsx)(`label`, {
          htmlFor: e,
          className: `block text-sm font-medium`,
          children: t,
        }),
        (0, Z.jsx)(`input`, {
          id: e,
          className: a0,
          value: n,
          onChange: (e) => r(e.target.value),
        }),
      ],
    });
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-base font-medium`,
        children: `Criar setor`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Escolha a pasta da empresa no Google Drive para computador. Cada setor vira uma pasta dentro dela.`,
      }),
      (0, Z.jsx)(e, {
        variant: r ? `ghost` : `primary`,
        onClick: () => void y(),
        children: `Escolher pasta da empresa`,
      }),
      r &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsxs)(`p`, {
              className: `text-sm text-green-700`,
              children: [`Pasta da empresa: `, r.name],
            }),
            a
              ? (0, Z.jsxs)(`p`, {
                  className: `text-sm`,
                  children: [`Empresa: `, a.nome],
                })
              : (0, Z.jsxs)(`fieldset`, {
                  className: `space-y-2`,
                  children: [
                    (0, Z.jsx)(`legend`, {
                      className: `text-sm font-medium`,
                      children: `Dados da empresa (só na primeira vez)`,
                    }),
                    x(`aa-co-nome`, `Nome da empresa`, s.nome, (e) =>
                      c({ ...s, nome: e }),
                    ),
                    x(`aa-co-razao`, `Razão social`, s.razaoSocial, (e) =>
                      c({ ...s, razaoSocial: e }),
                    ),
                    x(`aa-co-cnpj`, `CNPJ`, s.cnpj, (e) =>
                      c({ ...s, cnpj: e }),
                    ),
                    x(`aa-co-cidade`, `Cidade/UF`, s.cidadeUf, (e) =>
                      c({ ...s, cidadeUf: e }),
                    ),
                  ],
                }),
            (0, Z.jsxs)(`fieldset`, {
              className: `space-y-2`,
              children: [
                (0, Z.jsx)(`legend`, {
                  className: `text-sm font-medium`,
                  children: `Setor`,
                }),
                x(`aa-setor-prefix`, `Prefixo do setor`, l, u),
                (0, Z.jsx)(`p`, {
                  className: `text-xs text-gray-600`,
                  children: `De 2 a 6 letras ou números, diferente dos outros setores (ex.: COM1). Vai no começo dos códigos.`,
                }),
                x(`aa-setor-nome`, `Nome do setor`, d, f),
                x(`aa-setor-wa`, `WhatsApp do setor`, p, m),
              ],
            }),
            (0, Z.jsx)(e, {
              disabled:
                _ ||
                !l.trim() ||
                !d.trim() ||
                !p.trim() ||
                (!a && !s.nome.trim()),
              onClick: () => void b(),
              children: `Criar o setor`,
            }),
          ],
        }),
      (0, Z.jsx)(d0, { text: h }),
      (0, Z.jsx)(e, { variant: `ghost`, onClick: n, children: `Voltar` }),
    ],
  });
}
function p0({ machineKey: t, onSeller: n, onGerente: r, onBack: i }) {
  let [a, o] = (0, X.useState)(``),
    [s, c] = (0, X.useState)(``),
    [l, u] = (0, X.useState)(!1);
  async function d() {
    (c(``), u(!0));
    try {
      let e = await $e(),
        i = await cn(at(e), a);
      if (`error` in i) {
        c(i.error);
        return;
      }
      let o = await l0(e, i.viaRoot ? i.dirName : void 0);
      await u0(i.viaRoot ? at(e) : null);
      let s = await c0(),
        l = `${i.setor.prefix} - ${i.setor.name}`;
      (i.kind === `vendedor` && (await ln(i, s, t)),
        await ze(o),
        i.kind === `vendedor` ? n(i.sellerName ?? `Vendedor`, l) : r(at(o)));
    } catch (e) {
      s0(e) || c(o0(e, `Não foi possível usar esta pasta.`));
    } finally {
      u(!1);
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-base font-medium`,
        children: `Entrar com código`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Digite o código que o gerente passou e escolha a pasta da empresa ou a pasta do setor.`,
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-join-code`,
        className: `block text-sm font-medium`,
        children: `Código de acesso`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-join-code`,
        className: a0,
        value: a,
        placeholder: `Ex.: COM1-MARIA-4821`,
        onChange: (e) => {
          (c(``), o(e.target.value));
        },
      }),
      (0, Z.jsx)(e, {
        disabled: l || !a.trim(),
        onClick: () => void d(),
        children: `Escolher pasta e entrar`,
      }),
      (0, Z.jsx)(d0, { text: s }),
      (0, Z.jsx)(e, { variant: `ghost`, onClick: i, children: `Voltar` }),
    ],
  });
}
function m0({ onRecovered: t, onBack: n }) {
  let [r, i] = (0, X.useState)(``),
    [a, o] = (0, X.useState)(null),
    [s, c] = (0, X.useState)([]),
    [l, u] = (0, X.useState)(``),
    [d, f] = (0, X.useState)(``),
    [p, m] = (0, X.useState)(!1);
  async function h() {
    (f(``), o(null), c([]), u(``));
    try {
      let e = await $e();
      (c(await un(at(e))), o(e));
    } catch (e) {
      s0(e) || f(o0(e, `Não foi possível usar esta pasta.`));
    }
  }
  async function g() {
    if (a && l) {
      (f(``), m(!0));
      try {
        let e = await c0(),
          n = await dn(at(a), l, r, e);
        if (!n.ok) {
          f(n.message);
          return;
        }
        let i = await a.getDirectoryHandle(l);
        (await ze(i),
          await u0(at(a)),
          t(
            { manager: n.managerCode, master: null, setor: l, share: !1 },
            at(i),
          ));
      } catch (e) {
        f(o0(e, `Não foi possível recuperar o acesso.`));
      } finally {
        m(!1);
      }
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-base font-medium`,
        children: `Recuperar acesso`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `Com o código mestre da empresa, este computador vira o gerente do setor e recebe um código de gerente novo. O computador do gerente antigo perde o papel.`,
      }),
      (0, Z.jsx)(`label`, {
        htmlFor: `aa-master`,
        className: `block text-sm font-medium`,
        children: `Código mestre`,
      }),
      (0, Z.jsx)(`input`, {
        id: `aa-master`,
        className: a0,
        value: r,
        placeholder: `MESTRE-XXXX-XXXX`,
        onChange: (e) => {
          (f(``), i(e.target.value));
        },
      }),
      (0, Z.jsx)(e, {
        variant: a ? `ghost` : `primary`,
        disabled: !r.trim(),
        onClick: () => void h(),
        children: `Escolher pasta da empresa`,
      }),
      a &&
        (0, Z.jsxs)(`fieldset`, {
          className: `space-y-1`,
          children: [
            (0, Z.jsx)(`legend`, {
              className: `text-sm font-medium`,
              children: `Qual setor?`,
            }),
            s.map((e) =>
              (0, Z.jsxs)(
                `label`,
                {
                  className: `flex items-center gap-2 text-sm`,
                  children: [
                    (0, Z.jsx)(`input`, {
                      type: `radio`,
                      name: `aa-rec-setor`,
                      checked: l === e.dirName,
                      onChange: () => u(e.dirName),
                    }),
                    e.dirName,
                  ],
                },
                e.dirName,
              ),
            ),
          ],
        }),
      a &&
        (0, Z.jsx)(e, {
          disabled: p || !l || !r.trim(),
          onClick: () => void g(),
          children: `Recuperar`,
        }),
      (0, Z.jsx)(d0, { text: d }),
      (0, Z.jsx)(e, { variant: `ghost`, onClick: n, children: `Voltar` }),
    ],
  });
}
function h0({ codes: t, onContinue: n }) {
  let [r, i] = (0, X.useState)(!1),
    a = !!t.master;
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, Z.jsxs)(`p`, {
        className: `text-base font-medium`,
        children: [`Setor `, t.setor],
      }),
      (0, Z.jsx)(hn, {
        label: `Código de gerente`,
        code: t.manager,
        copyLabel: `Copiar código de gerente`,
      }),
      t.master &&
        (0, Z.jsx)(hn, {
          label: `Código mestre`,
          code: t.master,
          copyLabel: `Copiar código mestre`,
        }),
      (0, Z.jsx)(`p`, {
        className: `rounded-md border border-amber-300 bg-amber-100 p-3 text-sm font-medium text-amber-900`,
        children: a ? Xt : Zt,
      }),
      t.master &&
        (0, Z.jsx)(`p`, {
          className: `text-sm text-gray-600`,
          children: `O código mestre recupera o acesso de gerente de qualquer setor da empresa. Guarde em lugar seguro e não passe para a equipe.`,
        }),
      t.share &&
        (0, Z.jsx)(`p`, {
          className: `text-sm text-gray-600`,
          children: `Compartilhe no Google Drive só a pasta deste setor com a sua equipe.`,
        }),
      (0, Z.jsxs)(`label`, {
        className: `flex items-center gap-2 text-sm`,
        children: [
          (0, Z.jsx)(`input`, {
            type: `checkbox`,
            checked: r,
            onChange: (e) => i(e.target.checked),
          }),
          a ? `Guardei os códigos` : `Guardei o código`,
        ],
      }),
      (0, Z.jsx)(e, { disabled: !r, onClick: n, children: `Continuar` }),
    ],
  });
}
function g0() {
  let [t, n] = (0, X.useState)(`loading`),
    [r, i] = (0, X.useState)(null),
    [a, o] = (0, X.useState)(``),
    [s, c] = (0, X.useState)(!1),
    [l, u] = (0, X.useState)(``),
    [d, f] = (0, X.useState)(null),
    [p, m] = (0, X.useState)(``),
    [h, g] = (0, X.useState)(``),
    [_, v] = (0, X.useState)(null),
    [y, b] = (0, X.useState)(``),
    x = (0, X.useRef)(null),
    S = Y1();
  (0, X.useEffect)(() => {
    chrome.storage.local
      .get([`role`, `termsAccepted`])
      .then((e) => n(e.role && e.termsAccepted ? `pronto` : `inicio`));
  }, []);
  let w = (e) => {
      ((x.current = e), i(`gerente`));
    },
    T = () => n(r === `gerente` ? `licenca` : `termos`);
  async function E() {
    let e = x.current;
    (await (e
      ? Ie({ readFolder: () => C(e), writeFolder: (t) => se(e, t) })
      : Ie()),
      n(`termos`));
  }
  async function D() {
    (g(``), f(null));
    try {
      let e = await $e(),
        t = at(e);
      if ((await t.readText(`atendeai-empresa.json`)) !== null)
        throw Error(
          `Esta é a pasta de uma empresa. Use "Criar setor" ou "Entrar com código".`,
        );
      if (await W(t))
        throw Error(
          `Esta pasta é de um setor: use "Entrar com código" com o código que o gerente passou.`,
        );
      let n = await c0(),
        i = ``;
      if (r === `gerente`)
        (await O(t, l.trim(), n)) === `existente` &&
          (i = ` (empresa: ` + ((await U(t)) ?? `?`) + `)`);
      else if ((await t.readText(`atendeai.json`)) === null)
        throw Error(`Esta pasta ainda não foi preparada pelo gerente.`);
      (await ze(e), (x.current = t), m(i), f(e.name));
    } catch (e) {
      if (s0(e)) return;
      g(o0(e, `Não foi possível usar esta pasta.`));
    }
  }
  async function k() {
    (await chrome.storage.local.set({
      role: r,
      userName: a.trim(),
      termsAccepted: !0,
    }),
      n(`pronto`));
  }
  return t === `loading`
    ? null
    : (0, Z.jsxs)(`main`, {
        className: `mx-auto max-w-md space-y-4 p-6`,
        children: [
          (0, Z.jsx)(`h1`, {
            className: `text-xl font-semibold`,
            children: `Bem-vindo ao AtendeAI`,
          }),
          t === `inicio` &&
            (0, Z.jsxs)(`div`, {
              className: `flex flex-col gap-2`,
              children: [
                // 1.2.0: entrada simplificada. Equipe = uma pasta, sem código; o gerente libera quem pede.
                (0, Z.jsx)(e, {
                  onClick: () => {
                    (i(`gerente`), n(`nome`));
                  },
                  children: `Sou o gerente: criar equipe`,
                }),
                (0, Z.jsx)(`p`, {
                  className: `-mt-1 text-xs text-gray-600`,
                  children: `Escolha uma pasta do Google Drive para computador (ou da rede) que a equipe vai compartilhar.`,
                }),
                (0, Z.jsx)(e, {
                  onClick: () => {
                    (i(`vendedor`), n(`nome`));
                  },
                  children: `Entrar numa equipe`,
                }),
                (0, Z.jsx)(`p`, {
                  className: `-mt-1 text-xs text-gray-600`,
                  children: `Escolha a pasta da equipe. O gerente recebe o pedido e libera este computador.`,
                }),
                (0, Z.jsxs)(`details`, {
                  className: `rounded-md border border-gray-200 p-2 text-sm`,
                  children: [
                    (0, Z.jsx)(`summary`, {
                      className: `cursor-pointer text-gray-700`,
                      children: `Empresa com vários setores e códigos de acesso`,
                    }),
                    (0, Z.jsxs)(`div`, {
                      className: `mt-2 flex flex-col gap-2`,
                      children: [
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          onClick: () => n(`criar`),
                          children: `Criar setor`,
                        }),
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          onClick: () => n(`entrar`),
                          children: `Entrar com código`,
                        }),
                        (0, Z.jsx)(e, {
                          variant: `ghost`,
                          onClick: () => n(`recuperar`),
                          children: `Recuperar acesso`,
                        }),
                      ],
                    }),
                  ],
                }),
                (0, Z.jsx)($1, { kind: `comprar`, machineKey: S }),
              ],
            }),
          t === `criar` &&
            (0, Z.jsx)(f0, {
              onBack: () => n(`inicio`),
              onCreated: (e, t) => {
                (w(t), v(e), n(`codigos`));
              },
            }),
          t === `entrar` &&
            (0, Z.jsx)(p0, {
              machineKey: S,
              onBack: () => n(`inicio`),
              onSeller: (e, t) => {
                (i(`vendedor`),
                  o(e),
                  b(`Você entra como ${e} no setor ${t}.`),
                  n(`termos`));
              },
              onGerente: (e) => {
                (w(e), n(`nome`));
              },
            }),
          t === `recuperar` &&
            (0, Z.jsx)(m0, {
              onBack: () => n(`inicio`),
              onRecovered: (e, t) => {
                (w(t), v(e), n(`codigos`));
              },
            }),
          t === `codigos` &&
            _ &&
            (0, Z.jsx)(h0, {
              codes: _,
              onContinue: () => {
                (v(null), n(`nome`));
              },
            }),
          t === `licenca` &&
            (0, Z.jsxs)(`div`, {
              className: `flex flex-col gap-2`,
              children: [
                (0, Z.jsx)(`p`, {
                  className: `text-base font-medium`,
                  children: `Licença do setor`,
                }),
                (0, Z.jsx)(`p`, {
                  className: `text-sm text-gray-600`,
                  children: `A licença fica no computador do gerente e libera a equipe inteira (até 4 computadores).`,
                }),
                (0, Z.jsx)(e, {
                  onClick: () => void E(),
                  children: `Teste grátis 10 dias`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  disabled: !S,
                  onClick: () => Q1(`comprar`, S),
                  children: `Comprar licença`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => n(`codigo`),
                  children: `Já tenho licença`,
                }),
                (0, Z.jsx)($1, { kind: `comprar`, machineKey: S }),
              ],
            }),
          t === `codigo` &&
            (0, Z.jsxs)(`div`, {
              className: `space-y-3`,
              children: [
                (0, Z.jsx)(t0, { onActivated: () => n(`termos`) }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => n(`licenca`),
                  children: `Voltar`,
                }),
              ],
            }),
          t === `papel` &&
            (0, Z.jsxs)(`div`, {
              className: `space-y-3`,
              children: [
                (0, Z.jsx)(`p`, {
                  className: `text-base font-medium`,
                  children: `Este computador será:`,
                }),
                (0, Z.jsxs)(`div`, {
                  className: `flex gap-2`,
                  children: [
                    (0, Z.jsx)(e, {
                      onClick: () => {
                        (i(`gerente`), n(`nome`));
                      },
                      children: `Gerente`,
                    }),
                    (0, Z.jsx)(e, {
                      onClick: () => {
                        (i(`vendedor`), n(`nome`));
                      },
                      children: `Vendedor`,
                    }),
                  ],
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => n(`inicio`),
                  children: `Voltar`,
                }),
              ],
            }),
          t === `nome` &&
            (0, Z.jsxs)(`div`, {
              className: `space-y-3`,
              children: [
                (0, Z.jsx)(`label`, {
                  htmlFor: `aa-name`,
                  className: `block text-sm font-medium`,
                  children: `Seu nome`,
                }),
                (0, Z.jsx)(`input`, {
                  id: `aa-name`,
                  className: a0,
                  value: a,
                  onChange: (e) => o(e.target.value),
                }),
                (0, Z.jsx)(e, {
                  disabled: !a.trim(),
                  onClick: () => (x.current ? T() : n(`pasta`)),
                  children: `Continuar`,
                }),
              ],
            }),
          t === `pasta` &&
            (0, Z.jsxs)(`div`, {
              className: `space-y-3`,
              children: [
                (0, Z.jsx)(`p`, {
                  className: `text-base font-medium`,
                  children: `Escolha a pasta de trabalho`,
                }),
                (0, Z.jsxs)(`p`, {
                  className: `text-sm text-gray-600`,
                  children: [
                    `É a pasta que os computadores da equipe compartilham: uma pasta na rede ou a pasta do Google Drive para computador.`,
                    r === `gerente`
                      ? ` Como gerente, você prepara a pasta na primeira vez.`
                      : ` A pasta precisa já ter sido preparada pelo gerente.`,
                  ],
                }),
                r === `gerente` &&
                  (0, Z.jsxs)(Z.Fragment, {
                    children: [
                      (0, Z.jsx)(`label`, {
                        htmlFor: `aa-company`,
                        className: `block text-sm font-medium`,
                        children: `Nome da empresa`,
                      }),
                      (0, Z.jsx)(`input`, {
                        id: `aa-company`,
                        className: a0,
                        value: l,
                        onChange: (e) => u(e.target.value),
                      }),
                    ],
                  }),
                (0, Z.jsx)(e, {
                  disabled: r === `gerente` && !l.trim(),
                  onClick: D,
                  children: `Escolher pasta`,
                }),
                d &&
                  (0, Z.jsx)(`p`, {
                    className: `text-sm text-green-700`,
                    children: p
                      ? `Pasta existente conectada` + p
                      : `Pasta pronta: ` + d,
                  }),
                h &&
                  (0, Z.jsx)(`p`, {
                    role: `alert`,
                    className: `text-sm text-red-700`,
                    children: h,
                  }),
                (0, Z.jsxs)(`div`, {
                  className: `flex gap-2`,
                  children: [
                    (0, Z.jsx)(e, {
                      disabled: !d,
                      onClick: T,
                      children: `Continuar`,
                    }),
                    (0, Z.jsx)(e, {
                      variant: `ghost`,
                      onClick: T,
                      children: `Escolher depois`,
                    }),
                  ],
                }),
              ],
            }),
          t === `termos` &&
            (0, Z.jsxs)(`div`, {
              className: `space-y-3`,
              children: [
                y &&
                  (0, Z.jsx)(`p`, {
                    className: `text-sm text-green-700`,
                    children: y,
                  }),
                (0, Z.jsx)(`p`, {
                  className: `rounded-md border border-amber-300 bg-amber-100 p-3 text-sm text-amber-900`,
                  children: `O AtendeAI automatiza o WhatsApp Web de forma não oficial. Isso pode levar ao bloqueio do número pelo WhatsApp. Para alto volume, use a API Oficial do WhatsApp. O AtendeAI não é afiliado ao WhatsApp nem à Meta.`,
                }),
                (0, Z.jsxs)(`label`, {
                  className: `flex items-center gap-2 text-sm`,
                  children: [
                    (0, Z.jsx)(`input`, {
                      type: `checkbox`,
                      checked: s,
                      onChange: (e) => c(e.target.checked),
                    }),
                    `Entendi os riscos`,
                  ],
                }),
                (0, Z.jsx)(e, {
                  disabled: !s,
                  onClick: k,
                  children: `Concluir`,
                }),
              ],
            }),
          t === `pronto` &&
            (0, Z.jsxs)(`div`, {
              className: `space-y-3`,
              children: [
                (0, Z.jsx)(`p`, {
                  className: `text-base font-medium`,
                  children: `Tudo pronto`,
                }),
                (0, Z.jsx)(`p`, {
                  className: `text-sm text-gray-600`,
                  children: `Abra o WhatsApp Web para começar a atender.`,
                }),
                (0, Z.jsx)(`a`, {
                  className: `text-sm text-primary underline`,
                  href: `#licenca`,
                  children: `Ver minha licença`,
                }),
              ],
            }),
        ],
      });
}
var _0 = (e) =>
    new Date(e).toLocaleString(`pt-BR`, {
      day: `2-digit`,
      month: `2-digit`,
      year: `2-digit`,
      hour: `2-digit`,
      minute: `2-digit`,
    }),
  v0 = `rounded-md border border-gray-300 p-1 text-sm`;
// 1.2.0: pedidos de entrada na equipe (sem código). O gerente libera como vendedor novo ou num
// cadastro que ainda não tem PC, ou recusa.
function aaPedidosEntrada({ waiting: t, state: n, full: r, onAdmit: i, onDecline: a }) {
  let [o, s] = (0, X.useState)({}),
    c = n.sellers.filter(
      (e) => !e.deactivation && (!e.pcId || !n.pcs[e.pcId]) && !Object.values(n.pcs).some((t) => t.sellerId === e.id),
    );
  return (0, Z.jsxs)(`div`, {
    role: `status`,
    className: `space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `font-medium`,
        children:
          t.length === 1 ? `1 computador quer entrar na equipe` : `${t.length} computadores querem entrar na equipe`,
      }),
      r &&
        (0, Z.jsx)(`p`, {
          className: `text-xs`,
          children: `A equipe está completa (4 de 4). Remova um PC antes de liberar outro.`,
        }),
      t.map((t) => {
        let l = n.admit?.[t.pcId],
          u = o[t.pcId] ?? ``;
        return (0, Z.jsxs)(
          `div`,
          {
            className: `flex flex-wrap items-center gap-2 rounded-md bg-white p-2 text-gray-800`,
            children: [
              (0, Z.jsxs)(`span`, {
                className: `min-w-0 flex-1`,
                children: [
                  (0, Z.jsx)(`strong`, { children: t.name || `Computador` }),
                  ` · WhatsApp …`,
                  xe(t.waNumber),
                ],
              }),
              l
                ? (0, Z.jsx)(`span`, {
                    className: `aa-tag aa-tag-ok`,
                    children: `liberado, entrando…`,
                  })
                : (0, Z.jsxs)(Z.Fragment, {
                    children: [
                      (0, Z.jsxs)(`select`, {
                        "aria-label": `Liberar como`,
                        className: `rounded-md border border-gray-300 p-1 text-sm`,
                        value: u,
                        onChange: (e) => s((n) => ({ ...n, [t.pcId]: e.target.value })),
                        children: [
                          (0, Z.jsx)(`option`, { value: ``, children: `Liberar como vendedor novo` }),
                          c.map((e) =>
                            (0, Z.jsx)(`option`, { value: e.id, children: `Liberar como ${e.name}` }, e.id),
                          ),
                        ],
                      }),
                      (0, Z.jsx)(e, {
                        className: `aa-icon-btn`,
                        disabled: r,
                        "aria-label": `Liberar ${t.name}`,
                        title: `Liberar`,
                        onClick: () => void i(t.pcId, u || null),
                        children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
                      }),
                      (0, Z.jsx)(e, {
                        variant: `ghost`,
                        className: `aa-icon-btn`,
                        "aria-label": `Recusar ${t.name}`,
                        title: `Recusar`,
                        onClick: () => void a(t.pcId),
                        children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
                      }),
                    ],
                  }),
            ],
          },
          t.pcId,
        );
      }),
      (0, Z.jsx)(`p`, {
        className: `text-xs`,
        children: `O computador precisa estar com o WhatsApp Web no número da equipe. Depois de liberado, ele entra em alguns segundos (o PC do gerente precisa estar com o WhatsApp Web aberto).`,
      }),
    ],
  });
}
// 1.2.0: abre a conversa do contato na aba do WhatsApp Web (o mini painel de lá faz a troca).
async function aaAbrirConversa(e) {
  try {
    let [t] = await chrome.tabs.query({ url: `https://web.whatsapp.com/*` });
    if (!t) {
      await chrome.tabs.create({ url: `https://web.whatsapp.com/` });
      return;
    }
    (await chrome.tabs.update(t.id, { active: !0 }),
      t.windowId !== void 0 &&
        (await chrome.windows.update(t.windowId, { focused: !0 }).catch(() => {})));
    await chrome.runtime.sendMessage({ t: `aa:openChat`, chatId: e }).catch(() => {});
  } catch {}
}
// 1.2.0: pedido do vendedor (resolver/editar pendência) vai pelo WhatsApp Web aberto neste PC.
async function aaPedidoVendedor(e) {
  let t;
  try {
    t = await chrome.runtime.sendMessage({ t: `group:req`, req: e });
  } catch {}
  if (!t?.ok)
    throw Error(t?.error || `Abra o WhatsApp Web neste computador para enviar ao gerente.`);
}
function y0({ groupOpts: t } = {}) {
  let { view: n, update: r, reload: aaRecarregar } = Ot(t),
    [i, a] = (0, X.useState)(null),
    [o, s] = (0, X.useState)(`abertas`),
    [c, l] = (0, X.useState)(``),
    [u, d] = (0, X.useState)({}),
    [f, p] = (0, X.useState)(``),
    [m, h] = (0, X.useState)(``),
    [g, _] = (0, X.useState)(``),
    [v, y] = (0, X.useState)(``),
    [aaBusca, aaSetBusca] = (0, X.useState)(``),
    [aaEd, aaSetEd] = (0, X.useState)(null),
    [aaEdT, aaSetEdT] = (0, X.useState)(``),
    [aaEdD, aaSetEdD] = (0, X.useState)(``),
    [aaErro, aaSetErro] = (0, X.useState)(null),
    [aaNova, aaSetNova] = (0, X.useState)(!1);
  (0, X.useEffect)(() => {
    (async () => {
      let [e, t] = await Promise.all([
        chrome.storage.local.get([`role`, `pcId`, `aaSupervisor`]),
        Y(),
      ]);
      a({
        role: e.role ?? null,
        sellerId: t.sellerId,
        pcId: e.pcId ?? null,
        sup: e.role === `vendedor` && e.aaSupervisor === !0,
      });
    })();
  }, []);
  let b = n.state,
    x = i?.role === `gerente` || i?.sup === !0,
    C = i
      ? (i.sellerId ?? b?.sellers.find((e) => e.pcId === i.pcId)?.id ?? null)
      : null,
    w = new Date(),
    T = (0, X.useMemo)(
      () =>
        b && i ? P(b, { role: x ? `gerente` : `vendedor`, sellerId: C }) : null,
      [b, i, x, C],
    );
  if (!i || !b || !T)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: n.loading || !i ? `Carregando…` : (n.error ?? `Sem dados.`),
    });
  let E = (e) => b.sellers.find((t) => t.id === e)?.name ?? `(removido)`,
    D = (e) => b.leads[e]?.name || e.replace(/@.*/, ``),
    aaCor = (e) => b.sellers.find((t) => t.id === e)?.color ?? `#9ca3af`,
    aaSit = (e) =>
      e.state === `resolvida`
        ? `aguardando`
        : S(e, w)
          ? `atrasadas`
          : e.rejectReason
            ? `recusadas`
            : `prazo`,
    aaQ = aaBusca.trim().toLowerCase(),
    O = Object.values(b.tasks ?? {})
      .filter(
        (e) =>
          (e.state === `aberta` || e.state === `resolvida`) &&
          (x || (!!C && e.assignee === C)) &&
          (!c || e.assignee === c) &&
          (o === `abertas` || aaSit(e) === o) &&
          (!aaQ ||
            e.text.toLowerCase().includes(aaQ) ||
            D(e.leadId).toLowerCase().includes(aaQ)),
      )
      .sort((e, t) => Date.parse(e.dueAt) - Date.parse(t.dueAt)),
    aaGrupos = [
      [`atrasadas`, `Atrasadas`, `clock`],
      [`aguardando`, `Aguardando aprovação`, `checklist`],
      [`recusadas`, `Recusadas`, `x`],
      [`prazo`, `No prazo`, `check`],
    ],
    aaAgir = async (e, t) => {
      aaSetErro(null);
      try {
        if (x) {
          if (!(await r(e))) return !1;
        } else (await aaPedidoVendedor(t), setTimeout(() => void aaRecarregar?.(), 1500));
        return !0;
      } catch (e) {
        return (aaSetErro(e?.message || `Não foi possível.`), !1);
      }
    },
    k =
      !!f &&
      !!m &&
      g.trim().length >= 1 &&
      g.trim().length <= 200 &&
      Number.isFinite(new Date(v).getTime()),
    A = [
      [`abertas`, `Abertas`, T.abertas.length],
      [`aguardando`, `Aguardando aprovação`, T.aguardando.length],
      [`atrasadas`, `Atrasadas`, T.abertas.filter((e) => S(e, w)).length],
    ];
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-4xl space-y-4 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Pendências`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap items-center gap-2`,
        children: [
          x &&
            (0, Z.jsxs)(`select`, {
              "aria-label": `Vendedor`,
              className: v0,
              value: c,
              onChange: (e) => l(e.target.value),
              children: [
                (0, Z.jsx)(`option`, { value: ``, children: `Todos os vendedores` }),
                b.sellers.map((e) =>
                  (0, Z.jsx)(`option`, { value: e.id, children: z(e) }, e.id),
                ),
              ],
            }),
          (0, Z.jsx)(`select`, {
            "aria-label": `Situação`,
            className: v0,
            value: o,
            onChange: (e) => s(e.target.value),
            children: [
              [`abertas`, `Todas em aberto`],
              [`atrasadas`, `Atrasadas`],
              [`aguardando`, `Aguardando aprovação`],
              [`recusadas`, `Recusadas`],
              [`prazo`, `No prazo`],
            ].map(([e, t]) => (0, Z.jsx)(`option`, { value: e, children: t }, e)),
          }),
          (0, Z.jsx)(`input`, {
            className: `${v0} min-w-0 flex-1`,
            placeholder: `Buscar contato ou texto`,
            "aria-label": `Buscar`,
            value: aaBusca,
            onChange: (e) => aaSetBusca(e.target.value),
          }),
          x &&
            (0, Z.jsx)(e, {
              variant: `ghost`,
              className: `aa-icon-btn`,
              "aria-label": `Nova pendência`,
              title: `Nova pendência`,
              "aria-expanded": aaNova,
              onClick: () => aaSetNova((e) => !e),
              children: (0, Z.jsx)(N, { name: aaNova ? `x` : `plus`, size: 16 }),
            }),
        ],
      }),
      aaErro &&
        (0, Z.jsx)(`p`, { role: `alert`, className: `text-sm text-red-700`, children: aaErro }),
      x &&
        aaNova &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsxs)(`form`, {
              className: `flex flex-wrap items-end gap-2 rounded-md border border-gray-200 p-3 text-sm`,
              onSubmit: (e) => {
                (e.preventDefault(),
                  k &&
                    r({
                      t: `createTask`,
                      task: {
                        leadId: f,
                        assignee: m,
                        text: g.trim(),
                        dueAt: new Date(v).toISOString(),
                      },
                    }).then((e) => {
                      e && (_(``), y(``));
                    }));
              },
              children: [
                (0, Z.jsxs)(`label`, {
                  className: `flex flex-col text-xs font-medium`,
                  children: [
                    `Contato da nova pendência`,
                    (0, Z.jsxs)(`select`, {
                      className: v0,
                      value: f,
                      onChange: (e) => p(e.target.value),
                      children: [
                        (0, Z.jsx)(`option`, {
                          value: ``,
                          children: `Escolha…`,
                        }),
                        Object.values(b.leads).map((e) =>
                          (0, Z.jsx)(
                            `option`,
                            { value: e.id, children: D(e.id) },
                            e.id,
                          ),
                        ),
                      ],
                    }),
                  ],
                }),
                (0, Z.jsxs)(`label`, {
                  className: `flex flex-col text-xs font-medium`,
                  children: [
                    `Vendedor da nova pendência`,
                    (0, Z.jsxs)(`select`, {
                      className: v0,
                      value: m,
                      onChange: (e) => h(e.target.value),
                      children: [
                        (0, Z.jsx)(`option`, {
                          value: ``,
                          children: `Escolha…`,
                        }),
                        J(b.sellers).map((e) =>
                          (0, Z.jsx)(
                            `option`,
                            { value: e.id, children: e.name },
                            e.id,
                          ),
                        ),
                      ],
                    }),
                  ],
                }),
                (0, Z.jsxs)(`label`, {
                  className: `flex flex-col text-xs font-medium`,
                  children: [
                    `Texto da nova pendência`,
                    (0, Z.jsx)(`input`, {
                      className: v0,
                      value: g,
                      maxLength: 201,
                      onChange: (e) => _(e.target.value),
                    }),
                  ],
                }),
                (0, Z.jsxs)(`label`, {
                  className: `flex flex-col text-xs font-medium`,
                  children: [
                    `Prazo da nova pendência`,
                    (0, Z.jsx)(`input`, {
                      type: `datetime-local`,
                      className: v0,
                      value: v,
                      onChange: (e) => y(e.target.value),
                    }),
                  ],
                }),
                (0, Z.jsx)(e, {
                  type: `submit`,
                  disabled: !k,
                  children: `Criar pendência`,
                }),
              ],
            }),
          ],
        }),
      O.length === 0
        ? (0, Z.jsx)(`p`, {
            className: `text-sm text-gray-500`,
            children: `Nenhuma pendência aqui.`,
          })
        : (0, Z.jsx)(`div`, {
            className: `rounded-lg border border-gray-200 bg-white px-4 pb-2`,
            children: aaGrupos.map(([k, rot, ic]) => {
              let L = O.filter((e) => aaSit(e) === k);
              return L.length === 0
                ? null
                : (0, Z.jsxs)(
                    `section`,
                    {
                      children: [
                        (0, Z.jsxs)(`h2`, {
                          className: `aa-pgroup`,
                          children: [(0, Z.jsx)(N, { name: ic, size: 14 }), `${rot} · ${L.length}`],
                        }),
                        L.map((t) => {
                          let n = u[t.id] ?? ``,
                            i = aaEd === t.id,
                            aaDono = x || t.assignee === C;
                          return (0, Z.jsxs)(
                            `div`,
                            {
                              className: `aa-prow`,
                              children: [
                                (0, Z.jsx)(`span`, {
                                  className: `aa-dot`,
                                  style: { background: aaCor(t.assignee) },
                                }),
                                i
                                  ? (0, Z.jsxs)(`div`, {
                                      className: `aa-prow-main flex flex-wrap items-center gap-2`,
                                      children: [
                                        (0, Z.jsx)(`input`, {
                                          className: `${v0} min-w-0 flex-1`,
                                          "aria-label": `Texto da pendência`,
                                          maxLength: 200,
                                          value: aaEdT,
                                          onChange: (e) => aaSetEdT(e.target.value),
                                        }),
                                        (0, Z.jsx)(`input`, {
                                          type: `datetime-local`,
                                          className: v0,
                                          "aria-label": `Prazo`,
                                          value: aaEdD,
                                          onChange: (e) => aaSetEdD(e.target.value),
                                        }),
                                      ],
                                    })
                                  : (0, Z.jsxs)(`div`, {
                                      className: `aa-prow-main`,
                                      children: [
                                        (0, Z.jsxs)(`div`, {
                                          className: `flex flex-wrap items-center gap-2`,
                                          children: [
                                            (0, Z.jsx)(`span`, {
                                              className: `font-medium`,
                                              children: D(t.leadId),
                                            }),
                                            (0, Z.jsx)(`span`, {
                                              className: `aa-tag ${k === `atrasadas` ? `aa-tag-danger` : k === `recusadas` ? `aa-tag-warn` : k === `aguardando` ? `aa-tag-ok` : `aa-tag-neutral`}`,
                                              children: k === `aguardando` ? `resolvida` : k === `recusadas` ? `recusada` : _0(t.dueAt),
                                            }),
                                          ],
                                        }),
                                        (0, Z.jsxs)(`p`, {
                                          className: `text-xs text-gray-600`,
                                          children: [
                                            k === `recusadas` ? `"${t.rejectReason}"` : t.text,
                                            x ? ` · ${E(t.assignee)}` : ``,
                                            k === `recusadas` || k === `atrasadas` ? ` · prazo ${_0(t.dueAt)}` : ``,
                                          ],
                                        }),
                                        k === `recusadas` &&
                                          (0, Z.jsx)(`p`, {
                                            className: `text-xs text-gray-600`,
                                            children: t.text,
                                          }),
                                      ],
                                    }),
                                (0, Z.jsx)(e, {
                                  variant: `ghost`,
                                  className: `aa-icon-btn`,
                                  "aria-label": `Abrir conversa de ${D(t.leadId)}`,
                                  title: `Abrir conversa`,
                                  onClick: () => void aaAbrirConversa(t.leadId),
                                  children: (0, Z.jsx)(N, { name: `externalLink`, size: 16 }),
                                }),
                                i
                                  ? (0, Z.jsxs)(Z.Fragment, {
                                      children: [
                                        (0, Z.jsx)(e, {
                                          variant: `ghost`,
                                          className: `aa-icon-btn`,
                                          "aria-label": `Salvar`,
                                          title: `Salvar`,
                                          disabled: !aaEdT.trim() || !aaEdD,
                                          onClick: () => {
                                            let e = new Date(aaEdD).toISOString();
                                            aaAgir(
                                              { t: `editTask`, id: t.id, text: aaEdT.trim(), dueAt: e },
                                              { kind: `pendencia`, task: { op: `editar`, id: t.id, text: aaEdT.trim(), dueAt: e } },
                                            ).then((e) => e && aaSetEd(null));
                                          },
                                          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
                                        }),
                                        (0, Z.jsx)(e, {
                                          variant: `ghost`,
                                          className: `aa-icon-btn`,
                                          "aria-label": `Cancelar`,
                                          title: `Cancelar`,
                                          onClick: () => aaSetEd(null),
                                          children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
                                        }),
                                      ],
                                    })
                                  : t.state === `aberta` && aaDono
                                    ? (0, Z.jsxs)(Z.Fragment, {
                                        children: [
                                          (0, Z.jsx)(e, {
                                            variant: `ghost`,
                                            className: `aa-icon-btn`,
                                            "aria-label": `Editar ${t.text}`,
                                            title: `Editar`,
                                            onClick: () => {
                                              let e = new Date(t.dueAt),
                                                n = (e) => String(e).padStart(2, `0`);
                                              (aaSetEdT(t.text),
                                                aaSetEdD(
                                                  `${e.getFullYear()}-${n(e.getMonth() + 1)}-${n(e.getDate())}T${n(e.getHours())}:${n(e.getMinutes())}`,
                                                ),
                                                aaSetEd(t.id));
                                            },
                                            children: (0, Z.jsx)(N, { name: `pencil`, size: 16 }),
                                          }),
                                          (0, Z.jsx)(e, {
                                            variant: `ghost`,
                                            className: `aa-icon-btn`,
                                            "aria-label": `Resolver ${t.text}`,
                                            title: `Resolver`,
                                            onClick: () =>
                                              void aaAgir(
                                                { t: `resolveTask`, id: t.id },
                                                { kind: `pendencia`, task: { op: `resolver`, id: t.id } },
                                              ),
                                            children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
                                          }),
                                          x &&
                                            (0, Z.jsx)(e, {
                                              variant: `ghost`,
                                              className: `aa-icon-btn`,
                                              "aria-label": `Excluir ${t.text}`,
                                              title: `Excluir`,
                                              onClick: () => void r({ t: `deleteTask`, id: t.id }),
                                              children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                                            }),
                                        ],
                                      })
                                    : x && t.state === `resolvida`
                                      ? (0, Z.jsxs)(Z.Fragment, {
                                          children: [
                                            (0, Z.jsx)(e, {
                                              variant: `ghost`,
                                              className: `aa-icon-btn`,
                                              "aria-label": `Aprovar ${t.text}`,
                                              title: `Aprovar`,
                                              onClick: () => void r({ t: `approveTask`, id: t.id }),
                                              children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
                                            }),
                                            (0, Z.jsx)(`input`, {
                                              className: `${v0} w-32`,
                                              placeholder: `Motivo`,
                                              "aria-label": `Motivo para recusar ${t.text}`,
                                              value: n,
                                              onChange: (e) => d((n) => ({ ...n, [t.id]: e.target.value })),
                                            }),
                                            (0, Z.jsx)(e, {
                                              variant: `ghost`,
                                              className: `aa-icon-btn`,
                                              "aria-label": `Recusar ${t.text}`,
                                              title: `Recusar`,
                                              disabled: !n.trim(),
                                              onClick: () =>
                                                void r({ t: `rejectTask`, id: t.id, reason: n.trim() }).then((e) => {
                                                  e && d((e) => ({ ...e, [t.id]: `` }));
                                                }),
                                              children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
                                            }),
                                          ],
                                        })
                                      : t.state === `resolvida`
                                        ? (0, Z.jsx)(`span`, {
                                            className: `aa-tag aa-tag-info`,
                                            children: `com o gerente`,
                                          })
                                        : null,
                              ],
                            },
                            t.id,
                          );
                        }),
                      ],
                    },
                    k,
                  );
            }),
          }),
      !1 &&
        (0, Z.jsx)(`ul`, {
            className: `space-y-2`,
            children: O.map((t) => {
              let n = u[t.id] ?? ``,
                i = S(t, w);
              return (0, Z.jsxs)(
                `li`,
                {
                  className: `rounded-md border border-gray-200 p-3 text-sm ${i ? Je : ``}`,
                  children: [
                    (0, Z.jsx)(`span`, {
                      className: `block font-medium`,
                      children: t.text,
                    }),
                    (0, Z.jsxs)(`span`, {
                      className: `block text-xs text-gray-600`,
                      children: [
                        D(t.leadId),
                        ` · `,
                        (0, Z.jsx)(`span`, { children: E(t.assignee) }),
                        ` · `,
                        (0, Z.jsxs)(`span`, {
                          className: i ? `text-red-700` : ``,
                          children: [`Prazo: `, _0(t.dueAt)],
                        }),
                        i &&
                          (0, Z.jsx)(`span`, {
                            className: `ml-2`,
                            children: (0, Z.jsx)(Pe, {}),
                          }),
                      ],
                    }),
                    t.rejectReason &&
                      t.state === `aberta` &&
                      (0, Z.jsxs)(`span`, {
                        className: `block text-xs text-red-700`,
                        children: [`Reprovada: `, t.rejectReason],
                      }),
                    x &&
                      t.state === `resolvida` &&
                      (0, Z.jsxs)(`div`, {
                        className: `mt-2 flex flex-wrap items-center gap-2`,
                        children: [
                          (0, Z.jsx)(e, {
                            "aria-label": `Aprovar ${t.text}`,
                            onClick: () =>
                              void r({ t: `approveTask`, id: t.id }),
                            children: `Aprovar`,
                          }),
                          (0, Z.jsx)(`input`, {
                            className: v0,
                            placeholder: `Motivo`,
                            "aria-label": `Motivo da reprovação de ${t.text}`,
                            value: n,
                            onChange: (e) =>
                              d((n) => ({ ...n, [t.id]: e.target.value })),
                          }),
                          (0, Z.jsx)(e, {
                            variant: `danger`,
                            "aria-label": `Reprovar ${t.text}`,
                            disabled: !n.trim(),
                            onClick: () =>
                              void r({
                                t: `rejectTask`,
                                id: t.id,
                                reason: n.trim(),
                              }).then((e) => {
                                e && d((e) => ({ ...e, [t.id]: `` }));
                              }),
                            children: `Reprovar`,
                          }),
                        ],
                      }),
                    x &&
                      t.state === `aberta` &&
                      (0, Z.jsx)(e, {
                        variant: `ghost`,
                        className: `aa-icon-btn mt-2`,
                        "aria-label": `Excluir ${t.text}`,
                        onClick: () => void r({ t: `deleteTask`, id: t.id }),
                        title: `Excluir tarefa`,
                        children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                      }),
                  ],
                },
                t.id,
              );
            }),
          }),
    ],
  });
}
var b0 = (e, t) => (t[e] ? `${t[e]} (…${e.slice(-4)})` : `PC …${e.slice(-4)}`),
  x0 = [
    [`meus`, `Só os dele`],
    [`meus_sem_dono`, `Os dele e os sem dono`],
    [`todos`, `Todos (os de outros só leitura)`],
  ],
  S0 = `O código anterior tinha sido cancelado. Envie este código novo para a pessoa entrar de novo.`,
  C0 = (e) =>
    `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, `0`)}-${String(e.getDate()).padStart(2, `0`)}`,
  w0 = (e) => e.split(`-`).reverse().join(`/`);
function T0(e, t = new Date()) {
  let n = e.deactivation;
  if (!n) return e.absent ? `Ausente` : `Ativo`;
  let r = w0(C0(new Date(n.at))),
    i = n.returnAt
      ? ` · retorno ${w0(n.returnAt)}${n.returnAt < C0(t) ? ` (venceu)` : ``}`
      : ``;
  return `${n.reason} desde ${r}${i}`;
}
var E0 = (e, t) => {
  let n = b(e);
  return Object.values(e.leads).filter(
    (e) => e.returnTo === t && e.ownerId !== t && !o(n, e.stage),
  ).length;
};
function D0({ opts: t }) {
  let { view: n, update: r } = Ot(t),
    [i, a] = (0, X.useState)(!1),
    [o, s] = (0, X.useState)(``),
    [c, l] = (0, X.useState)(null),
    [f, p] = (0, X.useState)(null),
    [m, h] = (0, X.useState)(null),
    [_, v] = (0, X.useState)(null),
    [y, b] = (0, X.useState)(!1),
    [x, S] = (0, X.useState)(!1),
    [C, w] = (0, X.useState)(null),
    [T, E] = (0, X.useState)(null),
    D = n.state;
  if (!D)
    return (0, Z.jsxs)(`main`, {
      className: `mx-auto max-w-2xl p-6`,
      children: [
        (0, Z.jsx)(`h1`, {
          className: `text-xl font-semibold`,
          children: `Vendedores`,
        }),
        n.error
          ? (0, Z.jsx)(`p`, {
              role: `alert`,
              className: `mt-3 text-sm text-red-700`,
              children: n.error,
            })
          : (0, Z.jsx)(`p`, {
              className: `mt-3 text-sm text-gray-500`,
              children: `Carregando…`,
            }),
      ],
    });
  let O = Object.entries(D.pcs).find(([, e]) => e.role === `gerente`)?.[0],
    k = Object.entries(D.pcs).filter(([, e]) => e.approved),
    A = k.length >= 4,
    j = (e, t) =>
      e
        ? t
          ? `Ausente`
          : kt(n.presences[e])
            ? `Online`
            : `Offline`
        : `Sem PC`,
    M = n.setor;
  async function N(e) {
    let t = D.access,
      n = new Set([
        ...(t?.managerHash ? [t.managerHash] : []),
        ...Object.values(t?.sellers ?? {}).map((e) => e.hash),
      ]),
      r = await u(M.prefix, e, n);
    return { code: r, hash: await g(r) };
  }
  async function P(e) {
    if (M && !y) {
      b(!0);
      try {
        let { code: t, hash: n } = await N(e.name);
        (await r({ t: `genSellerCode`, sellerId: e.id, hash: n })) &&
          v({ name: e.name, code: t });
      } finally {
        b(!1);
      }
    }
  }
  async function F(e, t) {
    if (!y) {
      b(!0);
      try {
        let n = D.access?.sellers[e.id],
          i =
            M && (e.deactivation?.kind === `def` || (n && !n.active))
              ? await N(e.name)
              : null,
          a = await r({
            t: `reactivateSeller`,
            sellerId: e.id,
            giveBack: t,
            ...(i ? { codeHash: i.hash } : {}),
          });
        (a && E(null), a && i && v({ name: e.name, code: i.code, note: S0 }));
      } finally {
        b(!1);
      }
    }
  }
  function I(e) {
    let t = E0(D, e.id);
    t > 0 ? E({ seller: e, n: t }) : F(e, !1);
  }
  let L = D.sellers.filter((e) => x || !e.deactivation);
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-2xl space-y-5 p-6`,
    children: [
      (0, Z.jsx)(`h1`, {
        className: `text-xl font-semibold`,
        children: `Vendedores`,
      }),
      n.error &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: n.error,
        }),
      (0, Z.jsxs)(`section`, {
        "aria-label": `Vendedores`,
        className: `space-y-2`,
        children: [
          (0, Z.jsxs)(`label`, {
            className: `flex items-center gap-2 text-sm`,
            children: [
              (0, Z.jsx)(`input`, {
                type: `checkbox`,
                checked: x,
                onChange: (e) => S(e.target.checked),
              }),
              ` Mostrar desativados`,
            ],
          }),
          L.length === 0
            ? (0, Z.jsx)(dt, { children: `Nenhum vendedor ainda.` })
            : (0, Z.jsx)(`ul`, {
                className: `space-y-2`,
                children: L.map((t) => {
                  let i = !!O && t.pcId === O,
                    a = !!t.deactivation;
                  return (0, Z.jsxs)(
                    `li`,
                    {
                      className: `rounded-md border border-gray-200 p-3 ${a ? `bg-gray-50 opacity-80` : `bg-white`}`,
                      children: [
                        (0, Z.jsxs)(`div`, {
                          className: `flex flex-wrap items-center gap-2`,
                          children: [
                            (0, Z.jsx)(F1, {
                              label: `Cor de ${t.name}`,
                              value: t.color,
                              onCommit: (e) => {
                                r({
                                  t: `updateSeller`,
                                  id: t.id,
                                  patch: { color: e },
                                });
                              },
                            }),
                            (0, Z.jsxs)(`strong`, {
                              className: `flex-1 text-sm`,
                              children: [t.name, i ? ` (gerente)` : ``],
                            }),
                            (0, Z.jsx)(lt, { children: j(t.pcId, t.absent) }),
                          ],
                        }),
                        (0, Z.jsxs)(`p`, {
                          "data-situ": t.id,
                          className: `mt-1 text-xs font-medium text-gray-700`,
                          children: [`Situação: `, T0(t)],
                        }),
                        (0, Z.jsxs)(`p`, {
                          className: `mt-1 text-xs text-gray-600`,
                          children: [
                            `PC: `,
                            t.pcId ? b0(t.pcId, n.pcNames) : `nenhum`,
                            t.phone ? ` · WhatsApp ${t.phone}` : ``,
                            t.joinedAt ? ` · desde ${w0(t.joinedAt)}` : ``,
                          ],
                        }),
                        a &&
                          t.deactivation.note &&
                          (0, Z.jsxs)(`p`, {
                            className: `mt-1 text-xs text-gray-600`,
                            children: [`Observação: `, t.deactivation.note],
                          }),
                        (0, Z.jsxs)(`div`, {
                          className: `mt-2 flex flex-wrap gap-1`,
                          children: [
                            (0, Z.jsx)(e, {
                              variant: `ghost`,
                              "aria-label": `Editar ${t.name}`,
                              onClick: () => l(t),
                              title: `Editar ${t.name}`,
                              className: `aa-icon-btn`,
                              children: (0, Z.jsx)(aaIcon, { name: `pencil`, size: 16 }),
                            }),
                            !a &&
                              (0, Z.jsx)(e, {
                                variant: `ghost`,
                                "aria-label": `${t.absent ? `Voltou` : `Marcar ausente`} ${t.name}`,
                                onClick: () => {
                                  r({
                                    t: `updateSeller`,
                                    id: t.id,
                                    patch: { absent: !t.absent },
                                  });
                                },
                                children: t.absent
                                  ? `Voltou`
                                  : `Marcar ausente`,
                              }),
                            !i &&
                              !a &&
                              (0, Z.jsx)(e, {
                                variant: `ghost`,
                                "aria-label": `Afastar ${t.name}`,
                                onClick: () => w({ seller: t, kind: `temp` }),
                                children: `Afastar`,
                              }),
                            !i &&
                              !a &&
                              (0, Z.jsx)(e, {
                                variant: `danger`,
                                "aria-label": `Desligar ${t.name}`,
                                onClick: () => w({ seller: t, kind: `def` }),
                                children: `Desligar`,
                              }),
                            !i &&
                              a &&
                              (0, Z.jsx)(e, {
                                variant: `primary`,
                                disabled: y,
                                "aria-label": `Reativar ${t.name}`,
                                onClick: () => I(t),
                                children: `Reativar`,
                              }),
                            !i &&
                              (0, Z.jsx)(e, {
                                variant: `danger`,
                                "aria-label": `Excluir ${t.name}`,
                                onClick: () => p({ kind: `seller`, seller: t }),
                                title: `Excluir ${t.name}`,
                                className: `aa-icon-btn`,
                                children: (0, Z.jsx)(aaIcon, { name: `trash`, size: 16 }),
                              }),
                          ],
                        }),
                        M &&
                          !i &&
                          (0, Z.jsx)(O0, {
                            seller: t,
                            access: D.access?.sellers[t.id],
                            busy: y,
                            onGen: () => void P(t),
                            onAsk: h,
                            onReactivate: () => {
                              r({
                                t: `setSellerActive`,
                                sellerId: t.id,
                                active: !0,
                              });
                            },
                          }),
                      ],
                    },
                    t.id,
                  );
                }),
              }),
          (0, Z.jsx)(e, {
            onClick: () => {
              (s(``), a(!0));
            },
            title: `Adicionar vendedor`,
            "aria-label": `Adicionar vendedor`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(aaIcon, { name: `plus`, size: 16 }),
          }),
        ],
      }),
      (0, Z.jsx)(M0, {
        reasons: D.deactReasons ?? d,
        onSave: (e) => r({ t: `setDeactReasons`, reasons: e }),
      }),
      (0, Z.jsxs)(`section`, {
        "aria-label": `Computadores`,
        className: `space-y-2`,
        children: [
          (0, Z.jsxs)(`h2`, {
            className: `text-base font-semibold`,
            children: [`PCs: `, k.length, ` de `, 4],
          }),
          (0, Z.jsx)(`ul`, {
            className: `space-y-1`,
            children: k.map(([t, r]) => {
              let i = D.sellers.find((e) => e.id === r.sellerId) ?? null;
              return (0, Z.jsxs)(
                `li`,
                {
                  className: `flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white p-2 text-sm`,
                  children: [
                    (0, Z.jsx)(rt, { color: i?.color ?? null }),
                    (0, Z.jsxs)(`span`, {
                      className: `flex-1`,
                      children: [
                        r.role === `gerente` ? `Gerente` : b0(t, n.pcNames),
                        i ? ` · ${i.name}` : ``,
                      ],
                    }),
                    (0, Z.jsx)(lt, { children: j(t, i?.absent ?? !1) }),
                    r.role !== `gerente` &&
                      (0, Z.jsx)(e, {
                        variant: `danger`,
                        "aria-label": `Remover PC ${b0(t, n.pcNames)}`,
                        onClick: () => p({ kind: `pc`, pcId: t, seller: i }),
                        title: `Remover PC ${b0(t, n.pcNames)}`,
                        className: `aa-icon-btn`,
                        children: (0, Z.jsx)(aaIcon, { name: `trash`, size: 16 }),
                      }),
                  ],
                },
                t,
              );
            }),
          }),
          !n.setor &&
            n.waiting.length > 0 &&
            (0, Z.jsx)(aaPedidosEntrada, {
              waiting: n.waiting,
              state: D,
              full: A,
              onAdmit: (e, t) => r({ t: `admitPc`, pcId: e, sellerId: t }),
              onDecline: (e) => r({ t: `declinePc`, pcId: e }),
            }),
          n.setor &&
            A &&
            n.waiting.length > 0 &&
            (0, Z.jsxs)(`div`, {
              role: `status`,
              className: `rounded-md border border-amber-300 bg-amber-100 p-2 text-sm text-amber-900`,
              children: [
                (0, Z.jsx)(`p`, {
                  className: `font-medium`,
                  children: `Grupo completo: estes computadores estão esperando uma vaga.`,
                }),
                (0, Z.jsx)(`ul`, {
                  className: `list-disc pl-5`,
                  children: n.waiting.map((e) =>
                    (0, Z.jsxs)(
                      `li`,
                      {
                        children: [e.name, ` (WhatsApp …`, xe(e.waNumber), `)`],
                      },
                      e.pcId,
                    ),
                  ),
                }),
                (0, Z.jsx)(`p`, {
                  children: `Remova um PC para liberar a vaga.`,
                }),
              ],
            }),
        ],
      }),
      i &&
        (0, Z.jsx)(A0, {
          seller: null,
          state: D,
          names: n.pcNames,
          isManager: !1,
          canCode: !1,
          onClose: () => a(!1),
          onSave: async (e) => {
            // Mesmo addSeller de antes, agora junto com os dados do cadastro (como no Editar).
            let t = re(),
              n = [
                { t: `addSeller`, id: t, name: e.name },
                {
                  t: `editSeller`,
                  sellerId: t,
                  name: e.name,
                  phone: e.phone,
                  joinedAt: e.joinedAt,
                },
                {
                  t: `updateSeller`,
                  id: t,
                  patch: {
                    color: e.color,
                    perms: e.perms,
                    visibility: e.visibility,
                  },
                },
              ];
            (e.pcId && n.push({ t: `linkPc`, sellerId: t, pcId: e.pcId }),
              (await r({ t: `batch`, ops: n })) && a(!1));
          },
        }),
      c &&
        (0, Z.jsx)(A0, {
          seller: c,
          state: D,
          names: n.pcNames,
          isManager: !!O && c.pcId === O,
          canCode: !!M && !(O && c.pcId === O) && !c.deactivation,
          onClose: () => l(null),
          onSave: async (e) => {
            let t = [
              {
                t: `editSeller`,
                sellerId: c.id,
                name: e.name,
                phone: e.phone,
                joinedAt: e.joinedAt,
              },
              {
                t: `updateSeller`,
                id: c.id,
                patch: {
                  color: e.color,
                  ...(e.perms
                    ? { perms: e.perms, visibility: e.visibility }
                    : {}),
                },
              },
            ];
            e.pcId !== void 0 &&
              t.push({ t: `linkPc`, sellerId: c.id, pcId: e.pcId });
            let n = e.name.trim() || c.name,
              i = e.newCode && M ? await N(n) : null;
            i && t.push({ t: `genSellerCode`, sellerId: c.id, hash: i.hash });
            let a = await r({ t: `batch`, ops: t });
            (a && l(null), a && i && v({ name: n, code: i.code }));
          },
        }),
      m &&
        (0, Z.jsxs)(ht, {
          title: `Novo código para ${m.seller.name}`,
          onClose: () => h(null),
          children: [
            (0, Z.jsx)(`p`, {
              className: `text-sm`,
              children: m.reactivates
                ? `Gerar um código novo reativa ${m.seller.name}. O código anterior para de valer.`
                : `O código anterior para de valer. O computador que já está conectado continua; em outro computador, só entra com o código novo.`,
            }),
            (0, Z.jsxs)(`div`, {
              className: `mt-3 flex gap-2`,
              children: [
                (0, Z.jsx)(e, {
                  disabled: y,
                  onClick: async () => {
                    let e = m;
                    (h(null), await P(e.seller));
                  },
                  children: `Gerar novo código`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => h(null),
                  children: `Cancelar`,
                }),
              ],
            }),
          ],
        }),
      C &&
        (0, Z.jsx)(j0, {
          seller: C.seller,
          kind: C.kind,
          state: D,
          onClose: () => w(null),
          onConfirm: async (e) => {
            (await r(e)) && w(null);
          },
        }),
      T &&
        (0, Z.jsxs)(ht, {
          title: `Reativar ${T.seller.name}`,
          onClose: () => E(null),
          children: [
            (0, Z.jsx)(`p`, {
              className: `text-sm`,
              children:
                T.n === 1
                  ? `Devolver a 1 conversa que foi distribuída?`
                  : `Devolver as ${T.n} conversas que foram distribuídas?`,
            }),
            (0, Z.jsxs)(`div`, {
              className: `mt-3 flex flex-wrap gap-2`,
              children: [
                (0, Z.jsx)(e, {
                  disabled: y,
                  onClick: () => void F(T.seller, !0),
                  children: `Reativar e devolver`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  disabled: y,
                  onClick: () => void F(T.seller, !1),
                  children: `Reativar sem devolver`,
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => E(null),
                  children: `Cancelar`,
                }),
              ],
            }),
          ],
        }),
      _ &&
        (0, Z.jsx)(ht, {
          title: `Código de acesso`,
          onClose: () => v(null),
          children: (0, Z.jsxs)(`div`, {
            className: `space-y-2`,
            children: [
              (0, Z.jsx)(hn, {
                label: `Código de ${_.name}`,
                code: _.code,
                copyLabel: `Copiar código`,
              }),
              _.note &&
                (0, Z.jsx)(`p`, { className: `text-sm`, children: _.note }),
              (0, Z.jsx)(`p`, {
                className: `rounded-md border border-amber-300 bg-amber-100 p-2 text-sm font-medium text-amber-900`,
                children: `Guarde este código. Ele aparece só agora.`,
              }),
              (0, Z.jsx)(`p`, {
                className: `text-sm text-gray-600`,
                children: `No computador do vendedor: instalar o AtendeAI, escolher "Entrar com código", digitar este código e escolher a pasta do setor.`,
              }),
            ],
          }),
        }),
      f &&
        (0, Z.jsx)(k0, {
          target: f,
          state: D,
          onClose: () => p(null),
          onConfirm: async (e) => {
            let t = f;
            (await r(
              t.kind === `pc` && !t.seller
                ? { t: `removePc`, pcId: t.pcId, destino: null }
                : { t: `deleteSeller`, sellerId: t.seller.id, destino: e },
            )) && p(null);
          },
        }),
    ],
  });
}
function O0({
  seller: t,
  access: n,
  busy: r,
  onGen: i,
  onAsk: a,
  onReactivate: o,
}) {
  let s = t.name;
  if (t.deactivation) {
    let e =
      t.deactivation.kind === `def` || (n && !n.active)
        ? `cancelado`
        : n
          ? `ativo (bloqueado enquanto desativado)`
          : `nenhum`;
    return (0, Z.jsxs)(`p`, {
      className: `mt-2 border-t border-gray-100 pt-2 text-xs text-gray-600`,
      children: [`Código de acesso: `, e],
    });
  }
  return (0, Z.jsxs)(`div`, {
    className: `mt-2 flex flex-wrap items-center gap-1 border-t border-gray-100 pt-2`,
    children: [
      (0, Z.jsxs)(`span`, {
        className: `flex-1 text-xs text-gray-600`,
        children: [
          `Código de acesso: `,
          n ? (n.active ? `ativo` : `desativado`) : `nenhum`,
        ],
      }),
      !n &&
        (0, Z.jsx)(e, {
          variant: `ghost`,
          disabled: r,
          "aria-label": `Gerar código ${s}`,
          onClick: i,
          children: `Gerar código`,
        }),
      n?.active &&
        (0, Z.jsx)(e, {
          variant: `ghost`,
          disabled: r,
          "aria-label": `Novo código ${s}`,
          onClick: () => a({ kind: `novo`, seller: t, reactivates: !1 }),
          children: `Novo código`,
        }),
      n &&
        !n.active &&
        (0, Z.jsxs)(Z.Fragment, {
          children: [
            (0, Z.jsx)(e, {
              variant: `ghost`,
              disabled: r,
              "aria-label": `Reativar ${s}`,
              onClick: o,
              children: `Reativar`,
            }),
            (0, Z.jsx)(e, {
              variant: `ghost`,
              disabled: r,
              "aria-label": `Gerar código novo e reativar ${s}`,
              onClick: () => a({ kind: `novo`, seller: t, reactivates: !0 }),
              children: `Código novo (reativa)`,
            }),
          ],
        }),
    ],
  });
}
function k0({ target: t, state: n, onClose: r, onConfirm: i }) {
  let [a, o] = (0, X.useState)(``),
    s = t.seller,
    c = s ? fe(n, s.id) : 0,
    l = n.sellers.filter((e) => e.id !== s?.id && !e.deactivation),
    u =
      t.kind === `pc`
        ? `Remover este computador do grupo`
        : `Excluir ${s.name}`;
  return (0, Z.jsxs)(ht, {
    title: u,
    onClose: r,
    children: [
      s
        ? (0, Z.jsxs)(`fieldset`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsxs)(`legend`, {
                className: `mb-1 text-sm font-medium`,
                children: [
                  `Para onde `,
                  c === 1 ? `vai o 1 lead aberto` : `vão os ${c} leads abertos`,
                  `?`,
                ],
              }),
              (0, Z.jsxs)(`label`, {
                className: `flex items-center gap-2 text-sm`,
                children: [
                  (0, Z.jsx)(`input`, {
                    type: `radio`,
                    name: `aa-dest`,
                    checked: a === ``,
                    onChange: () => o(``),
                  }),
                  ` Fila sem dono`,
                ],
              }),
              l.map((e) =>
                (0, Z.jsxs)(
                  `label`,
                  {
                    className: `flex items-center gap-2 text-sm`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        type: `radio`,
                        name: `aa-dest`,
                        checked: a === e.id,
                        onChange: () => o(e.id),
                      }),
                      ` `,
                      e.name,
                    ],
                  },
                  e.id,
                ),
              ),
            ],
          })
        : (0, Z.jsx)(`p`, {
            className: `text-sm`,
            children: `Este computador não tem vendedor. A vaga será liberada.`,
          }),
      (0, Z.jsxs)(`div`, {
        className: `mt-3 flex gap-2`,
        children: [
          (0, Z.jsx)(e, {
            variant: `danger`,
            onClick: () => i(a || null),
            children: `Confirmar`,
          }),
          (0, Z.jsx)(e, { variant: `ghost`, onClick: r, children: `Cancelar` }),
        ],
      }),
    ],
  });
}
// 1.1.0 (item 15): janela pequena (cerca de 520px), centralizada, com fundo escurecido e rodapé fixo.
function aaJanela({ title: e, onClose: t, footer: n, children: r }) {
  return (
    (0, X.useEffect)(() => {
      let e = (e) => {
        e.key === `Escape` && t();
      };
      return (
        document.addEventListener(`keydown`, e),
        () => document.removeEventListener(`keydown`, e)
      );
    }, [t]),
    (0, Z.jsx)(`div`, {
      role: `dialog`,
      "aria-modal": `true`,
      "aria-label": e,
      className: `aa-janela-fundo`,
      onClick: t,
      children: (0, Z.jsxs)(`div`, {
        className: `aa-janela`,
        onClick: (e) => e.stopPropagation(),
        children: [
          (0, Z.jsxs)(`div`, {
            className: `aa-janela-topo`,
            children: [
              (0, Z.jsx)(`h2`, {
                className: `text-base font-semibold`,
                children: e,
              }),
              (0, Z.jsx)(`button`, {
                type: `button`,
                "aria-label": `Fechar`,
                title: `Fechar`,
                onClick: t,
                className: `rounded-md p-1 hover:bg-gray-100`,
                children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
              }),
            ],
          }),
          (0, Z.jsx)(`div`, { className: `aa-janela-corpo`, children: r }),
          n &&
            (0, Z.jsx)(`div`, { className: `aa-janela-rodape`, children: n }),
        ],
      }),
    })
  );
}
function A0({
  seller: t,
  state: n,
  names: r,
  isManager: i,
  canCode: a,
  onClose: o,
  onSave: s,
}) {
  // 1.1.0 (item 15): sem vendedor = janela "Adicionar vendedor", com o cadastro completo.
  let aaNovo = !t;
  t = t ?? {
    name: ``,
    color: aaCorNova(n),
    perms: { ...aaPermsPadrao },
    visibility: `meus_sem_dono`,
    pcId: null,
  };
  let [c, l] = (0, X.useState)(t.name),
    [u, d] = (0, X.useState)(t.phone ?? ``),
    [f, p] = (0, X.useState)(t.joinedAt ?? ``),
    [m, h] = (0, X.useState)(!1),
    [g, _] = (0, X.useState)(t.color),
    [v, y] = (0, X.useState)(t.perms),
    [b, x] = (0, X.useState)(t.visibility),
    [S, C] = (0, X.useState)(t.pcId ?? ``),
    w = Object.entries(n.pcs).filter(
      ([e, n]) =>
        n.approved &&
        n.role !== `gerente` &&
        (!n.sellerId || n.sellerId === t.id),
    );
  let aaSalvar = () =>
    s({
      name: c,
      color: g,
      perms: i ? null : v,
      pcId:
        i || t.deactivation || S === (t.pcId ?? ``) ? void 0 : S || null,
      visibility: b,
      phone: u,
      joinedAt: f,
      newCode: a && m,
    });
  return (0, Z.jsx)(aaJanela, {
    title: aaNovo ? `Adicionar vendedor` : `Editar ${t.name}`,
    onClose: o,
    footer: [
      (0, Z.jsx)(
        e,
        {
          disabled: !c.trim(),
          onClick: aaSalvar,
          title: aaNovo ? `Adicionar` : `Salvar`,
          "aria-label": aaNovo ? `Adicionar` : `Salvar`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
        },
        `ok`,
      ),
      (0, Z.jsx)(
        e,
        {
          variant: `ghost`,
          onClick: o,
          title: `Cancelar`,
          "aria-label": `Cancelar`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
        },
        `cancelar`,
      ),
    ],
    children: (0, Z.jsxs)(`div`, {
      className: `space-y-3`,
      children: [
        (0, Z.jsxs)(`div`, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-seller-name`,
              className: `block text-sm font-medium`,
              children: `Nome`,
            }),
            (0, Z.jsx)(`input`, {
              id: `aa-seller-name`,
              autoFocus: aaNovo,
              className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
              value: c,
              onChange: (e) => l(e.target.value),
            }),
          ],
        }),
        (0, Z.jsxs)(`div`, {
          className: `grid grid-cols-2 gap-2`,
          children: [
            (0, Z.jsxs)(`div`, {
              children: [
                (0, Z.jsx)(`label`, {
                  htmlFor: `aa-seller-phone`,
                  className: `block text-sm font-medium`,
                  children: `WhatsApp`,
                }),
                (0, Z.jsx)(`input`, {
                  id: `aa-seller-phone`,
                  inputMode: `tel`,
                  placeholder: `31 99999-9999`,
                  className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
                  value: u,
                  onChange: (e) => d(e.target.value),
                }),
              ],
            }),
            (0, Z.jsxs)(`div`, {
              children: [
                (0, Z.jsx)(`label`, {
                  htmlFor: `aa-seller-joined`,
                  className: `block text-sm font-medium`,
                  children: `Data de entrada`,
                }),
                (0, Z.jsx)(`input`, {
                  id: `aa-seller-joined`,
                  type: `date`,
                  className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
                  value: f,
                  onChange: (e) => p(e.target.value),
                }),
              ],
            }),
          ],
        }),
        !aaNovo &&
          (0, Z.jsx)(`p`, {
          className: `text-xs text-gray-600`,
          children: `Trocou a pessoa no mesmo computador? Mude os dados aqui: o computador, os leads e o código continuam.`,
        }),
        a &&
          (0, Z.jsxs)(`label`, {
            className: `flex items-center gap-2 text-sm`,
            children: [
              (0, Z.jsx)(`input`, {
                type: `checkbox`,
                checked: m,
                onChange: (e) => h(e.target.checked),
              }),
              ` Gerar código novo junto`,
            ],
          }),
        (0, Z.jsxs)(`div`, {
          className: `flex items-center gap-2`,
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-seller-color`,
              className: `text-sm font-medium`,
              children: `Cor`,
            }),
            (0, Z.jsx)(`input`, {
              id: `aa-seller-color`,
              type: `color`,
              value: g,
              onChange: (e) => _(e.target.value),
            }),
          ],
        }),
        !i &&
          !t.deactivation &&
          (0, Z.jsxs)(`div`, {
            children: [
              (0, Z.jsx)(`label`, {
                htmlFor: `aa-seller-pc`,
                className: `block text-sm font-medium`,
                children: `Computador`,
              }),
              (0, Z.jsxs)(`select`, {
                id: `aa-seller-pc`,
                className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
                value: S,
                onChange: (e) => C(e.target.value),
                children: [
                  (0, Z.jsx)(`option`, { value: ``, children: `Nenhum` }),
                  w.map(([e]) =>
                    (0, Z.jsx)(`option`, { value: e, children: b0(e, r) }, e),
                  ),
                ],
              }),
            ],
          }),
        !i &&
          (0, Z.jsxs)(`div`, {
            children: [
              (0, Z.jsx)(`label`, {
                htmlFor: `aa-seller-vis`,
                className: `block text-sm font-medium`,
                children: `O que vê`,
              }),
              (0, Z.jsx)(`select`, {
                id: `aa-seller-vis`,
                className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
                value: b,
                onChange: (e) => x(e.target.value),
                children: x0.map(([e, t]) =>
                  (0, Z.jsx)(`option`, { value: e, children: t }, e),
                ),
              }),
            ],
          }),
        !i &&
          (0, Z.jsxs)(`fieldset`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsx)(`legend`, {
                className: `text-sm font-medium`,
                children: `O que este vendedor pode fazer`,
              }),
              (0, Z.jsx)(`div`, {
                className: `aa-grid-2`,
                children: [
                  // 1.2.0: "Transferir" e "Distribuir" viraram uma permissão só, com alcance.
                  (0, Z.jsxs)(
                    `div`,
                    {
                      className: `flex flex-wrap items-center gap-2 text-sm`,
                      children: [
                        (0, Z.jsxs)(`label`, {
                          className: `flex items-center gap-2`,
                          children: [
                            (0, Z.jsx)(`input`, {
                              type: `checkbox`,
                              role: `switch`,
                              checked: !!v.transferir,
                              onChange: (t) =>
                                y({
                                  ...v,
                                  transferir: t.target.checked,
                                  distribuir: t.target.checked ? !!v.distribuir : !1,
                                }),
                            }),
                            ` Trocar o vendedor do contato`,
                          ],
                        }),
                        v.transferir &&
                          (0, Z.jsxs)(`select`, {
                            "aria-label": `Alcance da troca de vendedor`,
                            className: `rounded-md border border-gray-300 p-1 text-xs`,
                            value: v.distribuir ? `todos` : `meus`,
                            onChange: (t) => y({ ...v, distribuir: t.target.value === `todos` }),
                            children: [
                              (0, Z.jsx)(`option`, { value: `meus`, children: `só os meus` }),
                              (0, Z.jsx)(`option`, { value: `todos`, children: `qualquer contato` }),
                            ],
                          }),
                      ],
                    },
                    `aa-trocar`,
                  ),
                  (0, Z.jsxs)(
                    `label`,
                    {
                      className: `flex items-center gap-2 text-sm`,
                      title: `Aprova pendências e cuida do funil, dos kits e dos vendedores. Bot, liberação de computadores e licença continuam só no PC do gerente.`,
                      children: [
                        (0, Z.jsx)(`input`, {
                          type: `checkbox`,
                          role: `switch`,
                          checked: v.supervisor === !0,
                          onChange: (t) => y({ ...v, supervisor: t.target.checked }),
                        }),
                        ` Supervisor (ajuda o gerente no dia a dia)`,
                      ],
                    },
                    `aa-supervisor`,
                  ),
                ].concat(Object.keys(ge)
                .filter((e) => e !== `etiquetas` && e !== `transferir` && e !== `distribuir`)
                .map((e) =>
                  (0, Z.jsxs)(
                    `label`,
                    {
                      className: `flex items-center gap-2 text-sm`,
                      children: [
                        (0, Z.jsx)(`input`, {
                          type: `checkbox`,
                          role: `switch`,
                          checked: v[e],
                          onChange: (t) => y({ ...v, [e]: t.target.checked }),
                        }),
                        ` `,
                        ge[e],
                      ],
                    },
                    e,
                  ),
                )),
              }),
            ],
          }),
      ],
    }),
  });
}
function j0({ seller: t, kind: n, state: r, onClose: i, onConfirm: a }) {
  let o = (e) => e.filter((e) => e.kind === n),
    s = o(r.deactReasons ?? []),
    c = s.length ? s : o(d),
    l = r.sellers.filter((e) => e.id !== t.id && !e.deactivation),
    [u, f] = (0, X.useState)(c[0].name),
    [p, m] = (0, X.useState)(``),
    [h, g] = (0, X.useState)(``),
    [_, v] = (0, X.useState)(`dist`),
    [y, b] = (0, X.useState)(l.map((e) => e.id)),
    [x, S] = (0, X.useState)(!0),
    [C, w] = (0, X.useState)(``),
    T = n === `def`,
    E = T ? `Desligar` : `Afastar`,
    D = fe(r, t.id),
    O = t.name;
  function k() {
    _ === `dist` && D > 0 && !y.length
      ? w(`Marque pelo menos um vendedor para receber as conversas.`)
      : a({
          t: `deactivateSeller`,
          sellerId: t.id,
          reason: u,
          kind: n,
          returnAt: T ? null : p || null,
          note: h,
          conversations: _,
          targets:
            _ === `dist` ? l.map((e) => e.id).filter((e) => y.includes(e)) : [],
          giveBack: !T && _ === `dist` && x,
        });
  }
  return (0, Z.jsx)(ht, {
    title: `${E} ${O}`,
    onClose: i,
    children: (0, Z.jsxs)(`div`, {
      className: `space-y-3`,
      children: [
        (0, Z.jsxs)(`div`, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-deact-reason`,
              className: `block text-sm font-medium`,
              children: `Motivo`,
            }),
            (0, Z.jsx)(`select`, {
              id: `aa-deact-reason`,
              className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
              value: u,
              onChange: (e) => f(e.target.value),
              children: c.map((e) =>
                (0, Z.jsx)(
                  `option`,
                  {
                    value: e.name,
                    children: `${e.name} (${e.kind === `def` ? `definitivo` : `temporário`})`,
                  },
                  e.name,
                ),
              ),
            }),
          ],
        }),
        !T &&
          (0, Z.jsxs)(`div`, {
            children: [
              (0, Z.jsx)(`label`, {
                htmlFor: `aa-deact-return`,
                className: `block text-sm font-medium`,
                children: `Retorno previsto`,
              }),
              (0, Z.jsx)(`input`, {
                id: `aa-deact-return`,
                type: `date`,
                className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
                value: p,
                onChange: (e) => m(e.target.value),
              }),
              (0, Z.jsx)(`p`, {
                className: `text-xs text-gray-600`,
                children: `Só para lembrar você: no dia, aparece um aviso no sino.`,
              }),
            ],
          }),
        (0, Z.jsxs)(`div`, {
          children: [
            (0, Z.jsx)(`label`, {
              htmlFor: `aa-deact-note`,
              className: `block text-sm font-medium`,
              children: `Observação`,
            }),
            (0, Z.jsx)(`input`, {
              id: `aa-deact-note`,
              placeholder: `Opcional`,
              className: `w-full rounded-md border border-gray-300 p-2 text-sm`,
              value: h,
              onChange: (e) => g(e.target.value),
            }),
          ],
        }),
        (0, Z.jsxs)(`fieldset`, {
          className: `space-y-1`,
          children: [
            (0, Z.jsx)(`legend`, {
              className: `text-sm font-semibold`,
              children: `Conversas em aberto: ${D}`,
            }),
            !T &&
              (0, Z.jsxs)(`label`, {
                className: `flex items-center gap-2 text-sm`,
                children: [
                  (0, Z.jsx)(`input`, {
                    type: `radio`,
                    name: `aa-deact-conv`,
                    checked: _ === `keep`,
                    onChange: () => v(`keep`),
                  }),
                  `Manter com ${O} (ficam paradas até a volta)`,
                ],
              }),
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2 text-sm`,
              children: [
                (0, Z.jsx)(`input`, {
                  type: `radio`,
                  name: `aa-deact-conv`,
                  checked: _ === `dist`,
                  onChange: () => v(`dist`),
                }),
                `Distribuir para os vendedores`,
              ],
            }),
            _ === `dist` &&
              (0, Z.jsxs)(`div`, {
                className: `space-y-1 pl-6`,
                children: [
                  l.length
                    ? l.map((e) =>
                        (0, Z.jsxs)(
                          `label`,
                          {
                            className: `flex items-center gap-2 text-sm`,
                            children: [
                              (0, Z.jsx)(`input`, {
                                type: `checkbox`,
                                checked: y.includes(e.id),
                                onChange: (t) =>
                                  b(
                                    t.target.checked
                                      ? [...y, e.id]
                                      : y.filter((t) => t !== e.id),
                                  ),
                              }),
                              e.name,
                            ],
                          },
                          e.id,
                        ),
                      )
                    : (0, Z.jsx)(`p`, {
                        className: `text-xs text-gray-600`,
                        children: `Não há outros vendedores ativos.`,
                      }),
                  (0, Z.jsx)(`p`, {
                    className: `text-xs text-gray-600`,
                    children: `As conversas são repartidas em rodízio entre os marcados.`,
                  }),
                  (0, Z.jsxs)(`label`, {
                    className: `flex items-center gap-2 text-sm`,
                    children: [
                      (0, Z.jsx)(`input`, {
                        type: `checkbox`,
                        disabled: T,
                        checked: !T && x,
                        onChange: (e) => S(e.target.checked),
                      }),
                      `Devolver para ${O} quando for reativado(a)`,
                    ],
                  }),
                ],
              }),
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2 text-sm`,
              children: [
                (0, Z.jsx)(`input`, {
                  type: `radio`,
                  name: `aa-deact-conv`,
                  checked: _ === `none`,
                  onChange: () => v(`none`),
                }),
                `Sem vendedor`,
              ],
            }),
            _ === `none` &&
              (0, Z.jsx)(`p`, {
                className: `pl-6 text-xs text-gray-600`,
                children: `Voltam para a fila sem dono.`,
              }),
          ],
        }),
        (0, Z.jsx)(`p`, {
          className: `text-xs text-gray-600`,
          children: T
            ? `Definitivo: cancela o código de acesso e tira o computador da equipe (libera a vaga). O vendedor e os leads ficam no histórico.`
            : `Temporário: o computador continua na equipe, mas fica bloqueado (não recebe contatos). O código continua valendo.`,
        }),
        C &&
          (0, Z.jsx)(`p`, {
            role: `alert`,
            className: `text-sm text-red-700`,
            children: C,
          }),
        (0, Z.jsxs)(`div`, {
          className: `flex gap-2`,
          children: [
            (0, Z.jsx)(e, { variant: `danger`, onClick: k, children: E }),
            (0, Z.jsx)(e, {
              variant: `ghost`,
              onClick: i,
              children: `Cancelar`,
            }),
          ],
        }),
      ],
    }),
  });
}
function M0({ reasons: t, onSave: n }) {
  let [r, i] = (0, X.useState)(() => t.map((e, t) => ({ ...e, k: t }))),
    [a, o] = (0, X.useState)(``),
    s = (e, t) => i(r.map((n) => (n.k === e ? { ...n, ...t } : n)));
  async function c() {
    let e = r
      .map((e) => ({ name: e.name.trim(), kind: e.kind }))
      .filter((e) => e.name);
    e.length
      ? (o(``), (await n(e)) && o(`Salvo.`))
      : o(`Mantenha pelo menos um motivo.`);
  }
  return (0, Z.jsxs)(`section`, {
    "aria-label": `Motivos de desativação`,
    className: `space-y-2`,
    children: [
      (0, Z.jsx)(`h2`, {
        className: `text-base font-semibold`,
        children: `Motivos de desativação`,
      }),
      (0, Z.jsx)(`p`, {
        className: `text-xs text-gray-600`,
        children: `Temporário: pode informar a data prevista de retorno. Definitivo: cancela o código de acesso e libera a vaga do computador.`,
      }),
      (0, Z.jsx)(`ul`, {
        className: `space-y-1`,
        children: r.map((t, n) =>
          (0, Z.jsxs)(
            `li`,
            {
              className: `flex items-center gap-2`,
              children: [
                (0, Z.jsx)(`input`, {
                  "aria-label": `Nome do motivo ${n + 1}`,
                  className: `flex-1 rounded-md border border-gray-300 p-2 text-sm`,
                  value: t.name,
                  placeholder: `Motivo`,
                  onChange: (e) => s(t.k, { name: e.target.value }),
                }),
                (0, Z.jsxs)(`select`, {
                  "aria-label": `Tipo do motivo ${n + 1}`,
                  className: `rounded-md border border-gray-300 p-2 text-sm`,
                  value: t.kind,
                  onChange: (e) =>
                    s(t.k, { kind: e.target.value === `def` ? `def` : `temp` }),
                  children: [
                    (0, Z.jsx)(`option`, {
                      value: `temp`,
                      children: `Temporário`,
                    }),
                    (0, Z.jsx)(`option`, {
                      value: `def`,
                      children: `Definitivo`,
                    }),
                  ],
                }),
                (0, Z.jsx)(e, {
                  variant: `ghost`,
                  "aria-label": `Excluir motivo ${n + 1}`,
                  onClick: () => i(r.filter((e) => e.k !== t.k)),
                  children: `−`,
                }),
              ],
            },
            t.k,
          ),
        ),
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap items-center gap-2`,
        children: [
          (0, Z.jsx)(e, {
            variant: `ghost`,
            onClick: () =>
              i([
                ...r,
                {
                  name: ``,
                  kind: `temp`,
                  k: Math.max(-1, ...r.map((e) => e.k)) + 1,
                },
              ]),
            title: `Adicionar motivo`,
            "aria-label": `Adicionar motivo`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
          }),
          (0, Z.jsx)(e, {
            onClick: () => void c(),
            title: `Salvar motivos`,
            "aria-label": `Salvar motivos`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
          }),
          a &&
            (0, Z.jsx)(`span`, {
              role: `status`,
              className: `text-sm`,
              children: a,
            }),
        ],
      }),
    ],
  });
}
var N0 = [
  `inicio`,
  `licenca`,
  `fluxos`,
  `funil`,
  `dashboard`,
  `vendedores`,
  `distribuicao`,
  `config`,
  `backup`,
  `followup`,
  `atendimento`,
  `pendencias`,
  `kits`,
  `bot`,
  `respostas`,
  `ia`,
  `ideias`,
  `kanban`,
];
function P0(e) {
  let t = e.replace(/^#\/?/, ``);
  // 1.1.0: Fluxos agora fica dentro da página Bot; o link antigo #fluxos continua valendo.
  return t === `fluxos` ? `bot` : N0.includes(t) ? t : `inicio`;
}
// 1.2.0: páginas do gerente que o Supervisor também usa (as alterações vão para o PC do gerente aplicar).
var aaPaginasSupervisor = [`funil`, `vendedores`, `kits`];
function F0({ children: e }) {
  let [t, n] = (0, X.useState)(void 0);
  return (
    (0, X.useEffect)(() => {
      chrome.storage.local
        .get([`role`, `aaSupervisor`])
        .then((e) =>
          n(
            e.role === `vendedor` &&
              e.aaSupervisor === !0 &&
              aaPaginasSupervisor.includes(P0(location.hash))
              ? `gerente`
              : (e.role ?? null),
          ),
        );
    }, []),
    t === void 0
      ? null
      : t === `gerente`
        ? (0, Z.jsx)(Z.Fragment, { children: e })
        : (0, Z.jsx)(`main`, {
            role: `alert`,
            className: `p-6 text-center text-sm text-gray-600`,
            children: `Esta página é só para o gerente.`,
          })
  );
}
var I0 = {
    gerente: [
      [`inicio`, `Início`, `home`],
      [`kanban`, `Kanban`, `board`],
      [`dashboard`, `Dashboard`, `chart`],
      [`atendimento`, `Atendimento`, `clock`],
      [`pendencias`, `Pendências`, `check`],
      [`distribuicao`, `Distribuição`, `shuffle`],
    ],
    vendedor: [
      [`kanban`, `Kanban`, `board`],
      [`dashboard`, `Dashboard`, `chart`],
      [`atendimento`, `Atendimento`, `clock`],
      [`pendencias`, `Pendências`, `check`],
    ],
    supervisor: [
      [`kanban`, `Kanban`, `board`],
      [`dashboard`, `Dashboard`, `chart`],
      [`atendimento`, `Atendimento`, `clock`],
      [`pendencias`, `Pendências`, `check`],
    ],
  },
  L0 = {
    gerente: [
      [`config`, `Geral`, `sliders`],
      [`vendedores`, `Vendedores`, `users`],
      [`bot`, `Bot`, `bot`],
      [`respostas`, `Respostas rápidas`, `bolt`],
      [`ideias`, `Ideias`, `bulb`],
      [`followup`, `Follow-up`, `repeat`],
      [`kits`, `Kits de documentos`, `list`],
      [`ia`, `IA`, `bulb`],
      [`funil`, `Funil`, `funnel`],
      [`backup`, `Backup`, `archive`],
      [`licenca`, `Licença`, `key`],
    ],
    vendedor: [
      [`config`, `Geral`, `sliders`],
      [`ideias`, `Ideias`, `bulb`],
      [`followup`, `Follow-up`, `repeat`],
      [`backup`, `Backup`, `archive`],
      [`licenca`, `Licença`, `key`],
    ],
    // 1.2.0: Supervisor = vendedor que também cuida do dia a dia do gerente.
    supervisor: [
      [`config`, `Geral`, `sliders`],
      [`vendedores`, `Vendedores`, `users`],
      [`ideias`, `Ideias`, `bulb`],
      [`followup`, `Follow-up`, `repeat`],
      [`kits`, `Kits de documentos`, `list`],
      [`funil`, `Funil`, `funnel`],
      [`backup`, `Backup`, `archive`],
      [`licenca`, `Licença`, `key`],
    ],
  },
  R0 = (e) => L0.gerente.some(([t]) => t === e),
  z0 = `atendeai:menuRecolhido`;
function B0() {
  try {
    return localStorage.getItem(z0) === `1`;
  } catch {
    return !1;
  }
}
function V0(e) {
  try {
    localStorage.setItem(z0, e ? `1` : `0`);
  } catch {}
}
function H0({ page: e }) {
  let [t, n] = (0, X.useState)(void 0),
    [r, i] = (0, X.useState)(B0),
    [a, o] = (0, X.useState)(null),
    [s, c] = (0, X.useState)(() => R0(e));
  (0, X.useEffect)(() => {
    R0(e) && c(!0);
  }, [e]);
  if (
    ((0, X.useEffect)(() => {
      chrome.storage.local
        .get([`role`, `aaSupervisor`])
        .then((e) =>
          n(e.role === `vendedor` && e.aaSupervisor === !0 ? `supervisor` : (e.role ?? null)),
        );
    }, []),
    t === void 0)
  )
    return null;
  let u = t === `gerente` || t === `vendedor` || t === `supervisor` ? t : null,
    d = u ? I0[u] : I0.gerente.slice(0, 1),
    f = () => {
      let e = !r;
      (i(e), V0(e));
    },
    p = `flex items-center gap-3 rounded-md px-2 py-2 ${r ? `justify-center` : ``}`,
    m = (t, n, i) =>
      (0, Z.jsxs)(`a`, {
        href: `#${t}`,
        "aria-current": t === e ? `page` : void 0,
        title: n,
        className: `${p} ${t === e ? `bg-white font-semibold text-primary` : `hover:bg-white/20`}`,
        children: [
          (0, Z.jsx)(N, { name: i }),
          (0, Z.jsx)(`span`, {
            className: r ? `sr-only` : `truncate`,
            children: n,
          }),
        ],
      });
  return (0, Z.jsxs)(`nav`, {
    "aria-label": `Menu`,
    className: `sticky top-0 flex h-screen shrink-0 flex-col bg-primary py-3 text-sm text-white ${r ? `w-14` : `w-52`}`,
    children: [
      (0, Z.jsxs)(`div`, {
        className: `mb-3 flex items-center px-3 ${r ? `justify-center` : `justify-between`}`,
        children: [
          !r &&
            (0, Z.jsx)(`strong`, {
              className: `text-base`,
              children: `AtendeAI`,
            }),
          (0, Z.jsx)(`button`, {
            type: `button`,
            onClick: f,
            "aria-label": r ? `Expandir menu` : `Recolher menu`,
            title: r ? `Expandir menu` : `Recolher menu`,
            className: `rounded-md p-1 hover:bg-white/20`,
            children: (0, Z.jsx)(N, {
              name: r ? `chevronRight` : `chevronLeft`,
            }),
          }),
        ],
      }),
      (0, Z.jsxs)(`ul`, {
        className: `flex flex-1 flex-col gap-1 overflow-y-auto px-2`,
        children: [
          d.map(([e, t, n]) =>
            (0, Z.jsx)(
              `li`,
              {
                children: m(e, t, n),
              },
              e,
            ),
          ),
          u &&
            (0, Z.jsxs)(`li`, {
              children: [
                (0, Z.jsxs)(`button`, {
                  type: `button`,
                  title: `Configurações`,
                  "aria-expanded": s,
                  onClick: () => c(!s),
                  className: `${p} w-full hover:bg-white/20 ${!s && R0(e) ? `bg-white/20 font-semibold` : ``}`,
                  children: [
                    (0, Z.jsx)(N, { name: `gear` }),
                    (0, Z.jsx)(`span`, {
                      className: r ? `sr-only` : `flex-1 truncate text-left`,
                      children: `Configurações`,
                    }),
                    !r &&
                      (0, Z.jsx)(N, {
                        name: s ? `chevronUp` : `chevronDown`,
                        size: 16,
                      }),
                  ],
                }),
                s &&
                  (0, Z.jsx)(`ul`, {
                    "aria-label": `Configurações`,
                    className: `mt-1 flex flex-col gap-1 ${r ? `pl-1` : `pl-4`}`,
                    children: L0[u].map(([e, t, n]) =>
                      (0, Z.jsx)(`li`, { children: m(e, t, n) }, e),
                    ),
                  }),
              ],
            }),
        ],
      }),
      a &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `mx-2 rounded-md bg-white/20 px-2 py-1 text-xs ${r ? `sr-only` : ``}`,
          children: a,
        }),
    ],
  });
}
function U0({ page: e, children: t }) {
  return (0, Z.jsxs)(`div`, {
    className: `flex min-h-screen`,
    children: [
      (0, Z.jsx)(H0, { page: e }),
      (0, Z.jsx)(`div`, { className: `min-w-0 flex-1`, children: t }),
    ],
  });
}
// 1.1.0 (item 4): Kanban dentro do painel geral. Carrega kanban.html num iframe (mesmo código da
// janela flutuante, sem duplicar o quadro). O background só aceita um quadro conectado por vez:
// se a janela flutuante abrir, o quadro daqui avisa (aa-kanban:replaced) e mostra o botão para voltar.
function aaKanbanPagina() {
  let [t, n] = (0, X.useState)(0),
    [r, i] = (0, X.useState)(!1),
    [a, o] = (0, X.useState)(null),
    s = (0, X.useRef)(null);
  (0, X.useEffect)(() => {
    let e = (e) => {
      e.origin === location.origin &&
        e.source === s.current?.contentWindow &&
        e.data?.t === `aa-kanban:replaced` &&
        i(!0);
    };
    return (
      window.addEventListener(`message`, e),
      () => window.removeEventListener(`message`, e)
    );
  }, []);
  let c = () => {
    o(null);
    let e = () => o(`Não foi possível abrir o Kanban.`);
    ee({ t: `kanban:window` }).then((t) => {
      t?.ok || e();
    }, e);
  };
  return (0, Z.jsxs)(`main`, {
    className: `aa-kanban-pagina`,
    children: [
      (0, Z.jsxs)(`header`, {
        className: `flex items-center gap-3 border-b border-gray-200 bg-white px-3 py-2`,
        children: [
          (0, Z.jsx)(`h1`, {
            className: `flex-1 text-xl font-semibold`,
            children: `Kanban`,
          }),
          a &&
            (0, Z.jsx)(`p`, {
              role: `alert`,
              className: `text-sm text-red-700`,
              children: a,
            }),
          (0, Z.jsxs)(e, {
            variant: `ghost`,
            onClick: c,
            title: `Abrir flutuante`,
            "aria-label": `Abrir flutuante`,
            className: `aa-icon-btn gap-1`,
            children: [
              (0, Z.jsx)(N, { name: `popout`, size: 16 }),
              (0, Z.jsx)(`span`, { children: `Abrir flutuante` }),
            ],
          }),
        ],
      }),
      r
        ? (0, Z.jsxs)(`div`, {
            role: `status`,
            className: `flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-gray-600`,
            children: [
              (0, Z.jsx)(`p`, {
                children: `O Kanban está aberto na janela flutuante.`,
              }),
              (0, Z.jsx)(e, {
                variant: `ghost`,
                onClick: () => {
                  (i(!1), n((e) => e + 1));
                },
                children: `Mostrar o Kanban aqui`,
              }),
            ],
          })
        : (0, Z.jsx)(
            `iframe`,
            {
              ref: s,
              src: `kanban.html`,
              title: `Quadro Kanban`,
              className: `aa-kanban-frame`,
            },
            t,
          ),
    ],
  });
}
// 1.1.0 (item 17): botão padrão (import `e` do shared), com nome próprio para não ser sombreado nas funções abaixo.
var aaBotao = e;
// 1.1.0 (item 17): campo de texto do bot com botões para inserir as variáveis no ponto do cursor.
var aaVariaveisBot = [
  { codigo: `{{nome}}`, nome: `nome do contato` },
  { codigo: `{{primeiro_nome}}`, nome: `primeiro nome` },
  { codigo: `{{saudacao}}`, nome: `saudação (bom dia, boa tarde, boa noite)` },
];
function aaCampoTexto({
  value: e,
  onChange: t,
  rows: n = 3,
  id: r,
  className: i,
  ...o
}) {
  let a = (0, X.useRef)(null),
    s = e ?? ``;
  function c(e) {
    let n = a.current,
      r = n ? (n.selectionStart ?? s.length) : s.length,
      i = n ? (n.selectionEnd ?? r) : r;
    (t(s.slice(0, r) + e + s.slice(i)),
      requestAnimationFrame(() => {
        n && (n.focus(), n.setSelectionRange(r + e.length, r + e.length));
      }));
  }
  return (0, Z.jsxs)(Z.Fragment, {
    children: [
      (0, Z.jsx)(`textarea`, {
        ref: a,
        id: r,
        rows: n,
        className: i ?? v1,
        value: s,
        onChange: (e) => t(e.target.value),
        ...o,
      }),
      (0, Z.jsxs)(`span`, {
        className: `aa-variaveis`,
        children: [
          (0, Z.jsx)(`span`, { className: `text-xs text-gray-600`, children: `Inserir:` }),
          aaVariaveisBot.map((e) =>
            (0, Z.jsx)(
              `button`,
              {
                type: `button`,
                className: `aa-variavel`,
                title: `Inserir ${e.nome}`,
                "aria-label": `Inserir ${e.nome}`,
                onClick: () => c(e.codigo),
                children: e.codigo,
              },
              e.codigo,
            ),
          ),
        ],
      }),
    ],
  });
}
// 1.1.0 (item 17): página Bot. Cartões sanfona com resumo de uma linha quando fechados:
// Geral, Horário do bot, Atendimento humano, Menus e respostas (editor de Fluxos C1) e Testar.
// Tudo grava nas mesmas settings que o motor lê (botEnabled, retornoDias, botHorario, awayMessage,
// botPausaMin); o aviso de "todos ocupados" e os feriados continuam no grupo (pasta de trabalho).
var aaDiaCurto = { 0: `Dom`, 1: `Seg`, 2: `Ter`, 3: `Qua`, 4: `Qui`, 5: `Sex`, 6: `Sáb` };
function aaDiasDoHorario(e) {
  let t = aaHorarioBot({ ...e, botHorario: { ...(e.botHorario ?? {}), modo: `proprio` } });
  return Object.fromEntries(Object.entries(t.dias).map(([e, t]) => [e, t.map((e) => ({ ...e }))]));
}
function aaTextoDias(e) {
  let t = Dn.filter(({ day: t }) => e[t]?.length).map(
    ({ day: t }) =>
      `${aaDiaCurto[t]} ${e[t].map((e) => `${e.open}–${e.close}`).join(`, `)}`,
  );
  return t.length ? t.join(` · `) : `nenhum dia aberto`;
}
function aaResumoHorario(e, t) {
  let n = aaHorarioBot(e);
  if (!n) return `24 horas`;
  let r = n.modo === `proprio` ? `Horário próprio` : `Segue o horário de atendimento`;
  return `${r}${n.feriados ? ` · fecha nos feriados` : ``} · agora ${aaDentroHorarioBot(e, t) ? `aberto` : `fechado`}`;
}
function aaResumoPausa(e) {
  let t = e.botPausaMin;
  return typeof t != `number` || t < 0
    ? `Vendedor escreveu: o bot sai da conversa até o cliente voltar depois de ${e.retornoDias} dias`
    : t === 0
      ? `Vendedor escreveu: o bot só volta manualmente`
      : `Vendedor escreveu: o bot pausa ${t} min`;
}
function aaBotGeral({ s: e, salvar: t, fluxo: n, feriados: r }) {
  let [i, a] = (0, X.useState)(String(e.retornoDias)),
    [o, s] = (0, X.useState)(null),
    c = aaDentroHorarioBot(e, r),
    l = !e.botEnabled
      ? `Bot desligado: nenhum contato recebe resposta automática.`
      : n
        ? c
          ? `Respondendo agora com o fluxo "${n.name}".`
          : `Fluxo "${n.name}" ativo, mas agora está fora do horário do bot: contatos novos recebem só a mensagem de fora do horário.`
        : `Bot ligado, mas sem fluxo ativo: nada é enviado. Ative um fluxo em Menus e respostas.`;
  async function u() {
    let e = Math.floor(Number(i));
    !Number.isFinite(e) || e < 1
      ? s({ kind: `erro`, text: `Informe um número de dias maior que zero.` })
      : (await t({ retornoDias: e }), s({ kind: `ok`, text: `Salvo.` }));
  }
  return (0, Z.jsxs)(Z.Fragment, {
    children: [
      (0, Z.jsxs)(`div`, {
        className: `space-y-2`,
        children: [
          (0, Z.jsxs)(`label`, {
            className: `flex items-center gap-2 text-sm font-medium`,
            children: [
              (0, Z.jsx)(`input`, {
                type: `checkbox`,
                role: `switch`,
                checked: !!e.botEnabled,
                onChange: (e) => void t({ botEnabled: e.target.checked }),
              }),
              `Bot ligado`,
            ],
          }),
          (0, Z.jsx)(`p`, {
            role: `status`,
            className: `text-sm ${e.botEnabled && n ? `text-gray-700` : `text-amber-800`}`,
            children: l,
          }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children: `É a mesma chave do mini painel. Para desligar o bot em um contato só, use "Bot neste lead" no mini painel.`,
          }),
        ],
      }),
      (0, Z.jsxs)(`div`, {
        className: `space-y-2 text-sm`,
        children: [
          (0, Z.jsx)(`h3`, { className: `font-medium`, children: `Quando o bot entra` }),
          (0, Z.jsxs)(`ul`, {
            className: `aa-lista-bot`,
            children: [
              (0, Z.jsx)(`li`, {
                children: `Contato novo: na primeira mensagem de quem ainda não conversou com você.`,
              }),
              (0, Z.jsxs)(`li`, {
                children: [
                  `Contato que volta: quando a última conversa foi há mais de `,
                  (0, Z.jsx)(`input`, {
                    type: `number`,
                    min: 1,
                    "aria-label": `Dias para o bot atender de novo quem volta`,
                    className: `w-16 rounded-md border border-gray-300 p-1 text-sm`,
                    value: i,
                    onChange: (e) => {
                      (s(null), a(e.target.value));
                    },
                  }),
                  ` dias. `,
                  (0, Z.jsx)(aaBotao, {
                    onClick: () => void u(),
                    title: `Salvar dias`,
                    "aria-label": `Salvar dias`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
                  }),
                ],
              }),
              (0, Z.jsx)(`li`, {
                children: `Conversa do bot em andamento: ele segue o fluxo até concluir ou transferir, mesmo fora do horário.`,
              }),
            ],
          }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children: `Nunca em grupos, status, contatos com o bot desligado ou que pediram para sair.`,
          }),
          (0, Z.jsx)(On, { msg: o }),
        ],
      }),
    ],
  });
}
function aaBotHorario({ s: e, salvar: t, feriados: n }) {
  let r = e.botHorario ?? {},
    [i, a] = (0, X.useState)(
      r.modo === `proprio` || r.modo === `sempre` ? r.modo : `atendimento`,
    ),
    [o, s] = (0, X.useState)(() => aaDiasDoHorario(e)),
    [c, l] = (0, X.useState)(r.feriados === !0),
    [u, d] = (0, X.useState)(e.awayMessage ?? ``),
    [f, p] = (0, X.useState)(null),
    m = (e, t) => {
      (p(null), s((n) => ({ ...n, [e]: t })));
    };
  async function h() {
    let n = i === `proprio` ? aaValidaDiasBot(o) : null;
    if (n) {
      p({ kind: `erro`, text: n });
      return;
    }
    (await t({
      botHorario: { modo: i, dias: o, feriados: c },
      awayMessage: u.trim() || e.awayMessage,
    }),
      p({ kind: `ok`, text: `Horário do bot salvo.` }));
  }
  let g = (e, t, n) =>
    (0, Z.jsxs)(`label`, {
      className: `flex items-start gap-2 text-sm`,
      children: [
        (0, Z.jsx)(`input`, {
          type: `radio`,
          name: `aa-bot-modo`,
          className: `mt-1`,
          checked: i === e,
          onChange: () => {
            (p(null), a(e));
          },
        }),
        (0, Z.jsxs)(`span`, {
          children: [
            (0, Z.jsx)(`span`, { className: `font-medium`, children: t }),
            (0, Z.jsx)(`span`, { className: `block text-xs text-gray-600`, children: n }),
          ],
        }),
      ],
    });
  return (0, Z.jsxs)(Z.Fragment, {
    children: [
      (0, Z.jsxs)(`fieldset`, {
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`legend`, { className: `text-sm font-medium`, children: `Quando o bot atende` }),
          g(
            `atendimento`,
            `Segue o horário de atendimento`,
            `O mesmo de Configurações > Geral > Atendimento e horários: ${aaTextoDias(aaHorarioBot({ ...e, botHorario: { modo: `atendimento` } }).dias)}.`,
          ),
          g(`proprio`, `Horário próprio do bot`, `Dias e intervalos só para o bot (até 3 por dia).`),
          g(`sempre`, `24 horas`, `O bot atende a qualquer hora; a mensagem de fora do horário não é usada.`),
          i === `proprio` &&
            (0, Z.jsx)(`div`, {
              className: `space-y-1`,
              children: Dn.map(({ day: e, label: t }) =>
                (0, Z.jsxs)(
                  `div`,
                  {
                    className: `aa-bot-dia`,
                    children: [
                      (0, Z.jsx)(`span`, { className: `w-20 text-sm`, children: t }),
                      (0, Z.jsxs)(`div`, {
                        className: `flex flex-wrap items-center gap-2`,
                        children: [
                          (o[e] ?? []).length === 0 &&
                            (0, Z.jsx)(`span`, { className: `text-sm text-gray-500`, children: `Fechado` }),
                          (o[e] ?? []).map((n, r) =>
                            (0, Z.jsxs)(
                              `span`,
                              {
                                className: `flex items-center gap-1 text-sm`,
                                children: [
                                  (0, Z.jsx)(`input`, {
                                    type: `time`,
                                    "aria-label": `${t}, intervalo ${r + 1}: abre`,
                                    className: An,
                                    value: n.open,
                                    onChange: (t) =>
                                      m(e, o[e].map((e, n) => (n === r ? { ...e, open: t.target.value } : e))),
                                  }),
                                  `até`,
                                  (0, Z.jsx)(`input`, {
                                    type: `time`,
                                    "aria-label": `${t}, intervalo ${r + 1}: fecha`,
                                    className: An,
                                    value: n.close,
                                    onChange: (t) =>
                                      m(e, o[e].map((e, n) => (n === r ? { ...e, close: t.target.value } : e))),
                                  }),
                                  (0, Z.jsx)(aaBotao, {
                                    variant: `ghost`,
                                    onClick: () => m(e, o[e].filter((e, t) => t !== r)),
                                    title: `Remover intervalo`,
                                    "aria-label": `Remover intervalo ${r + 1} de ${t}`,
                                    className: `aa-icon-btn`,
                                    children: (0, Z.jsx)(N, { name: `trash`, size: 16 }),
                                  }),
                                ],
                              },
                              r,
                            ),
                          ),
                          (o[e] ?? []).length < 3 &&
                            (0, Z.jsx)(aaBotao, {
                              variant: `ghost`,
                              onClick: () => {
                                let t = o[e] ?? [],
                                  n = t.at(-1);
                                m(e, [
                                  ...t,
                                  n
                                    ? { open: n.close, close: n.close < `18:00` ? `18:00` : `23:59` }
                                    : { open: `08:00`, close: `18:00` },
                                ]);
                              },
                              title: `Adicionar intervalo`,
                              "aria-label": `Adicionar intervalo em ${t}`,
                              className: `aa-icon-btn`,
                              children: (0, Z.jsx)(N, { name: `plus`, size: 16 }),
                            }),
                        ],
                      }),
                    ],
                  },
                  e,
                ),
              ),
            }),
          i !== `sempre` &&
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2 text-sm`,
              children: [
                (0, Z.jsx)(`input`, {
                  type: `checkbox`,
                  checked: c,
                  onChange: (e) => {
                    (p(null), l(e.target.checked));
                  },
                }),
                `Fechar nos feriados (${n.length} cadastrado${n.length === 1 ? `` : `s`} em Configurações > Geral > Atendimento e horários)`,
              ],
            }),
        ],
      }),
      (0, Z.jsxs)(`div`, {
        className: `space-y-2`,
        children: [
          (0, Z.jsx)(`label`, {
            htmlFor: `aa-bot-fora`,
            className: `block text-sm font-medium`,
            children: `Mensagem fora do horário`,
          }),
          (0, Z.jsx)(aaCampoTexto, {
            id: `aa-bot-fora`,
            rows: 4,
            className: `w-full ${An}`,
            value: u,
            disabled: i === `sempre`,
            onChange: (e) => {
              (p(null), d(e));
            },
          }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children: `Vai para contatos novos (ou que voltam) quando o bot está fechado, no máximo 1 vez por período fechado para o mesmo contato. É o mesmo texto de Configurações > Geral.`,
          }),
          (0, Z.jsx)(`div`, {
            children: (0, Z.jsx)(aaBotao, {
              onClick: () => void h(),
              title: `Salvar horário do bot`,
              "aria-label": `Salvar horário do bot`,
              className: `aa-icon-btn`,
              children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
            }),
          }),
          (0, Z.jsx)(On, { msg: f }),
        ],
      }),
    ],
  });
}
function aaBotHumano({ s: e, salvar: t }) {
  let n = e.botPausaMin,
    [r, i] = (0, X.useState)(
      typeof n != `number` || n < 0 ? `retorno` : n === 0 ? `manual` : `minutos`,
    ),
    [a, o] = (0, X.useState)(String(typeof n == `number` && n > 0 ? n : 30)),
    [s, c] = (0, X.useState)(null);
  async function l() {
    let e = null;
    if (r === `manual`) e = 0;
    else if (r === `minutos`) {
      let t = Math.floor(Number(a));
      if (!Number.isFinite(t) || t < 1 || t > 1440) {
        c({ kind: `erro`, text: `Use de 1 a 1440 minutos.` });
        return;
      }
      e = t;
    }
    (await t({ botPausaMin: e }), c({ kind: `ok`, text: `Salvo.` }));
  }
  let u = (e, t) =>
    (0, Z.jsx)(`option`, { value: e, children: t });
  return (0, Z.jsxs)(Z.Fragment, {
    children: [
      (0, Z.jsxs)(`div`, {
        className: `space-y-2 text-sm`,
        children: [
          (0, Z.jsx)(`label`, {
            htmlFor: `aa-bot-pausa`,
            className: `block font-medium`,
            children: `Quando um vendedor escreve na conversa (no celular ou no WhatsApp Web)`,
          }),
          (0, Z.jsxs)(`select`, {
            id: `aa-bot-pausa`,
            className: An,
            value: r,
            onChange: (e) => {
              (c(null), i(e.target.value));
            },
            children: [
              u(`retorno`, `O bot sai e só volta quando o cliente retornar depois de ${e.retornoDias} dias`),
              u(`minutos`, `O bot pausa por alguns minutos`),
              u(`manual`, `O bot sai e só volta manualmente`),
            ],
          }),
          r === `minutos` &&
            (0, Z.jsxs)(`label`, {
              className: `flex items-center gap-2`,
              children: [
                `Pausar por`,
                (0, Z.jsx)(`input`, {
                  type: `number`,
                  min: 1,
                  max: 1440,
                  "aria-label": `Minutos de pausa`,
                  className: `w-20 rounded-md border border-gray-300 p-1 text-sm`,
                  value: a,
                  onChange: (e) => {
                    (c(null), o(e.target.value));
                  },
                }),
                `minutos sem mensagem do vendedor`,
              ],
            }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children:
              r === `retorno`
                ? `É o comportamento de sempre: a conversa do bot termina na hora e o bot só entra de novo como em "Contato que volta" (cartão Geral).`
                : r === `minutos`
                  ? `Depois da pausa, a próxima mensagem do cliente recomeça o fluxo do início.`
                  : `Para devolver a conversa ao bot, ligue de novo "Bot neste lead" no mini painel daquele contato.`,
          }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children: `Com um humano na conversa (pausa ativa ou bot desligado no contato), nada automático responde: nem o fluxo, nem a mensagem de fora do horário, nem o aviso de ocupados.`,
          }),
          (0, Z.jsx)(`div`, {
            children: (0, Z.jsx)(aaBotao, {
              onClick: () => void l(),
              title: `Salvar atendimento humano`,
              "aria-label": `Salvar atendimento humano`,
              className: `aa-icon-btn`,
              children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
            }),
          }),
          (0, Z.jsx)(On, { msg: s }),
          (0, Z.jsx)(`h3`, { className: `pt-2 font-medium`, children: `Mensagens de transferência` }),
          (0, Z.jsx)(`p`, {
            className: `text-xs text-gray-600`,
            children: `A mensagem que o cliente recebe ao ser passado para um atendente fica no bloco "Transferir" do fluxo (Menus e respostas). Ao lado, o aviso para quando ninguém responde.`,
          }),
        ],
      }),
      (0, Z.jsx)(Yn, {}),
    ],
  });
}
// Testar: roda o fluxo aqui com o mesmo motor do WhatsApp (aaMotor*), sem enviar nada e sem gravar nada.
// A IA não é chamada: o passo de IA aparece como aviso e o fluxo segue.
function aaBotTestar({ s: e, feriados: t }) {
  let [n, r] = (0, X.useState)(`ativo`),
    [i, a] = (0, X.useState)(`Cliente Teste`),
    [o, s] = (0, X.useState)([]),
    [c, l] = (0, X.useState)(null),
    [u, d] = (0, X.useState)(``),
    f = (0, X.useRef)(null);
  (0, X.useEffect)(() => {
    f.current && (f.current.scrollTop = f.current.scrollHeight);
  }, [o]);
  function p(e, t, n, r) {
    let i = [],
      a = t,
      o = new Map(r.map((e) => [e.id, e.name]));
    for (let t of n)
      switch (t.kind) {
        case `send`:
          i.push({ de: `bot`, texto: t.text });
          break;
        case `tag`:
          i.push({ de: `info`, texto: `Colocaria a etiqueta "${t.value}".` });
          break;
        case `stage`:
          i.push({ de: `info`, texto: `Mudaria a etapa para "${o.get(t.value) ?? t.value}".` });
          break;
        case `field`:
          ((a = { ...a, vars: { ...a.vars, [t.field]: t.value } }),
            i.push({ de: `info`, texto: `Preencheria o campo "${t.field}".` }));
          break;
        case `transfer`:
          i.push({ de: `info`, texto: `Passaria para um atendente (${t.reason}). Daqui em diante o bot não responde.` });
          break;
        case `conclude`:
          i.push({ de: `info`, texto: `Concluiria o atendimento.` });
          break;
        case `end`:
          i.push({ de: `info`, texto: `Encerraria a conversa do bot.` });
          break;
        case `ai`: {
          i.push({ de: `info`, texto: `Aqui a IA responderia (no teste ela não é chamada).` });
          let n = aaMotorPosIA(e, a, t.blockId, `[resposta da IA]`),
            o = p(e, n.session, n.effects, r);
          return { sessao: o.sessao, linhas: [...i, ...o.linhas] };
        }
      }
    return { sessao: a, linhas: i };
  }
  async function m() {
    d(``);
    let [r, a, o] = await Promise.all([
        R.kv.get(n === `ativo` ? `flow:active` : `flow:draft`),
        R.kv.get(`group`),
        Y(),
      ]),
      c = v(a?.value),
      u = r ? Ke(r.value, c.map((e) => e.id)) : null;
    if (!u || !u.ok) {
      (l(null),
        s([
          {
            de: `info`,
            texto: r
              ? `O fluxo ${n === `ativo` ? `ativo` : `em edição`} tem problemas. Corrija em Menus e respostas.`
              : n === `ativo`
                ? `Nenhum fluxo ativo. Ative um fluxo em Menus e respostas ou teste o fluxo em edição.`
                : `Nenhum fluxo em edição.`,
          },
        ]));
      return;
    }
    let f = u.flow,
      h = [];
    (o.botEnabled ||
      h.push({ de: `info`, texto: `O bot está desligado: no WhatsApp ninguém receberia resposta. O teste mostra o fluxo mesmo assim.` }),
      aaDentroHorarioBot(o, t) ||
        h.push(
          { de: `info`, texto: `Agora está fora do horário do bot. Um contato novo receberia só isto (1 vez por período):` },
          { de: `bot`, texto: aaInterpola(o.awayMessage, { nome: i.trim() }) },
          { de: `info`, texto: `Abaixo, como seria dentro do horário.` },
        ));
    let g = aaMotorIniciar(f, `teste`, { nome: i.trim() }),
      _ = p(f, g.session, g.effects, c);
    (l({ flow: f, funil: c, sessao: _.sessao }), s([...h, ..._.linhas]));
  }
  function h() {
    let e = u.trim();
    if (!e || !c) return;
    d(``);
    let t = [{ de: `cliente`, texto: e }];
    if (c.sessao.done || !c.sessao.at) {
      s((e) => [...e, ...t, { de: `info`, texto: `A conversa do bot já terminou. Clique em Recomeçar.` }]);
      return;
    }
    let n = aaMotorPasso(c.flow, c.sessao, e),
      r = p(c.flow, n.session, n.effects, c.funil);
    (l({ ...c, sessao: r.sessao }), s((e) => [...e, ...t, ...r.linhas]));
  }
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-xs text-gray-600`,
        children: `Simula a conversa aqui mesmo, com o mesmo motor do WhatsApp. Nada é enviado e nada muda nos contatos.`,
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap items-end gap-2 text-sm`,
        children: [
          (0, Z.jsxs)(`label`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsx)(`span`, { className: `block text-xs font-medium`, children: `Fluxo` }),
              (0, Z.jsxs)(`select`, {
                className: An,
                value: n,
                onChange: (e) => r(e.target.value),
                children: [
                  (0, Z.jsx)(`option`, { value: `ativo`, children: `Fluxo ativo` }),
                  (0, Z.jsx)(`option`, { value: `rascunho`, children: `Fluxo em edição` }),
                ],
              }),
            ],
          }),
          (0, Z.jsxs)(`label`, {
            className: `space-y-1`,
            children: [
              (0, Z.jsx)(`span`, { className: `block text-xs font-medium`, children: `Nome do contato` }),
              (0, Z.jsx)(`input`, {
                className: An,
                value: i,
                onChange: (e) => a(e.target.value),
              }),
            ],
          }),
          (0, Z.jsxs)(aaBotao, {
            onClick: () => void m(),
            children: [(0, Z.jsx)(N, { name: `play`, size: 16 }), c ? ` Recomeçar` : ` Começar`],
          }),
        ],
      }),
      (0, Z.jsx)(`div`, {
        ref: f,
        className: `aa-teste-conversa`,
        "aria-live": `polite`,
        children: o.length
          ? o.map((e, t) =>
              (0, Z.jsx)(
                `p`,
                { className: `aa-teste-${e.de}`, children: e.texto },
                t,
              ),
            )
          : (0, Z.jsx)(`p`, {
              className: `aa-teste-info`,
              children: `Clique em Começar para ver a primeira mensagem do bot.`,
            }),
      }),
      (0, Z.jsxs)(`form`, {
        className: `flex gap-2`,
        onSubmit: (e) => {
          (e.preventDefault(), h());
        },
        children: [
          (0, Z.jsx)(`input`, {
            "aria-label": `Mensagem do cliente`,
            className: `${An} min-w-0 flex-1`,
            placeholder: c ? `Escreva como o cliente` : `Comece o teste primeiro`,
            disabled: !c,
            value: u,
            onChange: (e) => d(e.target.value),
          }),
          (0, Z.jsx)(aaBotao, {
            type: `submit`,
            disabled: !c || !u.trim(),
            title: `Enviar no teste`,
            "aria-label": `Enviar no teste`,
            className: `aa-icon-btn`,
            children: (0, Z.jsx)(N, { name: `send`, size: 16 }),
          }),
        ],
      }),
    ],
  });
}
function aaBotPagina() {
  let [e, t] = (0, X.useState)(null),
    [n, r] = (0, X.useState)(null),
    [i, a] = (0, X.useState)([]),
    [o, s] = (0, X.useState)(0);
  ((0, X.useEffect)(() => {
    let e = !0;
    return (
      Promise.all([Y(), R.kv.get(`flow:active`), R.kv.get(`group`)])
        .then(([n, i, o]) => {
          e &&
            (t(n),
            r(i?.value && typeof i.value.name == `string` ? i.value : null),
            a(Array.isArray(o?.value?.holidays) ? o.value.holidays : []));
        })
        .catch(() => {}),
      () => {
        e = !1;
      }
    );
  }, []),
    (0, X.useEffect)(() => {
      let e = setInterval(() => s((e) => e + 1), 6e4);
      return () => clearInterval(e);
    }, []));
  if (!e)
    return (0, Z.jsx)(`main`, {
      className: `p-6 text-sm text-gray-500`,
      children: `Carregando…`,
    });
  let c = async (e) => {
    t(await G(e));
  };
  return (0, Z.jsxs)(`main`, {
    className: `aa-config-larga aa-bot-pagina space-y-4 p-6`,
    children: [
      (0, Z.jsx)(`h1`, { className: `text-xl font-semibold`, children: `Bot` }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Geral`,
        aberta: !0,
        resumo: e.botEnabled ? (n ? `Ligado · fluxo "${n.name}"` : `Ligado, sem fluxo ativo`) : `Desligado`,
        children: (0, Z.jsx)(aaBotGeral, { s: e, salvar: c, fluxo: n, feriados: i }),
      }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Prompt do bot`,
        colunas: 1,
        resumo: (e.botPrompt ?? ``).trim() ? `${(e.botPrompt ?? ``).trim().length} caracteres` : `Vazio (a IA usa só a instrução de cada bloco)`,
        children: (0, Z.jsx)(aaBotPrompt, { s: e, salvar: c }),
      }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Horário do bot`,
        resumo: aaResumoHorario(e, i),
        children: (0, Z.jsx)(aaBotHorario, { s: e, salvar: c, feriados: i }),
      }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Atendimento humano`,
        resumo: aaResumoPausa(e),
        children: (0, Z.jsx)(aaBotHumano, { s: e, salvar: c }),
      }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Menus e respostas`,
        aberta: !0,
        colunas: 1,
        resumo: n ? `Fluxo ativo: "${n.name}"` : `Nenhum fluxo ativo`,
        children: (0, Z.jsx)(`div`, {
          className: `aa-bot-fluxos`,
          children: (0, Z.jsx)(C1, { embutido: !0, onAtivado: (e) => r(e) }),
        }),
      }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Testar`,
        colunas: 1,
        resumo: `Simula o fluxo aqui, sem enviar nada ao WhatsApp`,
        children: (0, Z.jsx)(aaBotTestar, { s: e, feriados: i }),
      }),
      (0, Z.jsx)(aaSecao, {
        titulo: `Área de testes da IA`,
        colunas: 1,
        resumo: `Converse com a IA usando o prompt do bot`,
        children: (0, Z.jsx)(aaTesteIA, { s: e }),
      }),
    ],
  });
}
// 1.1.0 (item 16): Respostas rápidas do gerente no painel geral. Mesmo armazenamento do mini painel
// (tabela quickReplies, ordem pelo campo order), então a lista é a mesma nos dois lugares.
// ➤ envia a resposta (texto e anexos) como sugestão pela pasta de sincronização (gerente/sugestoes),
// o mesmo mecanismo do mini painel; o vendedor aceita ou recusa e o retorno aparece aqui.
var aaRotuloEnvio = { pendente: `pendente`, aceita: `aceita`, recusada: `recusada` },
  aaDataCurta = (v) => {
    let d = v ? new Date(v) : null;
    return d && Number.isFinite(d.getTime())
      ? d.toLocaleString(`pt-BR`, {
          day: `2-digit`,
          month: `2-digit`,
          hour: `2-digit`,
          minute: `2-digit`,
        })
      : ``;
  };
function aaRespostaEditor({ inicial: ini, ordem: ordem, onSalvar: salvar, onFechar: fechar }) {
  let [atalho, setAtalho] = (0, X.useState)(ini?.shortcut ?? ``),
    [texto, setTexto] = (0, X.useState)(ini?.text ?? ``),
    [anexos, setAnexos] = (0, X.useState)(ini?.attachments ?? []),
    [aviso, setAviso] = (0, X.useState)(``),
    [salvando, setSalvando] = (0, X.useState)(!1),
    campo = `w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
    ok = async () => {
      if (salvando) return;
      let limpo = atalho.trim().replace(/^\/+/, ``),
        resp = {
          ...(ini ?? {}),
          id: ini?.id ?? re(),
          shortcut: limpo ? `/${limpo}` : ``,
          text: texto,
          attachments: anexos,
          order: ini?.order ?? ordem,
        };
      if (!resp.shortcut) return setAviso(`Digite um atalho, por exemplo /ola.`);
      if (!resp.text.trim() && resp.attachments.length === 0)
        return setAviso(`Escreva uma mensagem ou anexe um arquivo.`);
      setSalvando(!0);
      try {
        (await aaSalvarResposta(resp), salvar());
      } catch {
        (setAviso(`Não foi possível salvar. Tente de novo.`), setSalvando(!1));
      }
    };
  return (0, Z.jsx)(aaJanela, {
    title: ini ? `Editar resposta rápida` : `Nova resposta rápida`,
    onClose: fechar,
    footer: (0, Z.jsxs)(Z.Fragment, {
      children: [
        (0, Z.jsx)(e, {
          onClick: () => void ok(),
          disabled: salvando,
          title: `Salvar`,
          "aria-label": `Salvar`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
        }),
        (0, Z.jsx)(e, {
          variant: `ghost`,
          onClick: fechar,
          title: `Cancelar`,
          "aria-label": `Cancelar`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
        }),
      ],
    }),
    children: (0, Z.jsxs)(`div`, {
      className: `space-y-3`,
      children: [
        (0, Z.jsxs)(`label`, {
          className: `block text-xs font-medium`,
          children: [
            `Atalho`,
            (0, Z.jsx)(`input`, {
              "aria-label": `Atalho`,
              className: campo,
              placeholder: `/ola`,
              value: atalho,
              onChange: (v) => setAtalho(v.target.value),
            }),
          ],
        }),
        (0, Z.jsxs)(`label`, {
          className: `block text-xs font-medium`,
          children: [
            `Mensagem`,
            (0, Z.jsx)(`textarea`, {
              "aria-label": `Mensagem`,
              className: campo,
              rows: 5,
              value: texto,
              onChange: (v) => setTexto(v.target.value),
            }),
          ],
        }),
        anexos.length > 0 &&
          (0, Z.jsx)(`ul`, {
            "aria-label": `Anexos`,
            className: `space-y-1`,
            children: anexos.map((x) =>
              (0, Z.jsxs)(
                `li`,
                {
                  className: `flex items-center justify-between gap-2 text-xs`,
                  children: [
                    (0, Z.jsx)(`span`, { className: `truncate`, children: x.name }),
                    (0, Z.jsx)(`button`, {
                      type: `button`,
                      title: `Remover ${x.name}`,
                      "aria-label": `Remover ${x.name}`,
                      className: `aa-icon-inline`,
                      onClick: () => setAnexos((l) => l.filter((y) => y.id !== x.id)),
                      children: (0, Z.jsx)(N, { name: `trash`, size: 14 }),
                    }),
                  ],
                },
                x.id,
              ),
            ),
          }),
        (0, Z.jsxs)(`label`, {
          className: `block text-xs font-medium`,
          children: [
            `Anexar arquivos`,
            (0, Z.jsx)(`input`, {
              "aria-label": `Anexar arquivos`,
              type: `file`,
              multiple: !0,
              className: `block w-full text-xs`,
              onChange: (v) => {
                let novos = Array.from(v.target.files ?? []).map((arq) => ({
                  id: re(),
                  name: arq.name,
                  mime: arq.type,
                  size: arq.size,
                  blob: arq,
                }));
                (setAnexos((l) => [...l, ...novos]), (v.target.value = ``));
              },
            }),
          ],
        }),
        aviso &&
          (0, Z.jsx)(`p`, {
            role: `alert`,
            className: `text-xs text-red-700`,
            children: aviso,
          }),
      ],
    }),
  });
}
function aaEnviarVendedores({ resposta: resp, vendedores: vend, onEnviado: enviado, onFechar: fechar }) {
  let [marcados, setMarcados] = (0, X.useState)([]),
    [aviso, setAviso] = (0, X.useState)(``),
    [enviando, setEnviando] = (0, X.useState)(!1),
    todos = vend.length > 0 && marcados.length === vend.length,
    ok = async () => {
      if (enviando || !marcados.length) return;
      (setEnviando(!0), setAviso(``));
      try {
        let pasta = await Le().catch(() => null);
        if (!pasta) throw Error(`sem pasta`);
        (await aaEnviarSugestao(pasta, resp, marcados), enviado());
      } catch {
        (setAviso(`Não foi possível enviar. Confira a pasta de trabalho.`),
          setEnviando(!1));
      }
    };
  return (0, Z.jsx)(aaJanela, {
    title: `Enviar ${resp.shortcut} a vendedores`,
    onClose: fechar,
    footer: (0, Z.jsxs)(Z.Fragment, {
      children: [
        (0, Z.jsx)(e, {
          onClick: () => void ok(),
          disabled: enviando || !marcados.length,
          title: `Enviar`,
          "aria-label": `Enviar`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
        }),
        (0, Z.jsx)(e, {
          variant: `ghost`,
          onClick: fechar,
          title: `Cancelar`,
          "aria-label": `Cancelar`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
        }),
      ],
    }),
    children: (0, Z.jsxs)(`div`, {
      className: `space-y-2`,
      children: [
        vend.length === 0
          ? (0, Z.jsx)(`p`, {
              className: `text-sm text-gray-600`,
              children: `Nenhum vendedor no grupo ainda.`,
            })
          : (0, Z.jsxs)(`fieldset`, {
              className: `space-y-1`,
              children: [
                (0, Z.jsx)(`legend`, {
                  className: `mb-1 text-sm`,
                  children: `Para quem?`,
                }),
                (0, Z.jsxs)(`label`, {
                  className: `flex items-center gap-2 text-sm font-medium`,
                  children: [
                    (0, Z.jsx)(`input`, {
                      type: `checkbox`,
                      checked: todos,
                      onChange: (v) =>
                        setMarcados(v.target.checked ? vend.map((x) => x.id) : []),
                    }),
                    `Todos`,
                  ],
                }),
                vend.map((x) =>
                  (0, Z.jsxs)(
                    `label`,
                    {
                      className: `flex items-center gap-2 text-sm`,
                      children: [
                        (0, Z.jsx)(`input`, {
                          type: `checkbox`,
                          checked: marcados.includes(x.id),
                          onChange: (v) =>
                            setMarcados((l) =>
                              v.target.checked
                                ? [...l, x.id]
                                : l.filter((y) => y !== x.id),
                            ),
                        }),
                        x.name,
                      ],
                    },
                    x.id,
                  ),
                ),
              ],
            }),
        resp.attachments.length > 0 &&
          (0, Z.jsxs)(`p`, {
            className: `text-xs text-gray-500`,
            children: [`Vai junto: `, resp.attachments.map((x) => x.name).join(`, `)],
          }),
        aviso &&
          (0, Z.jsx)(`p`, {
            role: `alert`,
            className: `text-xs text-red-700`,
            children: aviso,
          }),
      ],
    }),
  });
}
function aaRespostasPagina() {
  let [lista, setLista] = (0, X.useState)(null),
    [vend, setVend] = (0, X.useState)([]),
    [envios, setEnvios] = (0, X.useState)([]),
    [semPasta, setSemPasta] = (0, X.useState)(!1),
    [editando, setEditando] = (0, X.useState)(null),
    [enviandoPara, setEnviandoPara] = (0, X.useState)(null),
    [aviso, setAviso] = (0, X.useState)(``),
    carregar = (0, X.useCallback)(async () => {
      setLista(await aaListarRespostas());
    }, []),
    carregarEnvios = (0, X.useCallback)(async () => {
      try {
        let pasta = await Le().catch(() => null);
        if (!pasta) return setSemPasta(!0);
        (setSemPasta(!1), setEnvios(await aaStatusSugestoes(pasta)));
      } catch {
        setSemPasta(!0);
      }
    }, []);
  ((0, X.useEffect)(() => {
    (carregar(),
      Promise.all([Y(), R.kv.get(`group`)])
        .then(([cfg, grupo]) => {
          let g = grupo?.value ?? {};
          setVend(
            J(g.sellers ?? []).filter(
              (x) =>
                x.id !== cfg.sellerId && g.access?.sellers?.[x.id]?.active !== !1,
            ),
          );
        })
        .catch(() => {}),
      carregarEnvios());
    let id = setInterval(() => void carregarEnvios(), 3e4);
    return () => clearInterval(id);
  }, [carregar, carregarEnvios]));
  let mover = async (de, para) => {
      if (!lista || para < 0 || para >= lista.length) return;
      let nova = [...lista],
        [item] = nova.splice(de, 1);
      nova.splice(para, 0, item);
      let ordenada = nova.map((x, i) => ({ ...x, order: i }));
      setLista(ordenada);
      try {
        for (let x of ordenada) await aaSalvarResposta(x);
      } catch {
        setAviso(`Não foi possível mudar a ordem. Tente de novo.`);
      }
      await carregar();
    },
    excluir = async (x) => {
      if (!window.confirm(`Excluir a resposta ${x.shortcut}?`)) return;
      try {
        await aaExcluirResposta(x.id);
      } catch {
        setAviso(`Não foi possível excluir. Tente de novo.`);
      }
      await carregar();
    },
    nomeDe = (v) => vend.find((x) => x.id === v)?.name ?? `Vendedor removido`,
    iconeBtn = (nome, rotulo, acao, extra = {}) =>
      (0, Z.jsx)(e, {
        variant: `ghost`,
        onClick: acao,
        title: rotulo,
        "aria-label": rotulo,
        className: `aa-icon-btn`,
        ...extra,
        children: (0, Z.jsx)(N, { name: nome, size: 16 }),
      });
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-2xl space-y-4 p-6`,
    children: [
      (0, Z.jsxs)(`div`, {
        className: `flex items-center justify-between`,
        children: [
          (0, Z.jsx)(`h1`, {
            className: `text-xl font-semibold`,
            children: `Respostas rápidas`,
          }),
          iconeBtn(`plus`, `Nova resposta`, () => setEditando(`nova`)),
        ],
      }),
      (0, Z.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: `As mesmas respostas do mini painel. Use ➤ para mandar uma resposta aos vendedores: cada um aceita ou recusa, e quem aceita fica com uma cópia própria.`,
      }),
      semPasta &&
        (0, Z.jsx)(`p`, {
          role: `status`,
          className: `text-xs text-amber-800`,
          children: `Pasta de trabalho fora do alcance: o envio aos vendedores e a situação dos envios voltam quando ela estiver disponível.`,
        }),
      aviso &&
        (0, Z.jsx)(`p`, {
          role: `alert`,
          className: `text-sm text-red-700`,
          children: aviso,
        }),
      lista === null
        ? (0, Z.jsx)(`p`, {
            role: `status`,
            className: `text-sm text-gray-500`,
            children: `Carregando…`,
          })
        : lista.length === 0
          ? (0, Z.jsx)(`p`, {
              className: `text-sm text-gray-500`,
              children: `Nenhuma resposta rápida ainda.`,
            })
          : (0, Z.jsx)(`ul`, {
              className: `space-y-2`,
              children: lista.map((x, i) => {
                // envios antigos (sem replyId) entram pelo atalho
                let meus = envios.filter(
                  (v) =>
                    v.replyId === x.id ||
                    (v.replyId === null && v.shortcut === x.shortcut),
                );
                return (0, Z.jsxs)(
                  `li`,
                  {
                    className: `rounded-md border border-gray-200 bg-white p-3`,
                    children: [
                      (0, Z.jsxs)(`div`, {
                        className: `flex items-start justify-between gap-2`,
                        children: [
                          (0, Z.jsxs)(`div`, {
                            className: `min-w-0`,
                            children: [
                              (0, Z.jsx)(`strong`, {
                                className: `text-sm`,
                                children: x.shortcut,
                              }),
                              (0, Z.jsx)(`p`, {
                                className: `mt-1 line-clamp-2 whitespace-pre-wrap text-xs text-gray-600`,
                                children: x.text,
                              }),
                              x.attachments.length > 0 &&
                                (0, Z.jsxs)(`p`, {
                                  className: `text-xs text-gray-500`,
                                  children: [
                                    `Anexos: `,
                                    x.attachments.map((y) => y.name).join(`, `),
                                  ],
                                }),
                            ],
                          }),
                          (0, Z.jsxs)(`div`, {
                            className: `aa-resposta-acoes`,
                            children: [
                              iconeBtn(`arrowUp`, `Subir ${x.shortcut}`, () => void mover(i, i - 1), { disabled: i === 0 }),
                              iconeBtn(`arrowDown`, `Descer ${x.shortcut}`, () => void mover(i, i + 1), { disabled: i === lista.length - 1 }),
                              iconeBtn(`send`, `Enviar ${x.shortcut} a vendedores`, () => setEnviandoPara(x), { disabled: semPasta }),
                              iconeBtn(`pencil`, `Editar ${x.shortcut}`, () => setEditando(x)),
                              iconeBtn(`trash`, `Excluir ${x.shortcut}`, () => void excluir(x), { variant: `danger` }),
                            ],
                          }),
                        ],
                      }),
                      meus.length > 0 &&
                        (0, Z.jsx)(`ul`, {
                          "aria-label": `Envios de ${x.shortcut}`,
                          className: `mt-2 space-y-1 border-t border-gray-200 pt-2`,
                          children: meus.map((v) =>
                            (0, Z.jsxs)(
                              `li`,
                              {
                                className: `flex flex-wrap items-center gap-1 text-xs text-gray-600`,
                                children: [
                                  (0, Z.jsx)(`span`, {
                                    className: `mr-1`,
                                    children: `Enviada ${aaDataCurta(v.at)}`,
                                  }),
                                  v.to.map((p) =>
                                    (0, Z.jsxs)(
                                      `span`,
                                      {
                                        className: `aa-envio-status aa-envio-${v.status[p]}`,
                                        children: [nomeDe(p), `: `, aaRotuloEnvio[v.status[p]]],
                                      },
                                      p,
                                    ),
                                  ),
                                ],
                              },
                              v.id,
                            ),
                          ),
                        }),
                    ],
                  },
                  x.id,
                );
              }),
            }),
      editando &&
        (0, Z.jsx)(aaRespostaEditor, {
          inicial: editando === `nova` ? null : editando,
          ordem: (lista ?? []).reduce((m, x) => Math.max(m, x.order ?? 0), -1) + 1,
          onSalvar: () => {
            (setEditando(null), carregar());
          },
          onFechar: () => setEditando(null),
        }),
      enviandoPara &&
        (0, Z.jsx)(aaEnviarVendedores, {
          resposta: enviandoPara,
          vendedores: vend,
          onEnviado: () => {
            (setEnviandoPara(null), carregarEnvios());
          },
          onFechar: () => setEnviandoPara(null),
        }),
    ],
  });
}
// 1.1.0 (item 18): provedor, modelo e chave da IA saem da página Geral e ficam aqui (mesmo componente Wn).
function aaIaPagina() {
  let [t, n] = (0, X.useState)(null);
  return (
    (0, X.useEffect)(() => {
      Y().then(n);
    }, []),
    t
      ? (0, Z.jsxs)(`main`, {
          className: `mx-auto max-w-2xl space-y-4 p-6`,
          children: [
            (0, Z.jsx)(`h1`, {
              className: `text-xl font-semibold`,
              children: `IA`,
            }),
            (0, Z.jsx)(Wn, { initial: t.ai }),
          ],
        })
      : null
  );
}
// 1.1.0: prompt geral do bot. Vai antes da instrução de cada bloco de IA (vazio = como antes).
var aaPromptExemplo = `Você é o atendente virtual da [nome da empresa], que vende [produtos/serviços] em [cidade].
Fale de forma simpática, curta e em português do Brasil.
Horário de atendimento: segunda a sexta, das 8h às 18h.
Formas de pagamento: Pix, cartão e boleto.
Não invente preços, prazos ou estoque. Se não souber, diga que um atendente vai confirmar.
Se o cliente pedir para falar com uma pessoa, diga que vai passar para um atendente.`;
function aaBotPrompt({ s: e, salvar: t }) {
  let [n, r] = (0, X.useState)(e.botPrompt ?? ``),
    [i, a] = (0, X.useState)(``),
    o = n !== (e.botPrompt ?? ``);
  return (0, Z.jsxs)(`div`, {
    className: `space-y-2`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-xs text-gray-600`,
        children: `Conte para a IA sobre o seu negócio e como ela deve responder. Esse texto vale para todas as respostas da IA no bot e vem antes da instrução de cada bloco. Você pode usar {{nome}}, {{primeiro_nome}} e {{saudacao}}.`,
      }),
      (0, Z.jsx)(`textarea`, {
        "aria-label": `Contexto do negócio e instruções`,
        className: `${An} w-full`,
        rows: 9,
        maxLength: 4e3,
        placeholder: `Ex.: Você é o atendente da Loja X. Vendemos... Horário... Não invente preços...`,
        value: n,
        onChange: (e) => (r(e.target.value), a(``)),
      }),
      (0, Z.jsxs)(`div`, {
        className: `flex flex-wrap items-center gap-2 text-sm`,
        children: [
          (0, Z.jsx)(aaBotao, {
            disabled: !o,
            title: `Salvar o prompt`,
            "aria-label": `Salvar o prompt`,
            className: `aa-icon-btn`,
            onClick: async () => {
              try {
                (await t({ botPrompt: n.trim() }), r(n.trim()), a(`Salvo.`));
              } catch {
                a(`Não foi possível salvar. Tente de novo.`);
              }
            },
            children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
          }),
          o &&
            (0, Z.jsx)(aaBotao, {
              variant: `ghost`,
              title: `Desfazer`,
              "aria-label": `Desfazer`,
              className: `aa-icon-btn`,
              onClick: () => (r(e.botPrompt ?? ``), a(``)),
              children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
            }),
          (0, Z.jsx)(`button`, {
            type: `button`,
            className: `text-xs underline text-gray-600`,
            onClick: () => (r(n.trim() ? `${n.trim()}\n\n${aaPromptExemplo}` : aaPromptExemplo), a(``)),
            children: `Usar exemplo`,
          }),
          (0, Z.jsxs)(`span`, {
            className: `ml-auto text-xs text-gray-500`,
            children: [n.length, ` / 4000`],
          }),
          i && (0, Z.jsx)(`span`, { role: `status`, className: `text-xs text-gray-600`, children: i }),
        ],
      }),
    ],
  });
}
// 1.1.0: área de testes da IA. Conversa com o provedor real usando o prompt salvo; nada vai ao WhatsApp
// e nada fica gravado. A chave é aberta com o PIN e fica só na memória desta tela.
function aaTesteIA({ s: e }) {
  let [t, n] = (0, X.useState)(null),
    [r, i] = (0, X.useState)(``),
    [a, o] = (0, X.useState)([]),
    [s, c] = (0, X.useState)(``),
    [l, u] = (0, X.useState)(!1),
    [d, f] = (0, X.useState)(``),
    [p, m] = (0, X.useState)(`Cliente Teste`),
    h = (0, X.useRef)(null);
  (0, X.useEffect)(() => {
    h.current && (h.current.scrollTop = h.current.scrollHeight);
  }, [a, l]);
  let g = e.ai ?? {};
  if (!g.provider || !g.keyEnc)
    return (0, Z.jsxs)(`p`, {
      className: `text-sm text-gray-600`,
      children: [
        `Configure a IA primeiro: `,
        (0, Z.jsx)(`a`, { href: `#ia`, className: `underline`, children: `abrir a página IA` }),
        `.`,
      ],
    });
  async function _() {
    (f(``), u(!0));
    try {
      let e = await I(r);
      (n(e), i(``));
    } catch {
      f(`PIN incorreto.`);
    } finally {
      u(!1);
    }
  }
  async function v() {
    let n = s.trim();
    if (!n || !t || l) return;
    let r = [...a, { de: `cliente`, texto: n }],
      // pede a permissão do site da IA ainda dentro do clique/Enter (o navegador exige o gesto)
      aaPerm = jn(g.provider);
    (o(r), c(``), f(``), u(!0));
    try {
      let i = await Y(),
        a = i.ai ?? {};
      if (!(await aaPerm)) throw Error(`O navegador não liberou o acesso à IA.`);
      let s = p.trim(),
        l = new Date().getHours(),
        d = { nome: s, primeiro_nome: s.split(/\s+/)[0] ?? ``, saudacao: l < 12 ? `Bom dia` : l < 18 ? `Boa tarde` : `Boa noite` },
        m = aaInterpola((i.botPrompt ?? ``).trim(), d),
        h = `${m ? `${m}\n\n` : ``}Responda à última mensagem do cliente, de forma curta, como numa conversa de WhatsApp.`,
        g = r
          .filter((e) => e.de !== `info`)
          .slice(-20)
          .map((e) => `${e.de === `cliente` ? `Cliente` : `Atendente`}: ${e.texto}`)
          .join(`\n`),
        _ = (await aaChamarIA(a.provider, t, h, g, a.model)).trim();
      if (!_) throw Error(`A IA não respondeu. Confira a chave, o modelo e a conexão, e tente de novo.`);
      o((e) => [...e, { de: `bot`, texto: _ }]);
    } catch (e) {
      (o((e) => e.slice(0, -1)), c(n), f(e?.message || `Não funcionou. Confira a chave e a conexão.`));
    } finally {
      u(!1);
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, Z.jsx)(`p`, {
        className: `text-xs text-gray-600`,
        children: `Converse como se fosse um cliente para ver como a IA responde com o prompt do bot. Nada é enviado ao WhatsApp e nada fica salvo. Cada mensagem de teste usa a sua chave de IA, como uma conversa real.`,
      }),
      !t
        ? (0, Z.jsxs)(`form`, {
            className: `flex flex-wrap items-end gap-2 text-sm`,
            onSubmit: (e) => (e.preventDefault(), void _()),
            children: [
              (0, Z.jsxs)(`label`, {
                className: `space-y-1`,
                children: [
                  (0, Z.jsx)(`span`, { className: `block text-xs font-medium`, children: `PIN da IA` }),
                  (0, Z.jsx)(`input`, {
                    type: `password`,
                    autoComplete: `off`,
                    className: An,
                    value: r,
                    onChange: (e) => i(e.target.value),
                  }),
                ],
              }),
              (0, Z.jsxs)(aaBotao, {
                type: `submit`,
                disabled: !r || l,
                children: [(0, Z.jsx)(N, { name: `key`, size: 16 }), ` Desbloquear`],
              }),
            ],
          })
        : (0, Z.jsxs)(Z.Fragment, {
            children: [
              (0, Z.jsxs)(`div`, {
                className: `flex flex-wrap items-end gap-2 text-sm`,
                children: [
                  (0, Z.jsxs)(`label`, {
                    className: `space-y-1`,
                    children: [
                      (0, Z.jsx)(`span`, { className: `block text-xs font-medium`, children: `Nome do contato` }),
                      (0, Z.jsx)(`input`, { className: An, value: p, onChange: (e) => m(e.target.value) }),
                    ],
                  }),
                  (0, Z.jsxs)(aaBotao, {
                    variant: `ghost`,
                    onClick: () => (o([]), c(``), f(``)),
                    children: [(0, Z.jsx)(N, { name: `play`, size: 16 }), ` Reiniciar`],
                  }),
                ],
              }),
              (0, Z.jsxs)(`div`, {
                ref: h,
                className: `aa-teste-conversa`,
                "aria-live": `polite`,
                children: [
                  a.length
                    ? a.map((e, t) => (0, Z.jsx)(`p`, { className: `aa-teste-${e.de}`, children: e.texto }, t))
                    : (0, Z.jsx)(`p`, { className: `aa-teste-info`, children: `Escreva a primeira mensagem do cliente.` }),
                  l && (0, Z.jsx)(`p`, { className: `aa-teste-info`, children: `digitando…` }),
                ],
              }),
              (0, Z.jsxs)(`form`, {
                className: `flex gap-2`,
                onSubmit: (e) => (e.preventDefault(), void v()),
                children: [
                  (0, Z.jsx)(`textarea`, {
                    "aria-label": `Mensagem do cliente para a IA`,
                    className: `${An} min-w-0 flex-1`,
                    rows: 2,
                    placeholder: `Escreva como o cliente (Enter envia, Shift+Enter quebra a linha)`,
                    value: s,
                    onChange: (e) => c(e.target.value),
                    onKeyDown: (e) => {
                      e.key === `Enter` && !e.shiftKey && (e.preventDefault(), void v());
                    },
                  }),
                  (0, Z.jsx)(aaBotao, {
                    type: `submit`,
                    disabled: l || !s.trim(),
                    title: `Enviar para a IA`,
                    "aria-label": `Enviar para a IA`,
                    className: `aa-icon-btn`,
                    children: (0, Z.jsx)(N, { name: `send`, size: 16 }),
                  }),
                ],
              }),
            ],
          }),
      d && (0, Z.jsx)(`p`, { role: `alert`, className: `text-sm text-red-700`, children: d }),
    ],
  });
}
// 1.1.0: Ideias no painel geral. O vendedor aceita ou recusa o que o gerente enviou (respostas rápidas e
// follow-ups); o gerente vê o retorno do que enviou. Mesmas funções do antigo menu do mini painel.
function aaIdeiasPagina() {
  let [e, t] = (0, X.useState)(null),
    [n, r] = (0, X.useState)([]),
    [i, a] = (0, X.useState)([]),
    [o, s] = (0, X.useState)({}),
    [c, l] = (0, X.useState)(null),
    [u, d] = (0, X.useState)(``),
    [f, p] = (0, X.useState)([]),
    m = (0, X.useCallback)(async () => {
      try {
        let [n, i] = await Promise.all([Y(), chrome.storage.local.get([`role`, `pcId`])]),
          o = await Le().catch(() => null),
          s = { role: i.role ?? null, sellerId: n.sellerId ?? null, pcId: i.pcId ?? ``, pasta: !!o };
        if ((t(s), !o)) return;
        if (s.role === `gerente`) {
          let e = (await R.kv.get(`group`))?.value?.sellers ?? [];
          (r(e.map((e) => ({ id: e.id, name: e.name }))), p(await aaStatusSugestoes(o)));
        } else if (s.sellerId) {
          let e = await aaSugListar(o, s.sellerId);
          (r(e), e.some((e) => e.kind === `followup`) && a(await bt()));
        }
      } catch {}
    }, []);
  (0, X.useEffect)(() => {
    m();
    let e = setInterval(() => void m(), 3e4);
    return () => clearInterval(e);
  }, [m]);
  async function h(t, n) {
    (l(t.id), d(``));
    try {
      let r = await Le();
      if (!r) throw Error(`sem pasta`);
      (n && t.kind === `followup`
        ? await aaSugFollowup(r, t, e.pcId, o[t.id] ?? { campaignId: i[0]?.id ?? null, mode: `add` })
        : n
          ? await aaSugAceitar(r, t, e.pcId)
          : await aaSugRecusar(r, t, e.pcId),
        await m());
    } catch (e) {
      d(n ? `Não foi possível aceitar: ${e.message}` : `Não foi possível recusar. Tente de novo.`);
    } finally {
      l(null);
    }
  }
  let g = (e) =>
    (0, Z.jsxs)(`div`, {
      className: `mt-2 flex gap-2`,
      children: [
        (0, Z.jsx)(aaBotao, {
          disabled: c !== null,
          onClick: () => void h(e, !0),
          title: `Aceitar`,
          "aria-label": `Aceitar ${e.shortcut}`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `check`, size: 16 }),
        }),
        (0, Z.jsx)(aaBotao, {
          variant: `ghost`,
          disabled: c !== null,
          onClick: () => void h(e, !1),
          title: `Recusar`,
          "aria-label": `Recusar ${e.shortcut}`,
          className: `aa-icon-btn`,
          children: (0, Z.jsx)(N, { name: `x`, size: 16 }),
        }),
      ],
    });
  let _ = `rounded-md border border-gray-200 bg-white p-3 text-sm`,
    v;
  if (!e) v = (0, Z.jsx)(`p`, { className: `text-sm text-gray-500`, children: `Carregando…` });
  else if (!e.pasta)
    v = (0, Z.jsx)(`p`, {
      className: `text-sm text-gray-600`,
      children: `As ideias do gerente passam pela pasta de trabalho do grupo. Conecte a pasta em Geral para usar.`,
    });
  else if (e.role === `gerente`)
    v = (0, Z.jsxs)(Z.Fragment, {
      children: [
        (0, Z.jsxs)(`p`, {
          className: `text-sm text-gray-600`,
          children: [
            `Para enviar uma resposta rápida a um vendedor, use o botão de envio em `,
            (0, Z.jsx)(`a`, { href: `#respostas`, className: `underline`, children: `Respostas rápidas` }),
            `. O vendedor aceita ou recusa aqui em Ideias, no painel dele.`,
          ],
        }),
        f.length
          ? (0, Z.jsx)(`ul`, {
              className: `space-y-2`,
              children: f.map((e, t) =>
                (0, Z.jsxs)(
                  `li`,
                  {
                    className: _,
                    children: [
                      (0, Z.jsx)(`p`, { className: `font-medium`, children: String(e.shortcut ?? `Sugestão`).replace(/^\//, ``) }),
                      (0, Z.jsx)(`p`, {
                        className: `text-xs text-gray-600`,
                        children: Object.entries(e.status ?? {})
                          .map(([e, t]) => `${n.find((t) => t.id === e)?.name ?? `Vendedor`}: ${t}`)
                          .join(` · `),
                      }),
                    ],
                  },
                  e.id ?? t,
                ),
              ),
            })
          : (0, Z.jsx)(`p`, { className: `text-sm text-gray-500`, children: `Nenhuma ideia enviada ainda.` }),
      ],
    });
  else if (!n.length)
    v = (0, Z.jsx)(`p`, {
      className: `text-sm text-gray-500`,
      children: `Nenhuma ideia do gerente no momento. Quando ele enviar uma resposta rápida ou um follow-up, aparece aqui para você aceitar ou recusar.`,
    });
  else
    v = (0, Z.jsx)(`ul`, {
      className: `space-y-2`,
      children: n.map((e) =>
        e.kind === `followup`
          ? (0, Z.jsxs)(
              `li`,
              {
                className: _,
                children: [
                  (0, Z.jsx)(`p`, { className: `font-semibold`, children: `Follow-up: ${e.shortcut}` }),
                  (e.messages ?? []).map((e, t) =>
                    (0, Z.jsx)(`p`, { className: `line-clamp-2 text-xs text-gray-700`, children: e.text || `(só anexo)` }, t),
                  ),
                  (() => {
                    let t = o[e.id] ?? { campaignId: i[0]?.id ?? null, mode: `add` },
                      n = (n) => s((r) => ({ ...r, [e.id]: { ...t, ...n } }));
                    return (0, Z.jsxs)(`div`, {
                      className: `mt-2 space-y-1 text-xs`,
                      children: [
                        (0, Z.jsxs)(`label`, {
                          className: `block`,
                          children: [
                            `Colocar em `,
                            (0, Z.jsxs)(`select`, {
                              "aria-label": `Campanha`,
                              className: `rounded border border-gray-300`,
                              value: t.campaignId ?? ``,
                              onChange: (e) => n({ campaignId: e.target.value || null }),
                              children: [
                                i.map((e) => (0, Z.jsx)(`option`, { value: e.id, children: e.name }, e.id)),
                                (0, Z.jsx)(`option`, { value: ``, children: `Criar campanha nova` }),
                              ],
                            }),
                          ],
                        }),
                        t.campaignId &&
                          (0, Z.jsxs)(`div`, {
                            className: `flex gap-3`,
                            children: [
                              (0, Z.jsxs)(`label`, {
                                children: [
                                  (0, Z.jsx)(`input`, { type: `radio`, name: `aa-modo-${e.id}`, checked: t.mode === `add`, onChange: () => n({ mode: `add` }) }),
                                  ` Adicionar às minhas (até 4)`,
                                ],
                              }),
                              (0, Z.jsxs)(`label`, {
                                children: [
                                  (0, Z.jsx)(`input`, { type: `radio`, name: `aa-modo-${e.id}`, checked: t.mode === `replace`, onChange: () => n({ mode: `replace` }) }),
                                  ` Substituir as minhas`,
                                ],
                              }),
                            ],
                          }),
                      ],
                    });
                  })(),
                  g(e),
                ],
              },
              e.id,
            )
          : (0, Z.jsxs)(
              `li`,
              {
                className: _,
                children: [
                  (0, Z.jsx)(`p`, { className: `font-semibold`, children: `Resposta rápida: ${String(e.shortcut ?? ``).replace(/^\//, ``)}` }),
                  (0, Z.jsx)(`p`, { className: `whitespace-pre-wrap text-xs text-gray-700`, children: e.text }),
                  (e.attachments ?? []).length > 0 &&
                    (0, Z.jsxs)(`p`, { className: `text-xs text-gray-500`, children: [`Anexos: `, e.attachments.map((e) => e.name).join(`, `)] }),
                  g(e),
                ],
              },
              e.id,
            ),
      ),
    });
  return (0, Z.jsxs)(`main`, {
    className: `mx-auto max-w-2xl space-y-4 p-6`,
    children: [
      (0, Z.jsx)(`h1`, { className: `text-xl font-semibold`, children: `Ideias` }),
      v,
      u && (0, Z.jsx)(`p`, { role: `alert`, className: `text-sm text-red-700`, children: u }),
    ],
  });
}
function W0({ page: e }) {
  return e === `inicio`
    ? (0, Z.jsx)(g0, {})
    : e === `kanban`
    ? (0, Z.jsx)(aaKanbanPagina, {})
    : e === `config`
      ? (0, Z.jsx)(Zn, {})
      : e === `backup`
        ? (0, Z.jsx)(zt, {})
        : e === `licenca`
          ? (0, Z.jsx)(i0, {})
          : e === `fluxos`
            ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(C1, {}) })
            : e === `dashboard`
              ? (0, Z.jsx)(ir, {})
              : e === `followup`
                ? (0, Z.jsx)(P1, {})
                : e === `atendimento`
                  ? (0, Z.jsx)(Pt, {})
                  : e === `pendencias`
                    ? (0, Z.jsx)(y0, {})
                    : e === `vendedores`
                      ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(D0, {}) })
                      : e === `distribuicao`
                        ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(sr, {}) })
                        : e === `funil`
                          ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(z1, {}) })
                          : e === `kits`
                            ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(K1, {}) })
                            : e === `bot`
                            ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(aaBotPagina, {}) })
                            : e === `respostas`
                            ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(aaRespostasPagina, {}) })
                            : e === `ia`
                            ? (0, Z.jsx)(F0, { children: (0, Z.jsx)(aaIaPagina, {}) })
                            : e === `ideias`
                            ? (0, Z.jsx)(aaIdeiasPagina, {})
                            : (0, Z.jsx)(`main`, {
                                className: `p-6 text-center text-sm text-gray-500`,
                                children: `Em breve`,
                              });
}
function G0() {
  let [e, t] = (0, X.useState)(() => P0(location.hash));
  return (
    (0, X.useEffect)(() => {
      let e = () => t(P0(location.hash));
      return (
        window.addEventListener(`hashchange`, e),
        () => window.removeEventListener(`hashchange`, e)
      );
    }, []),
    (0, Z.jsx)(U0, { page: e, children: (0, Z.jsx)(W0, { page: e }) })
  );
}
(ue(`brisa`),
  Y()
    .then((e) => {
      (ue(e.palette), E(e.fontScale));
    })
    .catch(() => {}),
  (0, Tt.createRoot)(document.getElementById(`root`)).render(
    (0, Z.jsx)(G0, {}),
  ));
