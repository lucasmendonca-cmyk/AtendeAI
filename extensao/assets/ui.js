import {
  $ as e,
  At as t,
  Bt as n,
  C as r,
  Dt as i,
  Et as a,
  F as o,
  Gt as s,
  H as c,
  I as l,
  It as u,
  J as d,
  Jt as f,
  K as p,
  Kt as m,
  L as h,
  Mt as g,
  N as _,
  Ot as v,
  P as y,
  Q as b,
  Qt as x,
  R as ee,
  Rt as S,
  U as C,
  Ut as w,
  Vt as te,
  W as ne,
  Wt as T,
  X as re,
  Xt as E,
  Y as ie,
  Z as ae,
  Zt as D,
  _ as oe,
  _t as O,
  a as k,
  b as se,
  ct as A,
  d as ce,
  dn as le,
  dt as ue,
  f as de,
  ft as fe,
  g as pe,
  gt as me,
  h as he,
  hn as j,
  it as ge,
  jt as _e,
  kt as M,
  ln as ve,
  lt as N,
  mn as ye,
  mt as P,
  n as be,
  o as xe,
  ot as F,
  p as Se,
  pt as Ce,
  qt as we,
  s as Te,
  st as I,
  t as Ee,
  tn as De,
  tt as Oe,
  u as ke,
  un as Ae,
  ut as L,
  v as je,
  vt as Me,
  w as Ne,
  wt as Pe,
  x as Fe,
  y as Ie,
  zt as Le,
} from "./shared.js";
var Re = 6e4,
  ze = (e, t) => !e.lateAt && (e.responseMs ?? 0) <= t * Re;
function R(e, t) {
  if (e === `tudo`) return -1 / 0;
  let n = e === `hoje` ? 0 : e === `7d` ? 6 : 29;
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() - n).getTime();
}
function z(e, t, n) {
  let r = t.map((e) => e.responseMs ?? 0).sort((e, t) => e - t),
    i = r.length,
    a = t.filter((e) => ze(e, n)).length,
    o = i >> 1;
  return {
    esperas: e.length + i,
    respondidas: i,
    mediaMs: i ? r.reduce((e, t) => e + t, 0) / i : null,
    medianaMs: i ? (i % 2 ? r[o] : (r[o - 1] + r[o]) / 2) : null,
    noPrazoPct: i ? Math.round((a / i) * 1e3) / 10 : null,
    piorMs: i ? r[i - 1] : null,
    abertasAgora: e.length,
    atrasadasAgora: e.filter((e) => e.lateAt).length,
  };
}
function Be(e, t, n) {
  let r = e.sla?.metaMin ?? 15,
    i = R(t, n),
    a = (e) => Date.parse(e.openedAt) >= i,
    o = Object.values(e.waits ?? {}).filter(a),
    s = (e.waitLog ?? [])
      .filter((e) => e.closedAt && e.responseMs !== null)
      .filter(a);
  return {
    rows: e.sellers.map((e) => ({
      sellerId: e.id,
      name: e.name,
      ...z(
        o.filter((t) => t.ownerId === e.id),
        s.filter((t) => t.ownerId === e.id),
        r,
      ),
    })),
    totais: z(o, s, r),
  };
}
var Ve = (e) => (e === null ? `` : (e / Re).toFixed(1).replace(`.`, `,`)),
  He = (e) => (e === null ? `` : e.toFixed(1).replace(`.`, `,`));
function Ue(e, t) {
  let n = (e) => e.replace(/[;\r\n"]/g, ` `).replace(/^([=+\-@])/, `'$1`),
    r = (e, t) =>
      [
        n(e),
        t.esperas,
        t.respondidas,
        Ve(t.mediaMs),
        Ve(t.medianaMs),
        He(t.noPrazoPct),
        Ve(t.piorMs),
        t.abertasAgora,
        t.atrasadasAgora,
      ].join(`;`);
  return [
    `Vendedor;Esperas;Respondidas;Média (min);Mediana (min);% no prazo;Pior (min);Abertas agora;Atrasadas agora`,
    ...e.rows.map((e) =>
      r(t.find((t) => t.id === e.sellerId)?.name ?? e.name, e),
    ),
    ...(e.rows.length > 1 ? [r(`Total`, e.totais)] : []),
  ].join(`
`);
}
var We = class extends Error {
    constructor(e = `A pasta de trabalho não está acessível.`, t) {
      (super(e, t), (this.name = `FolderOfflineError`));
    }
  },
  Ge = (e) => e.split(`/`).filter(Boolean),
  Ke = (e) => [`NotFoundError`, `TypeMismatchError`].includes(e?.name ?? ``),
  qe = () =>
    typeof FileSystemFileHandle < `u` &&
    `move` in FileSystemFileHandle.prototype;
function Je(e) {
  async function t(t, n) {
    let r = e;
    for (let e of t)
      try {
        r = await r.getDirectoryHandle(e, { create: n });
      } catch (e) {
        if (Ke(e)) return null;
        throw e;
      }
    return r;
  }
  async function n(e) {
    let n = Ge(e),
      r = n.pop(),
      i = await t(n, !1);
    if (!i) return null;
    try {
      return await (await i.getFileHandle(r)).getFile();
    } catch (e) {
      if (Ke(e)) return null;
      throw e;
    }
  }
  async function r(e, n) {
    let r = Ge(e),
      i = r.pop(),
      a = await t(r, !0),
      o = async (e) => {
        let t = await e.createWritable();
        (await t.write(n), await t.close());
      };
    if (!qe()) {
      await o(await a.getFileHandle(i, { create: !0 }));
      return;
    }
    let s = await a.getFileHandle(i + `.tmp`, { create: !0 });
    await o(s);
    try {
      await s.move(i);
    } catch {
      (await o(await a.getFileHandle(i, { create: !0 })),
        await a.removeEntry(i + `.tmp`).catch(() => {}));
    }
  }
  let i = async (e) => {
    try {
      return await e();
    } catch (e) {
      throw e instanceof We ? e : new We(void 0, { cause: e });
    }
  };
  return {
    readText: (e) => i(async () => (await n(e))?.text() ?? null),
    readBlob: (e) => i(async () => (await n(e)) ?? null),
    writeText: (e, t) => i(() => r(e, t)),
    writeBlob: (e, t) => i(() => r(e, t)),
    list: (e) =>
      i(async () => {
        let n = await t(Ge(e), !1);
        if (!n) return [];
        let r = [];
        for await (let [e] of n.entries()) r.push(e);
        return r;
      }),
    remove: (e) =>
      i(async () => {
        let n = Ge(e),
          r = n.pop(),
          i = await t(n, !1);
        if (i)
          try {
            await i.removeEntry(r);
          } catch (e) {
            if (!Ke(e)) throw e;
          }
      }),
  };
}
var Ye = `folder`,
  Xe = { mode: `readwrite` };
function Ze() {
  return window.showDirectoryPicker(Xe);
}
async function B(e) {
  await j.kv.put({ key: Ye, value: e });
}
async function Qe() {
  let e = await j.kv.get(Ye);
  if (!e?.value) return null;
  let t = e.value;
  return { handle: t, permission: await t.queryPermission(Xe) };
}
async function $e() {
  let e = await j.kv.get(Ye);
  return e?.value ? (await e.value.requestPermission(Xe)) === `granted` : !1;
}
async function et() {
  let e = await Qe();
  return e && e.permission === `granted` ? Je(e.handle) : null;
}
var tt = (e) =>
    String(e ?? ``)
      .trim()
      .slice(0, 40),
  nt = (e, t) => (t && Object.hasOwn(t, e) ? t[e] : e);
function rt(e, t) {
  return !e || !Object.hasOwn(e, t)
    ? e
    : Object.fromEntries(Object.entries(e).filter(([e]) => e !== t));
}
function it(e, t, n) {
  let r = Object.entries(e ?? {}).map(([e, r]) => [e, r === t ? n : r]);
  return Object.fromEntries([...r, [t, n]].filter(([e]) => e !== n));
}
function at(e) {
  let t = e.replace(/\D/g, ``);
  return t.length === 10 || t.length === 11
    ? `55` + t
    : t.length === 12 || t.length === 13
      ? t
      : null;
}
var ot = 864e5;
function st(e) {
  let { lead: t, msg: n, settings: r, now: i } = e;
  return !r.botEnabled ||
    e.hasActiveSession ||
    n.isGroup ||
    n.isStatus ||
    n.fromMe ||
    !F(n.chatId) ||
    t?.noAutomation ||
    t?.botOff
    ? !1
    : ct(t, i, r.retornoDias);
}
function ct(e, t, n) {
  if (!e) return !0;
  let r = [e.lastInboundAt, e.lastOutboundAt]
    .filter((e) => !!e)
    .map((e) => Date.parse(e));
  return !r.length || t.getTime() - Math.max(...r) > n * ot;
}
function lt(e) {
  let [t, n] = e.split(`:`).map(Number);
  return t * 60 + (n || 0);
}
var ut = (e) => e.getDay();
function dt(e, t) {
  let n = e[ut(t)];
  if (!n) return !1;
  let r = t.getHours() * 60 + t.getMinutes();
  return r >= lt(n.open) && r < lt(n.close);
}
function ft(e, t) {
  let n = t.getHours() * 60 + t.getMinutes();
  for (let r = 0; r <= 7; r++) {
    let i = new Date(t.getFullYear(), t.getMonth(), t.getDate() + r),
      a = e[ut(i)];
    if (a && lt(a.open) < lt(a.close) && (r > 0 || lt(a.open) > n)) return L(i);
  }
  return `nunca`;
}
function pt(e, t) {
  return e.ownerId === t.id
    ? `meu`
    : e.ownerId === null
      ? t.perms.pegarFila
        ? `pegar`
        : t.visibility === `meus`
          ? null
          : `ler`
      : t.visibility === `todos`
        ? `ler`
        : null;
}
function mt(e, t, n) {
  if (t !== `vendedor`) return `editar`;
  if (!n) return null;
  let r = pt({ ownerId: e?.ownerId ?? null }, n);
  return r === `meu` ? `editar` : r;
}
var ht = `Sem retorno após follow-up`,
  gt = `Respondeu ao follow-up`,
  _t = `perdido`,
  vt = 864e5;
function yt(e, t = `followup`) {
  return {
    id: e,
    name: t === `comunicado` ? `Comunicado` : `Follow-up`,
    kind: t,
    tags: [],
    stageIds: t === `comunicado` ? [] : [_t],
    allStages: !1,
    kitIds: [],
    enabled: !1,
    lostAfterDays: 3,
    attemptEveryDays: 3,
    maxAttempts: t === `comunicado` ? 1 : 3,
    days: [1, 2, 3, 4, 5],
    window: { start: `09:00`, end: `17:00` },
    gapSec: { min: 90, max: 300 },
    perHour: 10,
    messages: [],
  };
}
var bt = (e, t, n, r) => {
    let i = Math.round(Number(e));
    return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
  },
  xt = (e, t) => bt(t ?? e.perHour, 1, 30, 10),
  St = (e) => [
    ...new Set(
      (Array.isArray(e) ? e : []).filter((e) => typeof e == `string` && !!e),
    ),
  ];
function Ct(e) {
  let t = bt(e.gapSec?.min, 0, 3600, 90),
    { stageId: n, ...r } = e,
    i = !Array.isArray(e.stageIds),
    a = [...new Set((e.tags ?? []).map((e) => e.trim()).filter(Boolean))],
    o = e.allStages === !0 || (i && e.kind === `comunicado` && a.length > 0),
    s = e.kind === `comunicado` ? [] : [typeof n == `string` && n ? n : _t],
    c = i ? s : St(e.stageIds);
  return {
    ...r,
    tags: a,
    stageIds: c,
    allStages: o,
    kitIds: St(e.kitIds),
    lostAfterDays: bt(e.lostAfterDays, 1, 365, 3),
    attemptEveryDays: bt(e.attemptEveryDays, 1, 365, 3),
    maxAttempts: e.kind === `comunicado` || e.maxAttempts === 1 ? 1 : 3,
    gapSec: { min: t, max: Math.max(t, bt(e.gapSec?.max, 0, 3600, 300)) },
    perHour: bt(e.perHour, 1, 30, 10),
    messages: (e.messages ?? []).slice(0, 4),
  };
}
var wt = (e, t) =>
    e.allStages
      ? e.kind === `comunicado`
        ? t.map((e) => e.id)
        : t
            .filter((t) => t.mark === `aberto` || e.stageIds.includes(t.id))
            .map((e) => e.id)
      : e.stageIds,
  Tt = (e, t) =>
    e
      .filter((e) => e.enabled && e.kind === `followup`)
      .flatMap((e) => wt(e, t));
function Et(e, t) {
  let n = w(e),
    r = t.filter((e) => !e.allStages && e.stageIds.length === 1);
  return E(e, Tt(t, n), Tt(r, n));
}
function Dt(e, t) {
  return !e.allStages && !e.stageIds.length
    ? `Escolha pelo menos uma etapa (ou Todas).`
    : !e.allStages && t && !e.stageIds.some((e) => T(t, e))
      ? `A etapa deste follow-up foi excluída do funil. Escolha outra etapa.`
      : e.messages.some((e) => e.text.trim() || e.attachments.length)
        ? e.days.length
          ? e.window.start < e.window.end
            ? null
            : `O horário de início precisa ser antes do fim.`
          : `Escolha pelo menos um dia da semana.`
        : `Escreva pelo menos uma mensagem.`;
}
var Ot = (e) => {
  let [t, n] = e.split(`:`).map(Number);
  return t * 60 + (n || 0);
};
function kt(e, t) {
  if (!e.days.includes(t.getDay())) return !1;
  let n = t.getHours() * 60 + t.getMinutes();
  return n >= Ot(e.window.start) && n < Ot(e.window.end);
}
var V = (e) => (e ? Date.parse(e) : NaN);
function At(e, t, n, r) {
  let i = r.lost;
  return i === null
    ? []
    : e
        .filter((e) => {
          if (
            e.stage === i ||
            f(r.funnel, e.stage) !== `aberto` ||
            !e.lastInboundAt ||
            !e.lastOutboundAt ||
            r.followupStages.includes(e.stage) ||
            zt(e) !== void 0
          )
            return !1;
          let a = V(e.lastOutboundAt);
          return (
            a > V(e.lastInboundAt) && n.getTime() - a >= t.lostAfterDays * vt
          );
        })
        .map((e) => ({ leadId: e.id, to: i }));
}
var jt = (e, t) =>
    (e.ownerId !== null && e.ownerId === t.sellerId) ||
    (e.ownerId === null && t.role === `gerente`),
  Mt = (e) => {
    let t = e.followupLastAt,
      n = e.lastOutboundAt;
    return !t && !n ? D(e, e.stage) : t ? (n ? (t > n ? t : n) : t) : n;
  },
  Nt = (e, t) => !t.length || e.tags.some((e) => t.includes(e)),
  Pt = (e, t) =>
    !t.length || t.some((t) => !!e.kits && Object.hasOwn(e.kits, t)),
  Ft = (e, t, n) =>
    ((t.allStages && t.kind === `comunicado`) || wt(t, n).includes(e.stage)) &&
    Pt(e, t.kitIds) &&
    Nt(e, t.tags),
  It = (e) =>
    Wt(e.history)
      .filter((e) => e.type === `etapa`)
      .at(-1)?.reason === ht,
  Lt = (e, t) =>
    e.history.some(
      (e) => e.type === `comunicado_enviado` && e.campaignId === t,
    );
function Rt(e, t, n, r, a = g) {
  return e.filter((e) => {
    if (
      e.noAutomation ||
      e.followupOff ||
      e.lastInboundAt === null ||
      !jt(e, n) ||
      i(e) ||
      !Ft(e, t, a)
    )
      return !1;
    if (t.kind === `comunicado`) return !Lt(e, t.id);
    if (e.followupAttempts >= t.maxAttempts) return !1;
    let o = t.allStages || t.stageIds.length > 1;
    if (o && It(e)) return !1;
    let s = V(Mt(e));
    return !Number.isFinite(s) || V(e.lastInboundAt) > s
      ? !1
      : e.followupLastAt
        ? r.getTime() - V(e.followupLastAt) >= t.attemptEveryDays * vt
        : !o || r.getTime() - s >= t.attemptEveryDays * vt;
  });
}
var zt = (e) => {
  let t = D(e, e.stage) ?? ``;
  return e.history
    .filter((e) => e.type === `followup_enviado` && e.at >= t)
    .sort((e, t) => e.at.localeCompare(t.at))
    .at(-1);
};
function Bt(e, t, n) {
  return n.exhausted === null
    ? []
    : e
        .filter((e) => {
          if (e.stage === n.exhausted) return !1;
          let r = zt(e);
          return !r?.concludeAt || !(V(r.concludeAt) <= t.getTime())
            ? !1
            : !(V(e.lastInboundAt) > V(r.at));
        })
        .map((e) => e.id);
}
var Vt = (e) => e.normalize(`NFD`).replace(/[̀-ͯ]/g, ``).toLowerCase().trim();
function Ht(e) {
  return /^(sair|parar|pare|nao quero|cancelar)\b/.test(Vt(e));
}
function Ut(e, t, n) {
  let r = e.length > 1 ? e.filter((e) => e.id !== n) : e,
    i = r.length ? r : e;
  return i[Math.min(i.length - 1, Math.floor(t() * i.length))];
}
var Wt = (e) => [...e].sort((e, t) => e.at.localeCompare(t.at));
function Gt(e, t, n) {
  if (n.exhausted === null || e.stage !== n.exhausted) return !1;
  let r = Wt(e.history),
    i = r.at(-1);
  if (
    !i ||
    i.type !== `etapa` ||
    i.to !== n.exhausted ||
    i.reason !== `Sem retorno após follow-up`
  )
    return !1;
  let a = r.filter((e) => e.type === `followup_enviado`).at(-1);
  return !!a && i.at >= a.at && t > a.at;
}
var Kt = (e) => zt(e) !== void 0;
function qt(e, t, n) {
  return n.reply === null || e.stage === n.reply
    ? !1
    : e.stage === n.lost || n.replyTargets.includes(e.stage) || Kt(e)
      ? !0
      : Gt(e, t, n);
}
function Jt(e, t, n) {
  let r = !e.lastInboundAt || t > e.lastInboundAt ? t : e.lastInboundAt;
  if (!qt(e, t, n)) return { ...e, lastInboundAt: r };
  let i = Gt(e, t, n) || e.followupAttempts > 0,
    a = [
      ...e.history,
      {
        at: t,
        type: `etapa`,
        from: e.stage,
        to: n.reply,
        reason: i ? gt : `Cliente voltou a falar`,
      },
    ];
  return (
    i && a.push({ at: t, type: `followup_respondido` }),
    { ...e, lastInboundAt: r, stage: n.reply, followupAttempts: 0, history: a }
  );
}
var H = { ok: !0 },
  U = (e) => ({ ok: !1, reason: e }),
  Yt = (e, t, n, r, i) => ({
    id: t,
    phone: n,
    name: r,
    ownerId: null,
    provisional: !1,
    stage: te(w(e)),
    tags: [],
    noAutomation: !1,
    followupAttempts: 0,
    followupLastAt: null,
    lastInboundAt: null,
    lastOutboundAt: null,
    firstResponseMs: null,
    value: null,
    origin: null,
    history: [],
    ...(i ? { createdAt: i } : {}),
  }),
  W = (e) => typeof e == `string` && e.length > 0,
  Xt = (e, t) => W(t) && e.sellers.some((e) => e.id === t),
  Zt = (e, t) => W(t) && e.sellers.some((e) => e.id === t && !!e.deactivation),
  Qt = (e) => W(e) && Number.isFinite(Date.parse(e)),
  $t = (e, t) => (!e || t > e ? t : e),
  en = (e, t) =>
    W(t) && F(t) && Object.hasOwn(e.leads, t) ? e.leads[t] : void 0,
  tn = (e) =>
    e.history.reduce(
      (e, t) =>
        t.type === `etapa` ? Math.max(e, Date.parse(t.reqAt ?? t.at) || 0) : e,
      0,
    );
function nn(e, t) {
  (t.waits !== e.waits && (e.waits = t.waits),
    t.waitLog !== e.waitLog && (e.waitLog = t.waitLog));
}
function rn(r, a, s, u) {
  let d = s.perms,
    f = en(r, a.leadId),
    p = (e, t) => {
      e.history.push({ at: u, ...t });
    },
    m = (e) => e.ownerId === s.id || d.distribuir,
    g = (e, t) => p(e, { ...t, ...(Qt(a.at) ? { reqAt: a.at } : {}) }),
    _ = (e) => {
      (r.tags.includes(e) || r.tags.push(e),
        r.removedTags?.includes(e) &&
          (r.removedTags = r.removedTags.filter((t) => t !== e)));
      let t = rt(r.renamedTags, e);
      t !== r.renamedTags && (r.renamedTags = t);
    },
    y = (e, t) => {
      nn(r, l(r, e.id, t, e.ownerId, u));
      let n = b(r, e.id, e.ownerId, u);
      n !== r && (r.tasks = n.tasks);
    };
  switch (a.kind) {
    case `pegar`:
      return d.pegarFila
        ? f
          ? f.ownerId
            ? U(`ja_atribuido`)
            : ((f.ownerId = s.id),
              g(f, { type: `atribuido`, from: null, to: s.id }),
              y(f, null),
              H)
          : U(`invalido`)
        : U(`sem_permissao`);
    case `provisorio`: {
      if (!W(a.leadId) || !F(a.leadId)) return U(`invalido`);
      let e = f;
      if (!e) {
        let t = a.leadId.split(`@`)[0];
        e = r.leads[a.leadId] = Yt(r, a.leadId, t, t, u);
      }
      return e.ownerId && e.ownerId !== s.id
        ? U(`ja_atribuido`)
        : (e.ownerId ||
            ((e.ownerId = s.id),
            g(e, { type: `atribuido`, from: null, to: s.id }),
            y(e, null)),
          (e.provisional = !1),
          H);
    }
    case `transferir`: {
      if (!d.transferir) return U(`sem_permissao`);
      if (!f || !Xt(r, a.to)) return U(`invalido`);
      if (Zt(r, a.to)) return U(`desativado`);
      if (!m(f)) return U(`sem_permissao`);
      let e = f.ownerId;
      return (
        e === a.to ||
          ((f.ownerId = a.to),
          delete f.returnTo,
          delete f.conclusion,
          g(f, { type: `transferido`, from: e, to: a.to }),
          y(f, e)),
        H
      );
    }
    case `etapa`: {
      if (!d.moverFunil) return U(`sem_permissao`);
      if (!f || !W(a.stage) || !T(w(r), a.stage)) return U(`invalido`);
      if (!m(f)) return U(`sem_permissao`);
      if (f.stage === a.stage) return H;
      if (Date.parse(a.at) < tn(f)) return U(`invalido`);
      let e = n(f, a.stage, u);
      return (
        (e.history[e.history.length - 1].reqAt = a.at),
        Object.assign(f, e),
        H
      );
    }
    case `valor`:
      return !f || !(a.value === null || ge(a.value))
        ? U(`invalido`)
        : f.ownerId === s.id
          ? ((f.value = a.value), H)
          : U(`sem_permissao`);
    case `origem`:
      return !f ||
        !(
          a.origin === null ||
          (W(a.origin) && (r.origins ?? o()).some((e) => e.id === a.origin))
        )
        ? U(`invalido`)
        : m(f)
          ? ((f.origin = a.origin), H)
          : U(`sem_permissao`);
    case `etiqueta`: {
      if (!f || !W(a.tag) || typeof a.add != `boolean`) return U(`invalido`);
      if (!m(f)) return U(`sem_permissao`);
      let e = tt(a.tag);
      if (!e) return U(`invalido`);
      if (a.add) {
        if (!r.tags.includes(e)) {
          if (!d.etiquetas) return U(`sem_permissao`);
          if (r.removedTags?.includes(e) && a.nova !== !0) return U(`invalido`);
          _(e);
        }
        f.tags.includes(e) || f.tags.push(e);
      } else {
        let t = r.tags.includes(e) ? e : nt(e, r.renamedTags);
        f.tags = f.tags.filter((n) => n !== a.tag && n !== e && n !== t);
      }
      return H;
    }
    case `nova_etiqueta`: {
      if (!d.etiquetas) return U(`sem_permissao`);
      let e = W(a.tag) ? tt(a.tag) : ``;
      return !e ||
        (!r.tags.includes(e) && r.removedTags?.includes(e) && a.nova !== !0)
        ? U(`invalido`)
        : (_(e), H);
    }
    case `ausente`: {
      if (typeof a.value != `boolean`) return U(`invalido`);
      let e = r.sellers.find((e) => e.id === s.id);
      return e ? ((e.absent = a.value), H) : U(`invalido`);
    }
    case `csv`: {
      if (!d.importarCsv) return U(`sem_permissao`);
      if (!Array.isArray(a.rows)) return U(`invalido`);
      let e = a.rows;
      if (
        !e.every(
          (e) =>
            !!e &&
            typeof e == `object` &&
            typeof e.phone == `string` &&
            Array.isArray(e.tags) &&
            e.tags.every(W),
        )
      )
        return U(`invalido`);
      for (let t of e) {
        let e = at(t.phone);
        if (!e) continue;
        let n = `${e}@c.us`,
          i = W(t.name) ? t.name : e,
          a = en(r, n) ?? (r.leads[n] = Yt(r, n, e, i));
        for (let e of t.tags) {
          let t = r.tags.includes(e) ? e : nt(e, r.renamedTags);
          (!r.removedTags?.includes(t) || r.tags.includes(t)) &&
            (_(t), a.tags.includes(t) || a.tags.push(t));
        }
      }
      return H;
    }
    case `distribuir`: {
      if (!d.distribuir) return U(`sem_permissao`);
      if (!f || !Xt(r, a.to)) return U(`invalido`);
      if (Zt(r, a.to)) return U(`desativado`);
      let e = f.ownerId;
      return (
        e === a.to ||
          ((f.ownerId = a.to),
          delete f.returnTo,
          delete f.conclusion,
          g(f, { type: e ? `transferido` : `atribuido`, from: e, to: a.to }),
          y(f, e)),
        H
      );
    }
    case `followup`: {
      let e = a.sentAt;
      if (
        !f ||
        !W(a.campaignId) ||
        !Qt(e) ||
        !Number.isInteger(a.attempt) ||
        a.attempt < 1 ||
        a.attempt > 3
      )
        return U(`invalido`);
      let t = a.comunicado === !0 ? `comunicado_enviado` : `followup_enviado`;
      (f.history.some(
        (n) => n.type === t && n.at === e && n.campaignId === a.campaignId,
      ) ||
        f.history.push({
          at: e,
          type: t,
          campaignId: a.campaignId,
          ...(t === `followup_enviado` && Qt(a.concludeAt)
            ? { concludeAt: a.concludeAt }
            : {}),
        }),
        (f.lastOutboundAt = $t(f.lastOutboundAt, e)));
      let n = W(a.stage) ? a.stage : _t;
      return (
        t === `followup_enviado` &&
          f.stage === n &&
          ((f.followupAttempts = Math.max(f.followupAttempts, a.attempt)),
          (f.followupLastAt = $t(f.followupLastAt, e))),
        H
      );
    }
    case `respondeu`: {
      if (!f || !Qt(a.inboundAt)) return U(`invalido`);
      let e =
        W(a.followupStage) && f.ownerId === s.id && f.stage === a.followupStage
          ? [a.followupStage]
          : [];
      return (Object.assign(f, Jt(f, a.inboundAt, E(r, e))), H);
    }
    case `espera`:
      return !W(a.leadId) ||
        !F(a.leadId) ||
        !Qt(a.inboundAt) ||
        (a.reason !== void 0 &&
          a.reason !== `cliente` &&
          a.reason !== `humano_pedido`)
        ? U(`invalido`)
        : (f &&
            ((f.lastInboundAt = $t(f.lastInboundAt, a.inboundAt)),
            nn(
              r,
              c(r, f.id, a.inboundAt, a.reason ?? `cliente`, a.botAtivo === !0),
            )),
          H);
    case `respondido`:
      return !f || !Qt(a.sentAt)
        ? U(`invalido`)
        : ((f.lastOutboundAt = $t(f.lastOutboundAt, a.sentAt)),
          nn(r, h(r, f.id, a.sentAt)),
          H);
    case `pendencia`: {
      let t = a.task;
      if (!t || typeof t != `object`) return U(`invalido`);
      if (t.op === `criar`) {
        let n = re(t.text),
          i = en(r, t.leadId);
        return !W(t.id) || !n || !Oe(t.dueAt) || !i || e(r, t.id)
          ? U(`invalido`)
          : i.ownerId === s.id
            ? ((r.tasks = {
                ...r.tasks,
                [t.id]: {
                  id: t.id,
                  leadId: i.id,
                  text: n,
                  dueAt: t.dueAt,
                  createdBy: s.id,
                  assignee: s.id,
                  state: `aberta`,
                  rejectReason: null,
                  createdAt: u,
                  updatedAt: u,
                },
              }),
              H)
            : U(`sem_permissao`);
      }
      if (t.op === `resolver`) {
        let n = e(r, t.id);
        return !n ||
          n.state !== `aberta` ||
          !Qt(a.at) ||
          Date.parse(a.at) < Date.parse(n.updatedAt)
          ? U(`invalido`)
          : n.assignee === s.id
            ? ((r.tasks = {
                ...r.tasks,
                [n.id]: {
                  ...n,
                  state: `resolvida`,
                  rejectReason: null,
                  updatedAt: u,
                },
              }),
              H)
            : U(`sem_permissao`);
      }
      if (t.op === `editar`) {
        // 1.2.0: o dono da pendência corrige texto e prazo enquanto ela está aberta.
        let n = e(r, t.id),
          i = t.text === void 0 ? void 0 : re(t.text);
        return !n ||
          n.state !== `aberta` ||
          i === null ||
          (t.dueAt !== void 0 && !Oe(t.dueAt))
          ? U(`invalido`)
          : n.assignee === s.id
            ? ((r.tasks = {
                ...r.tasks,
                [n.id]: {
                  ...n,
                  ...(i ? { text: i } : {}),
                  ...(t.dueAt ? { dueAt: t.dueAt } : {}),
                  editedAt: u,
                  editedBy: s.id,
                  updatedAt: u,
                },
              }),
              H)
            : U(`sem_permissao`);
      }
      return U(`invalido`);
    }
    case `supervisor`: {
      let e = a.op;
      if (s.supervisor !== !0 && s.perms?.supervisor !== !0) return U(`sem_permissao`);
      if (!e || typeof e != `object` || !aaOpsSupervisor.has(e.t)) return U(`invalido`);
      if (e.t === `updateSeller` && e.id === s.id && e.patch?.perms) return U(`sem_permissao`);
      let t;
      try {
        t = kn(r, En(e));
      } catch {
        return U(`invalido`);
      }
      for (let e of Object.keys(r)) e in t || delete r[e];
      return (Object.assign(r, t), H);
    }
    case `kit`: {
      let e = a.kit;
      if (!f || !e || !W(e.kitId)) return U(`invalido`);
      if (pt(f, s) === null) return U(`sem_permissao`);
      if (e.op === `aplicar`) {
        if (!P(r.kits, e.kitId)) return U(`invalido`);
        r.leads[f.id] = me(f, e.kitId);
      } else if (e.op === `remover`) return U(`sem_permissao`);
      else if (e.op === `marcar`) {
        if (!W(e.itemId) || typeof e.done != `boolean`) return U(`invalido`);
        Ce(r.kits, e.kitId, e.itemId) &&
          (r.leads[f.id] = O(f, e.kitId, e.itemId, e.done));
      } else return U(`invalido`);
      return H;
    }
    case `concluir`:
      return f
        ? f.ownerId === s.id
          ? i(f)
            ? H
            : !Qt(a.at) || Date.parse(a.at) < v(f)
              ? U(`invalido`)
              : ((r.leads[f.id] = t(f, s.id, u)), H)
          : U(`sem_permissao`)
        : U(`invalido`);
    case `optout`:
      if (!f) return U(`invalido`);
      if (a.modulo === `bot`) f.botOff = !0;
      else if (a.modulo === `followup`) f.followupOff = !0;
      else if (a.modulo === void 0) f.noAutomation = !0;
      else return U(`invalido`);
      return H;
    default:
      return U(`invalido`);
  }
}
function an(e, t, n) {
  let r = [];
  for (let n of t) {
    let t = e.acks[n.pcId]?.lastReqSeq ?? 0;
    for (let e of Array.isArray(n.items) ? n.items : [])
      e && typeof e == `object` && e.seq > t && r.push({ pcId: n.pcId, r: e });
  }
  if (!r.length) return e;
  let i = (e) => {
      let t = Date.parse(e.at);
      return Number.isNaN(t) ? 0 : t;
    },
    a = (e, t) => (e < t ? -1 : +(e > t));
  r.sort((e, t) => i(e.r) - i(t.r) || a(String(e.r.reqId), String(t.r.reqId)));
  let o = structuredClone(e);
  for (let { pcId: e, r: t } of r) {
    let r = o.acks[e] ?? (o.acks[e] = { lastReqSeq: 0, results: {} }),
      i = n.sellerByPc[e],
      a = i && o.sellers.find((e) => e.id === i.id),
      s = a?.deactHistory?.at(-1)?.reactivatedAt,
      c =
        !!a &&
        (!!a.deactivation || (!!s && !(Date.parse(t.at) > Date.parse(s)))),
      l;
    try {
      let e = structuredClone(o);
      ((l = i ? (c ? U(`sem_permissao`) : rn(e, t, i, n.now)) : U(`invalido`)),
        l.ok && Object.assign(o, { ...e, acks: o.acks }));
    } catch {
      l = U(`invalido`);
    }
    ((r.results[String(t.reqId)] = l),
      Number.isFinite(t.seq) && (r.lastReqSeq = Math.max(r.lastReqSeq, t.seq)));
  }
  return ((o.rev += 1), (o.updatedAt = n.now), o);
}
// 1.2.0: contato com dono que não existe mais (vendedor excluído em versão antiga ou por sincronia
// atrasada) ficava "atendido por outro vendedor" para todo mundo. O gerente devolve para a fila.
function aaSemDonoOrfaos(e, t = A()) {
  let n = new Set(e.sellers.map((e) => e.id)),
    r = Object.values(e.leads).filter((e) => e.ownerId && !n.has(e.ownerId));
  if (!r.length) return e;
  let i = structuredClone(e);
  for (let e of r) {
    let n = i.leads[e.id];
    n.history.push({
      at: t,
      type: `transferido`,
      from: n.ownerId,
      to: null,
      reason: `Vendedor não existe mais`,
    });
    n.ownerId = null;
    delete n.conclusion;
  }
  return ((i.rev += 1), (i.updatedAt = t), i);
}
function on(e, t, n, r = A()) {
  let i = structuredClone(e);
  n === null || (n !== t && i.sellers.some((e) => e.id === n)) || (n = null);
  let a = E(i);
  for (let e of Object.values(i.leads)) {
    if (e.ownerId !== t) continue;
    if (s(a, e.stage)) {
      // 1.2.0: contato já concluído não volta para a fila, mas também não fica com dono inexistente.
      e.ownerId = n;
      continue;
    }
    ((e.ownerId = n),
      delete e.conclusion,
      e.history.push({
        at: r,
        type: `transferido`,
        from: t,
        to: n,
        reason: `Vendedor excluído`,
      }),
      nn(i, C(i, e.id, n, r)));
    let o = b(i, e.id, n, r);
    o !== i && (i.tasks = o.tasks);
  }
  for (let e of Object.values(i.waits ?? {}))
    e.ownerId === t && nn(i, C(i, e.leadId, null, r));
  i.sellers = i.sellers.filter((e) => e.id !== t);
  let o = i.distribution;
  return (
    (o.members = o.members.filter((e) => e !== t)),
    delete o.weights[t],
    delete o.assigned[t],
    (o.cursor = o.members.length ? o.cursor % o.members.length : 0),
    (i.rev += 1),
    (i.updatedAt = r),
    i
  );
}
function sn(e, t, r, i = A()) {
  let a = w(e);
  if (!T(a, t)) return e;
  if (a.length <= 1) throw Error(`O funil precisa ter pelo menos uma etapa.`);
  let o = Object.values(e.leads).filter((e) => e.stage === t);
  if (o.length && (r === null || r === t || !T(a, r)))
    throw Error(`Escolha a etapa de destino dos contatos desta etapa.`);
  let s = structuredClone(e);
  for (let e of o) s.leads[e.id] = n(s.leads[e.id], r, i, `Etapa excluída`);
  return ((s.funnel = a.filter((e) => e.id !== t)), s);
}
var cn = [
    `#7FB5E6`,
    `#8FD1A8`,
    `#F2C078`,
    `#E8A0B4`,
    `#B7A1E3`,
    `#8ED1D1`,
    `#E6B38F`,
    `#B5C77E`,
  ],
  ln = (e) => typeof e == `string` && /^[0-9a-f]{64}$/.test(e),
  un = (e) => e.replace(/\D/g, ``).slice(-4),
  dn = {
    transferir: !1,
    moverFunil: !1,
    pegarFila: !0,
    etiquetas: !1,
    importarCsv: !1,
    dashProprio: !0,
    dashGeral: !1,
    distribuir: !1,
  },
  fn = (e) => Object.values(e.pcs).filter((e) => e.approved).length,
  pn = (e, t) => {
    ((e.rev += 1), (e.updatedAt = t));
  };
async function mn(e, t) {
  let n = t.codeHash;
  if (n === void 0 && t.rejoin !== !0)
    try {
      let r = JSON.parse((await e.readText(k.entrada(t.pcId))) ?? `null`);
      ln(r?.codeHash) && (n = r.codeHash);
    } catch {}
  let { codeHash: r, ...i } = t,
    a = { ...i, at: A(), ...(ln(n) ? { codeHash: n } : {}) };
  await e.writeText(k.entrada(t.pcId), JSON.stringify(a));
}
async function hn(e, t) {
  let n = [];
  for (let r of await e.list(`pcs`)) {
    if (!t(r)) continue;
    let i = await e.readText(k.entrada(r));
    if (i !== null)
      try {
        let e = JSON.parse(i);
        e &&
          typeof e.at == `string` &&
          typeof e.name == `string` &&
          typeof e.waNumber == `string` &&
          n.push({
            pcId: r,
            name: e.name,
            machineKey: typeof e.machineKey == `string` ? e.machineKey : ``,
            waNumber: e.waNumber,
            at: e.at,
            ...(e.rejoin === !0 ? { rejoin: !0 } : {}),
            ...(ln(e.codeHash) ? { codeHash: e.codeHash } : {}),
          });
      } catch {}
  }
  return n;
}
function gn(e, t, n, r, i = A()) {
  let a = structuredClone(e);
  if (!n) return (delete a.pcs[t], pn(a, i), a);
  if (!a.pcs[t]?.approved && fn(a) >= 4) throw Error(`Grupo completo (4 de 4)`);
  return (
    (a.pcs[t] = {
      sellerId: r,
      approved: !0,
      role: a.pcs[t]?.role ?? `vendedor`,
      joinedAt: a.pcs[t]?.joinedAt ?? i,
    }),
    pn(a, i),
    a
  );
}
function _n(e, t) {
  let n = new Set(
      Object.values(e.pcs)
        .filter((e) => e.role === `gerente`)
        .map((e) => e.sellerId),
    ),
    r = t
      ? Object.entries(e.access?.sellers ?? {}).find(
          ([r, i]) =>
            i.hash === t && !n.has(r) && e.sellers.some((e) => e.id === r),
        )
      : void 0;
  return r
    ? r[1].active
      ? e.sellers.some((e) => e.id === r[0] && e.deactivation)
        ? { ok: !1, reason: `desativado`, message: _ }
        : { ok: !0, sellerId: r[0] }
      : {
          ok: !1,
          reason: `desativado`,
          message: `Este código foi desativado pelo gerente.`,
        }
    : {
        ok: !1,
        reason: `invalido`,
        message: `Código não confere. Confira com o gerente.`,
      };
}
var vn = (e, t) => !!e.access?.managerHash && e.access.managerHash === t;
function yn(e, t, n = A()) {
  let r = e.sellers.find((e) => e.id === t),
    i =
      r?.pcId &&
      e.pcs[r.pcId]?.sellerId === t &&
      e.pcs[r.pcId].role !== `gerente`
        ? r.pcId
        : null;
  if (!i) return e;
  let a = structuredClone(e);
  return (
    (a.pcs[i].sellerId = null),
    (a.sellers.find((e) => e.id === t).pcId = null),
    Sn(a, i, null, n)
  );
}
function bn(e, t, n) {
  let r = t
      .filter(
        (t) =>
          !e.pcs[t.pcId] &&
          t.codeHash &&
          (!e.removed?.[t.pcId] ||
            (t.rejoin === !0 && t.at > e.removed[t.pcId])),
      )
      .sort((e, t) =>
        e.at < t.at ? -1 : e.at > t.at ? 1 : e.pcId < t.pcId ? -1 : 1,
      ),
    i = e;
  for (let e of r) {
    if (i.pcs[e.pcId]) continue;
    let t = _n(i, e.codeHash);
    if (!t.ok) continue;
    let r = yn(i, t.sellerId, n);
    if (!(fn(r) >= 4)) {
      if (
        ((r = gn(r, e.pcId, !0, t.sellerId, n)),
        (r.sellers = r.sellers.map((n) =>
          n.id === t.sellerId ? { ...n, pcId: e.pcId } : n,
        )),
        r.removed?.[e.pcId])
      ) {
        let { [e.pcId]: t, ...n } = r.removed;
        r.removed = n;
      }
      i = r;
    }
  }
  return i;
}
function xn(e, t, n = A(), r = {}) {
  if (r.setor) return bn(e, t, n);
  // 1.2.0: na equipe sem código o PC só entra depois que o gerente libera (Vendedores → Liberar como…).
  let i = t
    .filter(
      (t) =>
        !e.pcs[t.pcId] &&
        !!e.admit?.[t.pcId] &&
        (!e.removed?.[t.pcId] || (t.rejoin === !0 && t.at > e.removed[t.pcId]) || e.admit[t.pcId].at > e.removed[t.pcId]),
    )
    .sort((e, t) =>
      e.at < t.at ? -1 : e.at > t.at ? 1 : e.pcId < t.pcId ? -1 : 1,
    );
  if (!i.length || fn(e) >= 4) return e;
  let a = e;
  for (let e of i) {
    if (fn(a) >= 4) break;
    let aaAdm = a.admit?.[e.pcId],
      aaExist =
        aaAdm?.sellerId &&
        a.sellers.find(
          (t) => t.id === aaAdm.sellerId && (!t.pcId || !a.pcs[t.pcId]) && !t.deactivation,
        );
    if (aaExist) {
      let t = structuredClone(a);
      ((t.sellers.find((e) => e.id === aaExist.id).pcId = e.pcId),
        (a = gn(t, e.pcId, !0, aaExist.id, n)));
      let { [e.pcId]: r, ...i } = a.removed ?? {};
      a.removed = i;
      let { [e.pcId]: o, ...s } = a.admit ?? {};
      a.admit = s;
      continue;
    }
    let t = new Set(a.sellers.map((e) => e.color)),
      r = cn.find((e) => !t.has(e)) ?? cn[a.sellers.length % cn.length],
      i = {
        id: I(),
        name: e.name.trim().slice(0, 60) || `Vendedor`,
        color: r,
        pcId: e.pcId,
        absent: !1,
        perms: { ...dn },
        visibility: `meus_sem_dono`,
      };
    if (
      ((a = gn({ ...a, sellers: [...a.sellers, i] }, e.pcId, !0, i.id, n)),
      a.removed?.[e.pcId])
    ) {
      let { [e.pcId]: t, ...n } = a.removed;
      a.removed = n;
    }
    if (a.admit?.[e.pcId]) {
      let { [e.pcId]: t, ...n } = a.admit;
      a.admit = n;
    }
  }
  return a;
}
// 1.2.0: gerente libera (como vendedor novo ou num cadastro sem PC) ou recusa o pedido de entrada.
function aaLiberarPc(e, t, n) {
  if (typeof t != `string` || !t) return e;
  let r = structuredClone(e);
  return (
    (r.admit = {
      ...(r.admit ?? {}),
      [t]: { sellerId: typeof n == `string` && n ? n : null, at: A() },
    }),
    r
  );
}
function aaRecusarPc(e, t) {
  if (typeof t != `string` || !t || e.pcs[t]) return e;
  let n = structuredClone(e),
    r = A();
  if (n.admit?.[t]) {
    let { [t]: e, ...r2 } = n.admit;
    n.admit = r2;
  }
  return ((n.removed = { ...(n.removed ?? {}), [t]: r }), n);
}
function Sn(e, t, n, r = A()) {
  let i = e.pcs[t];
  if (!i) return e;
  if (i.role === `gerente`)
    throw Error(`O PC do gerente não pode ser removido.`);
  let a = i.sellerId ? on(e, i.sellerId, n, r) : structuredClone(e);
  return (delete a.pcs[t], (a.removed = { ...a.removed, [t]: r }), pn(a, r), a);
}
// 1.1.0: compara números de WhatsApp do Brasil ignorando o 55 e o 9º dígito do celular.
// O WhatsApp Web devolve muitos números antigos sem o 9 (5531 9798-0757 vira 553197980757),
// e o número cadastrado da empresa costuma ter o 9: os dois são o mesmo telefone.
function aaNumCanon(e) {
  let t = String(e ?? ``).replace(/\D/g, ``);
  return (
    (t.length === 12 || t.length === 13) && t.startsWith(`55`) && (t = t.slice(2)),
    t.length === 11 && t[2] === `9` && (t = t.slice(0, 2) + t.slice(3)),
    t
  );
}
function Cn(e) {
  let { state: t, pcId: n, waNumber: r, companyNumber: i } = e;
  if (i) {
    if (!r)
      return {
        ok: !1,
        reason: `sem_whatsapp`,
        message: `Entre no WhatsApp Web com o número da empresa para usar o AtendeAI.`,
      };
    if (aaNumCanon(r) !== aaNumCanon(i))
      return {
        ok: !1,
        reason: `numero_diferente`,
        message: `Este WhatsApp (…${un(r)}) não é o número da empresa (…${un(i)}). Entre com o número da empresa para usar o AtendeAI.`,
      };
  }
  if (!t) return { ok: !0 };
  if (t.pcs[n]?.approved) {
    let e = t.pcs[n].role === `vendedor` ? t.pcs[n].sellerId : null;
    return e && t.sellers.some((t) => t.id === e && t.deactivation)
      ? { ok: !1, reason: `desativado`, message: _ }
      : { ok: !0 };
  }
  return t.removed?.[n]
    ? {
        ok: !1,
        reason: `removido`,
        message: `Este computador foi removido do grupo pelo gerente.`,
      }
    : fn(t) >= 4
      ? {
          ok: !1,
          reason: `grupo_cheio`,
          message: `Grupo completo (4 de 4). Peça ao gerente para liberar uma vaga.`,
        }
      : {
          ok: !1,
          reason: `aguardando_aprovacao`,
          message: `Pedido enviado. Aguardando o gerente liberar este computador (no PC dele: Configurações → Vendedores).`,
        };
}
var wn = {
    transferir: !0,
    moverFunil: !0,
    pegarFila: !0,
    etiquetas: !0,
    importarCsv: !0,
    dashProprio: !0,
    dashGeral: !0,
    distribuir: !0,
  },
  Tn = {
    transferir: `Trocar o vendedor dos próprios contatos`,
    moverFunil: `Mudar a etapa do funil`,
    pegarFila: `Pegar contatos da fila`,
    etiquetas: `Criar e editar etiquetas`,
    importarCsv: `Importar contatos por planilha (CSV)`,
    dashProprio: `Ver o próprio painel de resultados`,
    dashGeral: `Ver o painel de resultados geral`,
    distribuir: `Trocar o vendedor de qualquer contato`,
  };
function En(e) {
  let t = (e) =>
    e.t === `addSeller` && !e.id
      ? { ...e, id: I() }
      : (e.t === `addOrigin` && !e.id) || (e.t === `addStage` && !e.id)
        ? { ...e, id: N() }
        : e.t === `createTask` && !e.task.id
          ? { ...e, task: { ...e.task, id: I() } }
          : e.t === `saveKit`
            ? {
                ...e,
                kit: {
                  ...e.kit,
                  id: e.kit.id ?? N(),
                  items: e.kit.items.map((e) => (e.id ? e : { ...e, id: N() })),
                },
              }
            : e.t === `batch`
              ? { ...e, ops: e.ops.map(t) }
              : e;
  return { ...t(e), opId: e.opId ?? I() };
}
var Dn = (e, t) => !!t && (e.opIds ?? []).includes(t);
function On(e, t) {
  if (Dn(e, t.opId)) return e;
  let n = kn(e, t);
  return t.opId ? { ...n, opIds: [...(n.opIds ?? []), t.opId].slice(-50) } : n;
}
function kn(e, t) {
  switch (t.t) {
    case `ensureManagerSeller`:
      return Er(e, t.pcId, t.name);
    case `addSeller`:
      return Dr(e, t.name, t.id);
    case `updateSeller`:
      return kr(e, t.id, t.patch);
    case `linkPc`:
      return jr(e, t.sellerId, t.pcId);
    case `deleteSeller`:
      return Mr(e, t.sellerId, t.destino);
    case `removePc`:
      return Sn(e, t.pcId, t.destino);
    case `admitPc`:
      return aaLiberarPc(e, t.pcId, t.sellerId);
    case `declinePc`:
      return aaRecusarPc(e, t.pcId);
    case `setDistribution`:
      return Nr(e, t);
    case `setFollowupCap`:
      return Rr(e, t.perHour);
    case `addStage`:
      return t.id && T(w(e), t.id)
        ? e
        : Fr(
            e,
            u(w(e), {
              id: t.id ?? Ir(e),
              name: t.name,
              color: t.color,
              mark: t.mark,
            }),
          );
    case `updateStage`:
      return Fr(e, x(w(e), t.id, t.patch));
    case `moveStage`:
      return Fr(e, m(w(e), t.id, t.dir));
    case `deleteStage`:
      return sn(e, t.id, t.targetId);
    case `setAutomations`:
      return Lr(e, t.automations);
    case `addTagDef`:
      return rr(e, t.name, t.color);
    case `setTagColor`:
      return ir(e, t.name, t.color);
    case `renameTag`:
      return or(e, t.from, t.to);
    case `removeTag`:
      return sr(e, t.name);
    case `saveKit`:
      return ur(e, t.kit);
    case `deleteKit`:
      return dr(e, t.id);
    case `applyKit`:
      return fr(e, t.leadId, t.kitId);
    case `removeLeadKit`:
      return cr(e, t.leadId, (e) => Me(e, t.kitId));
    case `setKitItem`:
      return Ce(e.kits, t.kitId, t.itemId)
        ? cr(e, t.leadId, (e) => O(e, t.kitId, t.itemId, t.done === !0))
        : e;
    case `approveConclusion`:
      return cr(e, t.leadId, (n) => {
        if (t.onlyAwaiting === !0 && !i(n)) return n;
        let r = w(e);
        if (_e(r) === null) throw Error(Pe);
        return a(n, r, A());
      });
    case `returnConclusion`:
      return cr(e, t.leadId, (e) => M(e, t.reason, A()));
    case `setLeadValue`:
      return Gn(e, t.leadId, t.value);
    case `addOrigin`:
      return gr(e, t.name, t.id);
    case `renameOrigin`:
      return _r(e, t.id, t.name);
    case `removeOrigin`:
      return yr(e, t.id);
    case `moveOrigin`:
      return vr(e, t.id, t.dir);
    case `setLeadOrigin`:
      return br(e, t.leadId, t.origin);
    case `setHolidays`:
      return Kn(e, t.holidays);
    case `setHours`:
      return Jn(e, t.hours);
    case `setManagerHw`:
      return qn(e, t.hw);
    case `setSla`:
      return Xn(e, t.enabled, t.metaMin);
    case `setAllBusy`:
      return Zn(e, t.enabled, t.minutes, t.message);
    case `markBusySent`:
      return Qn(e, t.leadId, t.openedAt);
    case `createTask`:
      return Vn(e, t.task);
    case `resolveTask`:
      return Hn(e, t.id, (e) =>
        e.state === `aberta`
          ? { state: `resolvida`, rejectReason: null }
          : null,
      );
    case `approveTask`:
      return Hn(e, t.id, (e) =>
        e.state === `resolvida` ? { state: `aprovada` } : null,
      );
    case `rejectTask`: {
      let n = typeof t.reason == `string` ? t.reason.trim() : ``;
      return n
        ? Hn(e, t.id, (e) =>
            e.state === `resolvida`
              ? { state: `aberta`, rejectReason: n }
              : null,
          )
        : e;
    }
    case `deleteTask`:
      return Un(e, t.id);
    case `editTask`:
      return Wn(e, t);
    case `genSellerCode`:
      return Mn(e, t.sellerId, t.hash);
    case `setSellerActive`:
      return Nn(e, t.sellerId, t.active);
    case `setManagerHash`:
      return Bn(e, t.hash);
    case `setDeactReasons`:
      return Fn(e, t.reasons);
    case `deactivateSeller`:
      return Ln(e, t);
    case `reactivateSeller`:
      return Rn(e, t.sellerId, t.giveBack === !0, t.codeHash);
    case `editSeller`:
      return zn(e, t.sellerId, t.name, t.phone, t.joinedAt);
    case `replaceGroup`:
      return Sr(e, t.state);
    case `batch`:
      return t.ops.reduce(On, e);
    default:
      throw Error(`Alteração desconhecida.`);
  }
}
var An = (e) => typeof e == `string` && /^[0-9a-f]{64}$/.test(e),
  jn = (e) => e.access ?? { managerHash: ``, sellers: {} };
function Mn(e, t, n) {
  if (!An(n)) throw Error(`Código inválido.`);
  if (!e.sellers.some((e) => e.id === t))
    throw Error(`Vendedor não encontrado.`);
  if (Ar(e, t)) throw Error(`O gerente entra com o código de gerente.`);
  let r = jn(e);
  if (
    r.managerHash === n ||
    Object.entries(r.sellers).some(([e, r]) => e !== t && r.hash === n)
  )
    throw Error(`Código repetido, gere outro.`);
  return r.sellers[t]?.hash === n
    ? e
    : {
        ...e,
        access: {
          ...r,
          sellers: { ...r.sellers, [t]: { hash: n, active: !0 } },
        },
      };
}
function Nn(e, t, n) {
  if (n === !0 && e.sellers.some((e) => e.id === t && e.deactivation))
    throw Error(`Reative o vendedor primeiro.`);
  let r = jn(e),
    i = Object.hasOwn(r.sellers, t) ? r.sellers[t] : void 0;
  if (!i) throw Error(`Vendedor sem código.`);
  let a = n === !0,
    o =
      i.active === a
        ? e
        : {
            ...e,
            access: {
              ...r,
              sellers: { ...r.sellers, [t]: { ...i, active: a } },
            },
          };
  return a ? o : yn(o, t);
}
var Pn = (e) =>
  typeof e == `string` &&
  /^\d{4}-\d{2}-\d{2}$/.test(e) &&
  !Number.isNaN(Date.parse(`${e}T00:00:00Z`)) &&
  new Date(`${e}T00:00:00Z`).toISOString().slice(0, 10) === e;
function Fn(e, t) {
  let n = [];
  for (let e of Array.isArray(t) ? t : []) {
    let t = String(e?.name ?? ``)
      .trim()
      .slice(0, 40);
    t &&
      !n.some((e) => mr(e.name, t)) &&
      n.push({ name: t, kind: e.kind === `def` ? `def` : `temp` });
  }
  if (!n.length) throw Error(`Mantenha pelo menos um motivo.`);
  let r = e.deactReasons ?? y;
  return JSON.stringify(r) === JSON.stringify(n)
    ? e
    : { ...e, deactReasons: n };
}
function In(e, t, n, r, i) {
  let a = e.leads[t],
    o = a.ownerId;
  ((a.ownerId = n),
    delete a.conclusion,
    (a.history = [
      ...a.history,
      { at: i, type: `transferido`, from: o, to: n, reason: r },
    ]));
  let s = C(e, t, n, i);
  s.waits !== e.waits && (e.waits = s.waits);
  let c = b(e, t, n, i);
  c !== e && (e.tasks = c.tasks);
}
function Ln(e, t, n = A()) {
  let r = e.sellers.find((e) => e.id === t.sellerId);
  if (!r) throw Error(`Vendedor não encontrado.`);
  if (Ar(e, t.sellerId)) throw Error(`O gerente não pode ser desativado.`);
  if (r.deactivation) return e;
  let i = String(t.reason ?? ``)
    .trim()
    .slice(0, 40);
  if (!i) throw Error(`Escolha o motivo.`);
  let a = t.kind === `def` ? `def` : `temp`,
    o =
      t.conversations === `dist` || t.conversations === `none`
        ? t.conversations
        : `keep`,
    c = a === `def` && o === `keep` ? `none` : o,
    l = E(e),
    u = Object.values(e.leads)
      .filter((e) => e.ownerId === t.sellerId && !s(l, e.stage))
      .map((e) => e.id),
    d = [...new Set(Array.isArray(t.targets) ? t.targets : [])].filter(
      (n) =>
        n !== t.sellerId &&
        e.sellers.some((e) => e.id === n && !e.deactivation),
    );
  if (c === `dist` && u.length && !d.length)
    throw Error(`Marque pelo menos um vendedor para receber as conversas.`);
  let f = t.giveBack === !0 && a === `temp`,
    p = structuredClone(e),
    m = p.sellers.find((e) => e.id === t.sellerId);
  if (
    ((m.deactivation = {
      reason: i,
      kind: a,
      at: n,
      returnAt: a === `temp` && Pn(t.returnAt) ? t.returnAt : null,
      note: String(t.note ?? ``)
        .trim()
        .slice(0, 200),
      conversations: c,
    }),
    c !== `keep` &&
      u.forEach((e, r) => {
        let i = c === `dist` ? d[r % d.length] : null;
        (In(p, e, i, `Vendedor desativado`, n),
          f && i
            ? (p.leads[e].returnTo = t.sellerId)
            : delete p.leads[e].returnTo);
      }),
    a === `def`)
  ) {
    let e = jn(p);
    if (Object.hasOwn(e.sellers, t.sellerId)) {
      let { [t.sellerId]: n, ...r } = e.sellers;
      p = { ...p, access: { ...e, sellers: r } };
    }
    p = yn(p, t.sellerId, n);
  }
  return p;
}
function Rn(e, t, n, r, i = A()) {
  if (!e.sellers.find((e) => e.id === t)?.deactivation) return e;
  let a = structuredClone(e),
    o = a.sellers.find((e) => e.id === t);
  ((o.deactHistory = [
    ...(o.deactHistory ?? []),
    { ...o.deactivation, reactivatedAt: i },
  ].slice(-20)),
    delete o.deactivation);
  let c = E(a);
  for (let e of Object.values(a.leads))
    e.returnTo === t &&
      (delete e.returnTo,
      n &&
        e.ownerId !== t &&
        !s(c, e.stage) &&
        In(a, e.id, t, `Vendedor reativado`, i));
  return (r !== void 0 && (a = Mn(a, t, r)), a);
}
function zn(e, t, n, r, i) {
  if (!e.sellers.some((e) => e.id === t))
    throw Error(`Vendedor não encontrado.`);
  let a = structuredClone(e),
    o = a.sellers.find((e) => e.id === t);
  o.name =
    String(n ?? ``)
      .trim()
      .slice(0, 60) || o.name;
  let s = String(r ?? ``)
    .replace(/\D/g, ``)
    .slice(0, 15);
  return (
    s ? (o.phone = s) : delete o.phone,
    Pn(i) ? (o.joinedAt = i) : delete o.joinedAt,
    JSON.stringify(o) === JSON.stringify(e.sellers.find((e) => e.id === t))
      ? e
      : a
  );
}
function Bn(e, t) {
  if (!An(t)) throw Error(`Código inválido.`);
  let n = jn(e);
  if (Object.values(n.sellers).some((e) => e.hash === t))
    throw Error(`Código repetido, gere outro.`);
  return n.managerHash === t ? e : { ...e, access: { ...n, managerHash: t } };
}
function Vn(t, n) {
  let r = re(n.text);
  if (!r)
    throw Error(`O texto da pendência precisa ter de 1 a 200 caracteres.`);
  if (!Oe(n.dueAt)) throw Error(`Data da pendência inválida.`);
  if (!Object.hasOwn(t.leads, n.leadId)) throw Error(`Contato não encontrado.`);
  let i = t.sellers.find((e) => e.id === n.assignee);
  if (!i) throw Error(`Vendedor não encontrado.`);
  if (i.deactivation) throw Error(be);
  let a = n.id ?? I();
  if (e(t, a)) return t;
  let o = A();
  return {
    ...t,
    tasks: {
      ...t.tasks,
      [a]: {
        id: a,
        leadId: n.leadId,
        text: r,
        dueAt: n.dueAt,
        createdBy: `gerente`,
        assignee: n.assignee,
        state: `aberta`,
        rejectReason: null,
        createdAt: o,
        updatedAt: o,
      },
    },
  };
}
function Hn(t, n, r) {
  let i = e(t, n),
    a = i && r(i);
  return i && a
    ? { ...t, tasks: { ...t.tasks, [n]: { ...i, ...a, updatedAt: A() } } }
    : t;
}
function Un(t, n) {
  if (!e(t, n)) return t;
  let r = { ...t.tasks };
  return (delete r[n], { ...t, tasks: r });
}
function Wn(e, t) {
  let n = {};
  if (t.text !== void 0) {
    let e = re(t.text);
    if (!e)
      throw Error(`O texto da pendência precisa ter de 1 a 200 caracteres.`);
    n.text = e;
  }
  if (t.dueAt !== void 0) {
    if (!Oe(t.dueAt)) throw Error(`Data da pendência inválida.`);
    n.dueAt = t.dueAt;
  }
  n.editedAt = A();
  return Hn(e, t.id, (e) => (e.state === `aprovada` ? null : n));
}
function Gn(e, t, n) {
  if (!(n === null || ge(n))) throw Error(`Valor inválido.`);
  if (!Object.hasOwn(e.leads, t)) throw Error(`Contato não encontrado.`);
  return { ...e, leads: { ...e.leads, [t]: { ...e.leads[t], value: n } } };
}
function Kn(e, t) {
  let n = new Set(),
    r = [];
  for (let e of Array.isArray(t) ? t : []) {
    let t = String(e?.date ?? ``);
    /^\d{4}-\d{2}-\d{2}$/.test(t) &&
      new Date(`${t}T00:00:00Z`).toISOString().slice(0, 10) === t &&
      !n.has(t) &&
      (n.add(t),
      r.push({
        date: t,
        name: String(e.name ?? ``)
          .trim()
          .slice(0, 60),
      }));
  }
  return (
    r.sort((e, t) => e.date.localeCompare(t.date)),
    JSON.stringify(e.holidays ?? []) === JSON.stringify(r)
      ? e
      : { ...e, holidays: r }
  );
}
function qn(e, t) {
  if (
    !Array.isArray(t) ||
    t.length !== 4 ||
    !t.every((e) => typeof e == `string` && /^[0-9a-f]{16}$/.test(e))
  )
    throw Error(`Hardware do gerente inválido.`);
  return JSON.stringify(e.managerHw ?? null) === JSON.stringify(t)
    ? e
    : { ...e, managerHw: [...t] };
}
function Jn(e, t) {
  let n = le(t);
  if (n) throw Error(n);
  return JSON.stringify(e.hours) === JSON.stringify(t)
    ? e
    : { ...e, hours: structuredClone(t) };
}
var Yn = 1440;
function Xn(e, t, n) {
  if (!Number.isInteger(n) || n < 1 || n > 1440)
    throw Error(`A meta precisa ser de 1 a ${Yn} minutos.`);
  let r = { enabled: t === !0, metaMin: n },
    i = r.enabled ? e.waits : {};
  return JSON.stringify(e.sla) === JSON.stringify(r) && i === e.waits
    ? e
    : { ...e, sla: r, waits: i };
}
function Zn(e, t, n, r) {
  if (!Number.isInteger(n) || n < 1 || n > 120)
    throw Error(`O tempo precisa ser de 1 a 120 minutos.`);
  let i = String(r ?? ``)
    .trim()
    .slice(0, 500);
  if (!i) throw Error(`Escreva a mensagem que será enviada.`);
  let a = { enabled: t === !0, minutes: n, message: i };
  return JSON.stringify(e.allBusy) === JSON.stringify(a)
    ? e
    : { ...e, allBusy: a };
}
function Qn(e, t, n, r = A()) {
  let i = e.waits ?? {},
    a = Object.hasOwn(i, t) ? i[t] : void 0;
  return !a || a.closedAt || a.openedAt !== n || a.busySentAt
    ? e
    : { ...e, waits: { ...i, [t]: { ...a, busySentAt: r } } };
}
var $n = (e) => typeof e == `string` && /^#[0-9a-f]{6}$/i.test(e),
  er = (e, t) =>
    e.tags.includes(t) ||
    Object.values(e.leads).some((e) => e.tags.includes(t)),
  tr = (e) => {
    let t = tt(e);
    if (!t) throw Error(`Escreva o nome da etiqueta.`);
    return t;
  },
  nr = (e, t) => (e ?? []).filter((e) => e !== t);
function rr(e, t, n) {
  let r = tr(t),
    i = e.tagColors ?? {},
    a = e.tags.includes(r),
    o = $n(n) && !Object.hasOwn(i, r);
  return a && !o
    ? e
    : {
        ...e,
        tags: a ? e.tags : [...e.tags, r],
        tagColors: o ? { ...i, [r]: n } : i,
        removedTags: nr(e.removedTags, r),
        renamedTags: rt(e.renamedTags, r),
      };
}
function ir(e, t, n) {
  return !$n(n) || !er(e, t)
    ? e
    : {
        ...e,
        tags: e.tags.includes(t) ? e.tags : [...e.tags, t],
        tagColors: { ...e.tagColors, [t]: n },
      };
}
function ar(e, t, n) {
  let r = (e) => [
      ...new Set(e.flatMap((e) => (e === t ? (n === null ? [] : [n]) : [e]))),
    ],
    i = { ...e.tagColors };
  (n !== null && Object.hasOwn(i, t) && !er(e, n) && (i[n] = i[t]),
    delete i[t]);
  let a = { ...e.leads };
  for (let [e, n] of Object.entries(a))
    n.tags.includes(t) && (a[e] = { ...n, tags: r(n.tags) });
  let o = n === null || e.tags.includes(t) ? e.tags : [...e.tags, t],
    s = [...nr(e.removedTags, t), t];
  return {
    ...e,
    tags: r(o),
    tagColors: i,
    leads: a,
    removedTags: n === null ? s : nr(s, n),
    ...(n === null ? {} : { renamedTags: it(e.renamedTags, t, n) }),
  };
}
function or(e, t, n) {
  let r = tr(n);
  return r === t || !er(e, t) ? e : ar(e, t, r);
}
function sr(e, t) {
  return er(e, t) ? ar(e, t, null) : e;
}
function cr(e, t, n) {
  if (!Object.hasOwn(e.leads, t)) return e;
  let r = n(e.leads[t]);
  return r === e.leads[t] ? e : { ...e, leads: { ...e.leads, [t]: r } };
}
function lr(e, t) {
  let n = Object.fromEntries(
    Object.entries(e.leads).map(([e, n]) => [e, fe(n, t)]),
  );
  return { ...e, kits: t, leads: n };
}
function ur(e, t) {
  let { name: n, items: r } = ue(t.name, t.items),
    i = t.id;
  if (!i) throw Error(`Kit inválido.`);
  return lr(e, {
    ...e.kits,
    [i]: { id: i, name: n, items: r, updatedAt: A() },
  });
}
function dr(e, t) {
  if (!P(e.kits, t)) return e;
  let n = { ...e.kits };
  return (delete n[t], lr(e, n));
}
function fr(e, t, n) {
  if (!P(e.kits, n)) throw Error(`Kit não encontrado.`);
  if (!Object.hasOwn(e.leads, t)) throw Error(`Contato não encontrado.`);
  return cr(e, t, (e) => me(e, n));
}
var pr = (e) => e.origins ?? o(),
  mr = (e, t) => e.localeCompare(t, `pt-BR`, { sensitivity: `accent` }) === 0,
  hr = (e, t, n) => e.some((e) => e.id !== n && mr(e.name, t));
function gr(e, t, n) {
  let r = pr(e),
    i = String(t ?? ``).trim();
  if (!i || hr(r, i) || (n && r.some((e) => e.id === n))) return e;
  let a = n ?? N();
  for (; r.some((e) => e.id === a);) a = N();
  return { ...e, origins: [...r, { id: a, name: i }] };
}
function _r(e, t, n) {
  let r = pr(e),
    i = String(n ?? ``).trim();
  return !i || !r.some((e) => e.id === t) || hr(r, i, t)
    ? e
    : { ...e, origins: r.map((e) => (e.id === t ? { ...e, name: i } : e)) };
}
function vr(e, t, n) {
  let r = [...pr(e)],
    i = r.findIndex((e) => e.id === t),
    a = i + n;
  return i < 0 || a < 0 || a >= r.length
    ? e
    : (([r[i], r[a]] = [r[a], r[i]]), { ...e, origins: r });
}
function yr(e, t, n = A()) {
  let r = pr(e),
    i = r.find((e) => e.id === t);
  if (!i) return e;
  let a = { ...e.leads };
  for (let [e, r] of Object.entries(a))
    r.origin === t &&
      (a[e] = {
        ...r,
        origin: null,
        history: [
          ...r.history,
          { at: n, type: `origem`, from: i.name, to: null },
        ],
      });
  return { ...e, origins: r.filter((e) => e.id !== t), leads: a };
}
function br(e, t, n) {
  if (!Object.hasOwn(e.leads, t)) throw Error(`Contato não encontrado.`);
  if (n !== null && !pr(e).some((e) => e.id === n))
    throw Error(`Origem não encontrada.`);
  return { ...e, leads: { ...e.leads, [t]: { ...e.leads[t], origin: n } } };
}
var xr = class extends Error {
  constructor() {
    (super(`A pasta ainda não foi preparada pelo gerente.`),
      (this.name = `GroupMissingError`));
  }
};
function Sr(e, t) {
  let n = structuredClone(t);
  ((n.pcs = structuredClone(e.pcs)),
    (n.acks = structuredClone(e.acks)),
    e.removed ? (n.removed = { ...e.removed }) : delete n.removed,
    e.admit ? (n.admit = { ...e.admit }) : delete n.admit,
    e.opIds ? (n.opIds = [...e.opIds]) : delete n.opIds,
    (n.managerHw = e.managerHw ? [...e.managerHw] : null),
    e.access ? (n.access = structuredClone(e.access)) : delete n.access,
    (n.rev = e.rev + 1));
  let r = (e) => !!e && n.sellers.some((t) => t.id === e),
    i = wr(t)?.id ?? null,
    a = (e) => Object.values(n.pcs).some((t) => t.sellerId === e);
  for (let t of Object.values(n.pcs)) {
    if (r(t.sellerId)) continue;
    let o = t.sellerId ? e.sellers.find((e) => e.id === t.sellerId) : void 0;
    t.role === `gerente` && i && r(i) && !a(i)
      ? (t.sellerId = i)
      : o
        ? n.sellers.push(structuredClone(o))
        : (t.sellerId = null);
  }
  for (let e of n.sellers)
    e.pcId =
      Object.entries(n.pcs).find(([, t]) => t.sellerId === e.id)?.[0] ?? null;
  return n;
}
function Cr(e, t, n, r = A()) {
  let i = structuredClone(e),
    a = (e) => !!e && i.sellers.some((t) => t.id === e),
    o =
      t.map((e) => i.pcs[e]?.sellerId).find(a) ??
      (a(i.pcs[n]?.sellerId) ? i.pcs[n].sellerId : null);
  for (let e of t) delete i.pcs[e];
  i.pcs[n] = {
    sellerId: o,
    approved: !0,
    role: `gerente`,
    joinedAt: i.pcs[n]?.joinedAt ?? r,
  };
  for (let e of i.sellers)
    e.id === o
      ? (e.pcId = n)
      : (e.pcId === n || (e.pcId && t.includes(e.pcId))) && (e.pcId = null);
  return i;
}
function wr(e) {
  let t = Object.values(e.pcs).find((e) => e.role === `gerente`);
  return t?.sellerId ? e.sellers.find((e) => e.id === t.sellerId) : void 0;
}
var Tr = (e) => {
  let t = new Set(e.sellers.map((e) => e.color));
  return cn.find((e) => !t.has(e)) ?? cn[e.sellers.length % cn.length];
};
function Er(e, t, n) {
  let r = e.pcs[t],
    i = e.sellers.find((e) => e.pcId === t);
  if (i && r?.sellerId === i.id) return e;
  let a = structuredClone(e),
    o = i ?? {
      id: I(),
      name: n.trim() || `Gerente`,
      color: Tr(a),
      pcId: t,
      absent: !1,
      perms: { ...wn },
      visibility: `todos`,
    };
  return (i || a.sellers.push(o), je(a, t, o.id));
}
function Dr(e, t, n = I()) {
  if (e.sellers.some((e) => e.id === n)) return e;
  let r = structuredClone(e);
  return (
    r.sellers.push({
      id: n,
      name: t.trim().slice(0, 60) || `Vendedor`,
      color: Tr(r),
      pcId: null,
      absent: !1,
      perms: { ...dn },
      visibility: `meus_sem_dono`,
    }),
    r
  );
}
var Or = [`meus`, `meus_sem_dono`, `todos`];
function kr(e, t, n) {
  let r = structuredClone(e),
    i = r.sellers.find((e) => e.id === t);
  return i
    ? (n.name !== void 0 && (i.name = n.name.trim().slice(0, 60) || i.name),
      n.color !== void 0 && (i.color = n.color),
      n.absent !== void 0 && (i.absent = n.absent),
      n.perms !== void 0 && !Ar(r, t) && (i.perms = { ...n.perms }),
      n.visibility !== void 0 &&
        !Ar(r, t) &&
        Or.includes(n.visibility) &&
        (i.visibility = n.visibility),
      n.supervisor !== void 0 && !Ar(r, t) && (i.supervisor = n.supervisor === !0),
      r)
    : e;
}
// 1.2.0: o que o Supervisor pode pedir ao PC do gerente (o gerente aplica como se fosse dele).
var aaOpsSupervisor = new Set([
  `createTask`, `resolveTask`, `approveTask`, `rejectTask`, `editTask`, `deleteTask`,
  `addStage`, `updateStage`, `moveStage`, `deleteStage`,
  `addSeller`, `editSeller`, `updateSeller`, `setSellerAbsent`,
  `addTagDef`, `setTagColor`, `renameTag`, `removeTag`,
  `saveKit`, `deleteKit`, `setLeadValue`,
  `addOrigin`, `renameOrigin`, `removeOrigin`, `moveOrigin`,
  `approveConclusion`, `returnConclusion`,
]);
var Ar = (e, t) =>
  Object.values(e.pcs).some((e) => e.role === `gerente` && e.sellerId === t);
function jr(e, t, n) {
  let r = structuredClone(e),
    i = r.sellers.find((e) => e.id === t);
  if (
    !i ||
    Ar(r, t) ||
    (n !== null && (!r.pcs[n]?.approved || r.pcs[n].role === `gerente`))
  )
    return e;
  if (
    (i.pcId && r.pcs[i.pcId] && (r.pcs[i.pcId].sellerId = null), n !== null)
  ) {
    let e = r.sellers.find((e) => e.pcId === n && e.id !== t);
    (e && (e.pcId = null), (r.pcs[n].sellerId = t));
  }
  return ((i.pcId = n), r);
}
function Mr(e, t, n) {
  if (Ar(e, t)) throw Error(`O gerente não pode ser excluído.`);
  let r = e.sellers.find((e) => e.id === t);
  return r?.pcId && e.pcs[r.pcId] ? Sn(e, r.pcId, n) : on(e, t, n);
}
function Nr(e, t) {
  let n = structuredClone(e),
    r = t.members.filter((e) => n.sellers.some((t) => t.id === e));
  return (
    (n.distribution = {
      ...n.distribution,
      mode: t.mode,
      members: r,
      weights: Object.fromEntries(r.map((e) => [e, t.weights[e] ?? 0])),
      cursor: r.length ? n.distribution.cursor % r.length : 0,
    }),
    n
  );
}
function Pr(e, t) {
  let n = E(e);
  return Object.values(e.leads).filter((e) => e.ownerId === t && !s(n, e.stage))
    .length;
}
var Fr = (e, t) => ({ ...structuredClone(e), funnel: t });
function Ir(e) {
  let t = new Set(w(e).map((e) => e.id)),
    n = N();
  for (; t.has(n);) n = N();
  return n;
}
function Lr(e, t) {
  let n = w(e),
    r = (e) => typeof e == `string` && T(n, e);
  if (
    (t.lostStageId !== null && !r(t.lostStageId)) ||
    !r(t.exhaustedStageId) ||
    !r(t.replyStageId)
  )
    throw Error(`Escolha etapas que existam no funil.`);
  let i = {
      lostStageId: t.lostStageId,
      exhaustedStageId: t.exhaustedStageId,
      replyStageId: t.replyStageId,
    },
    a = S(e);
  return e.automations && JSON.stringify(a) === JSON.stringify(i)
    ? e
    : { ...structuredClone(e), automations: i };
}
function Rr(e, t) {
  let n = Math.round(Number(t)),
    r = Number.isFinite(n) ? Math.min(30, Math.max(1, n)) : 10;
  return e.followupMaxPerHour === r
    ? e
    : { ...structuredClone(e), followupMaxPerHour: r };
}
var zr = `Abra o WhatsApp Web neste computador para salvar esta alteração.`,
  Br = async (e) => {
    try {
      return await chrome.runtime?.sendMessage({ t: `group:op`, op: e });
    } catch {
      return;
    }
  },
  Vr = new Map(),
  Hr = 20;
async function Ur(e, t = {}) {
  let n = JSON.stringify(e),
    r = Vr.get(n) ?? En(e),
    i,
    a = new Promise((e) => {
      i = setTimeout(() => e(void 0), t.timeoutMs ?? 3e4);
    }),
    o = await Promise.race([(t.send ?? Br)(r).catch(() => void 0), a]);
  return (
    clearTimeout(i),
    o && typeof o.ok == `boolean`
      ? (o.ok ? Vr.delete(n) : Wr(n, r), o)
      : (Wr(n, r), { ok: !1, error: zr })
  );
}
function Wr(e, t) {
  for (Vr.delete(e), Vr.set(e, t); Vr.size > Hr;)
    Vr.delete(Vr.keys().next().value);
}
function Gr(e, t) {
  let n = new Map(e.sellers.map((e) => [e.id, e]));
  return e.distribution.members.filter((e) => {
    let r = n.get(e);
    if (r?.absent || r?.deactivation) return !1;
    let i = Object.hasOwn(t, e) ? t[e] : void 0;
    return !!i && i.online && !i.absent;
  });
}
function Kr(e, t) {
  let n = t ? e.sellers.find((e) => e.id === t)?.deactivation : void 0;
  return !!n && n.kind === `temp` && n.conversations === `keep`;
}
var qr = 1e-9;
function Jr(e, t, n) {
  if (n && t.includes(n)) return { ownerId: n, cfg: e };
  let { members: r } = e;
  if (e.mode === `roleta`) {
    for (let n = 0; n < r.length; n++) {
      let i = (e.cursor + n) % r.length;
      if (t.includes(r[i]))
        return { ownerId: r[i], cfg: { ...e, cursor: (i + 1) % r.length } };
    }
    return { ownerId: null, cfg: e };
  }
  if (e.mode === `porcentagem`) {
    let n = r.filter((e) => t.includes(e));
    if (!n.length) return { ownerId: null, cfg: e };
    let i = n.reduce((t, n) => t + (e.weights[n] ?? 0), 0),
      a = n.reduce((t, n) => t + (e.assigned[n] ?? 0), 0),
      o = n[0],
      s = -1 / 0;
    for (let t of n) {
      let n = e.weights[t] ?? 0,
        r = a === 0 ? n : (i > 0 ? n / i : 0) - (e.assigned[t] ?? 0) / a;
      r > s + qr && ((o = t), (s = r));
    }
    return {
      ownerId: o,
      cfg: { ...e, assigned: { ...e.assigned, [o]: (e.assigned[o] ?? 0) + 1 } },
    };
  }
  return { ownerId: null, cfg: e };
}
async function Yr(e = j) {
  let t = (await e.kv.get(`campaigns`))?.value;
  if (!Array.isArray(t)) return [];
  let n = (await e.kv.get(`group`))?.value?.renamedTags;
  return t
    .filter((e) => e && typeof e.id == `string`)
    .map((e) => Ct({ ...e, tags: (e.tags ?? []).map((e) => nt(e, n)) }));
}
async function Xr(e, t = j) {
  await t.kv.put({ key: `campaigns`, value: e.map(Ct) });
}
async function Zr(e = j) {
  let t = (await e.kv.get(`group`))?.value?.followupMaxPerHour;
  return typeof t == `number` && Number.isFinite(t) ? t : void 0;
}
async function Qr(e = j) {
  let t = (await e.kv.get(`group`))?.value;
  return t && typeof t == `object`
    ? { funnel: t.funnel, automations: t.automations }
    : null;
}
async function $r(e = j) {
  return Et(await Qr(e), await Yr(e));
}
var G = `Arquivo de backup inválido.`,
  ei = [`config`, `fluxos`, `mensagens`, `anotacoes`, `grupo`],
  ti = {
    config: `Configurações (no gerente, inclui a licença)`,
    fluxos: `Fluxos`,
    mensagens: `Mensagens (respostas rápidas e follow-up)`,
    anotacoes: `Anotações`,
    grupo: `Funil e leads do grupo`,
  };
async function ni(e) {
  if (typeof FileReader < `u`)
    return new Promise((t, n) => {
      let r = new FileReader();
      ((r.onload = () => t(String(r.result).split(`,`, 2)[1] ?? ``)),
        (r.onerror = () => n(r.error)),
        r.readAsDataURL(e));
    });
  let t = new Uint8Array(await e.arrayBuffer()),
    n = ``;
  for (let e = 0; e < t.length; e += 32768)
    n += String.fromCharCode(...t.subarray(e, e + 32768));
  return btoa(n);
}
function ri(e, t) {
  let n = atob(e),
    r = new Uint8Array(n.length);
  for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
  return new Blob([r], { type: t });
}
var ii = async (e, t) => (await e.kv.get(t))?.value;
async function ai(e, t = j, n, r = ei) {
  let i = new Set(r.filter((t) => t !== `grupo` || e === `gerente`)),
    a = (await ii(t, `settings`)) ?? {},
    o = {
      format: 1,
      app: `atendeai`,
      role: e,
      pcId: n ?? a.pcId ?? ``,
      createdAt: new Date().toISOString(),
      parts: ei.filter((e) => i.has(e)),
    },
    s = (e) =>
      Promise.all(
        (e ?? []).map(async ({ blob: e, ...t }) => ({
          ...t,
          dataB64: await ni(e),
        })),
      );
  if (
    (i.has(`config`) &&
      (o.settings = {
        ...a,
        ai: {
          provider: a.ai?.provider ?? null,
          keyEnc: a.ai?.keyEnc ?? null,
          ...(a.ai?.model ? { model: a.ai.model } : {}),
        },
      }),
    i.has(`config`) &&
      e === `gerente` &&
      (o.license = await aaLicencaParaBackup()),
    i.has(`mensagens`) &&
      ((o.quickReplies = await Promise.all(
        (await t.quickReplies.orderBy(`order`).toArray()).map(async (e) => ({
          ...e,
          attachments: await s(e.attachments),
        })),
      )),
      (o.campaigns = await Promise.all(
        (await Yr(t)).map(async (e) => ({
          ...e,
          messages: await Promise.all(
            e.messages.map(async (e) => ({
              ...e,
              attachments: await s(e.attachments),
            })),
          ),
        })),
      ))),
    i.has(`fluxos`))
  ) {
    let e = await ii(t, `flow:draft`),
      n = await ii(t, `flow:active`),
      r = [];
    e && typeof e == `object` && r.push(e);
    let i = null;
    if (n && typeof n == `object`) {
      let e = r.findIndex((e) => JSON.stringify(e) === JSON.stringify(n));
      e >= 0 ? (i = e) : (r.push(n), (i = r.length - 1));
    }
    ((o.flows = r), (o.activeFlowIndex = i));
  }
  if (
    (i.has(`anotacoes`) &&
      ((o.notes = await t.notes.toArray()),
      (o.tags = (await t.tags.toArray()).map((e) => e.name))),
    i.has(`grupo`))
  ) {
    let {
        sync: e,
        managerHw: n,
        access: r,
        ...i
      } = (await ii(t, `group`)) ?? {},
      a = {};
    for (let { botActive: e, ...n } of await t.leads.toArray())
      F(n.id) && (a[n.id] = n);
    let s = { ...Te(), ...i, leads: a };
    (delete s.managerHw, delete s.access, (o.group = s));
  }
  return o;
}
var oi = (e) => typeof e == `string` && ei.includes(e);
function si(e) {
  let t = e;
  if (
    !t ||
    typeof t != `object` ||
    t.app !== `atendeai` ||
    t.format !== 1 ||
    (t.parts !== void 0 && (!Array.isArray(t.parts) || !t.parts.every(oi)))
  )
    throw Error(G);
  let n = (e) => (t.parts ? t.parts.includes(e) : e !== `grupo`);
  if (
    (n(`config`) && (!t.settings || typeof t.settings != `object`)) ||
    (n(`fluxos`) && !Array.isArray(t.flows)) ||
    (n(`mensagens`) && !Array.isArray(t.quickReplies)) ||
    (n(`anotacoes`) && (!Array.isArray(t.notes) || !Array.isArray(t.tags))) ||
    (t.parts?.includes(`grupo`) && t.group === void 0)
  )
    throw Error(G);
  for (let e of t.quickReplies ?? []) {
    if (!e || typeof e.id != `string` || !Array.isArray(e.attachments))
      throw Error(G);
    for (let t of e.attachments)
      if (!t || typeof t.dataB64 != `string`) throw Error(G);
  }
  let r = t.group;
  if (
    (r !== void 0 &&
      (!r ||
        typeof r != `object` ||
        !Array.isArray(r.sellers) ||
        !r.leads ||
        typeof r.leads != `object` ||
        Array.isArray(r.leads) ||
        typeof r.rev != `number` ||
        !r.pcs ||
        typeof r.pcs != `object`)) ||
    (r?.funnel !== void 0 && !we(r.funnel)) ||
    (r?.automations !== void 0 &&
      (!r.automations || typeof r.automations != `object`))
  )
    throw Error(G);
  if (t.campaigns !== void 0) {
    if (!Array.isArray(t.campaigns)) throw Error(G);
    for (let e of t.campaigns) {
      if (!e || typeof e.id != `string` || !Array.isArray(e.messages))
        throw Error(G);
      for (let t of e.messages)
        if (
          !t ||
          !Array.isArray(t.attachments) ||
          t.attachments.some((e) => !e || typeof e.dataB64 != `string`)
        )
          throw Error(G);
    }
  }
  let i = t.activeFlowIndex;
  if (
    i != null &&
    !(Number.isInteger(i) && i >= 0 && i < (t.flows?.length ?? 0))
  )
    throw Error(G);
  return t;
}
function ci(e) {
  if (e.parts) return ei.filter((t) => e.parts.includes(t));
  let t = [];
  return (
    e.settings && t.push(`config`),
    e.flows && t.push(`fluxos`),
    e.quickReplies && t.push(`mensagens`),
    e.notes && e.tags && t.push(`anotacoes`),
    e.group && t.push(`grupo`),
    t
  );
}
async function li(e) {
  try {
    let e = await chrome.storage.local.get(`role`);
    if (e?.role === `gerente` || e?.role === `vendedor`) return e.role;
  } catch {}
  return (await ii(e, `settings`))?.role ?? null;
}
async function ui(e, t) {
  let n = si(e),
    r = t.db ?? j,
    i = t.role === void 0 ? await li(r) : t.role,
    a = ci(n),
    o = new Set((t.parts ?? a).filter((e) => a.includes(e)));
  if (o.has(`grupo`) && n.group && i === `gerente`) {
    let e = await (t.dispatch ?? ((e) => Ur(e)))({
      t: `replaceGroup`,
      state: n.group,
    });
    if (!e.ok) {
      if (t.folder)
        throw Error(e.error ?? `Não foi possível restaurar o grupo.`);
      let { leads: i, managerHw: a, access: o, ...s } = n.group;
      await r.transaction(`rw`, [r.kv, r.leads], async () => {
        (await r.kv.put({ key: `group`, value: s }),
          await r.leads.clear(),
          await r.leads.bulkPut(
            Object.values(i).map((e) => ({ ...e, botActive: !1 })),
          ));
      });
    }
  }
  let s = (e) =>
      e.map(({ dataB64: e, ...t }) => ({ ...t, blob: ri(e, t.mime) })),
    c = o.has(`mensagens`)
      ? n.quickReplies.map((e) => ({ ...e, attachments: s(e.attachments) }))
      : void 0,
    l = o.has(`mensagens`)
      ? n.campaigns?.map((e) => ({
          ...e,
          messages: e.messages.map((e) => ({
            ...e,
            attachments: s(e.attachments),
          })),
        }))
      : void 0,
    u;
  if (o.has(`config`)) {
    let e = (await ii(r, `settings`)) ?? {};
    u = { ...n.settings };
    for (let t of [`role`, `pcId`, `sellerId`]) t in e && (u[t] = e[t]);
  }
  let d = n.flows ?? [],
    f = d[0],
    p =
      n.activeFlowIndex === void 0
        ? d.length === 2
          ? 1
          : null
        : n.activeFlowIndex,
    m = p === null ? void 0 : d[p];
  (await r.transaction(
    `rw`,
    [r.quickReplies, r.notes, r.tags, r.kv],
    async () => {
      (c && (await r.quickReplies.clear(), await r.quickReplies.bulkPut(c)),
        o.has(`anotacoes`) &&
          (await Promise.all([r.notes.clear(), r.tags.clear()]),
          await r.notes.bulkPut(n.notes),
          await r.tags.bulkPut(n.tags.map((e) => ({ name: e })))),
        u && (await r.kv.put({ key: `settings`, value: u })),
        o.has(`fluxos`) &&
          (await r.kv.bulkDelete([`flow:draft`, `flow:active`]),
          f && (await r.kv.put({ key: `flow:draft`, value: f })),
          m && (await r.kv.put({ key: `flow:active`, value: m }))));
    },
  ),
    l && (await Xr(l, r)));
  o.has(`config`) && i === `gerente` && (await aaRestaurarLicenca(n.license));
}
// 1.1.0: a licença do gerente vai no backup. Restaurada, vale em qualquer PC até vencer (anyPc);
// se este PC já tem uma licença que vence depois, ela fica.
function aaVencLicenca(e) {
  try {
    let t = String(e ?? ``).trim().split(`.`);
    if (t.length !== 3 || t[0] !== `LIC1`) return null;
    let n = t[1].replace(/-/g, `+`).replace(/_/g, `/`),
      r = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(n + `===`.slice((n.length + 3) % 4)), (e) => e.charCodeAt(0))));
    return typeof r.expires == `string` ? r.expires : null;
  } catch {
    return null;
  }
}
async function aaLicencaParaBackup() {
  try {
    let e = await chrome.storage.local.get([`license`]);
    return typeof e.license == `string` && e.license.trim() ? { code: e.license.trim() } : void 0;
  } catch {
    return;
  }
}
async function aaRestaurarLicenca(e) {
  try {
    let t = typeof e?.code == `string` ? e.code.trim() : ``,
      n = aaVencLicenca(t);
    if (!n) return;
    let r = await chrome.storage.local.get([`license`]),
      i = aaVencLicenca(r.license);
    if (r.license && r.license.trim() !== t && i && i >= n) return;
    await chrome.storage.local.set({ license: t, licenseAnyPc: !0 });
  } catch {}
}
var di = /^\d{4}-\d{2}-\d{2}\.json$/;
async function fi(e, t, n, r) {
  let i = `backup/${t}`;
  await e.writeText(k.backup(t, n), r);
  let a = (await e.list(i)).filter((e) => di.test(e)).sort();
  for (let t of a.slice(0, Math.max(0, a.length - 7)))
    await e.remove(`${i}/${t}`);
}
async function pi(e, t, n, r, i = j) {
  let a = `backup/${t}`;
  (await e.list(a)).includes(`${r}.json`) ||
    (await fi(e, t, r, JSON.stringify(await ai(n, i, t))));
}
var mi = new Set([`bot_transferiu`, `bot_saiu`]);
function hi(e, t = new Date()) {
  let n = e === `hoje` ? 0 : e === `7d` ? 6 : 29,
    r = new Date(t.getFullYear(), t.getMonth(), t.getDate() - n);
  return { from: L(r), to: L(t) };
}
function gi(e) {
  if (e === null || !Number.isFinite(e)) return `—`;
  let t = Math.round(e / 1e3);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, `0`)}`;
}
var _i = (e, t) => t == null || (e.origin ?? `sem`) === t,
  vi = (e, t) => t == null || e.tags.includes(t);
function aaUltimaAtividade(e) {
  let t = NaN;
  for (let n of [e.lastInboundAt, e.lastOutboundAt, e.createdAt, e.updatedAt]) {
    let r = typeof n == `string` ? Date.parse(n) : typeof n == `number` ? n : NaN;
    Number.isFinite(r) && !(r <= t) && (t = r);
  }
  for (let n of e.history ?? []) {
    let r = n && typeof n.at == `string` ? Date.parse(n.at) : NaN;
    Number.isFinite(r) && !(r <= t) && (t = r);
  }
  return t;
}
function yi(e, t, n, r = g, i = {}) {
  let a = e.filter((e) => _i(e, i.origin) && vi(e, i.tag)),
    o = a.filter((e) => {
      // 1.1.0: conta a conversa pela última atividade (mensagem recebida ou enviada, criação ou
      // histórico), e não só pela última mensagem recebida: conversas iniciadas pelo vendedor sumiam.
      let r = aaUltimaAtividade(e);
      if (!Number.isFinite(r)) return !1;
      let i = L(new Date(r));
      return i >= t.from && i <= t.to && (n === void 0 || e.ownerId === n);
    }),
    s = o.map((e) => e.firstResponseMs).filter((e) => typeof e == `number`),
    c = s.length ? s.reduce((e, t) => e + t, 0) / s.length : null,
    l = o.filter((e) => e.history.some((e) => mi.has(e.type))),
    u = l.filter((e) => e.history.some((e) => e.type === `bot_transferiu`)),
    d = l.length ? u.length / l.length : 0,
    p = Object.fromEntries(r.map((e) => [e.id, 0])),
    m = Object.fromEntries(r.map((e) => [e.id, 0])),
    h = {},
    _ = new Map();
  // 1.1.0: "por etapa" mostra a situação atual do funil (igual ao Kanban), sem filtro de período.
  for (let e of a)
    (n === void 0 || e.ownerId === n) &&
      Object.hasOwn(p, e.stage) &&
      (p[e.stage]++, (m[e.stage] += e.value ?? 0));
  for (let e of o) {
    let t = e.origin ?? `sem`;
    h[t] = (h[t] ?? 0) + 1;
    let n = e.ownerId ?? null,
      i = _.get(n) ?? { sellerId: n, total: 0, concluded: 0 };
    (i.total++, f(r, e.stage) === `ganho` && i.concluded++, _.set(n, i));
  }
  return {
    total: o.length,
    avgFirstResponseMs: c,
    transferRate: d,
    byStage: p,
    valueByStage: m,
    wonValue: bi(a, t, n, r),
    newByOrigin: h,
    bySeller: [..._.values()],
    conversion: Le(o, r),
    ...xi(a, t, n),
  };
}
function bi(e, t, n, r) {
  let i = 0;
  for (let a of e) {
    if ((n !== void 0 && a.ownerId !== n) || f(r, a.stage) !== `ganho`)
      continue;
    let e = [...a.history]
        .reverse()
        .find((e) => e.type === `etapa` && e.to === a.stage),
      o = e ? Date.parse(e.at) : NaN;
    if (!Number.isFinite(o)) continue;
    let s = L(new Date(o));
    s >= t.from && s <= t.to && (i += a.value ?? 0);
  }
  return i;
}
function xi(e, t, n) {
  let r = (e) => {
      let n = Date.parse(e);
      if (!Number.isFinite(n)) return !1;
      let r = L(new Date(n));
      return r >= t.from && r <= t.to;
    },
    i = 0,
    a = 0,
    o = 0,
    s = 0;
  for (let t of e) {
    if (n !== void 0 && t.ownerId !== n) continue;
    let e = t.history.filter(
        (e) => e.type === `followup_enviado` && r(e.at),
      ).length,
      c = t.history.filter(
        (e) => e.type === `followup_respondido` && r(e.at),
      ).length;
    ((i += e), (a += c), e && o++, c && s++);
  }
  let c = o ? Math.min(1, s / o) : 0;
  return { followupSent: i, followupReplied: a, recoveryRate: c };
}
var Si = () => ({
  aguardando: 0,
  atendimento: 0,
  concluidas: 0,
  esperas: 0,
  noPrazo: 0,
  atrasadas: 0,
});
function Ci(e, t, n) {
  let r = e.history.filter(
    (e) => e.type === `etapa` && e.reason !== `Etapa excluída` && n(e.at),
  );
  return r.length > 0 && t(r[r.length - 1].to) && !t(r[0].from);
}
function wi(e, t, n) {
  let r = w(e),
    i = te(r),
    a = (e) => {
      let t = e ? f(r, e) : null;
      return t === `ganho` || t === `perdido`;
    },
    o = new Map(e.sellers.map((e) => [e.id, Si()])),
    s = {
      aguardando: 0,
      atendimento: 0,
      concluidas: 0,
      novas: 0,
      valorPorEtapa: Object.fromEntries(r.map((e) => [e.id, 0])),
      esperas: 0,
      noPrazo: 0,
      atrasadas: 0,
      pendAbertas: 0,
      pendAtrasadas: 0,
      novasPorOrigem: {},
      porVendedor: {},
    },
    c = e.sla?.metaMin ?? 15,
    l = [...Object.values(e.waits ?? {}), ...(e.waitLog ?? [])];
  for (let e of l) {
    let n = Date.parse(e.openedAt);
    if (!Number.isFinite(n) || ie(n) !== t) continue;
    let r = !!e.closedAt && ze(e, c),
      i = !!e.lateAt || (!!e.closedAt && !r);
    for (let t of [s, o.get(e.ownerId)])
      t && (t.esperas++, r && t.noPrazo++, i && t.atrasadas++);
  }
  let u = new Map();
  for (let n of Object.values(e.leads)) {
    let e = n.ownerId ? o.get(n.ownerId) : void 0;
    if (
      (Object.hasOwn(s.valorPorEtapa, n.stage) &&
        (s.valorPorEtapa[n.stage] += n.value ?? 0),
      !a(n.stage))
    ) {
      let t = !n.ownerId || n.stage === i ? `aguardando` : `atendimento`;
      (s[t]++, e && e[t]++);
    }
    if (
      (Ci(n, a, (e) => ie(Date.parse(e)) === t) &&
        (s.concluidas++, e && e.concluidas++),
      n.createdAt && ie(Date.parse(n.createdAt)) === t)
    ) {
      s.novas++;
      let e = n.origin ?? `sem`;
      u.set(e, (u.get(e) ?? 0) + 1);
    }
  }
  s.novasPorOrigem = Object.fromEntries(
    [...u].sort(([e], [t]) => (e < t ? -1 : 1)),
  );
  for (let t of Object.values(e.tasks ?? {}))
    t.state === `aberta` && (s.pendAbertas++, ae(t, n) && s.pendAtrasadas++);
  return ((s.porVendedor = Object.fromEntries(o)), s);
}
function Ti(e, t, n, r = 400, i = new Date()) {
  let a = { ...(e?.days ?? {}), [t]: n },
    o = Object.fromEntries(
      Object.keys(a)
        .sort()
        .slice(-r)
        .map((e) => [e, a[e]]),
    );
  return e && JSON.stringify(o) === JSON.stringify(e.days)
    ? e
    : { format: 1, updatedAt: i.toISOString(), days: o };
}
function Ei(e, t) {
  let n = Math.max,
    r = (e, t) =>
      t
        ? {
            ...e,
            concluidas: n(e.concluidas, t.concluidas),
            esperas: n(e.esperas, t.esperas),
            noPrazo: n(e.noPrazo, t.noPrazo),
            atrasadas: n(e.atrasadas, t.atrasadas),
          }
        : e,
    i = t.novas > e.novas;
  return {
    ...r(e, t),
    novas: n(e.novas, t.novas),
    novasPorOrigem: i ? t.novasPorOrigem : e.novasPorOrigem,
    porVendedor: Object.fromEntries(
      Object.entries(e.porVendedor ?? {}).map(([e, n]) => [
        e,
        r(n, t.porVendedor[e]),
      ]),
    ),
  };
}
var Di = (e) => {
  let t = e;
  return !!t && t.format === 1 && !!t.days && typeof t.days == `object`;
};
async function Oi(e, t, n) {
  let r = await e.readText(k.historico),
    i = null;
  if (r !== null) {
    let t = null;
    try {
      t = JSON.parse(r);
    } catch {}
    if (Di(t)) i = t;
    else if (typeof t?.format == `number`) return;
    else await e.writeText(k.historicoIlegivel, r);
  }
  let a = ie(n.getTime()),
    o = i;
  if (i && !Object.hasOwn(i.days, a)) {
    let e = Object.keys(i.days)
      .filter((e) => e < a)
      .sort()
      .at(-1);
    e && (o = Ti(i, e, Ei(i.days[e], wi(t, e, n)), 400, n));
  }
  ((o = Ti(o, a, wi(t, a, n), 400, n)),
    o !== i && (await e.writeText(k.historico, JSON.stringify(o))));
}
async function ki() {
  return te(w((await j.kv.get(`group`))?.value));
}
function Ai(e, t) {
  return {
    id: e,
    phone: ``,
    name: ``,
    ownerId: null,
    provisional: !1,
    stage: t,
    tags: [],
    botActive: !1,
    lastInboundAt: null,
    lastOutboundAt: null,
    firstResponseMs: null,
    value: null,
    origin: null,
    history: [],
    createdAt: A(),
    noAutomation: !1,
    followupAttempts: 0,
    followupLastAt: null,
  };
}
async function ji(e) {
  let t = e.stage ?? (await ki());
  return j.transaction(`rw`, j.leads, async () => {
    let n = await j.leads.get(e.id),
      r = Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0)),
      i = { ...(n ?? Ai(e.id, t)), ...r };
    return (await j.leads.put(i), i);
  });
}
async function Mi(e, t) {
  await j.transaction(`rw`, j.leads, async () => {
    let r = await j.leads.get(e);
    r && r.stage !== t && (await j.leads.put(n(r, t, A())));
  });
}
async function Ni(e, t) {
  await j.leads.update(e, { value: t });
}
async function Pi(e, t) {
  await j.leads.update(e, { origin: t });
}
var Fi = (e, t, n = j) =>
    n.transaction(`rw`, n.leads, async () => {
      let r = await n.leads.get(e);
      r && (await n.leads.put(t(r)));
    }),
  Ii = (e, t, n = j) => Fi(e, (e) => me(e, t), n),
  Li = (e, t, n = j) => Fi(e, (e) => Me(e, t), n),
  Ri = (e, t, n, r, i = j) => Fi(e, (e) => O(e, t, n, r), i),
  zi = (e, t = j) =>
    Fi(
      e,
      (e) => {
        if (!e.conclusion) return e;
        let t = { ...e };
        return (delete t.conclusion, t);
      },
      t,
    ),
  Bi = (e, n, r = j) => Fi(e, (e) => t(e, n, A()), r);
async function Vi(e, t) {
  let n = tt(t);
  n &&
    (await j.transaction(`rw`, j.leads, j.tags, async () => {
      await j.tags.put({ name: n });
      let t = await j.leads.get(e);
      t &&
        !t.tags.includes(n) &&
        (await j.leads.put({ ...t, tags: [...t.tags, n] }));
    }));
}
async function Hi(e = {}) {
  let t =
    e.tag === void 0
      ? await j.leads.toArray()
      : await j.leads.where(`tags`).equals(e.tag).toArray();
  (e.ownerId !== void 0 && (t = t.filter((t) => t.ownerId === e.ownerId)),
    e.stage && (t = t.filter((t) => t.stage === e.stage)));
  let n = e.search?.trim().toLowerCase();
  return (
    n &&
      (t = t.filter(
        (e) => e.name.toLowerCase().includes(n) || e.phone.includes(n),
      )),
    t
  );
}
async function Ui(e, t) {
  let n = { id: I(), leadId: e, text: t, at: A() };
  return (await j.notes.add(n), n);
}
async function Wi(e) {
  return (await j.notes.where(`leadId`).equals(e).toArray()).sort((e, t) =>
    e.at.localeCompare(t.at),
  );
}
async function Gi(e) {
  await j.notes.delete(e);
}
function aaAvisarRespostas() {
  try {
    chrome.runtime.sendMessage({ t: `aa:respostas` }).catch(() => {});
  } catch {}
}
async function Ki(e) {
  (await j.quickReplies.put(e), aaAvisarRespostas());
}
async function qi(e) {
  (await j.quickReplies.delete(e), aaAvisarRespostas());
}
async function Ji() {
  return j.quickReplies.orderBy(`order`).toArray();
}
var Yi = (e) => e.trim().replace(/^\//, ``).toLowerCase();
async function Xi(e) {
  return j.leads.get(e);
}
async function Zi(e, t) {
  let n = await j.leads.get(e);
  return n
    ? !n.name && t
      ? ji({ id: e, name: t })
      : n
    : ji({ id: e, phone: e.split(`@`)[0], name: t });
}
var Qi = `gerente/sugestoes`,
  $i = /^[\w-]+$/;
async function ea(e, t) {
  let n = await e.readText(t);
  if (n === null) return null;
  try {
    return JSON.parse(n);
  } catch {
    return null;
  }
}
async function ta(e, t, n) {
  let r = [];
  for (let i of n) {
    let n = $i.test(i.id) ? i.id : I();
    (await e.writeBlob(k.sugestaoAnexo(t, n), i.blob),
      r.push({ id: n, name: i.name, mime: i.mime, size: i.size }));
  }
  return r;
}
async function na(e, t, n, r = I()) {
  let i = await ta(e, r, t.attachments),
    a = {
      id: r,
      kind: `resposta`,
      to: [...n],
      shortcut: t.shortcut,
      text: t.text,
      attachments: i,
      at: A(),
      // 1.1.0 (item 16): campo novo e opcional; versões antigas ignoram. Liga o envio à resposta do gerente.
      ...(typeof t.id == `string` ? { replyId: t.id } : {}),
    };
  return (await e.writeText(k.sugestao(r), JSON.stringify(a)), r);
}
async function ra(e, t, n) {
  let r = I(),
    i = [];
  for (let n of t.messages.slice(0, 4))
    i.push({ text: n.text, attachments: await ta(e, r, n.attachments) });
  let a = {
    id: r,
    kind: `followup`,
    to: [...n],
    shortcut: t.name,
    text: ``,
    attachments: [],
    messages: i,
    at: A(),
  };
  return (await e.writeText(k.sugestao(r), JSON.stringify(a)), r);
}
var ia = (e) =>
  (Array.isArray(e) ? e : []).filter(
    (e) =>
      !!e &&
      typeof e.id == `string` &&
      $i.test(e.id) &&
      typeof e.name == `string` &&
      typeof e.mime == `string` &&
      typeof e.size == `number`,
  );
function aa(e, t) {
  try {
    let n = JSON.parse(t);
    if (
      !n ||
      typeof n.shortcut != `string` ||
      typeof n.text != `string` ||
      !Array.isArray(n.to) ||
      !Array.isArray(n.attachments)
    )
      return null;
    let r = ia(n.attachments),
      i = {
        id: e,
        to: n.to.filter((e) => typeof e == `string`),
        shortcut: n.shortcut,
        text: n.text,
        attachments: r,
        ...(typeof n.at == `string` ? { at: n.at } : {}),
      };
    if (n.kind === `followup`) {
      let e = (Array.isArray(n.messages) ? n.messages : [])
        .filter((e) => !!e && typeof e.text == `string`)
        .slice(0, 4)
        .map((e) => ({ text: e.text, attachments: ia(e.attachments) }));
      return { ...i, kind: `followup`, messages: e };
    }
    return { ...i, kind: `resposta` };
  } catch {
    return null;
  }
}
async function oa(e, t) {
  let n = new Set();
  for (let r of await e.list(`pcs`)) {
    let i = await ea(e, k.respostas(r));
    for (let e of Array.isArray(i?.items) ? i.items : [])
      e &&
        e.sellerId === t &&
        typeof e.suggestionId == `string` &&
        n.add(e.suggestionId);
  }
  return n;
}
async function sa(e) {
  let t = new Set();
  for (let n of await e.list(`pcs`)) {
    let r = await ea(e, k.respostas(n));
    for (let e of Array.isArray(r?.items) ? r.items : [])
      e &&
        typeof e.suggestionId == `string` &&
        t.add(`${e.suggestionId}|${e.sellerId}`);
  }
  return t;
}
async function ca(e, t) {
  let n = (await e.list(Qi)).filter(
    (e) => e.endsWith(`.json`) && $i.test(e.slice(0, -5)),
  );
  if (!n.length) return [];
  let r = await oa(e, t),
    i = [];
  for (let a of n) {
    let n = a.slice(0, -5);
    if (r.has(n)) continue;
    let o = await e.readText(k.sugestao(n)),
      s = o === null ? null : aa(n, o);
    s && s.to.includes(t) && i.push({ ...s, forSeller: t });
  }
  return i;
}
async function la(e, t) {
  await e.remove(k.sugestao(t.id));
  for (let n of [
    ...t.attachments,
    ...(t.messages ?? []).flatMap((e) => e.attachments),
  ])
    await e.remove(k.sugestaoAnexo(t.id, n.id));
  await e.remove(`${Qi}/${t.id}`);
}
async function ua(e, t) {
  let n = $i.test(t) ? await e.readText(k.sugestao(t)) : null,
    r = n === null ? null : aa(t, n);
  r && (await la(e, r));
}
async function da(e, t) {
  let n = (await e.list(Qi)).filter(
    (e) => e.endsWith(`.json`) && $i.test(e.slice(0, -5)),
  );
  if (!n.length) return [];
  let r = new Set(t),
    i = await sa(e),
    a = [];
  for (let t of n) {
    let n = t.slice(0, -5),
      o = await e.readText(k.sugestao(n)),
      s = o === null ? null : aa(n, o);
    if (s?.kind !== `resposta`) continue;
    let c = s.to.filter((e) => r.has(e) && !i.has(`${n}|${e}`));
    c.length && a.push({ ...s, pending: c });
  }
  return a.sort((e, t) => (e.at ?? ``).localeCompare(t.at ?? ``));
}
// 1.1.0 (item 16): gerente vê o retorno de cada envio de resposta rápida. Lê as mesmas respostas
// (pcs/<pc>/respostas.json) que a limpeza e a lista de pendentes já leem; só leitura, nada é gravado.
async function aaStatusSugestoes(pasta) {
  let nomes = (await pasta.list(Qi)).filter(
    (e) => e.endsWith(`.json`) && $i.test(e.slice(0, -5)),
  );
  if (!nomes.length) return [];
  let retornos = new Map();
  for (let pcId of await pasta.list(`pcs`)) {
    let arq = await ea(pasta, k.respostas(pcId));
    for (let item of Array.isArray(arq?.items) ? arq.items : []) {
      if (
        !item ||
        typeof item.suggestionId != `string` ||
        (item.result !== `aceita` && item.result !== `recusada`)
      )
        continue;
      let chave = `${item.suggestionId}|${item.sellerId}`,
        antes = retornos.get(chave);
      (!antes || String(item.at ?? ``) >= String(antes.at ?? ``)) &&
        retornos.set(chave, item);
    }
  }
  let lista = [];
  for (let nome of nomes) {
    let id = nome.slice(0, -5),
      texto = await pasta.readText(k.sugestao(id)),
      meta = texto === null ? null : aa(id, texto);
    if (meta?.kind !== `resposta`) continue;
    let replyId = null;
    try {
      replyId = JSON.parse(texto).replyId;
    } catch {}
    lista.push({
      id,
      shortcut: meta.shortcut,
      at: meta.at ?? null,
      replyId: typeof replyId == `string` ? replyId : null,
      to: meta.to,
      status: Object.fromEntries(
        meta.to.map((v) => [v, retornos.get(`${id}|${v}`)?.result ?? `pendente`]),
      ),
    });
  }
  return lista.sort((x, y) => (y.at ?? ``).localeCompare(x.at ?? ``));
}
async function fa(e, t, n, r) {
  let i = await ea(e, k.respostas(n)),
    a = (Array.isArray(i?.items) ? i.items : []).filter(
      (e) => e.suggestionId !== t.id || e.sellerId !== (t.forSeller ?? null),
    );
  (a.push({
    suggestionId: t.id,
    sellerId: t.forSeller ?? null,
    result: r,
    at: A(),
  }),
    await e.writeText(k.respostas(n), JSON.stringify({ pcId: n, items: a })));
}
function pa(e, t, n) {
  let r = new Set(t.filter((e) => e.id !== n).map((e) => Yi(e.shortcut)));
  if (!r.has(Yi(e))) return e;
  for (let t = 2; ; t++) {
    let n = `${e}-${t}`;
    if (!r.has(Yi(n))) return n;
  }
}
async function ma(e, t, n) {
  if ((await e.readText(k.sugestao(t.id))) === null)
    throw Error(`Esta resposta foi retirada pelo gerente.`);
  let r = [];
  for (let n of t.attachments) {
    let i = await e.readBlob(k.sugestaoAnexo(t.id, n.id));
    if (!i) throw Error(`O anexo "${n.name}" não está disponível na pasta.`);
    r.push({
      id: I(),
      name: n.name,
      mime: n.mime,
      size: n.size,
      blob: new Blob([i], { type: n.mime }),
    });
  }
  let i = await Ji(),
    a = `sug-${t.id}`,
    o = i.find((e) => e.id === a);
  if (o) return (await fa(e, t, n, `aceita`), o);
  let s = {
    id: a,
    shortcut: pa(t.shortcut, i, a),
    text: t.text,
    attachments: r,
    order: i.reduce((e, t) => Math.max(e, t.order), -1) + 1,
  };
  return (await Ki(s), await fa(e, t, n, `aceita`), s);
}
async function ha(e, t, n, r) {
  let i = [];
  for (let [n, r] of (t.messages ?? []).entries()) {
    let a = [];
    for (let n of r.attachments) {
      let r = await e.readBlob(k.sugestaoAnexo(t.id, n.id));
      if (!r) throw Error(`O anexo "${n.name}" não está disponível na pasta.`);
      a.push({
        id: I(),
        name: n.name,
        mime: n.mime,
        size: n.size,
        blob: new Blob([r], { type: n.mime }),
      });
    }
    i.push({ id: `sug-${t.id}-${n}`, text: r.text, attachments: a });
  }
  let a = await Yr(),
    o = a.find((e) => e.id === r.campaignId) ?? {
      ...yt(`sug-${t.id}`),
      name: t.shortcut || `Follow-up`,
    },
    s =
      r.mode === `add`
        ? o.messages.filter((e) => !i.some((t) => t.id === e.id))
        : [],
    c = { ...o, messages: [...s, ...i].slice(0, 4) };
  return (
    await Xr(
      a.some((e) => e.id === c.id)
        ? a.map((e) => (e.id === c.id ? c : e))
        : [...a, c],
    ),
    await fa(e, t, n, `aceita`),
    c
  );
}
var ga = (e, t, n) => fa(e, t, n, `recusada`),
  _a = 2592e6;
async function va(e, t, n) {
  let r = (await e.list(Qi)).filter(
    (e) => e.endsWith(`.json`) && $i.test(e.slice(0, -5)),
  );
  if (!r.length) return 0;
  let i = await sa(e),
    a = new Set(n),
    o = 0;
  for (let n of r) {
    let r = n.slice(0, -5),
      s = await e.readText(k.sugestao(r)),
      c = s === null ? null : aa(r, s),
      l = c?.at ? Date.parse(c.at) : NaN;
    !c ||
      !Number.isFinite(l) ||
      t.getTime() - l < _a ||
      (c.to.filter((e) => a.has(e)).every((e) => i.has(`${r}|${e}`)) &&
        (await la(e, c), o++));
  }
  return o;
}
var ya = class extends Error {
    constructor(e = `Sem permissão para usar a pasta de trabalho.`) {
      (super(e), (this.name = `FolderPermissionError`));
    }
  },
  ba = `syncStatus`,
  xa = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  Sa = (e) => xa.test(e);
async function Ca(e, t, n) {
  let r = I();
  return (
    await e.transaction(`rw`, e.outbox, async () => {
      let i = (await e.outbox.toArray()).reduce(
        (e, t) => Math.max(e, Number(t.order) || 0),
        0,
      );
      await e.outbox.add({ id: r, createdAt: n, order: i + 1, req: t });
    }),
    r
  );
}
function wa(e) {
  let t = e?.syncIntervalMs;
  return typeof t == `number` && Number.isFinite(t) && t >= 1e3 ? t : 3e3;
}
var Ta = `Já existe um gerente ativo nesta pasta.`,
  Ea = `O acesso de gerente deste setor foi recuperado em outro computador. Este computador não é mais o gerente.`,
  Da = (e) => Math.max(3e5, 6 * e),
  // 1.2.0: o Drive leva de segundos a minutos para sincronizar; só considera o gerente offline após 3 min sem sinal.
  Oa = (e) => Math.max(18e4, 3 * e + 1e4),
  ka = {
    transferir: !0,
    moverFunil: !0,
    pegarFila: !0,
    etiquetas: !0,
    importarCsv: !0,
    dashProprio: !0,
    dashGeral: !0,
    distribuir: !0,
  },
  Aa = Object.keys({
    id: 1,
    phone: 1,
    name: 1,
    ownerId: 1,
    provisional: 1,
    stage: 1,
    tags: 1,
    noAutomation: 1,
    botOff: 1,
    followupOff: 1,
    followupAttempts: 1,
    followupLastAt: 1,
    lastInboundAt: 1,
    lastOutboundAt: 1,
    firstResponseMs: 1,
    value: 1,
    origin: 1,
    history: 1,
    createdAt: 1,
    kits: 1,
    returnTo: 1,
    conclusion: 1,
  }),
  ja = (e) =>
    Object.fromEntries(
      Aa.map((t) => [
        t,
        e[t] === void 0 && (t === `value` || t === `origin`) ? null : e[t],
      ]),
    ),
  Ma = (e, t) => Aa.every((n) => JSON.stringify(e[n]) === JSON.stringify(t[n])),
  Na = (e) => {
    let t = JSON.stringify(
        Aa.filter(
          (t) =>
            (t !== `createdAt` &&
              t !== `kits` &&
              t !== `returnTo` &&
              t !== `conclusion`) ||
            e[t] !== void 0,
        ).map((t) => e[t]),
      ),
      n = 0x811c9dc5;
    for (let e = 0; e < t.length; e++)
      ((n ^= t.charCodeAt(e)), (n = Math.imul(n, 16777619)));
    return (n >>> 0).toString(36);
  },
  Pa = (e, t) => (e ? (t ? (e >= t ? e : t) : e) : t),
  Fa = (e, t) =>
    e.createdAt && t.createdAt && t.createdAt < e.createdAt
      ? { createdAt: t.createdAt }
      : e.createdAt
        ? { createdAt: e.createdAt }
        : {},
  Ia = (e, t, n) => ({
    ...e,
    lastInboundAt: Pa(e.lastInboundAt, t.lastInboundAt),
    lastOutboundAt: Pa(e.lastOutboundAt, t.lastOutboundAt),
    firstResponseMs: e.firstResponseMs ?? t.firstResponseMs,
    followupAttempts: Math.max(e.followupAttempts, t.followupAttempts),
    followupLastAt: Pa(e.followupLastAt, t.followupLastAt),
    noAutomation: e.noAutomation || t.noAutomation,
    ...(e.botOff || t.botOff ? { botOff: !0 } : {}),
    ...(e.followupOff || t.followupOff ? { followupOff: !0 } : {}),
    history: n,
    ...Fa(e, t),
  }),
  La = (e, t, n) => {
    let r = e.split(`@`)[0];
    return {
      id: e,
      phone: r,
      name: r,
      ownerId: null,
      provisional: !1,
      stage: te(w(t)),
      tags: [],
      noAutomation: !1,
      followupAttempts: 0,
      followupLastAt: null,
      lastInboundAt: null,
      lastOutboundAt: null,
      firstResponseMs: null,
      value: null,
      origin: null,
      history: [],
      ...(n ? { createdAt: n } : {}),
    };
  },
  Ra = (e, t, n) => {
    if (e.ok) return `Pedido confirmado.`;
    if (e.reason === `ja_atribuido`) {
      let e = n && Object.hasOwn(t.leads, n) ? t.leads[n].ownerId : null,
        r = t.sellers.find((t) => t.id === e)?.name;
      return r
        ? `Lead já atribuído a ${r}`
        : `Lead já atribuído a outro vendedor`;
    }
    return e.reason === `sem_permissao`
      ? `Você não tem permissão para fazer isso.`
      : e.reason === `desativado`
        ? be
        : `Não foi possível concluir o pedido.`;
  };
async function za(e, t, n = j) {
  if (!F(e)) return;
  let r = (await n.kv.get(`group`))?.value;
  await n.transaction(`rw`, n.leads, async () => {
    let i = await n.leads.get(e);
    if (i && (i.ownerId || i.provisional)) return;
    let a = i ?? {
      ...La(e, r, new Date().toISOString()),
      name: t || e.split(`@`)[0],
      botActive: !1,
    };
    await n.leads.put({ ...a, provisional: !0 });
  });
}
function Ba(e) {
  let t = e.db ?? j,
    n = e.role === `gerente`,
    i = e.version ?? `1.0.0`,
    a = () => e.now().toISOString(),
    o = null,
    s = e.sellerId,
    c = null,
    u = null,
    f = !1,
    m = { ok: !0 },
    h = null,
    g = !1,
    _ = null,
    v = !1,
    y = null,
    x = { groupId: null, baseRev: null, metaDirty: !1 },
    S = new Set(),
    C = new Map(),
    re = -1,
    E = {},
    ae = null,
    D = !1,
    O = {
      folder: `sem_pasta`,
      managerOnline: n,
      pendingLocal: 0,
      lastSyncAt: null,
      companyNumber: null,
      access: m,
    },
    A = ``,
    le,
    ue = !1,
    fe = Promise.resolve(),
    me = (e) => {
      let t = fe.then(e);
      return ((fe = t.catch(() => {})), t);
    },
    ge = async () => {
      O.pendingLocal = n ? S.size + +!!x.metaDirty : await ht();
      let r = JSON.stringify(O);
      r !== A &&
        ((A = r),
        e.onStatus({ ...O }),
        await t.kv.put({ key: ba, value: { ...O } }).catch(() => {}));
    },
    _e = [],
    M = () => {
      o && e.onState(n ? o : p(o, _e, P()));
    },
    N = (e) =>
      me(async () => {
        try {
          await e();
        } catch (e) {
          Ee.error(`Falha na sincronização`, { error: String(e) });
        }
        await ge();
      }),
    P = () => s ?? o?.sellers.find((t) => t.pcId === e.pcId)?.id ?? null,
    be = () => {
      let e = P();
      return o?.sellers.find((t) => t.id === e);
    };
  function Ce(t = o) {
    ((m = f
      ? Cn({ state: n ? null : t, pcId: e.pcId, waNumber: c, companyNumber: u })
      : { ok: !0 }),
      m.ok &&
        n &&
        f &&
        u === null &&
        !g &&
        (m = {
          ok: !1,
          reason: `aguardando_aprovacao`,
          message: `Conectando ao grupo… aguarde alguns segundos.`,
        }),
      m.ok && n && v
        ? (m = { ok: !1, reason: `removido`, message: Ea })
        : m.ok &&
          n &&
          D &&
          (m = { ok: !1, reason: `gerente_ativo`, message: Ta }),
      (O.access = m),
      (O.companyNumber = u));
  }
  let we = (t) =>
    Object.entries(t.pcs)
      .filter(([t, n]) => n.role === `gerente` && t !== e.pcId)
      .map(([e]) => e);
  function De(t) {
    let n = we(t),
      r = e.now().getTime(),
      i = ae;
    return {
      ids: n,
      canTakeOver:
        !!u &&
        !!c &&
        R(u) === R(c) &&
        n.every((t) => {
          if (!i) return !1;
          let n = Date.parse(String(Object.hasOwn(i, t) ? i[t]?.at : ``));
          return !Number.isFinite(n) || r - n > Da(e.intervalMs);
        }),
    };
  }
  async function Oe() {
    try {
      let t = await e.folder();
      return ((f = !!t), t || (O.folder = `sem_pasta`), t);
    } catch (e) {
      return (
        (f = !0),
        (O.folder = e instanceof ya ? `sem_permissao` : `offline`),
        null
      );
    }
  }
  async function L(e) {
    let t = await Oe();
    if (!t) return !1;
    try {
      return (await e(t), (O.folder = `ok`), (O.lastSyncAt = a()), !0);
    } catch (e) {
      if (!(e instanceof We)) throw e;
      return ((O.folder = `offline`), !1);
    }
  }
  async function Me() {
    let { sync: e, ...r } = (await t.kv.get(`group`))?.value ?? {};
    if (
      n &&
      e &&
      ((x = {
        groupId: typeof e.groupId == `string` ? e.groupId : null,
        baseRev: typeof e.baseRev == `number` ? e.baseRev : null,
        metaDirty: e.metaDirty === !0,
      }),
      Array.isArray(e.dirtyLeads) &&
        e.dirtyLeads.forEach((e) => {
          typeof e == `string` && S.add(e);
        }),
      e.snap && typeof e.snap == `object`)
    )
      for (let [t, n] of Object.entries(e.snap))
        typeof n == `string` && C.set(t, n);
    let i = Object.fromEntries(
      (await t.leads.toArray()).map((e) => [e.id, ja(e)]),
    );
    if (n) {
      let e = x.groupId === null || x.baseRev === null;
      for (let [t, n] of Object.entries(i))
        F(t) && (e || C.get(t) !== Na(n)) && S.add(t);
    }
    return { ...Te(), ...r, leads: i };
  }
  function Pe() {
    for (let [e, t] of Object.entries(o.leads)) S.has(e) || C.set(e, Na(t));
  }
  let Le = async () => {
    if (!o) {
      o = await Me();
      let e = (await t.kv.get(`company`))?.value;
      typeof e?.number == `string` &&
        e.number &&
        ((u = e.number), (y = e.number));
    }
    return o;
  };
  async function Re(e) {
    u = await ke(e);
    let t = await pe(e);
    (t && (_ = !!t.setor), (O.setor = _), (g = !0), await ze());
  }
  async function ze() {
    u &&
      y !== u &&
      (await t.kv.put({ key: `company`, value: { number: u } }), (y = u));
  }
  let R = (e) => aaNumCanon(e);
  async function z(e) {
    let { leads: r, ...i } = e,
      a = n
        ? {
            ...i,
            sync: { ...x, dirtyLeads: [...S], snap: Object.fromEntries(C) },
          }
        : i;
    await t.kv.put({ key: `group`, value: a });
  }
  async function Be(e, n = new Set()) {
    let r = Object.values(e.leads).filter((e) => !n.has(e.id));
    (await t.transaction(`rw`, t.leads, async () => {
      let e = await t.leads.bulkGet(r.map((e) => e.id)),
        n = [];
      (r.forEach((t, r) => {
        let i = e[r];
        if (i && Ma(ja(i), t)) return;
        let a = i?.name && (!t.name || t.name === t.phone) ? i.name : t.name;
        n.push({
          ...(i ?? { botActive: !1 }),
          kits: t.kits,
          returnTo: t.returnTo,
          conclusion: t.conclusion,
          ...t,
          name: a,
        });
      }),
        n.length && (await t.leads.bulkPut(n)));
    }),
      await z(e));
  }
  function Ve(t) {
    let n = e.now().getTime(),
      r = Oa(e.intervalMs),
      i = {},
      a = !1;
    for (let [o, s] of Object.entries(t)) {
      if (!Sa(o) || !s || typeof s != `object`) continue;
      let t = Date.parse(String(s.at)),
        c = s.online === !0 && Number.isFinite(t) && n - t <= r;
      (s.role === `gerente` && o !== e.pcId && c && (a = !0),
        (u && typeof s.waNumber == `string` && R(s.waNumber) !== R(u)) ||
          (typeof s.sellerId == `string` &&
            !i[s.sellerId]?.online &&
            (i[s.sellerId] = { online: c, absent: s.absent === !0 })));
    }
    return { bySeller: i, managerOnline: a };
  }
  let He = !1;
  async function Ue() {
    let t = null;
    try {
      t = (await e.license?.()) ?? null;
    } catch {
      return null;
    }
    return ((He = t?.blocked === !0), t);
  }
  let Ge = async (t, n) =>
      Fe(t, e.pcId, {
        sellerId: P(),
        role: e.role,
        online: n && !He && !be()?.deactivation,
        absent: be()?.absent ?? !1,
        at: a(),
        version: i,
        waNumber: c,
      }),
    Ke = (e) => `${e.at}|${e.type}`,
    qe = (e, t) => {
      let n = new Set(e.map(Ke));
      return [...e, ...t.filter((e) => !n.has(Ke(e)))].sort((e, t) =>
        e.at.localeCompare(t.at),
      );
    };
  async function Je() {
    let e = await Le(),
      n = {},
      r = w(e);
    await t.transaction(`rw`, t.leads, async () => {
      let e = (await t.leads.toArray()).filter(
        (e) => F(e.id) && !T(r, e.stage),
      );
      e.length &&
        (await t.leads.bulkPut(e.map((e) => ({ ...e, stage: te(r) }))));
    });
    for (let r of await t.leads.toArray()) {
      if (!F(r.id)) continue;
      let t = ja(r),
        i = Object.hasOwn(e.leads, r.id) ? e.leads[r.id] : void 0;
      (i && Ma(i, t)) || (n[r.id] = t);
    }
    let i = Object.keys(n);
    i.length &&
      (i.forEach((e) => S.add(e)),
      (o = { ...e, leads: { ...e.leads, ...n } }),
      await z(o));
  }
  async function Ye(e, n) {
    let r = (t) => (Object.hasOwn(e.leads, t) ? e.leads[t] : void 0),
      i = Object.keys(n.leads).filter((e) => {
        let t = r(e);
        return !t || !Ma(t, n.leads[e]);
      });
    i.length &&
      (await t.transaction(`rw`, t.leads, async () => {
        let e = await t.leads.bulkGet(i),
          a = [];
        (i.forEach((t, i) => {
          let o = n.leads[t],
            s = e[i];
          if (!s) {
            a.push({ ...o, botActive: !1 });
            return;
          }
          let c = r(t) ?? La(t, n),
            l = { ...s };
          for (let e of Aa) {
            let t = (e) => JSON.stringify(e),
              n = t(o[e]) !== t(c[e]),
              r = t(s[e]) !== t(c[e]);
            e === `history` && n && r
              ? (l.history = qe(o.history, s.history))
              : (n || !r) && (l[e] = o[e]);
          }
          Ma(ja(s), ja(l)) || a.push(l);
        }),
          a.length && (await t.leads.bulkPut(a)));
      }));
  }
  async function Xe(e, n) {
    let r = o,
      i = { ...e.leads };
    return (
      await t.transaction(`rw`, t.leads, async () => {
        let e = await t.leads.toArray(),
          a = new Set(),
          o = [];
        for (let t of e) {
          if (!F(t.id)) continue;
          a.add(t.id);
          let e = ja(t),
            s = Object.hasOwn(r.leads, t.id) ? r.leads[t.id] : void 0,
            c = Object.hasOwn(i, t.id) ? i[t.id] : void 0;
          if (S.has(t.id) || !s || !c || !Ma(s, e)) {
            S.add(t.id);
            let r = qe(c?.history ?? [], e.history),
              a = c && n ? Ia(c, e, r) : { ...e, history: r };
            ((i[t.id] = a), Ma(a, e) || o.push({ ...t, ...a }));
          } else
            c &&
              !Ma(c, e) &&
              o.push({
                ...t,
                ...c,
                returnTo: c.returnTo,
                conclusion: c.conclusion,
              });
        }
        for (let [e, t] of Object.entries(i))
          a.has(e) || o.push({ ...t, botActive: !1 });
        o.length && (await t.leads.bulkPut(o));
      }),
      { ...e, leads: i }
    );
  }
  async function Ze(e) {
    let t = await e.readText(k.root);
    try {
      let e = t ? JSON.parse(t).groupId : null;
      return typeof e == `string` ? e : ``;
    } catch {
      return ``;
    }
  }
  async function B(t, n, r = 0) {
    await Je();
    let i = o.rev,
      s = await ce(t),
      c = await Ze(t),
      l = x.groupId !== c || x.baseRev === null,
      d = !!s && (l || s.rev > (x.baseRev ?? -1)),
      f = await Xe(d ? s : o, d && l);
    we(f).length && (ae = await de(t));
    let p = De(f);
    if (
      ((v = !!f.removed?.[e.pcId]),
      (D = v || (p.ids.length > 0 && !p.canTakeOver)),
      D)
    ) {
      ((o = f),
        d && (x = { ...x, groupId: c, baseRev: s.rev }),
        await z(o),
        Ce());
      return;
    }
    p.ids.length && ((f = Cr(f, p.ids, e.pcId, a())), (x.metaDirty = !0));
    let m = f.pcs[e.pcId];
    (!m?.approved || (P() && m.sellerId !== P())) &&
      ((f = je(f, e.pcId, P() ?? m?.sellerId ?? null)), (x.metaDirty = !0));
    let h = f.pcs[e.pcId]?.sellerId,
      g = h ? f.sellers.find((e) => e.id === h) : void 0;
    if (g && g.pcId !== e.pcId)
      ((f = {
        ...f,
        sellers: f.sellers.map((t) =>
          t.id === h
            ? { ...t, pcId: e.pcId }
            : t.pcId === e.pcId
              ? { ...t, pcId: null }
              : t,
        ),
      }),
        (x.metaDirty = !0));
    else if (!g) {
      let t = ``;
      try {
        t = (await e.userName?.())?.trim() ?? ``;
      } catch {}
      let n = Er(f, e.pcId, t);
      n !== f && ((f = n), (x.metaDirty = !0));
    }
    o = f;
    let y = !!s && (d || s.rev === x.baseRev);
    if ((d && (x = { ...x, groupId: c, baseRev: s.rev }), await z(o), n)) {
      let n = [];
      for (let r of await t.list(`pcs`))
        Sa(r) && r !== e.pcId && n.push({ ...(await Se(t, r)), pcId: r });
      let r = Object.fromEntries(
          f.sellers.filter((e) => e.pcId).map((e) => [e.pcId, e]),
        ),
        i = an(f, n, { sellerByPc: r, now: a(), managerOnline: !0 });
      i !== f && (await Ye(f, i), (x.metaDirty = !0), (o = f = i), await z(o));
      let s = (await hn(t, (t) => Sa(t) && t !== e.pcId && !f.pcs[t])).filter(
          (e) => !u || R(e.waNumber) === R(u),
        ),
        c = _ === null ? f : xn(f, s, a(), { setor: _ });
      // 1.2.0: pedidos de entrada esperando o gerente (aviso no mini painel do gerente).
      O.aaEspera = _
        ? 0
        : s.filter(
            (e) =>
              !f.admit?.[e.pcId] &&
              (!f.removed?.[e.pcId] || (e.rejoin === !0 && e.at > f.removed[e.pcId])),
          ).length;
      c !== f && ((x.metaDirty = !0), (o = f = c), await z(o));
      let l = ne(f, e.now());
      l !== f && ((x.metaDirty = !0), (o = f = l), await z(o));
      let aaO = aaSemDonoOrfaos(f, a());
      aaO !== f && ((x.metaDirty = !0), (o = f = aaO), await z(o));
    }
    if (y && !S.size && !x.metaDirty) {
      (Pe(), await z(o));
      return;
    }
    if (r < 2) {
      let e = await ce(t);
      if (e && e.rev > (s?.rev ?? 0)) return B(t, n, r + 1);
    }
    let b = { ...f, rev: Math.max(s?.rev ?? 0, i, f.rev) + 1, updatedAt: a() };
    (await se(t, b),
      (o = b),
      (x = { groupId: c, baseRev: b.rev, metaDirty: !1 }),
      S.clear(),
      Pe(),
      await z(o));
  }
  async function Qe(e) {
    let n = (await Ae(t)).hours;
    JSON.stringify(n) !== JSON.stringify(o.hours) &&
      ((await ot({ t: `setHours`, hours: n })) || (await B(e, !1)));
  }
  async function $e(t) {
    let n = null;
    try {
      n = (await e.managerLicense?.()) ?? null;
    } catch {
      return;
    }
    if (!n) return;
    n.hw.length === 4 &&
      JSON.stringify(o.managerHw ?? null) !== JSON.stringify(n.hw) &&
      ((await ot({ t: `setManagerHw`, hw: n.hw })) || (await B(t, !1)));
    let i = await he(t),
      aaQualquerPc = !1;
    try {
      aaQualquerPc =
        JSON.parse((await t.readText(k.licencaGerente)) ?? `{}`)?.anyPc === !0;
    } catch {}
    if (
      (n.code && (i !== n.code || aaQualquerPc !== (n.anyPc === !0))
        ? await t.writeText(
            k.licencaGerente,
            JSON.stringify(n.anyPc === !0 ? { code: n.code, anyPc: !0 } : { code: n.code }),
          )
        : !n.code &&
          (await t.readText(k.licencaGerente)) !== null &&
          (await t.remove(k.licencaGerente)),
      n.trialStart)
    ) {
      let e = await oe(t);
      (!e || n.trialStart < e) && (await Ne(t, n.trialStart));
    }
  }
  let et = { day: ``, closed: !1, at: 0 };
  async function tt(t) {
    let n = e.now(),
      r = n.getTime(),
      i = ie(r),
      a = d(r, { hours: o.hours ?? ve(), holidays: o.holidays ?? [] }),
      s = a !== null && r >= a;
    (et.day === i && et.closed === s && r - et.at < 36e5) ||
      (await Oi(t, o, n), (et = { day: i, closed: s, at: r }));
  }
  async function nt() {
    (await Le(),
      await Ue(),
      (await L(async (e) => {
        (await Ge(e, !0),
          await Re(e),
          u === null && c && (await Ie(e, c)) && ((u = c), await ze()),
          (ae = await de(e)),
          (E = Ve(ae).bySeller),
          (D = !1),
          (v = !1),
          Ce(),
          m.ok &&
            (await B(e, !0),
            D || (await Qe(e), await $e(e), await ut(e), await tt(e))));
      })) || (await Je()),
      Ce(),
      M());
  }
  async function rt(e, t) {
    await Ye(e, t);
    for (let [n, r] of Object.entries(t.leads)) {
      let t = Object.hasOwn(e.leads, n) ? e.leads[n] : void 0;
      (t && Ma(t, r)) || S.add(n);
    }
    ((x.metaDirty = !0), (o = t), await z(o));
  }
  async function it(e, t) {
    (await rt(e, t), await L((e) => B(e, !1)));
  }
  async function at(e) {
    let n = On(o, e);
    n !== o &&
      (S.clear(),
      C.clear(),
      await t.transaction(`rw`, t.leads, async () => {
        let e = new Map((await t.leads.toArray()).map((e) => [e.id, e]));
        (await t.leads.clear(),
          await t.leads.bulkPut(
            Object.values(n.leads).map((t) => ({
              ...t,
              botActive: e.get(t.id)?.botActive ?? !1,
            })),
          ));
      }),
      Object.keys(n.leads).forEach((e) => S.add(e)),
      (x.metaDirty = !0),
      (o = n),
      await z(o));
  }
  async function ot(e) {
    if (e.t === `replaceGroup`) return (await at(e), null);
    await Je();
    let t = o,
      n;
    try {
      n = On(t, e);
    } catch (e) {
      return e.message || `Não foi possível aplicar a alteração.`;
    }
    return (n !== t && (await rt(t, n)), null);
  }
  let st = `A pasta de trabalho está fora do alcance. Tente de novo em instantes.`;
  async function ct(e) {
    await Le();
    let t = e.opId ? e : { ...e, opId: I() };
    for (let e = 0; e < 3; e++) {
      let e = await Oe();
      if (!e) {
        if (f) return { ok: !1, error: st };
        let e = await ot(t);
        return (M(), e ? { ok: !1, error: e } : { ok: !0 });
      }
      let n = null;
      try {
        if ((await B(e, !1), D)) return { ok: !1, error: v ? Ea : Ta };
        ((n = await ot(t)),
          n || (await B(e, !1)),
          (O.folder = `ok`),
          (O.lastSyncAt = a()));
      } catch (e) {
        if (!(e instanceof We)) throw e;
        return ((O.folder = `offline`), { ok: !1, error: st });
      }
      if ((M(), n)) return { ok: !1, error: n };
      if (Dn(o, t.opId) && x.baseRev === o.rev && !x.metaDirty)
        return { ok: !0 };
    }
    return {
      ok: !1,
      error: `Não foi possível salvar a alteração. Tente de novo.`,
    };
  }
  let lt = 0;
  async function ut(t) {
    let n = e.now().getTime();
    n - lt < 36e5 ||
      ((lt = n),
      await va(
        t,
        e.now(),
        (o?.sellers ?? []).map((e) => e.id),
      ));
  }
  async function dt(t, n, r = !1) {
    if (
      !m.ok ||
      (await L(async (e) => {
        (await B(e, !1), (ae = await de(e)), (E = Ve(ae).bySeller));
      }),
      D)
    )
      return;
    await Je();
    let i = o,
      s = Object.hasOwn(i.leads, t) ? i.leads[t] : void 0;
    if (!s && !F(t)) return;
    let c = s ?? La(t, i, a());
    if ((r && c.ownerId) || Kr(i, c.ownerId)) return;
    let u = P() ?? ``,
      d = u ? { ...E, [u]: { online: !He, absent: be()?.absent ?? !1 } } : E,
      { ownerId: f, cfg: p } =
        u && !Object.entries(i.pcs).some(([t, n]) => t !== e.pcId && n.approved)
          ? { ownerId: u, cfg: i.distribution }
          : Jr(i.distribution, Gr(i, d), c.ownerId),
      h = c.ownerId,
      g = !!f && f !== h;
    if (!g && s && p === i.distribution) return;
    let _ = g
        ? {
            ...c,
            ownerId: f,
            returnTo: void 0,
            conclusion: void 0,
            history: [
              ...c.history,
              {
                at: a(),
                type: h ? `transferido` : `atribuido`,
                from: h,
                to: f,
                reason: n,
              },
            ],
          }
        : c,
      v = {
        ...i,
        leads: { ...i.leads, [t]: _ },
        distribution: p,
        updatedAt: a(),
      };
    await it(i, g ? b(l(v, t, h, f, a()), t, f, a()) : v);
  }
  function ft() {
    return (
      !m.ok && (e.onResult?.({ reqId: ``, ok: !1, message: m.message }), !0)
    );
  }
  async function pt(t) {
    if (ft()) return ``;
    (await L((e) => B(e, !1)), await Je());
    let n = o,
      r = I(),
      i = (n.acks[e.pcId]?.lastReqSeq ?? 0) + 1,
      s = {
        ...(be() ?? {
          id: P() ?? `gerente`,
          name: `Gerente`,
          color: `#000`,
          pcId: e.pcId,
          absent: !1,
        }),
        perms: ka,
        visibility: `todos`,
      },
      c = an(
        n,
        [
          {
            pcId: e.pcId,
            seq: i,
            items: [{ ...t, reqId: r, seq: i, at: a() }],
          },
        ],
        { sellerByPc: { [e.pcId]: s }, now: a(), managerOnline: !0 },
      ),
      l = c.acks[e.pcId].results[r];
    delete c.acks[e.pcId].results[r];
    let u = (e) => JSON.stringify({ ...e, rev: 0, updatedAt: ``, acks: {} });
    return (
      u(c) !== u(n) && (await it(n, c)),
      e.onResult?.({ reqId: r, ok: l.ok, message: Ra(l, c, t.leadId) }),
      M(),
      r
    );
  }
  let mt = async () =>
      (await t.outbox.toArray()).sort(
        (e, t) =>
          Number(e.order) - Number(t.order) ||
          e.createdAt.localeCompare(t.createdAt),
      ),
    ht = async () => (await t.outbox.toArray()).filter((e) => !e.sent).length;
  async function gt(n) {
    let r = await mt();
    if (!r.length) return;
    let i = (await ce(n))?.acks[e.pcId]?.results ?? {},
      a = new Set((await Se(n, e.pcId)).items.map((e) => e.reqId));
    for (let o of r)
      Object.hasOwn(i, o.id) || a.has(o.id)
        ? o.sent || (await t.outbox.update(o.id, { sent: !0 }))
        : (await xe(n, e.pcId, { ...o.req, reqId: o.id, at: o.createdAt }),
          await t.outbox.update(o.id, { sent: !0 }));
  }
  async function _t(n) {
    let r = n.acks[e.pcId]?.results ?? {},
      i = !1;
    for (let a of await mt()) {
      if (!a.sent || !Object.hasOwn(r, a.id)) continue;
      (await t.outbox.delete(a.id), (i = !0));
      let o = r[a.id];
      e.onResult?.({ reqId: a.id, ok: o.ok, message: Ra(o, n, a.req.leadId) });
    }
    let a = n.rev !== re || i;
    if (a) {
      let e = new Set();
      for (let t of await mt()) t.req.leadId && e.add(t.req.leadId);
      (await Be(n, e), (re = n.rev));
    }
    return ((o = n), a);
  }
  async function vt(n) {
    let r = n.pcs[e.pcId]?.sellerId;
    r && r !== s && ((s = r), await ye({ sellerId: r }, t));
  }
  async function yt(t, n) {
    if (c) {
      if (h !== c && !n?.removed?.[e.pcId]) {
        let n = await e.identity?.();
        if (!n?.name) return;
        (await mn(t, {
          pcId: e.pcId,
          name: n.name,
          machineKey: n.machineKey,
          waNumber: c,
        }),
          (h = c));
      }
      await bt(t, n);
    }
  }
  async function bt(t, n) {
    if (!c || !n || n.pcs[e.pcId]) return;
    let r = null;
    try {
      r = JSON.parse((await t.readText(k.entrada(e.pcId))) ?? `null`);
    } catch {
      return;
    }
    if (
      !r ||
      typeof r.codeHash != `string` ||
      typeof r.name != `string` ||
      R(String(r.waNumber ?? ``)) === R(c)
    )
      return;
    let i = n.removed?.[e.pcId];
    (!i || (r.rejoin === !0 && typeof r.at == `string` && r.at > i)) &&
      (await mn(t, {
        pcId: e.pcId,
        name: r.name,
        machineKey: typeof r.machineKey == `string` ? r.machineKey : ``,
        waNumber: c,
        codeHash: r.codeHash,
        ...(r.rejoin === !0 ? { rejoin: !0 } : {}),
      }));
  }
  let xt = !1;
  async function St() {
    await Le();
    let e = !1;
    (await Ue(),
      await L(async (t) => {
        (await Ge(t, !0), await Re(t));
        let n = await ce(t);
        if (
          (await yt(t, n),
          n && (await vt(n)),
          Ce(n ?? o),
          (O.managerOnline = Ve(await de(t)).managerOnline),
          m.ok)
        )
          (await gt(t), n && (e = await _t(n)));
        else if (n) {
          let t = o;
          ((o = { ...n, leads: {} }),
            (e =
              !t ||
              t.rev !== n.rev ||
              JSON.stringify([t.pcs, t.removed]) !==
                JSON.stringify([n.pcs, n.removed]) ||
              Object.keys(t.leads).length > 0));
        }
      }),
      Ce(),
      (await Ct()) && (e = !0),
      (e || !xt) && ((xt = !0), M()));
  }
  async function Ct() {
    let e = (await mt())
        .map((e) => e.req)
        .filter((e) => e.kind === `espera` || e.kind === `respondido`),
      t = JSON.stringify(e) === JSON.stringify(_e);
    return ((_e = e), !t);
  }
  async function wt(e) {
    if (ft()) return ``;
    let n = await Ca(t, e, a());
    return (
      await N(() => L(gt)),
      (e.kind === `espera` || e.kind === `respondido`) && (await Ct()) && M(),
      n
    );
  }
  let Tt = ``,
    Et = 0;
  async function Dt() {
    if (O.folder !== `ok`) return;
    let n = e.now(),
      r = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, `0`)}-${String(n.getDate()).padStart(2, `0`)}`;
    if (!(Tt === r || n.getTime() < Et))
      try {
        if ((await Ae(t)).autoBackup === !1) return;
        let n = await e.folder();
        if (!n) return;
        (await pi(n, e.pcId, e.role, r, t), (Tt = r));
      } catch (e) {
        ((Et = n.getTime() + 6e5),
          Ee.error(`Falha no backup automático`, { error: String(e) }));
      }
  }
  let Ot = () =>
    N(async () => {
      (await (n ? nt : St)(), await Dt());
    });
  return {
    start() {
      if (le) return;
      let t = async () => {
        if (!ue) {
          ue = !0;
          try {
            await Ot();
          } finally {
            ue = !1;
          }
        }
      };
      (t(), (le = setInterval(() => void t(), e.intervalMs)));
    },
    stop() {
      (le && clearInterval(le), (le = void 0), N(() => L((e) => Ge(e, !1))));
    },
    request: (e) =>
      n
        ? me(async () => {
            if ((await Le(), ee(o, e))) return ``;
            let t = await pt(e);
            return (await ge(), t);
          })
        : wt(e),
    distribute: (e, t, r) =>
      n
        ? N(async () => {
            (await Le(), await dt(e, t, r?.onlyUnowned === !0), M());
          })
        : Promise.resolve(),
    setWaNumber(e) {
      e !== c && ((c = e), Ot());
    },
    confirmCompanyNumber: () =>
      N(async () => {
        if (!n || !c) return;
        let e = c,
          t = !1;
        (await L(async (n) => {
          t = await Ie(n, e);
        }),
          t && ((u = e), (g = !0), await ze()));
      }).then(() => Ot()),
    requestRejoin: () =>
      N(async () => {
        if (n || !c) return;
        let t = await e.identity?.();
        if (!t?.name) return;
        let r = c;
        await L((n) =>
          mn(n, {
            pcId: e.pcId,
            name: t.name,
            machineKey: t.machineKey,
            waNumber: r,
            rejoin: !0,
          }),
        );
      }).then(() => Ot()),
    applyOp: (e) =>
      n
        ? me(async () => {
            try {
              let t = await ct(e);
              return (await ge(), t);
            } catch (e) {
              return (
                Ee.error(`Falha ao aplicar alteração do gerente`, {
                  error: String(e),
                }),
                { ok: !1, error: `Não foi possível aplicar a alteração.` }
              );
            }
          })
        : Promise.resolve({
            ok: !1,
            error: `Só o gerente pode alterar o grupo.`,
          }),
    tick: Ot,
  };
}
async function Va(e = j) {
  return (await e.kv.get(`alertSound`))?.value ?? !0;
}
async function Ha(e, t = j) {
  await t.kv.put({ key: `alertSound`, value: e });
}
async function aaSomAlertante() {
  let e = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!e) return !1;
  let t = new e();
  if (
    (t.state === `suspended` &&
      (await Promise.race([
        t.resume().catch(() => {}),
        new Promise((e) => setTimeout(e, 300)),
      ])),
    t.state !== `running`)
  )
    return (t.close().catch(() => {}), !1);
  let n = t.currentTime + 0.02;
  [880, 1e3, 880].forEach((e, r) => {
    let i = t.createOscillator(),
      a = t.createGain(),
      o = n + r * 0.2;
    ((i.type = `square`),
      (i.frequency.value = e),
      a.gain.setValueAtTime(1e-4, o),
      a.gain.exponentialRampToValueAtTime(0.35, o + 0.01),
      a.gain.setValueAtTime(0.35, o + 0.12),
      a.gain.exponentialRampToValueAtTime(1e-4, o + 0.15),
      i.connect(a),
      a.connect(t.destination),
      i.start(o),
      i.stop(o + 0.16));
  });
  return (setTimeout(() => void t.close().catch(() => {}), 1e3), !0);
}
async function Ua(e) {
  try {
    let t = e === `suave` || e === `alertante` ? e : (await Ae()).alertSound;
    if (t === `alertante` && (await aaSomAlertante())) return;
    await new Audio(chrome.runtime.getURL(`sounds/alerta.mp3`)).play();
  } catch {}
}
var Wa = {
    anthropic: {
      label: `Claude`,
      base: `https://api.anthropic.com/v1`,
      model: `claude-sonnet-4-5`,
      keyUrl: `https://console.anthropic.com/settings/keys`,
    },
    openai: {
      label: `OpenAI`,
      base: `https://api.openai.com/v1`,
      model: `gpt-4o-mini`,
      keyUrl: `https://platform.openai.com/api-keys`,
    },
    groq: {
      label: `Groq (grátis)`,
      base: `https://api.groq.com/openai/v1`,
      model: `openai/gpt-oss-120b`,
      keyUrl: `https://console.groq.com/keys`,
    },
    nvidia: {
      label: `NVIDIA (grátis)`,
      base: `https://integrate.api.nvidia.com/v1`,
      model: `meta/llama-3.3-70b-instruct`,
      keyUrl: `https://build.nvidia.com/settings/api-keys`,
    },
    gemini: {
      label: `Google Gemini (grátis)`,
      base: `https://generativelanguage.googleapis.com/v1beta/openai`,
      model: `gemini-flash-latest`,
      keyUrl: `https://aistudio.google.com/apikey`,
    },
    openrouter: {
      label: `OpenRouter (tem grátis)`,
      base: `https://openrouter.ai/api/v1`,
      model: `openrouter/free`,
      keyUrl: `https://openrouter.ai/keys`,
    },
  },
  Ga = 1024,
  Ka = 2e4,
  qa = `A NVIDIA recusou a chave para conversas. Confira se sua conta liberou o acesso em build.nvidia.com.`,
  Ja = `A chave foi recusada. Confira se copiou a chave inteira.`;
function Ya(e, t) {
  return e === `anthropic`
    ? {
        "x-api-key": t,
        "anthropic-version": `2023-06-01`,
        "anthropic-dangerous-direct-browser-access": `true`,
      }
    : { authorization: `Bearer ${t}` };
}
function Xa(e, t, n, r, i) {
  let { base: a } = Wa[e],
    o = (n, r) => ({
      url: `${a}${n}`,
      init: {
        method: `POST`,
        headers: { "content-type": `application/json`, ...Ya(e, t) },
        body: JSON.stringify(r),
      },
    });
  return e === `anthropic`
    ? o(`/messages`, {
        model: n,
        max_tokens: 300,
        system: r,
        messages: [{ role: `user`, content: i }],
      })
    : o(`/chat/completions`, {
        model: n,
        ...(e === `openai`
          ? /^gpt-(3\.5|4)/.test(n)
            ? { max_tokens: 300 }
            : { max_completion_tokens: Ga }
          : { max_tokens: Ga }),
        messages: [
          { role: `system`, content: r },
          { role: `user`, content: i },
        ],
      });
}
var Za = (e) =>
  e
    .replace(/<think>[\s\S]*?<\/think>/gi, ``)
    .replace(/^[\s\S]*<\/think>/i, ``)
    .replace(/<think>[\s\S]*$/i, ``)
    .trim();
function Qa(e, t) {
  if (e === `anthropic`)
    return Za(
      (Array.isArray(t?.content) ? t.content : [])
        .filter((e) => e?.type === `text` && typeof e.text == `string`)
        .map((e) => e.text)
        .join(``),
    );
  let n = t?.choices?.[0]?.message?.content;
  return typeof n == `string` ? Za(n) : ``;
}
async function $a(e, t, n) {
  let r = new AbortController(),
    i = setTimeout(() => r.abort(), Ka);
  try {
    let i = await fetch(t, { ...n, signal: r.signal });
    return i.ok
      ? { data: await i.json() }
      : (Ee.warn(`A IA recusou o pedido`, { provider: e, status: i.status }),
        { status: i.status });
  } catch (t) {
    return (
      Ee.warn(`Falha ao chamar a IA`, {
        provider: e,
        error: t instanceof Error ? t.name : `erro`,
      }),
      { timeout: t?.name === `AbortError` }
    );
  } finally {
    clearTimeout(i);
  }
}
function eo(e) {
  let t = e.status;
  return t === void 0
    ? e.timeout
      ? `A IA demorou demais para responder. Tente de novo.`
      : `Sem conexão com o serviço de IA. Confira a internet.`
    : t === 401 || t === 403
      ? Ja
      : t === 402
        ? `A conta está sem crédito neste serviço.`
        : t === 404
          ? `Modelo não encontrado. Confira o nome do modelo ou use "Buscar modelos".`
          : t === 429
            ? `Limite de uso atingido. Espere um pouco e tente de novo.`
            : t >= 500
              ? `O serviço de IA está fora do ar no momento. Tente de novo mais tarde.`
              : `O pedido foi recusado. Confira a chave e o nome do modelo.`;
}
async function to(e, t, n, r, i) {
  let { url: a, init: o } = Xa(e, t, i || Wa[e].model, n, r),
    s = await $a(e, a, o);
  return `data` in s ? Qa(e, s.data) : ``;
}
async function no(e, t, n) {
  let { url: r, init: i } = Xa(
      e,
      t,
      n || Wa[e].model,
      `Responda só com a palavra: ok`,
      `teste`,
    ),
    a = await $a(e, r, i);
  return `data` in a
    ? Qa(e, a.data)
      ? null
      : `A IA respondeu sem texto. Tente outro modelo.`
    : e === `nvidia` && [401, 403, 404].includes(a.status ?? 0)
      ? qa
      : eo(a);
}
async function ro(e, t) {
  let n = await $a(e, `${Wa[e].base}/models`, {
    method: `GET`,
    headers: Ya(e, t),
  });
  if (!(`data` in n)) throw Error(eo(n));
  let r = (Array.isArray(n.data?.data) ? n.data.data : []).flatMap((e) => {
    let t = e?.id;
    return typeof t == `string` ? [t.replace(/^models\//, ``)] : [];
  });
  if (!r.length) throw Error(`Nenhum modelo encontrado.`);
  return r.sort();
}
var K = De();
function io({ title: e, onClose: t, children: n }) {
  return (0, K.jsx)(`div`, {
    role: `dialog`,
    "aria-modal": `true`,
    "aria-label": e,
    className: `fixed inset-0 z-10 !mt-0 flex items-end bg-black/40`,
    onClick: t,
    children: (0, K.jsxs)(`div`, {
      className: `max-h-full w-full overflow-auto rounded-t-lg bg-surface p-3`,
      onClick: (e) => e.stopPropagation(),
      children: [
        (0, K.jsxs)(`div`, {
          className: `mb-2 flex items-center justify-between`,
          children: [
            (0, K.jsx)(`h2`, {
              className: `text-base font-semibold`,
              children: e,
            }),
            (0, K.jsx)(`button`, {
              type: `button`,
              "aria-label": `Fechar`,
              onClick: t,
              children: `×`,
            }),
          ],
        }),
        n,
      ],
    }),
  });
}
var ao = {
    version: 1,
    id: `exemplo`,
    name: `Atendimento inicial (exemplo)`,
    startId: `boas-vindas`,
    fallback: {
      repeat: 2,
      then: `transferir`,
      message: `Desculpe, não entendi. Responda com o número da opção, por favor.`,
    },
    blocks: [
      {
        id: `boas-vindas`,
        title: `Saudação`,
        position: { x: 300, y: 0 },
        type: `mensagem`,
        text: `Olá! Que bom ter você por aqui.`,
        next: `menu`,
      },
      {
        id: `menu`,
        title: `Menu principal`,
        position: { x: 300, y: 180 },
        type: `menu`,
        text: `Como posso ajudar? Responda com o número:
1 - Orçamento
2 - Dúvidas
3 - Falar com atendente`,
        options: [
          {
            key: `1`,
            label: `Orçamento`,
            keywords: [`orcamento`, `preco`, `valor`],
            next: `orcamento`,
          },
          {
            key: `2`,
            label: `Dúvidas`,
            keywords: [`duvida`, `pergunta`],
            next: `duvidas`,
          },
          {
            key: `3`,
            label: `Falar com atendente`,
            keywords: [`atendente`, `humano`, `pessoa`],
            next: `atendente`,
          },
        ],
      },
      {
        id: `orcamento`,
        title: `Resposta: orçamento`,
        position: { x: 0, y: 360 },
        type: `mensagem`,
        text: `Fazemos seu orçamento sem compromisso. Um atendente confirma os detalhes e os valores com você.`,
        next: `oferta`,
      },
      {
        id: `duvidas`,
        title: `Resposta: dúvidas`,
        position: { x: 300, y: 360 },
        type: `mensagem`,
        text: `Tiramos suas dúvidas sobre produtos, serviços, prazos e formas de pagamento.`,
        next: `oferta`,
      },
      {
        id: `oferta`,
        title: `Oferecer atendente`,
        position: { x: 150, y: 540 },
        type: `menu`,
        wholeWords: !0,
        text: `Quer falar com um atendente agora?
1 - Sim
2 - Não`,
        options: [
          {
            key: `1`,
            label: `Sim`,
            keywords: [`atendente`],
            next: `atendente`,
          },
          {
            key: `2`,
            label: `Não`,
            keywords: [`obrigado`, `obrigada`],
            next: `despedida`,
          },
        ],
      },
      {
        id: `atendente`,
        title: `Passar para atendente`,
        position: { x: 450, y: 720 },
        type: `transferencia`,
        reason: `Pediu atendente`,
        text: `Certo! Vou chamar um atendente. Aguarde um instante, por favor.`,
      },
      {
        id: `despedida`,
        title: `Encerrar conversa`,
        position: { x: 150, y: 720 },
        type: `encerrar`,
        text: `Tudo bem! Se precisar, é só chamar.`,
      },
    ],
  },
  oo = `flow:exampleInstalled`;
async function so(e) {
  await e.transaction(`rw`, e.kv, async () => {
    if (await e.kv.get(oo)) return;
    let [t, n, r] = await Promise.all([
      e.kv.get(`flow:draft`),
      e.kv.get(`flow:active`),
      e.kv.get(`settings`),
    ]);
    (!t &&
      !n &&
      (await e.kv.put({ key: `flow:draft`, value: ao }),
      r?.value?.botEnabled ||
        (await e.kv.put({ key: `flow:active`, value: ao }))),
      await e.kv.put({ key: oo, value: !0 }));
  });
}
var co = g.map((e) => e.id),
  lo = (e) => typeof e == `object` && !!e && !Array.isArray(e),
  q = (e) => typeof e == `string`,
  uo = (e) => typeof e == `number` && Number.isFinite(e),
  J = (e, t) => ({ code: `formato`, message: e, ...(t ? { blockId: t } : {}) });
function fo(e) {
  if (!lo(e)) return [J(`O fluxo precisa ser um objeto JSON.`)];
  let t = [];
  (e.version !== 1 && t.push(J(`O campo "version" precisa ser 1.`)),
    (q(e.id) && e.id) || t.push(J(`O fluxo precisa de um "id".`)),
    (q(e.name) && e.name) || t.push(J(`O fluxo precisa de um "name" (nome).`)),
    q(e.startId) ||
      t.push(J(`O fluxo precisa de um "startId" (bloco inicial).`)));
  let n = e.fallback;
  if (
    ((!lo(n) ||
      !uo(n.repeat) ||
      n.repeat < 0 ||
      !Number.isInteger(n.repeat) ||
      (n.then !== `transferir` && n.then !== `concluir`) ||
      !q(n.message)) &&
      t.push(
        J(
          `O "fallback" precisa ter "repeat" (número inteiro), "then" ("transferir" ou "concluir") e "message" (texto).`,
        ),
      ),
    !Array.isArray(e.blocks))
  )
    return (t.push(J(`O fluxo precisa de uma lista de blocos ("blocks").`)), t);
  let r = new Set();
  return (
    e.blocks.forEach((e, n) => {
      if (!lo(e)) {
        t.push(J(`O bloco número ${n + 1} não é válido.`));
        return;
      }
      if (!q(e.id) || !e.id) {
        t.push(J(`O bloco número ${n + 1} não tem "id".`));
        return;
      }
      let i = e.id;
      (r.has(i) && t.push(J(`Há mais de um bloco com o id "${i}".`, i)),
        r.add(i));
      let a = (e, n) => {
        e || t.push(J(`O bloco "${i}" precisa de ${n}.`, i));
      };
      switch (
        (a(
          lo(e.position) && uo(e.position.x) && uo(e.position.y),
          `"position" com x e y numéricos`,
        ),
        a(e.title === void 0 || q(e.title), `"title" como texto`),
        e.type)
      ) {
        case `mensagem`:
          (a(q(e.text), `"text"`), a(q(e.next), `"next"`));
          break;
        case `pergunta`:
          (a(q(e.text), `"text"`),
            a(q(e.variable) && !!e.variable, `"variable"`),
            a(q(e.next), `"next"`));
          break;
        case `ia`:
          (a(q(e.prompt), `"prompt"`), a(q(e.next), `"next"`));
          break;
        case `transferencia`:
          (a(q(e.reason), `"reason"`),
            a(e.text === void 0 || q(e.text), `"text" como texto`));
          break;
        case `conclusao`:
        case `encerrar`:
          a(e.text === void 0 || q(e.text), `"text" como texto`);
          break;
        case `condicao`:
          (a(q(e.variable), `"variable"`),
            a(
              e.op === `igual` || e.op === `contem` || e.op === `vazio`,
              `"op" ("igual", "contem" ou "vazio")`,
            ),
            a(q(e.value), `"value"`),
            a(q(e.yes), `"yes"`),
            a(q(e.no), `"no"`));
          break;
        case `acao`:
          (a(
            e.action === `etiqueta` ||
              e.action === `etapa` ||
              e.action === `campo`,
            `"action" ("etiqueta", "etapa" ou "campo")`,
          ),
            a(q(e.value), `"value"`),
            a(q(e.next), `"next"`),
            e.action === `campo` &&
              a(q(e.field) && !!e.field, `"field" (nome do campo)`));
          break;
        case `menu`:
          if (
            (a(q(e.text), `"text"`),
            a(
              e.wholeWords === void 0 || typeof e.wholeWords == `boolean`,
              `"wholeWords" (verdadeiro ou falso)`,
            ),
            !Array.isArray(e.options) || e.options.length === 0)
          ) {
            t.push(J(`O menu "${i}" precisa de pelo menos uma opção.`, i));
            break;
          }
          e.options.forEach((e, n) => {
            (lo(e) &&
              q(e.key) &&
              q(e.label) &&
              q(e.next) &&
              Array.isArray(e.keywords) &&
              e.keywords.every(q)) ||
              t.push(
                J(
                  `A opção ${n + 1} do menu "${i}" precisa de "key", "label", "keywords" (lista de textos) e "next".`,
                  i,
                ),
              );
          });
          break;
        default:
          t.push(J(`O bloco "${i}" tem um tipo desconhecido.`, i));
      }
    }),
    t
  );
}
function po(e) {
  switch (e.type) {
    case `menu`:
      return e.options.map((e) => e.next);
    case `condicao`:
      return [e.yes, e.no];
    case `transferencia`:
    case `conclusao`:
    case `encerrar`:
      return [];
    default:
      return [e.next];
  }
}
var mo = (e) =>
  e.type === `transferencia` || e.type === `conclusao` || e.type === `encerrar`;
function ho(e, t) {
  let n = (e) => +(t.get(e).type === `menu`),
    r = new Map([[e, n(e)]]),
    i = new Set(),
    a = [e],
    o = [],
    s = r.get(e);
  for (; a.length;) {
    for (; a.length;) {
      let e = a.pop();
      if (!(i.has(e) || r.get(e) !== s)) {
        i.add(e);
        for (let c of po(t.get(e))) {
          if (!t.has(c) || i.has(c)) continue;
          let e = s + n(c);
          e < (r.get(c) ?? 1 / 0) && (r.set(c, e), (e === s ? a : o).push(c));
        }
      }
    }
    ((a = o), (o = []), s++);
  }
  for (let [e, n] of r) if (n > 3 && t.get(e).type === `menu`) return e;
  return null;
}
function go(e, t = co) {
  let n;
  try {
    n = fo(e);
  } catch {
    n = [J(`Não foi possível ler o fluxo.`)];
  }
  if (n.length) return { ok: !1, errors: n };
  let r = e;
  if (r.blocks.length > 300)
    return { ok: !1, errors: [J(`Fluxo grande demais (máximo 300 blocos).`)] };
  let i = new Map(r.blocks.map((e) => [e.id, e])),
    a = [];
  for (let e of r.blocks)
    e.type === `acao` &&
      e.action === `etapa` &&
      !t.includes(e.value) &&
      a.push({
        code: `etapa_inexistente`,
        blockId: e.id,
        message: e.value
          ? `O bloco "${e.id}" muda para uma etapa que não existe no funil. Escolha outra etapa.`
          : `O bloco "${e.id}" precisa de uma etapa.`,
      });
  for (let e of r.blocks)
    for (let t of po(e))
      i.has(t) ||
        a.push({
          code: `destino_inexistente`,
          blockId: e.id,
          message: `O bloco "${e.id}" leva a "${t}", que não existe.`,
        });
  if (!i.has(r.startId))
    return (
      a.push({
        code: `sem_inicio`,
        message: `O bloco inicial "${r.startId}" não existe.`,
      }),
      { ok: !1, errors: a }
    );
  let o = new Set([r.startId]),
    s = [r.startId];
  for (; s.length;) {
    let e = i.get(s.shift());
    for (let t of po(e)) i.has(t) && !o.has(t) && (o.add(t), s.push(t));
  }
  for (let e of r.blocks)
    o.has(e.id) ||
      a.push({
        code: `orfao`,
        blockId: e.id,
        message: `O bloco "${e.id}" não está ligado a nada.`,
      });
  if (!r.blocks.some(mo))
    a.push({
      code: `sem_final`,
      message: `O fluxo precisa de pelo menos um bloco de transferência, de conclusão ou de encerrar conversa.`,
    });
  else {
    let e = new Map();
    for (let t of r.blocks)
      for (let n of po(t))
        i.has(n) && (e.get(n) ?? e.set(n, []).get(n)).push(t.id);
    let t = new Set(r.blocks.filter(mo).map((e) => e.id)),
      n = [...t];
    for (; n.length;)
      for (let r of e.get(n.pop()) ?? []) t.has(r) || (t.add(r), n.push(r));
    for (let e of r.blocks)
      o.has(e.id) &&
        !t.has(e.id) &&
        a.push({
          code: `caminho_sem_final`,
          blockId: e.id,
          message: `O bloco "${e.id}" não leva a um final (concluir, transferir ou encerrar conversa).`,
        });
  }
  let c = ho(r.startId, i);
  return (
    c &&
      a.push({
        code: `menu_profundo`,
        blockId: c,
        message: `Há menus dentro de menus demais (o máximo é 3 níveis), a partir do menu "${c}".`,
      }),
    a.length ? { ok: !1, errors: a } : { ok: !0, flow: r }
  );
}
var _o = `installId`;
async function vo() {
  let e = (await chrome.storage.local.get(_o))[_o];
  if (typeof e == `string` && e) return e;
  let t = I();
  return (await chrome.storage.local.set({ [_o]: t }), t);
}
function yo() {
  try {
    if (typeof OffscreenCanvas > `u`) return ``;
    let e = new OffscreenCanvas(1, 1).getContext(`webgl`),
      t = e?.getExtension(`WEBGL_debug_renderer_info`);
    return !e || !t
      ? ``
      : String(e.getParameter(t.UNMASKED_RENDERER_WEBGL) ?? ``);
  } catch {
    return ``;
  }
}
async function bo() {
  let [e, t, n, r] = await Promise.all([
    chrome.system.cpu.getInfo(),
    chrome.system.memory.getInfo(),
    chrome.runtime.getPlatformInfo(),
    vo(),
  ]);
  return {
    cpu: e.modelName + `|` + e.numOfProcessors,
    board: n.os + `|` + n.arch + `|` + t.capacity,
    disk: yo(),
    guid: r,
  };
}
var xo = Object.freeze,
  So =
    57896044618658097711785492504343953926634992332820282019728792003956564819949n,
  Co =
    7237005577332262213973186563042994240857116359379907606001950938285454250989n,
  wo =
    37095705934669439343138083508754565189542113879843219016388785533085940283555n,
  To =
    15112221349535400772501151409588531511454012693041857206046113283949847762202n,
  Eo =
    46316835694926478169428394003475163141307993866256225615783033603165251855960n,
  Do = So - 1n,
  Oo = xo({ p: So, n: Co, h: 8n, a: Do, d: wo, Gx: To, Gy: Eo }),
  ko = 32,
  Ao = (e) =>
    e instanceof Uint8Array ||
    (ArrayBuffer.isView(e) &&
      e.constructor.name === `Uint8Array` &&
      e.BYTES_PER_ELEMENT === 1),
  jo = (e, t, n = ``) => {
    if (Ao(e) && (t === void 0 || e.length === t)) return e;
    let r = Ao(e),
      i = t === void 0 ? `` : ` of length ${t}`,
      a = r ? `length=${e.length}` : `type=${typeof e}`,
      o = (n ? `"${n}" ` : ``) + `expected Uint8Array` + i + `, got ` + a;
    throw r ? RangeError(o) : TypeError(o);
  },
  Mo = (e, t = ``, n) => Uint8Array.from(jo(e, n, t)),
  No = (e, t) => e.toString(16).padStart(t, `0`),
  Po = (e) => {
    let t = ``;
    for (let n of jo(e)) t += No(n, 2);
    return t;
  },
  Fo = (e) => {
    let t = `hex invalid`;
    if (typeof e != `string`) throw TypeError(t);
    if (e.length % 2 || !/^[\da-f]*$/i.test(e)) throw RangeError(t);
    let n = new Uint8Array(e.length / 2);
    for (let t = 0, r = 0; t < n.length; t++, r += 2) {
      let i = e.charCodeAt(r),
        a = e.charCodeAt(r + 1);
      n[t] = ((i & 15) + (i >> 6) * 9) * 16 + (a & 15) + (a >> 6) * 9;
    }
    return n;
  },
  Io = (...e) => {
    let t = 0;
    for (let n of e) t += jo(n).length;
    let n = new Uint8Array(t),
      r = 0;
    for (let t of e) (n.set(t, r), (r += t.length));
    return n;
  },
  Lo = (e, t, n, r = `bad number: out of range`) => {
    if (typeof e != `bigint`) throw TypeError(r);
    if (t <= e && e < n) return e;
    throw RangeError(r);
  },
  Y = (e, t = So) => ((e %= t) >= 0n ? e : t + e),
  Ro = (1n << 255n) - 1n,
  X = (e) => {
    if (e < 0n) throw RangeError(`negative coordinate`);
    let t = (e >> 255n) * 19n + (e & Ro);
    return ((t = (t >> 255n) * 19n + (t & Ro)), t % So);
  },
  zo = (e) => Y(e, Co),
  Bo = (e, t) => {
    if (e === 0n) throw Error(`invert: expected non-zero number`);
    if (t <= 1n) throw Error(`invert: expected modulus > 1, got ` + t);
    let n = Y(e, t),
      r = t,
      i = 0n,
      a = 1n;
    for (; n !== 0n;) {
      let e = r / n,
        t = r - n * e,
        o = i - a * e;
      ((r = n), (n = t), (i = a), (a = o));
    }
    if (r !== 1n) throw Error(`invert: does not exist`);
    return Y(i, t);
  },
  Vo = (e) => {
    let t = is[e];
    if (typeof t != `function`) throw Error(`hashes.` + e + ` not set`);
    return t;
  },
  Ho = async (e, ...t) => jo(await Vo(e)(Io(...t)), 64, `digest`),
  Uo = (e) => {
    if (e instanceof Go) return e;
    throw TypeError(`Point expected`);
  },
  Wo = 2n ** 256n,
  Go = class e {
    static BASE;
    static ZERO;
    X;
    Y;
    Z;
    T;
    constructor(e, t, n, r) {
      let i = Wo;
      ((this.X = Lo(e, 0n, i)),
        (this.Y = Lo(t, 0n, i)),
        (this.Z = Lo(n, 1n, i)),
        (this.T = Lo(r, 0n, i)),
        xo(this));
    }
    static CURVE() {
      return Oo;
    }
    static fromAffine(t) {
      return new e(t.x, t.y, 1n, X(t.x * t.y));
    }
    static fromBytes(t, n = !1) {
      let r = Mo(t, `point`, ko),
        i = r[31];
      r[31] = i & -129;
      let a = Yo(r);
      n || Lo(a, 0n, So);
      let o = X(a * a),
        { isValid: s, value: c } = Qo(Y(o - 1n), X(wo * o + 1n));
      if (!s) throw Error(`bad point: y not sqrt`);
      let l = !!(i & 128);
      if (!n && c === 0n && l) throw Error(`bad point: x==0, isLastByteOdd`);
      return (l !== !!(c & 1n) && (c = Y(-c)), new e(c, a, 1n, X(c * a)));
    }
    static fromHex(t, n) {
      return e.fromBytes(Fo(t), n);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    assertValidity() {
      let e = Do,
        t = wo,
        n = this;
      if (n.is0()) throw Error(`bad point: ZERO`);
      let { X: r, Y: i, Z: a, T: o } = n,
        s = X(r * r),
        c = X(i * i),
        l = X(a * a),
        u = X(l * l);
      if (X(l * (X(s * e) + c)) !== Y(u + X(t * X(s * c))))
        throw Error(`bad point: equation left != right (1)`);
      if (X(r * i) !== X(a * o))
        throw Error(`bad point: equation left != right (2)`);
      return this;
    }
    equals(e) {
      let { X: t, Y: n, Z: r } = this,
        { X: i, Y: a, Z: o } = Uo(e);
      return X(t * o) === X(i * r) && X(n * o) === X(a * r);
    }
    is0() {
      return this.equals(qo);
    }
    negate() {
      return new e(Y(-this.X), this.Y, this.Z, Y(-this.T));
    }
    double() {
      let { X: t, Y: n, Z: r } = this,
        i = Do,
        a = X(t * t),
        o = X(n * n),
        s = X(2n * r * r),
        c = X(i * a),
        l = Y(t + n),
        u = Y(X(l * l) - a - o),
        d = Y(c + o),
        f = Y(d - s),
        p = Y(c - o),
        m = X(u * f),
        h = X(d * p),
        g = X(u * p),
        _ = X(f * d);
      return new e(m, h, _, g);
    }
    add(t) {
      let { X: n, Y: r, Z: i, T: a } = this,
        { X: o, Y: s, Z: c, T: l } = Uo(t),
        u = Do,
        d = wo,
        f = X(n * o),
        p = X(r * s),
        m = X(X(a * d) * l),
        h = X(i * c),
        g = Y(X(Y(n + r) * Y(o + s)) - f - p),
        _ = Y(h - m),
        v = Y(h + m),
        y = Y(p - X(u * f)),
        b = X(g * _),
        x = X(v * y),
        ee = X(g * y),
        S = X(_ * v);
      return new e(b, x, S, ee);
    }
    subtract(e) {
      return this.add(Uo(e).negate());
    }
    multiply(e, t = !0) {
      if ((!t && e === 0n) || (Lo(e, 1n, Co), !t && this.is0())) return qo;
      if (e === 1n) return this;
      if (this.equals(Ko)) return cs(e).p;
      let n = qo,
        r = Ko,
        i = this;
      for (let a = 0; t ? a < 256 : e > 0n; a++)
        (e & 1n ? (n = n.add(i)) : t && (r = r.add(i)),
          (i = i.double()),
          (e >>= 1n));
      return n;
    }
    multiplyUnsafe(e) {
      return this.multiply(e, !1);
    }
    toAffine() {
      let { X: e, Y: t, Z: n } = this;
      if (this.equals(qo)) return { x: 0n, y: 1n };
      let r = Bo(n, So);
      if (X(n * r) !== 1n) throw Error(`invalid inverse`);
      return { x: X(e * r), y: X(t * r) };
    }
    toBytes() {
      let { x: e, y: t } = this.toAffine(),
        n = Jo(t);
      return ((n[31] |= e & 1n ? 128 : 0), n);
    }
    toHex() {
      return Po(this.toBytes());
    }
    clearCofactor() {
      return this.multiply(8n, !1);
    }
    isSmallOrder() {
      return this.clearCofactor().is0();
    }
    isTorsionFree() {
      return this.multiply(Co / 2n, !1)
        .double()
        .add(this)
        .is0();
    }
  },
  Ko = new Go(To, Eo, 1n, Y(To * Eo)),
  qo = new Go(0n, 1n, 1n, 0n);
((Go.BASE = Ko), (Go.ZERO = qo));
var Jo = (e) => Fo(No(Lo(e, 0n, Wo), 64)).reverse(),
  Yo = (e) => BigInt(`0x` + Po(Uint8Array.from(jo(e)).reverse())),
  Z = (e, t) => {
    let n = e;
    for (; t-- > 0;) n = X(n * n);
    return n;
  },
  Xo = (e) => {
    let t = X(X(e * e) * e),
      n = X(Z(X(Z(t, 2) * t), 1) * e),
      r = X(Z(n, 5) * n),
      i = X(Z(r, 10) * r),
      a = X(Z(i, 20) * i),
      o = X(Z(a, 40) * a);
    return X(Z(X(Z(X(Z(X(Z(o, 80) * o), 80) * o), 10) * r), 2) * e);
  },
  Zo =
    19681161376707505956807079304988542015446066515923890162744021073123829784752n,
  Qo = (e, t) => {
    let n = X(t * X(t * t)),
      r = X(e * X(n * Xo(X(e * X(X(n * n) * t))))),
      i = X(t * X(r * r)),
      a = r,
      o = X(r * Zo),
      s = i === e,
      c = i === Y(-e),
      l = i === Y(-e * Zo);
    return (
      s && (r = a),
      (c || l) && (r = o),
      (Y(r) & 1n) == 1n && (r = Y(-r)),
      { isValid: s || c, value: r }
    );
  },
  $o = (e) => zo(Yo(e)),
  es = async (e) => e[1](await Ho(`sha512Async`, e[0])),
  ts = (e) => {
    if (typeof e != `object` || !e)
      throw TypeError(`expected valid options object`);
    return e.zip215 ?? !0;
  },
  ns = (e, t, n, r) => {
    ((e = jo(e, 64, `signature`)),
      (t = jo(t, void 0, `message`)),
      (n = jo(n, ko, `publicKey`)));
    let i = ts(r),
      a = e.subarray(0, ko),
      o = Yo(e.subarray(ko, 64)),
      s,
      c,
      l,
      u = Uint8Array.of(),
      d = !1;
    try {
      ((s = Go.fromBytes(n, i)),
        (c = Go.fromBytes(a, i)),
        (l = Ko.multiply(o, !1)),
        (u = Io(a, n, t)),
        (d = !0));
    } catch {}
    return [
      u,
      (e) => {
        if (!d || (!i && s.isSmallOrder())) return !1;
        let t = $o(e);
        return c.add(s.multiply(t, !1)).subtract(l).clearCofactor().is0();
      },
    ];
  },
  rs = async (e, t, n, r = {}) => es(ns(e, t, n, r)),
  is = {
    sha512Async: async (e) => {
      let t = globalThis?.crypto?.subtle;
      if (!t) throw Error(`crypto.subtle must be defined, consider polyfill`);
      return new Uint8Array(await t.digest(`SHA-512`, Io(e)));
    },
    sha512: void 0,
  },
  as = () => {
    let e = [],
      t = Ko,
      n;
    for (let r = 0; r < 33; r++) {
      ((n = t), e.push(n));
      for (let r = 1; r < 128; r++) ((n = n.add(t)), e.push(n));
      t = n.double();
    }
    return e;
  },
  os = void 0,
  ss = (e, t) => {
    let n = t.negate();
    return e ? n : t;
  },
  cs = (e) => {
    let t = (os ||= as()),
      n = qo,
      r = Ko;
    for (let i = 0; i < 33; i++) {
      let a = Number(e & 255n);
      ((e >>= 8n), a > 128 && ((a -= 256), (e += 1n)));
      let o = i * 128,
        s = o + Math.abs(a) - 1,
        c = i % 2 != 0,
        l = a < 0;
      a === 0 ? (r = r.add(ss(c, t[o]))) : (n = n.add(ss(l, t[s])));
    }
    if (e !== 0n) throw Error(`invalid wnaf`);
    return { p: n, f: r };
  },
  ls = BigInt(2 ** 32 - 1),
  us = BigInt(32);
function ds(e, t = !1) {
  return t
    ? { h: Number(e & ls), l: Number((e >> us) & ls) }
    : { h: Number((e >> us) & ls) | 0, l: Number(e & ls) | 0 };
}
function fs(e, t = !1) {
  let n = e.length,
    r = new Uint32Array(n),
    i = new Uint32Array(n);
  for (let a = 0; a < n; a++) {
    let { h: n, l: o } = ds(e[a], t);
    [r[a], i[a]] = [n, o];
  }
  return [r, i];
}
var ps = (e) => (e / 2 ** 32) | 0,
  ms = (e) => e >>> 0;
function hs(e, t, n, r) {
  let i = ps(n),
    a = ms(n);
  (e.setUint32(t, r ? a : i, r), e.setUint32(t + 4, r ? i : a, r));
}
var gs = (e, t, n) => e >>> n,
  _s = (e, t, n) => (e << (32 - n)) | (t >>> n),
  vs = (e, t, n) => (e >>> n) | (t << (32 - n)),
  ys = (e, t, n) => (e << (32 - n)) | (t >>> n),
  bs = (e, t, n) => (e << (64 - n)) | (t >>> (n - 32)),
  xs = (e, t, n) => (e >>> (n - 32)) | (t << (64 - n));
function Q(e, t, n, r) {
  let i = (t >>> 0) + (r >>> 0);
  return { h: (e + n + ((i / 2 ** 32) | 0)) | 0, l: i | 0 };
}
var Ss = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0),
  Cs = (e, t, n, r) => (t + n + r + ((e / 2 ** 32) | 0)) | 0,
  ws = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0),
  Ts = (e, t, n, r, i) => (t + n + r + i + ((e / 2 ** 32) | 0)) | 0,
  Es = (e, t, n, r, i) =>
    (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0),
  Ds = (e, t, n, r, i, a) => (t + n + r + i + a + ((e / 2 ** 32) | 0)) | 0;
function Os(e) {
  return (
    e instanceof Uint8Array ||
    (ArrayBuffer.isView(e) &&
      e.constructor.name === `Uint8Array` &&
      `BYTES_PER_ELEMENT` in e &&
      e.BYTES_PER_ELEMENT === 1)
  );
}
var ks = (e) => (e ? `"${e}" ` : ``);
function As(e, t = ``) {
  if (typeof e != `number`)
    throw TypeError(ks(t) + `expected number, got ` + typeof e);
  if (!Number.isSafeInteger(e) || e < 0)
    throw RangeError(ks(t) + `expected integer >= 0, got ` + e);
  return e;
}
function js(e, t, n = ``) {
  if (Os(e) && (t === void 0 || e.length === t)) return e;
  t !== void 0 && As(t, `length`);
  let r = Os(e),
    i = t === void 0 ? `` : ` of length ${t}`,
    a = r ? `length=${e.length}` : `type=${typeof e}`,
    o = ks(n) + `expected Uint8Array` + i + `, got ` + a;
  throw r ? RangeError(o) : TypeError(o);
}
var Ms = (e, t) => {
    if (typeof e != `object` || !e || Array.isArray(e))
      throw TypeError(
        (t === `object` ? `` : `"${t}" `) +
          `expected object, got type=` +
          typeof e,
      );
  },
  Ns = (e, t) => {
    Ms(e, t);
    let n = Object.getPrototypeOf(e);
    if (n !== Object.prototype && n !== null)
      throw TypeError(`"${t}" expected plain object`);
    if (Object.hasOwn(e, `__proto__`))
      throw TypeError(`"${t}.__proto__" is not allowed`);
  };
function Ps(e, t = !0) {
  if (e.destroyed) throw Error(`hash was destroyed`);
  if (t && e.finished) throw Error(`digest() was already called`);
}
function Fs(e, t) {
  js(e, void 0, `output`);
  let n = t.outputLen;
  if (!(e.length >= n)) throw RangeError(`"output" expected length >= ` + n);
}
function Is(...e) {
  for (let t = 0; t < e.length; t++) e[t].fill(0);
}
function Ls(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function $(e, t) {
  return (e << (32 - t)) | (e >>> t);
}
function Rs(e, t, n = `opts`) {
  return (
    Ns(e, `defaults`),
    t !== void 0 && Ns(t, n),
    Object.assign(Object.create(null), e, t)
  );
}
function zs(e, t = {}) {
  if (typeof e != `function`)
    throw TypeError(`"hashCons" expected function, got type=` + typeof e);
  t = Rs({}, t, `info`);
  let n = (t, n) => e(n).update(t).digest(),
    r = e(void 0);
  return (
    (n.outputLen = r.outputLen),
    (n.blockLen = r.blockLen),
    (n.canXOF = r.canXOF),
    (n.create = (t) => e(t)),
    Object.assign(n, t),
    Object.freeze(n)
  );
}
var Bs = (e) => ({
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e]),
});
function Vs(e, t, n) {
  return (e & t) ^ (~e & n);
}
function Hs(e, t, n) {
  return (e & t) ^ (e & n) ^ (t & n);
}
var Us = class {
    blockLen;
    outputLen;
    canXOF = !1;
    padOffset;
    isLE;
    buffer;
    view;
    finished = !1;
    length = 0;
    pos = 0;
    destroyed = !1;
    constructor(e, t, n, r) {
      ((this.blockLen = e),
        (this.outputLen = t),
        (this.padOffset = n),
        (this.isLE = r),
        (this.buffer = new Uint8Array(e)),
        (this.view = Ls(this.buffer)));
    }
    update(e) {
      (Ps(this), js(e));
      let { view: t, buffer: n, blockLen: r } = this,
        i = e.length,
        a = !1;
      for (let o = 0; o < i;) {
        let s = Math.min(r - this.pos, i - o);
        if (s === r) {
          let t = Ls(e);
          for (; r <= i - o; o += r) this.process(t, o);
          a = !0;
        } else
          (n.set(o === 0 && s === i ? e : e.subarray(o, o + s), this.pos),
            (this.pos += s),
            (o += s),
            this.pos === r && (this.process(t, 0), (this.pos = 0), (a = !0)));
      }
      return ((this.length += e.length), a && this.roundClean(), this);
    }
    digestInto(e) {
      (Ps(this), Fs(e, this), (this.finished = !0));
      let { buffer: t, view: n, blockLen: r, isLE: i } = this,
        { pos: a } = this;
      ((t[a++] = 128),
        t.fill(0, a),
        this.padOffset > r - a && (this.process(n, 0), t.fill(0)),
        hs(n, r - 8, this.length * 8, i),
        this.process(n, 0),
        this.roundClean());
      let o = e === t ? n : Ls(e),
        s = this.outputLen,
        c = s / 4,
        l = this.get();
      if (s % 4 || c > l.length) throw Error(`invalid outputLen`);
      for (let e = 0; e < c; e++) o.setUint32(4 * e, l[e], i);
    }
    digest() {
      let { buffer: e, outputLen: t } = this;
      this.digestInto(e);
      let n = e.slice(0, t);
      return (this.destroy(), n);
    }
    _cloneIntoMeta(e) {
      let { buffer: t, length: n, finished: r, destroyed: i, pos: a } = this;
      return (
        (e.destroyed = i),
        (e.finished = r),
        (e.length = n),
        (e.pos = a),
        a && e.buffer.set(t),
        e
      );
    }
    clone() {
      return this._cloneInto();
    }
  },
  Ws = Uint32Array.from([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    528734635, 0x5be0cd19,
  ]),
  Gs = Uint32Array.from([
    0x6a09e667, 0xf3bcc908, 0xbb67ae85, 0x84caa73b, 0x3c6ef372, 0xfe94f82b,
    0xa54ff53a, 0x5f1d36f1, 0x510e527f, 0xade682d1, 0x9b05688c, 725511199,
    528734635, 0xfb41bd6b, 0x5be0cd19, 327033209,
  ]),
  Ks = Uint32Array.from([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 961987163, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 310598401, 607225278, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0xfc19dc6, 604807628, 770255983, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x6ca6351, 338241895, 666307205, 773529912, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 275423344,
    430227734, 506948616, 659060556, 883997877, 958139571, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]),
  qs = new Uint32Array(64),
  Js = class extends Us {
    A = 0;
    B = 0;
    C = 0;
    D = 0;
    E = 0;
    F = 0;
    G = 0;
    H = 0;
    constructor(e, t) {
      (super(64, e, 8, !1),
        (this.A = t[0] | 0),
        (this.B = t[1] | 0),
        (this.C = t[2] | 0),
        (this.D = t[3] | 0),
        (this.E = t[4] | 0),
        (this.F = t[5] | 0),
        (this.G = t[6] | 0),
        (this.H = t[7] | 0));
    }
    get() {
      let { A: e, B: t, C: n, D: r, E: i, F: a, G: o, H: s } = this;
      return [e, t, n, r, i, a, o, s];
    }
    set(e, t, n, r, i, a, o, s) {
      ((this.A = e | 0),
        (this.B = t | 0),
        (this.C = n | 0),
        (this.D = r | 0),
        (this.E = i | 0),
        (this.F = a | 0),
        (this.G = o | 0),
        (this.H = s | 0));
    }
    _cloneInto(e) {
      return (
        (e ||= new this.constructor()).set(...this.get()),
        this._cloneIntoMeta(e)
      );
    }
    process(e, t) {
      for (let n = 0; n < 16; n++, t += 4) qs[n] = e.getUint32(t, !1);
      for (let e = 16; e < 64; e++) {
        let t = qs[e - 15],
          n = qs[e - 2],
          r = $(t, 7) ^ $(t, 18) ^ (t >>> 3),
          i = $(n, 17) ^ $(n, 19) ^ (n >>> 10);
        qs[e] = (i + qs[e - 7] + r + qs[e - 16]) | 0;
      }
      let { A: n, B: r, C: i, D: a, E: o, F: s, G: c, H: l } = this;
      for (let e = 0; e < 64; e++) {
        let t = $(o, 6) ^ $(o, 11) ^ $(o, 25),
          u = (l + t + Vs(o, s, c) + Ks[e] + qs[e]) | 0,
          d = (($(n, 2) ^ $(n, 13) ^ $(n, 22)) + Hs(n, r, i)) | 0;
        ((l = c),
          (c = s),
          (s = o),
          (o = (a + u) | 0),
          (a = i),
          (i = r),
          (r = n),
          (n = (u + d) | 0));
      }
      ((n = (n + this.A) | 0),
        (r = (r + this.B) | 0),
        (i = (i + this.C) | 0),
        (a = (a + this.D) | 0),
        (o = (o + this.E) | 0),
        (s = (s + this.F) | 0),
        (c = (c + this.G) | 0),
        (l = (l + this.H) | 0),
        this.set(n, r, i, a, o, s, c, l));
    }
    roundClean() {
      Is(qs);
    }
    destroy() {
      ((this.destroyed = !0),
        this.set(0, 0, 0, 0, 0, 0, 0, 0),
        Is(this.buffer));
    }
  },
  Ys = class extends Js {
    constructor() {
      super(32, Ws);
    }
  },
  Xs = fs(
    `0x428a2f98d728ae22.0x7137449123ef65cd.0xb5c0fbcfec4d3b2f.0xe9b5dba58189dbbc.0x3956c25bf348b538.0x59f111f1b605d019.0x923f82a4af194f9b.0xab1c5ed5da6d8118.0xd807aa98a3030242.0x12835b0145706fbe.0x243185be4ee4b28c.0x550c7dc3d5ffb4e2.0x72be5d74f27b896f.0x80deb1fe3b1696b1.0x9bdc06a725c71235.0xc19bf174cf692694.0xe49b69c19ef14ad2.0xefbe4786384f25e3.0x0fc19dc68b8cd5b5.0x240ca1cc77ac9c65.0x2de92c6f592b0275.0x4a7484aa6ea6e483.0x5cb0a9dcbd41fbd4.0x76f988da831153b5.0x983e5152ee66dfab.0xa831c66d2db43210.0xb00327c898fb213f.0xbf597fc7beef0ee4.0xc6e00bf33da88fc2.0xd5a79147930aa725.0x06ca6351e003826f.0x142929670a0e6e70.0x27b70a8546d22ffc.0x2e1b21385c26c926.0x4d2c6dfc5ac42aed.0x53380d139d95b3df.0x650a73548baf63de.0x766a0abb3c77b2a8.0x81c2c92e47edaee6.0x92722c851482353b.0xa2bfe8a14cf10364.0xa81a664bbc423001.0xc24b8b70d0f89791.0xc76c51a30654be30.0xd192e819d6ef5218.0xd69906245565a910.0xf40e35855771202a.0x106aa07032bbd1b8.0x19a4c116b8d2d0c8.0x1e376c085141ab53.0x2748774cdf8eeb99.0x34b0bcb5e19b48a8.0x391c0cb3c5c95a63.0x4ed8aa4ae3418acb.0x5b9cca4f7763e373.0x682e6ff3d6b2b8a3.0x748f82ee5defb2fc.0x78a5636f43172f60.0x84c87814a1f0ab72.0x8cc702081a6439ec.0x90befffa23631e28.0xa4506cebde82bde9.0xbef9a3f7b2c67915.0xc67178f2e372532b.0xca273eceea26619c.0xd186b8c721c0c207.0xeada7dd6cde0eb1e.0xf57d4f7fee6ed178.0x06f067aa72176fba.0x0a637dc5a2c898a6.0x113f9804bef90dae.0x1b710b35131c471b.0x28db77f523047d84.0x32caab7b40c72493.0x3c9ebe0a15c9bebc.0x431d67c49c100d4c.0x4cc5d4becb3e42b6.0x597f299cfc657e2a.0x5fcb6fab3ad6faec.0x6c44198c4a475817`
      .split(`.`)
      .map((e) => BigInt(e)),
  ),
  Zs = Xs[0],
  Qs = Xs[1],
  $s = new Uint32Array(80),
  ec = new Uint32Array(80),
  tc = class extends Us {
    Ah = 0;
    Al = 0;
    Bh = 0;
    Bl = 0;
    Ch = 0;
    Cl = 0;
    Dh = 0;
    Dl = 0;
    Eh = 0;
    El = 0;
    Fh = 0;
    Fl = 0;
    Gh = 0;
    Gl = 0;
    Hh = 0;
    Hl = 0;
    constructor(e, t) {
      (super(128, e, 16, !1),
        (this.Ah = t[0] | 0),
        (this.Al = t[1] | 0),
        (this.Bh = t[2] | 0),
        (this.Bl = t[3] | 0),
        (this.Ch = t[4] | 0),
        (this.Cl = t[5] | 0),
        (this.Dh = t[6] | 0),
        (this.Dl = t[7] | 0),
        (this.Eh = t[8] | 0),
        (this.El = t[9] | 0),
        (this.Fh = t[10] | 0),
        (this.Fl = t[11] | 0),
        (this.Gh = t[12] | 0),
        (this.Gl = t[13] | 0),
        (this.Hh = t[14] | 0),
        (this.Hl = t[15] | 0));
    }
    get() {
      let {
        Ah: e,
        Al: t,
        Bh: n,
        Bl: r,
        Ch: i,
        Cl: a,
        Dh: o,
        Dl: s,
        Eh: c,
        El: l,
        Fh: u,
        Fl: d,
        Gh: f,
        Gl: p,
        Hh: m,
        Hl: h,
      } = this;
      return [e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h];
    }
    set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
      ((this.Ah = e | 0),
        (this.Al = t | 0),
        (this.Bh = n | 0),
        (this.Bl = r | 0),
        (this.Ch = i | 0),
        (this.Cl = a | 0),
        (this.Dh = o | 0),
        (this.Dl = s | 0),
        (this.Eh = c | 0),
        (this.El = l | 0),
        (this.Fh = u | 0),
        (this.Fl = d | 0),
        (this.Gh = f | 0),
        (this.Gl = p | 0),
        (this.Hh = m | 0),
        (this.Hl = h | 0));
    }
    _cloneInto(e) {
      return (
        (e ||= new this.constructor()).set(...this.get()),
        this._cloneIntoMeta(e)
      );
    }
    process(e, t) {
      for (let n = 0; n < 16; n++, t += 4)
        (($s[n] = e.getUint32(t)), (ec[n] = e.getUint32((t += 4))));
      for (let e = 16; e < 80; e++) {
        let t = $s[e - 15] | 0,
          n = ec[e - 15] | 0,
          r = vs(t, n, 1) ^ vs(t, n, 8) ^ gs(t, n, 7),
          i = ys(t, n, 1) ^ ys(t, n, 8) ^ _s(t, n, 7),
          a = $s[e - 2] | 0,
          o = ec[e - 2] | 0,
          s = vs(a, o, 19) ^ bs(a, o, 61) ^ gs(a, o, 6),
          c = ws(
            i,
            ys(a, o, 19) ^ xs(a, o, 61) ^ _s(a, o, 6),
            ec[e - 7],
            ec[e - 16],
          ),
          l = Ts(c, r, s, $s[e - 7], $s[e - 16]);
        (($s[e] = l | 0), (ec[e] = c | 0));
      }
      let {
        Ah: n,
        Al: r,
        Bh: i,
        Bl: a,
        Ch: o,
        Cl: s,
        Dh: c,
        Dl: l,
        Eh: u,
        El: d,
        Fh: f,
        Fl: p,
        Gh: m,
        Gl: h,
        Hh: g,
        Hl: _,
      } = this;
      for (let e = 0; e < 80; e++) {
        let t = vs(u, d, 14) ^ vs(u, d, 18) ^ bs(u, d, 41),
          v = ys(u, d, 14) ^ ys(u, d, 18) ^ xs(u, d, 41),
          y = (u & f) ^ (~u & m),
          b = (d & p) ^ (~d & h),
          x = Es(_, v, b, Qs[e], ec[e]),
          ee = Ds(x, g, t, y, Zs[e], $s[e]),
          S = x | 0,
          C = vs(n, r, 28) ^ bs(n, r, 34) ^ bs(n, r, 39),
          w = ys(n, r, 28) ^ xs(n, r, 34) ^ xs(n, r, 39),
          te = (n & i) ^ (n & o) ^ (i & o),
          ne = (r & a) ^ (r & s) ^ (a & s);
        ((g = m | 0),
          (_ = h | 0),
          (m = f | 0),
          (h = p | 0),
          (f = u | 0),
          (p = d | 0),
          ({ h: u, l: d } = Q(c | 0, l | 0, ee | 0, S | 0)),
          (c = o | 0),
          (l = s | 0),
          (o = i | 0),
          (s = a | 0),
          (i = n | 0),
          (a = r | 0));
        let T = Ss(S, w, ne);
        ((n = Cs(T, ee, C, te)), (r = T | 0));
      }
      (({ h: n, l: r } = Q(this.Ah | 0, this.Al | 0, n | 0, r | 0)),
        ({ h: i, l: a } = Q(this.Bh | 0, this.Bl | 0, i | 0, a | 0)),
        ({ h: o, l: s } = Q(this.Ch | 0, this.Cl | 0, o | 0, s | 0)),
        ({ h: c, l } = Q(this.Dh | 0, this.Dl | 0, c | 0, l | 0)),
        ({ h: u, l: d } = Q(this.Eh | 0, this.El | 0, u | 0, d | 0)),
        ({ h: f, l: p } = Q(this.Fh | 0, this.Fl | 0, f | 0, p | 0)),
        ({ h: m, l: h } = Q(this.Gh | 0, this.Gl | 0, m | 0, h | 0)),
        ({ h: g, l: _ } = Q(this.Hh | 0, this.Hl | 0, g | 0, _ | 0)),
        this.set(n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _));
    }
    roundClean() {
      Is($s, ec);
    }
    destroy() {
      ((this.destroyed = !0),
        Is(this.buffer),
        this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
    }
  },
  nc = class extends tc {
    constructor() {
      super(64, Gs);
    }
  },
  rc = zs(() => new Ys(), Bs(1));
is.sha512 = zs(() => new nc(), Bs(3));
var ic = `atendeai`,
  ac = [`cpu`, `board`, `disk`, `guid`],
  oc = 3,
  sc = `0000000000000000`,
  cc = new Set([
    ``,
    `none`,
    `null`,
    `n/a`,
    `na`,
    `0`,
    `unknown`,
    `default string`,
    `to be filled by o.e.m.`,
    `not specified`,
    `system serial number`,
    `system product name`,
    `base board serial number`,
  ]),
  lc = `ABCDEFGHIJKLMNOPQRSTUVWXYZ234567`,
  uc = `2099-12-31`,
  dc = new TextEncoder(),
  fc = (e) => Array.from(e, (e) => e.toString(16).padStart(2, `0`)).join(``);
function pc(e) {
  let t = e.replace(/-/g, `+`).replace(/_/g, `/`),
    n = atob(t + `=`.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(n, (e) => e.charCodeAt(0));
}
function mc(e, t) {
  let n = String(t ?? ``)
    .trim()
    .toLowerCase();
  return cc.has(n)
    ? new Uint8Array(8)
    : rc(dc.encode(`afiliado-suite/hwid/v1|` + e + `|` + n)).subarray(0, 8);
}
var hc = (e) => ac.map((t) => mc(t, e[t]));
function gc(e) {
  let t = 0,
    n = 0,
    r = ``;
  for (let i of e) {
    for (n = (n << 8) | i, t += 8; t >= 5;)
      ((r += lc[(n >>> (t - 5)) & 31]), (t -= 5));
    n &= (1 << t) - 1;
  }
  return (t > 0 && (r += lc[(n << (5 - t)) & 31]), r);
}
async function _c(e) {
  let t = new Uint8Array(32);
  hc(e).forEach((e, n) => t.set(e, n * 8));
  let n = new Uint8Array(33);
  return (
    n.set(t),
    (n[32] = rc(t)[0]),
    `PC1-` +
      gc(n)
        .match(/.{1,5}/g)
        .join(`-`)
  );
}
function vc(e, t) {
  let [n, r, i] = e.split(`-`).map(Number);
  return new Date(Date.UTC(n, r - 1, i + t)).toISOString().slice(0, 10);
}
function yc(e, t) {
  let n = (e) => {
    let [t, n, r] = e.split(`-`).map(Number);
    return Date.UTC(t, n - 1, r);
  };
  return Math.round((n(t) - n(e)) / 864e5);
}
var bc = (e) => hc(e).map(fc);
async function xc(e, t) {
  return Cc(e, { ...t, hw: bc(t.machineRaw) });
}
async function Sc(e, t) {
  return Cc(e, { ...t, hw: t.managerHw ?? [] });
}
async function Cc(e, t) {
  let {
      publicKey: n,
      product: r,
      hw: i,
      now: a = new Date(),
      lastSeen: o = null,
    } = t,
    s = (e, t) => ({ ok: !1, reason: e, message: t }),
    c = String(e || ``)
      .trim()
      .split(`.`);
  if (c.length !== 3 || c[0] !== `LIC1`)
    return s(`formato`, `Código de licença inválido.`);
  let l;
  try {
    if (!(await rs(pc(c[2]), dc.encode(c[0] + `.` + c[1]), pc(n))))
      return s(`assinatura`, `Licença inválida.`);
    l = JSON.parse(new TextDecoder().decode(pc(c[1])));
  } catch {
    return s(`formato`, `Código de licença inválido.`);
  }
  if (l.product !== r) return s(`produto`, `Esta licença é de outro programa.`);
  let u = l.hw || [],
    d = u.filter((e) => e !== sc).length,
    f = u.filter((e, t) => e !== sc && e === i[t]).length;
  // 1.1.0: licença restaurada de backup (anyPc) vale em qualquer PC até vencer.
  if (!t.anyPc && (d === 0 || f < Math.min(oc, d)))
    return s(`pc`, `Esta licença foi emitida para outro computador.`);
  let p = L(a);
  return o && p < o
    ? s(`relogio`, `A data do computador está errada. Ajuste o relógio.`)
    : p > l.expires
      ? s(`vencida`, `Licença vencida em ` + l.expires + `.`)
      : {
          ok: !0,
          info: {
            name: l.name,
            doc: l.doc,
            product: l.product,
            issued: l.issued,
            expires: l.expires,
            lifetime: l.expires === uc,
            daysLeft: yc(p, l.expires),
          },
          lastSeen: o && o > p ? o : p,
        };
}
var wc = `qKjJwe7UpV5JPEay0w-3cEP3Jlb_a_5DKlK2UqlfVfE`,
  Tc = `trialStart`,
  Ec = /^\d{4}-\d{2}-\d{2}$/,
  Dc = 3,
  Oc = (e) =>
    typeof e == `string` && Ec.test(e) && !Number.isNaN(Date.parse(e));
function kc(e) {
  return e.filter(Oc).sort()[0] ?? null;
}
function Ac(e) {
  return vc(e, 9);
}
var jc = (e, t) => (e && e > t ? e : t);
async function Mc(e) {
  let {
      license: t,
      trialStart: n,
      machineRaw: r,
      now: i,
      lastSeen: a,
      publicKey: o = wc,
      anyPc: aaQualquerPc,
    } = e,
    s = L(i),
    c = jc(a, s),
    l = (e, t, n, r, i) => ({
      state: e,
      expires: t,
      daysLeft: n,
      blocked: r,
      alert: n !== null && n <= Dc && !r,
      message: i,
      lastSeen: c,
    });
  if (t) {
    let e = await xc(t, {
      publicKey: o,
      product: ic,
      machineRaw: r,
      now: i,
      lastSeen: a,
      anyPc: aaQualquerPc === !0,
    });
    return e.ok
      ? l(
          `paga`,
          e.info.expires,
          e.info.daysLeft,
          !1,
          e.info.lifetime
            ? `Licença vitalícia ativa.`
            : `Licença ativa até ` + e.info.expires + `.`,
        )
      : l(
          e.reason === `relogio`
            ? `relogio`
            : e.reason === `vencida`
              ? `vencida`
              : `invalida`,
          null,
          null,
          !0,
          e.message,
        );
  }
  if (!n)
    return l(
      `sem_licenca`,
      null,
      null,
      !0,
      `Ative o teste grátis ou informe sua licença.`,
    );
  if (a && s < a)
    return l(
      `relogio`,
      null,
      null,
      !0,
      `A data do computador está errada. Ajuste o relógio.`,
    );
  let u = Ac(n);
  if (s > u)
    return l(`vencida`, u, null, !0, `Seu teste grátis terminou em ` + u + `.`);
  let d = yc(s, u);
  return l(
    `teste`,
    u,
    d,
    !1,
    d === 0
      ? `Último dia do teste grátis.`
      : `Teste grátis: faltam ` + d + ` dia(s).`,
  );
}
var Nc = `Licença do setor vencida — fale com o gerente.`,
  Pc = `Aguardando o gerente ativar a licença do setor.`,
  Fc = `Este PC ainda não foi liberado na equipe. Abra o WhatsApp Web: o painel da AtendeAI mostra o motivo e o que fazer.`,
  Ic = `A licença do setor não confere com o PC do gerente — fale com o gerente.`;
async function Lc(e) {
  let {
    role: t,
    setorCode: n,
    managerHw: r,
    trialStart: i,
    machineRaw: a,
    now: o,
    lastSeen: s,
    publicKey: c = wc,
    pcApproved: l,
    anyPc: aaQualquerPc,
  } = e;
  if (t === `gerente`)
    return Mc({
      license: n,
      trialStart: i,
      machineRaw: a,
      now: o,
      lastSeen: s,
      publicKey: c,
      anyPc: aaQualquerPc,
    });
  let u = L(o),
    d = jc(s, u),
    f = (e, t, n, r, i) => ({
      state: e,
      expires: t,
      daysLeft: n,
      blocked: r,
      alert: n !== null && n <= Dc && !r,
      message: i,
      lastSeen: d,
    }),
    p = (e, t) =>
      e <= Dc
        ? e === 0
          ? `A licença do setor vence hoje — fale com o gerente.`
          : `A licença do setor vence em ${e} dia(s) — fale com o gerente.`
        : t;
  if (l === !1) return f(`sem_licenca`, null, null, !0, Fc);
  if (n) {
    let e = await Sc(n, {
      publicKey: c,
      product: ic,
      managerHw: r,
      now: o,
      lastSeen: s,
      anyPc: aaQualquerPc === !0,
    });
    return e.ok
      ? f(
          `paga`,
          e.info.expires,
          e.info.daysLeft,
          !1,
          p(
            e.info.daysLeft,
            e.info.lifetime
              ? `Licença do setor vitalícia.`
              : `Licença do setor ativa até ` + e.info.expires + `.`,
          ),
        )
      : e.reason === `relogio`
        ? f(`relogio`, null, null, !0, e.message)
        : e.reason === `vencida`
          ? f(`vencida`, null, null, !0, Nc)
          : f(`invalida`, null, null, !0, e.reason === `pc` ? Ic : e.message);
  }
  if (!i) return f(`sem_licenca`, null, null, !0, Pc);
  if (s && u < s)
    return f(
      `relogio`,
      null,
      null,
      !0,
      `A data do computador está errada. Ajuste o relógio.`,
    );
  let m = Ac(i);
  if (u > m) return f(`vencida`, m, null, !0, Nc);
  let h = yc(u, m);
  return f(
    `teste`,
    m,
    h,
    !1,
    p(h, `Setor em teste grátis: faltam ` + h + ` dia(s).`),
  );
}
async function Rc(e = {}) {
  let [t, n, r] = await Promise.all([
      chrome.storage.local.get(Tc),
      chrome.storage.sync.get(Tc),
      e.readFolder ? e.readFolder() : Promise.resolve(null),
    ]),
    i = kc([L(), t[Tc], n[Tc], r]);
  return (
    await Promise.all([
      chrome.storage.local.set({ [Tc]: i }),
      chrome.storage.sync.set({ [Tc]: i }),
      e.writeFolder ? e.writeFolder(i) : Promise.resolve(),
    ]),
    i
  );
}
var zc = `setorLicense`,
  Bc = `setorTrialStart`;
async function Vc(e, t) {
  try {
    let n = await e();
    if (!n) return null;
    let [r, i, a, aaArq] = await Promise.all([
      he(n),
      ce(n),
      oe(n),
      n.readText(k.licencaGerente).catch(() => null),
    ]);
    let aaQualquerPc = !1;
    try {
      aaQualquerPc = JSON.parse(aaArq ?? `{}`)?.anyPc === !0;
    } catch {}
    return {
      code: r,
      anyPc: aaQualquerPc,
      managerHw: i?.managerHw ?? null,
      trialStart: a,
      approved: !!t && i?.pcs[t]?.approved === !0,
    };
  } catch {
    return null;
  }
}
async function Hc(e) {
  try {
    return (await chrome.storage.sync?.get(e)) ?? {};
  } catch {
    return {};
  }
}
async function Uc(e) {
  let t = await chrome.storage.local.get([
      `role`,
      `pcId`,
      `license`,
      `licenseAnyPc`,
      `trialStart`,
      `lastSeen`,
      zc,
      Bc,
    ]),
    n = t.role === `vendedor` ? `vendedor` : `gerente`,
    r = await (e.machineRaw ?? bo)(),
    i = t.lastSeen ?? null,
    a = e.now ?? new Date(),
    o;
  if (n === `gerente`)
    o = await Lc({
      role: n,
      setorCode: t.license ?? null,
      managerHw: null,
      trialStart: t.trialStart ?? null,
      machineRaw: r,
      now: a,
      lastSeen: i,
      publicKey: e.publicKey,
      anyPc: t.licenseAnyPc === !0,
    });
  else {
    let s = await Vc(e.folder, t.pcId ?? ``),
      c = s ?? {
        code: null,
        managerHw: null,
        trialStart: null,
        approved: !1,
        ...t[zc],
      };
    s && (await chrome.storage.local.set({ [zc]: s }));
    let l = await Hc([`trialStart`, Bc]),
      u = kc([t[Bc], l[Bc], c.trialStart, t.trialStart, l.trialStart]);
    if (u && (await chrome.storage.local.set({ [Bc]: u }), l[Bc] !== u))
      try {
        await chrome.storage.sync?.set({ [Bc]: u });
      } catch {}
    o = await Lc({
      role: n,
      setorCode: c.code,
      managerHw: c.managerHw,
      trialStart: u,
      machineRaw: r,
      now: a,
      lastSeen: i,
      publicKey: e.publicKey,
      pcApproved: c.approved === !0,
      anyPc: c.anyPc === !0,
    });
  }
  return (await chrome.storage.local.set({ lastSeen: o.lastSeen }), o);
}
var Wc = `rounded-l-none border-l-2 border-l-red-600`;
function Gc() {
  return (0, K.jsx)(`span`, {
    className: `inline-block rounded-full bg-red-100 px-2 text-xs font-semibold text-red-700`,
    children: `Vencida`,
  });
}
function Kc({ children: e, onRemove: t, label: n, color: r }) {
  return (0, K.jsxs)(`span`, {
    className: `inline-flex items-center gap-1 rounded-full bg-accent/30 px-2 py-0.5 text-xs text-ink`,
    children: [
      r &&
        (0, K.jsx)(`span`, {
          "aria-hidden": `true`,
          className: `inline-block h-2 w-2 rounded-full`,
          style: { backgroundColor: r },
        }),
      e,
      t &&
        (0, K.jsx)(`button`, {
          type: `button`,
          "aria-label": n ?? `Remover`,
          onClick: t,
          className: `leading-none`,
          children: `×`,
        }),
    ],
  });
}
function qc({ color: e, title: t }) {
  return (0, K.jsx)(`span`, {
    title: t,
    className: `inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-gray-300`,
    style: { background: e ?? `transparent` },
  });
}
function Jc({ children: e }) {
  return (0, K.jsx)(`p`, {
    className: `px-3 py-6 text-center text-sm text-gray-500`,
    children: e,
  });
}
// 1.1.0 (item 17): motor do fluxo do bot (funções puras), movido do panel.js para cá para que a
// página Bot do painel geral simule o fluxo (cartão Testar) com o mesmo código que responde no
// WhatsApp. O runner (panel.js) continua o mesmo e importa estas funções.
// Mudanças de comportamento em relação à 1.0.0:
// - variáveis {{nome}}, {{primeiro_nome}} e {{saudacao}} (bom dia, boa tarde, boa noite pela hora
//   local). O formato antigo {nome} continua valendo; {{saudacao}} no começo de frase sai com maiúscula;
// - menu: aceita o número ("1", "1." ou "1)"), o título da opção inteiro ou parte dele (3 letras ou
//   mais, só quando uma única opção casa), sem diferenciar maiúsculas e acentos;
// - palavra-chave casa palavra inteira por padrão (aceita plural com "s"/"es"). Menu com
//   wholeWords: false mantém o casamento por trecho da 1.0.0.
function aaNormaliza(e) {
  return String(e ?? ``)
    .normalize(`NFD`)
    .replace(/[\u0300-\u036f]/g, ``)
    .toLowerCase()
    .trim();
}
var aaPalavras = (e) =>
  ` ${aaNormaliza(e)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .join(` `)} `;
function aaSaudacao(e = new Date()) {
  let t = e.getHours();
  return t >= 5 && t < 12 ? `bom dia` : t >= 12 && t < 18 ? `boa tarde` : `boa noite`;
}
function aaValorVariavel(e, t, n) {
  if (Object.prototype.hasOwnProperty.call(t, e)) return String(t[e] ?? ``);
  if (e === `primeiro_nome`)
    return String(t.nome ?? ``).trim().split(/\s+/)[0] ?? ``;
  if (e === `saudacao`) return aaSaudacao(n);
  return ``;
}
// Troca {{variavel}} e {variavel} pelo valor; variável desconhecida vira vazio (como na 1.0.0).
function aaInterpola(e, t = {}, n = new Date()) {
  return String(e ?? ``).replace(
    /\{\{\s*([^{}]+?)\s*\}\}|\{([^{}]+)\}/g,
    (r, i, a, o, s) => {
      let c = i ?? a,
        l = aaValorVariavel(c, t, n);
      return c === `saudacao` && /(^|[.!?\n]\s*)$/.test(s.slice(0, o))
        ? l.charAt(0).toUpperCase() + l.slice(1)
        : l;
    },
  );
}
// Posição da palavra-chave (palavras inteiras, plural simples) na mensagem já em aaPalavras; -1 se não há.
function aaAchaPalavra(e, t) {
  let n = aaPalavras(t).trim();
  if (!n) return -1;
  let r = new RegExp(` ${n}(?:e?s)? `).exec(e);
  return r ? r.index : -1;
}
function aaCasaOpcao(e, t) {
  let n = String(t ?? ``).trim(),
    r = e.options.find((e) => e.key === n);
  if (r) return r;
  let i = aaPalavras(t);
  if (!i.trim()) return;
  if (
    (r = e.options.find(
      (e) => aaPalavras(e.key).trim() && aaPalavras(e.key) === i,
    ))
  )
    return r;
  if (
    (r = e.options.find(
      (e) => aaPalavras(e.label).trim() && aaPalavras(e.label) === i,
    ))
  )
    return r;
  let a,
    o = 1 / 0;
  for (let t of e.options) {
    let e = aaAchaPalavra(i, t.label);
    e >= 0 && e < o && ((a = t), (o = e));
  }
  if (a) return a;
  let s = i.trim();
  if (s.length >= 3) {
    let t = e.options.filter((e) => aaPalavras(e.label).includes(` ${s}`));
    if (t.length === 1) return t[0];
  }
  if (e.wholeWords !== !1) {
    let t,
      n = 1 / 0;
    for (let r of e.options)
      for (let e of r.keywords) {
        let a = aaAchaPalavra(i, e);
        a >= 0 && a < n && ((t = r), (n = a));
      }
    return t;
  }
  let c = aaNormaliza(t);
  return e.options.find((e) =>
    [...e.keywords, e.label].some((e) => {
      let t = aaNormaliza(e);
      return t !== `` && c.includes(t);
    }),
  );
}
function aaCondicao(e, t) {
  let n = t[e.variable] ?? ``;
  return e.op === `vazio`
    ? n.trim() === ``
    : e.op === `igual`
      ? aaNormaliza(n) === aaNormaliza(e.value)
      : aaNormaliza(n).includes(aaNormaliza(e.value));
}
function aaMotorRoda(e, t, n, r, aaAgora = new Date()) {
  let i = { ...t, vars: { ...t.vars }, at: null },
    a = new Map(e.blocks.map((e) => [e.id, e])),
    o = (e) => (r.push(e), (i.done = !0), (i.at = null), i),
    s = n,
    Z = (e, t) => aaInterpola(e, t, aaAgora);
  for (let e = 0; e < 50; e++) {
    let e = a.get(s);
    if (!e)
      return o({ kind: `transfer`, reason: `Fluxo inválido`, blockId: s });
    let t = i.vars;
    switch (e.type) {
      case `mensagem`:
        (r.push({ kind: `send`, text: Z(e.text, t), blockId: e.id }),
          (s = e.next));
        break;
      case `menu`:
      case `pergunta`:
        return (
          r.push({ kind: `send`, text: Z(e.text, t), blockId: e.id }),
          (i.at = e.id),
          i
        );
      case `condicao`:
        s = aaCondicao(e, t) ? e.yes : e.no;
        break;
      case `acao`:
        (e.action === `etiqueta`
          ? r.push({ kind: `tag`, value: Z(e.value, t) })
          : e.action === `etapa`
            ? r.push({ kind: `stage`, value: e.value })
            : r.push({
                kind: `field`,
                field: e.field ?? ``,
                value: Z(e.value, t),
              }),
          (s = e.next));
        break;
      case `ia`:
        return (
          r.push({ kind: `ai`, prompt: Z(e.prompt, t), blockId: e.id }),
          (i.at = e.id),
          i
        );
      case `transferencia`:
        return (
          e.text && r.push({ kind: `send`, text: Z(e.text, t), blockId: e.id }),
          o({ kind: `transfer`, reason: e.reason, blockId: e.id })
        );
      case `conclusao`:
        return (
          e.text && r.push({ kind: `send`, text: Z(e.text, t), blockId: e.id }),
          o({ kind: `conclude`, blockId: e.id })
        );
      case `encerrar`:
        return (
          e.text && r.push({ kind: `send`, text: Z(e.text, t), blockId: e.id }),
          o({ kind: `end`, blockId: e.id })
        );
    }
  }
  return o({ kind: `transfer`, reason: `Fluxo em loop`, blockId: s });
}
function aaMotorIniciar(e, t, n, aaAgora = new Date()) {
  let r = [];
  return {
    session: aaMotorRoda(
      e,
      {
        leadId: t,
        flowId: e.id,
        at: null,
        vars: { ...n },
        misses: 0,
        done: !1,
      },
      e.startId,
      r,
      aaAgora,
    ),
    effects: r,
  };
}
function aaMotorPasso(e, t, n, aaAgora = new Date()) {
  if (t.done || !t.at) return { session: t, effects: [] };
  let r = e.blocks.find((e) => e.id === t.at),
    i = [];
  if (!r)
    return {
      session: { ...t, at: null, done: !0 },
      effects: [{ kind: `transfer`, reason: `Fluxo inválido`, blockId: t.at }],
    };
  if (r.type === `pergunta`)
    return {
      session: aaMotorRoda(
        e,
        { ...t, vars: { ...t.vars, [r.variable]: n.trim() }, misses: 0 },
        r.next,
        i,
        aaAgora,
      ),
      effects: i,
    };
  if (r.type === `menu`) {
    let a = aaCasaOpcao(r, n);
    if (a)
      return {
        session: aaMotorRoda(e, { ...t, misses: 0 }, a.next, i, aaAgora),
        effects: i,
      };
    let o = t.misses + 1,
      s = { ...t, vars: { ...t.vars }, misses: o };
    return o > e.fallback.repeat
      ? ((s.done = !0),
        (s.at = null),
        i.push(
          e.fallback.then === `concluir`
            ? { kind: `conclude`, blockId: r.id }
            : {
                kind: `transfer`,
                reason: `Não entendeu (fallback)`,
                blockId: r.id,
              },
        ),
        { session: s, effects: i })
      : (i.push({
          kind: `send`,
          text: aaInterpola(e.fallback.message, t.vars, aaAgora),
          blockId: r.id,
        }),
        i.push({
          kind: `send`,
          text: aaInterpola(r.text, t.vars, aaAgora),
          blockId: r.id,
        }),
        { session: s, effects: i });
  }
  return { session: t, effects: [] };
}
function aaMotorPosIA(e, t, n, r, aaAgora = new Date()) {
  let i = e.blocks.find((e) => e.id === n);
  if (t.done || t.at !== n || !i || i.type !== `ia`)
    return { session: t, effects: [] };
  let a = [{ kind: `send`, text: r, blockId: n }];
  return { session: aaMotorRoda(e, t, i.next, a, aaAgora), effects: a };
}
// 1.1.0 (item 17): horário do bot (settings.botHorario).
// modo "atendimento" (padrão; igual à 1.0.0): segue o horário de atendimento de Configurações > Geral
// (settings.hours). "proprio": dias da semana com até 3 intervalos (botHorario.dias). "sempre": 24 horas.
// feriados: true fecha nos feriados cadastrados no grupo (padrão false, como na 1.0.0).
var aaPad2 = (e) => String(e).padStart(2, `0`),
  aaDataLocal = (e) =>
    `${e.getFullYear()}-${aaPad2(e.getMonth() + 1)}-${aaPad2(e.getDate())}`;
function aaMinutos(e) {
  let [t, n] = String(e ?? ``).split(`:`).map(Number);
  return (t || 0) * 60 + (n || 0);
}
function aaHorarioBot(e) {
  let t = e?.botHorario ?? {},
    n = t.modo === `proprio` || t.modo === `sempre` ? t.modo : `atendimento`;
  if (n === `sempre`) return null;
  let r = {};
  for (let i = 0; i < 7; i++) {
    let a =
      n === `proprio` ? t.dias?.[i] : e?.hours?.[i] ? [e.hours[i]] : [];
    r[i] = (Array.isArray(a) ? a : [])
      .filter(
        (e) =>
          e &&
          typeof e.open == `string` &&
          typeof e.close == `string` &&
          aaMinutos(e.open) < aaMinutos(e.close),
      )
      .sort((e, t) => aaMinutos(e.open) - aaMinutos(t.open));
  }
  return { modo: n, dias: r, feriados: t.feriados === !0 };
}
var aaEhFeriado = (e, t, n) =>
  !!e.feriados &&
  (Array.isArray(n) ? n : []).some((e) => e?.date === aaDataLocal(t));
// `feriados`: lista do grupo ({ date: "AAAA-MM-DD" }). Sem horário (modo "sempre") = sempre dentro.
function aaDentroHorarioBot(e, t, n = new Date()) {
  let r = aaHorarioBot(e);
  if (!r) return !0;
  if (aaEhFeriado(r, n, t)) return !1;
  let i = n.getHours() * 60 + n.getMinutes();
  return r.dias[n.getDay()].some(
    (e) => i >= aaMinutos(e.open) && i < aaMinutos(e.close),
  );
}
// Identifica o período fechado atual pela próxima abertura: "AAAA-MM-DD" quando é o primeiro intervalo
// do dia (mesma chave da 1.0.0) ou "AAAA-MM-DDTHH:MM" para os intervalos seguintes; "nunca" se não abre.
function aaPeriodoForaBot(e, t, n = new Date()) {
  let r = aaHorarioBot(e);
  if (!r) return `nunca`;
  let i = n.getHours() * 60 + n.getMinutes();
  for (let a = 0; a <= 14; a++) {
    let o = new Date(n.getFullYear(), n.getMonth(), n.getDate() + a);
    if (aaEhFeriado(r, o, t)) continue;
    let s = r.dias[o.getDay()];
    for (let c = 0; c < s.length; c++)
      if (a > 0 || aaMinutos(s[c].open) > i)
        return c === 0 ? aaDataLocal(o) : `${aaDataLocal(o)}T${s[c].open}`;
  }
  return `nunca`;
}
// Valida os dias do horário próprio: até 3 intervalos por dia, abertura antes do fechamento, sem sobrepor.
function aaValidaDiasBot(e) {
  for (let t = 0; t < 7; t++) {
    let n = Array.isArray(e?.[t]) ? e[t] : [];
    if (n.length > 3) return `Use no máximo 3 intervalos por dia.`;
    let r = [...n].sort((e, t) => aaMinutos(e.open) - aaMinutos(t.open));
    for (let e = 0; e < r.length; e++) {
      if (!(aaMinutos(r[e].open) < aaMinutos(r[e].close)))
        return `O horário de abertura precisa ser antes do fechamento.`;
      if (e > 0 && aaMinutos(r[e].open) < aaMinutos(r[e - 1].close))
        return `Os intervalos de um mesmo dia não podem se sobrepor.`;
    }
  }
  return null;
}
export {
  Bi as $,
  ct as $t,
  Sa as A,
  Pr as At,
  na as B,
  Et as Bt,
  Va as C,
  Xr as Ct,
  ba as D,
  Yn as Dt,
  ya as E,
  Tn as Et,
  ma as F,
  hn as Ft,
  zi as G,
  Ht as Gt,
  Ui as H,
  Rt as Ht,
  da as I,
  mn as It,
  Zi as J,
  At as Jt,
  Gi as K,
  Mt as Kt,
  ca as L,
  ht as Lt,
  Oa as M,
  un as Mt,
  wa as N,
  vn as Nt,
  Ba as O,
  On as Ot,
  ha as P,
  _n as Pt,
  Ji as Q,
  wt as Qt,
  ga as R,
  Jt as Rt,
  no as S,
  $r as St,
  Ha as T,
  xr as Tt,
  Vi as U,
  Bt as Ut,
  ua as V,
  yt as Vt,
  Ii as W,
  kt as Wt,
  Hi as X,
  Ut as Xt,
  Xi as Y,
  Ct as Yt,
  Wi as Z,
  qt as Zt,
  so as _,
  ui as _t,
  Gc as a,
  We as an,
  Ni as at,
  to as b,
  Qr as bt,
  Rc as c,
  et as cn,
  yi as ct,
  bc as d,
  B as dn,
  ei as dt,
  dt as en,
  Yi as et,
  _c as f,
  Ue as fn,
  G as ft,
  ao as g,
  si as gt,
  go as h,
  ci as ht,
  Wc as i,
  nt as in,
  Pi as it,
  za as j,
  Cr as jt,
  Ca as k,
  wr as kt,
  wc as l,
  Ze as ln,
  gi as lt,
  bo as m,
  ai as mt,
  qc as n,
  mt as nn,
  Ki as nt,
  Uc as o,
  Je as on,
  Mi as ot,
  xc as p,
  Be as pn,
  ti as pt,
  qi as q,
  xt as qt,
  Kc as r,
  st as rn,
  Ri as rt,
  Fc as s,
  Qe as sn,
  ji as st,
  Jc as t,
  ft as tn,
  Li as tt,
  ic as u,
  $e as un,
  hi as ut,
  io as v,
  fi as vt,
  Ua as w,
  Ur as wt,
  ro as x,
  Yr as xt,
  Wa as y,
  Zr as yt,
  ra as z,
  Dt as zt,
  dn as aaPermsPadrao,
  Tr as aaCorNova,
  aaStatusSugestoes,
  aaNormaliza,
  aaInterpola,
  aaSaudacao,
  aaCasaOpcao,
  aaMotorIniciar,
  aaMotorPasso,
  aaMotorPosIA,
  aaHorarioBot,
  aaDentroHorarioBot,
  aaPeriodoForaBot,
  aaValidaDiasBot,
};
