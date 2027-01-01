import {
  $t as e,
  B as t,
  Bt as n,
  Cn as r,
  Dt as i,
  F as a,
  Ft as o,
  G as s,
  Ht as c,
  Jt as l,
  Mt as u,
  Tn as d,
  Ut as f,
  Vt as p,
  Wt as m,
  Xt as h,
  Z as g,
  Zt as _,
  _n as v,
  an as y,
  at as b,
  bn as x,
  ct as S,
  en as C,
  et as w,
  fn as T,
  hn as E,
  ht as D,
  ln as O,
  mn as ee,
  nn as k,
  nt as te,
  ot as A,
  q as j,
  r as ne,
  rn as M,
  s as re,
  st as N,
  t as P,
  tn as F,
  un as I,
  xn as ie,
  xt as L,
  yn as ae,
  z as R,
  vn as aaPaletas,
  en as aaIcone,
  gn as aaTemas,
  G as aaTempoAtend,
} from "./shared.js";
import {
  $ as oe,
  $t as se,
  B as ce,
  Bt as le,
  C as ue,
  D as de,
  E as fe,
  F as pe,
  G as me,
  Gt as z,
  H as he,
  Ht as B,
  I as ge,
  J as V,
  Jt as _e,
  K as ve,
  Kt as ye,
  L as be,
  N as xe,
  O as Se,
  P as Ce,
  Q as we,
  R as Te,
  Rt as Ee,
  St as De,
  U as Oe,
  Ut as ke,
  V as Ae,
  W as je,
  Wt as Me,
  X as Ne,
  Xt as Pe,
  Y as Fe,
  Z as H,
  Zt as Ie,
  _ as Le,
  a as Re,
  at as ze,
  b as Be,
  bt as Ve,
  d as He,
  en as Ue,
  et as We,
  f as U,
  h as Ge,
  i as Ke,
  in as qe,
  it as Je,
  j as Ye,
  k as Xe,
  kt as Ze,
  m as Qe,
  n as W,
  nn as $e,
  nt as et,
  o as tt,
  on as nt,
  ot as rt,
  q as it,
  qt as at,
  r as ot,
  rn as st,
  rt as ct,
  sn as G,
  st as lt,
  t as ut,
  tn as dt,
  tt as ft,
  v as pt,
  w as mt,
  xt as ht,
  zt as gt,
  aaMotorIniciar as $t,
  aaMotorPasso as en,
  aaMotorPosIA as tn,
  aaInterpola,
  aaHorarioBot,
  aaDentroHorarioBot,
  aaPeriodoForaBot,
} from "./ui.js";
import {
  c as _t,
  d as vt,
  f as yt,
  i as bt,
  l as xt,
  m as St,
  o as Ct,
  s as wt,
  t as Tt,
  u as Et,
} from "./quickkanban.js";
var K = ie(),
  Dt = `atendeai-sync-writer`,
  Ot = `O AtendeAI está ativo em outra aba do WhatsApp Web. Use aquela aba ou feche-a.`;
async function kt(e, t) {
  switch (t.m) {
    case `waNumber`:
      return (e.reportWaNumber(t.tab, t.number), null);
    case `request`:
      return e.request(t.r);
    case `distribute`:
      return (
        await e.distribute(t.leadId, t.reason, {
          onlyUnowned: t.onlyUnowned === !0,
        }),
        null
      );
    case `confirmCompanyNumber`:
      return (await e.confirmCompanyNumber(), null);
    case `requestRejoin`:
      return (await e.requestRejoin(), null);
    case `tick`:
      return (await e.tick(), null);
    default:
      return null;
  }
}
function At(e) {
  let t = e.db ?? E,
    n,
    r = ``,
    i = ``,
    a = N(),
    o,
    s = () => {
      o !== void 0 && u({ m: `waNumber`, tab: a, number: o });
    };
  async function c() {
    let { sync: n, ...a } = (await t.kv.get(`group`))?.value ?? {},
      o = Object.fromEntries(
        (await t.leads.toArray()).map(({ botActive: e, ...t }) => [t.id, t]),
      ),
      s = { ...re(), ...a, leads: o },
      c = JSON.stringify({ ...s, updatedAt: `` });
    c !== r && ((r = c), e.onState(s));
    let l = (await t.kv.get(de))?.value,
      u = JSON.stringify(l ?? null);
    l && u !== i && ((i = u), e.onStatus({ ...l }));
  }
  let l = () => c().catch(() => {}),
    u = (t) => e.forward(t).catch(() => void 0);
  return {
    start() {
      n ||=
        (l(),
        setInterval(() => {
          (l(), s());
        }, e.intervalMs));
    },
    stop() {
      (n && clearInterval(n), (n = void 0));
    },
    async request(n) {
      if (e.role === `vendedor`) return Xe(t, n, e.now().toISOString());
      let r = await u({ m: `request`, r: n });
      return typeof r == `string`
        ? r
        : (e.onResult?.({ reqId: ``, ok: !1, message: Ot }), ``);
    },
    async distribute(t, n, r) {
      e.role === `gerente` &&
        (await u({
          m: `distribute`,
          leadId: t,
          reason: n,
          onlyUnowned: r?.onlyUnowned === !0,
        }));
    },
    setWaNumber(e) {
      ((o = e), s());
    },
    async confirmCompanyNumber() {
      await u({ m: `confirmCompanyNumber` });
    },
    async requestRejoin() {
      await u({ m: `requestRejoin` });
    },
    async applyOp() {
      return { ok: !1, error: Ot };
    },
    async tick() {
      (await u({ m: `tick` }), await l());
    },
  };
}
function jt(e) {
  let t = e.reader,
    n = !1,
    r = !1,
    i,
    a = new Map(),
    o = () => (e.now ? e.now() : Date.now()),
    s = () => {
      if (i) return i;
      let t = e.numberTtlMs ?? 3e5,
        n;
      for (let e of a.values())
        e.n && o() - e.at <= t && (!n || e.at > n.at) && (n = e);
      return n?.n ?? i;
    },
    c = () => {
      let t = s();
      r && t !== void 0 && e.writer.setWaNumber(t);
    };
  return {
    isWriter: () => r,
    start() {
      n ||
        ((n = !0),
        e.reader.start(),
        e.acquire(() => {
          if (r || !n) return;
          ((r = !0), e.reader.stop(), (t = e.writer));
          let i = s();
          (i !== void 0 && e.writer.setWaNumber(i),
            e.writer.start(),
            e.onWriter?.());
        }));
    },
    stop() {
      ((n = !1), t.stop());
    },
    request: (e) => t.request(e),
    distribute: (e, n, r) => t.distribute(e, n, r),
    setWaNumber(t) {
      ((i = t), r ? c() : e.reader.setWaNumber(t));
    },
    reportWaNumber(e, t) {
      (a.set(e, { n: t, at: o() }), c());
    },
    confirmCompanyNumber: () => t.confirmCompanyNumber(),
    requestRejoin: () => t.requestRejoin(),
    applyOp: (e) => t.applyOp(e),
    tick: () => t.tick(),
  };
}
function Mt(e) {
  let t = globalThis.navigator?.locks;
  t?.request ? t.request(Dt, () => (e(), new Promise(() => {}))) : e();
}
var q = d(r(), 1),
  Nt = new Set([`humano`, `atraso`, `pendencia_vencida`]),
  Pt = {
    humano: `Pediu atendente`,
    atraso: `Atraso no atendimento`,
    pendencia_vencida: `Pendência vencida`,
    pendencia_aguardando: `Pendência para aprovar`,
    pendencia_reprovada: `Pendência reprovada`,
    retorno: `Retorno de vendedor`,
    conclusao: `Atendimento para aprovar`,
    devolvido: `Atendimento devolvido`,
  },
  Ft = (e) =>
    `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, `0`)}-${String(e.getDate()).padStart(2, `0`)}`;
function It(e, t, n) {
  let r = t.role === `gerente`,
    i = (e) => r || (!!t.sellerId && e === t.sellerId),
    a = (t) => e.leads[t]?.name || t.split(`@`)[0],
    o = [];
  for (let t of Object.values(e.leads)) {
    if (!i(t.ownerId)) continue;
    let e = [...(t.history ?? [])]
      .reverse()
      .find((e) => e.type === `bot_transferiu`);
    e &&
      o.push({
        key: `humano:${t.id}:${e.at}`,
        kind: `humano`,
        leadId: t.id,
        at: e.at,
        text: `${a(t.id)} pediu para falar com um atendente.`,
      });
  }
  for (let t of Object.values(e.waits ?? {})) {
    if (t.closedAt || !i(t.ownerId)) continue;
    let r = R(e, t, n);
    r &&
      o.push({
        key: `atraso:${t.leadId}:${t.openedAt}`,
        kind: `atraso`,
        leadId: t.leadId,
        at: r,
        text: `${a(t.leadId)} está esperando resposta além da meta.`,
      });
  }
  for (let t of Object.values(e.tasks ?? {})) {
    let e = a(t.leadId);
    (g(t, n) &&
      i(t.assignee) &&
      o.push({
        key: `pend:${t.id}:${t.dueAt}`,
        kind: `pendencia_vencida`,
        leadId: t.leadId,
        at: t.dueAt,
        text: `Pendência vencida de ${e}: ${t.text}`,
      }),
      t.state === `aberta` &&
        t.rejectReason !== null &&
        i(t.assignee) &&
        o.push({
          key: `reprov:${t.id}:${t.updatedAt}`,
          kind: `pendencia_reprovada`,
          leadId: t.leadId,
          at: t.updatedAt,
          text: `Pendência reprovada de ${e}: ${t.rejectReason}`,
        }),
      r &&
        t.state === `resolvida` &&
        o.push({
          key: `aguard:${t.id}:${t.updatedAt}`,
          kind: `pendencia_aguardando`,
          leadId: t.leadId,
          at: t.updatedAt,
          text: `Pendência de ${e} aguarda aprovação: ${t.text}`,
        }));
  }
  for (let t of Object.values(e.leads)) {
    let n = t.conclusion;
    if (n) {
      if (r && n.state === `aguardando`) {
        let r = e.sellers.find((e) => e.id === n.by)?.name ?? `O vendedor`;
        o.push({
          key: `conclusao:${t.id}:${n.at}`,
          kind: `conclusao`,
          leadId: t.id,
          at: n.at,
          text: `${r} concluiu o atendimento de ${a(t.id)}: aguarda sua aprovação.`,
        });
      }
      !r &&
        n.state === `devolvido` &&
        i(t.ownerId) &&
        o.push({
          key: `devolvido:${t.id}:${n.at}`,
          kind: `devolvido`,
          leadId: t.id,
          at: n.at,
          text: `Atendimento de ${a(t.id)} devolvido pelo gerente: ${n.reason ?? ``}`,
        });
    }
  }
  if (r) {
    let t = Ft(n);
    for (let n of e.sellers) {
      let e = n.deactivation?.returnAt;
      if (!e || e > t) continue;
      let [r, i, a] = e.split(`-`).map(Number);
      o.push({
        key: `retorno:${n.id}:${e}`,
        kind: `retorno`,
        leadId: ``,
        at: new Date(r, i - 1, a).toISOString(),
        text: `Retorno previsto de ${n.name} (${n.deactivation.reason}). Reative em Vendedores quando voltar.`,
      });
    }
  }
  return o;
}
async function Lt(e, t) {
  let n = e.filter((e) => Nt.has(e.kind));
  n.length !== 0 &&
    (await t.send({
      t: `alert:notify`,
      silent: !0,
      items: n.map((e) => ({
        key: e.key,
        text: e.text,
        snoozable: e.kind === `pendencia_vencida`,
      })),
    }),
    (await (t.sound ?? ue)()) && (await mt()));
}
async function Rt(e, t = E.alerts) {
  let n = [],
    r = t.db.table(`kv`);
  return (
    await t.db.transaction(`rw`, t, r, async () => {
      let i = !(await r.get(`alertsSeeded`));
      i && (await r.put({ key: `alertsSeeded`, value: !0 }));
      let a = new Set();
      for (let r of e) {
        if (a.has(r.key) || (a.add(r.key), await t.get(r.key))) continue;
        let e = { ...r, read: i, snoozeUntil: null };
        (await t.put(e), i || n.push(e));
      }
    }),
    n
  );
}
async function zt(e = E.alerts) {
  return (await e.toArray()).sort((e, t) =>
    e.at < t.at ? 1 : e.at > t.at ? -1 : 0,
  );
}
async function Bt(e, t = E.alerts) {
  await t.update(e, { read: !0, snoozeUntil: null });
}
async function Vt(e, t = 30, n = E.alerts, r = new Date()) {
  await n.update(e, {
    snoozeUntil: new Date(r.getTime() + t * 6e4).toISOString(),
    read: !1,
  });
}
var Ht = (e, t) =>
  e.snoozeUntil !== null && Date.parse(e.snoozeUntil) > t.getTime();
async function Ut(e = E.alerts, t = new Date(), n) {
  return (await e.toArray()).filter(
    (e) => !e.read && !Ht(e, t) && (!n || n.has(e.key)),
  ).length;
}
async function Wt(e = E.alerts, t = new Date()) {
  let n = [];
  return (
    await e.db.transaction(`rw`, e, async () => {
      for (let r of await e.toArray())
        r.snoozeUntil !== null &&
          !Ht(r, t) &&
          (await e.update(r.key, { snoozeUntil: null }),
          n.push({ ...r, snoozeUntil: null }));
    }),
    n
  );
}
async function Gt(e, t) {
  if (!e || !A(e)) return null;
  let n = await Fe(e);
  return n ? (!n.name && t ? lt({ id: e, name: t }) : n) : null;
}
var Kt = (e) => (e instanceof Error ? e.name : `erro`),
  qt = (e) => (e && /^[\w:-]{1,24}$/.test(e) ? e : `erro`),
  J = new Set([`offline`, `nada para enviar`]);
async function Jt(e, t, n) {
  let r;
  try {
    r = await e.send({ t: `wa:send`, origin: `bot`, chatId: t, ...n });
  } catch (e) {
    ((r = { ok: !1, error: `offline` }),
      P.warn(`Ponte recusou o envio`, { error: Kt(e) }));
  }
  return r.ok
    ? { status: `ok` }
    : {
        status: J.has(r.error ?? ``) ? `not_sent` : `uncertain`,
        error: qt(r.error),
      };
}
var Y = (e, t, n) => {
  e.send({ t: `wa:typing`, chatId: t, on: n }).catch(() => {});
};
async function Yt(e, t) {
  let n = new Uint8Array(await e.arrayBuffer()),
    r = ``;
  for (let e = 0; e < n.length; e += 32768)
    r += String.fromCharCode(...n.subarray(e, e + 32768));
  return `data:${t || `application/octet-stream`};base64,${btoa(r)}`;
}
// 1.1.0 (item 17): o motor do fluxo (normalizar, variáveis, menu, iniciar/passo/IA) foi para o ui.js
// (aaMotor*), para a página Bot simular o fluxo com o mesmo código. Os nomes locais continuam os mesmos.
function nn(e, t) {
  if (t.managerOnline) return null;
  let n = t.now.toISOString();
  if (e.t === `wa:outgoing`)
    return !e.fromBot && A(e.chatId)
      ? { kind: `respondido`, leadId: e.chatId, sentAt: n }
      : null;
  let r = e.msg;
  if (r.fromMe || r.isGroup || r.isStatus || !A(r.chatId)) return null;
  let i = Number.isFinite(Date.parse(r.at)) ? new Date(r.at).toISOString() : n;
  return {
    kind: `espera`,
    leadId: r.chatId,
    inboundAt: i,
    botAtivo: !1,
    reason: `cliente`,
  };
}
var rn = (e) => (m(e.funnel, `atendimento`) ? `atendimento` : e.reply),
  an = (e) =>
    m(e.funnel, `concluido`)
      ? `concluido`
      : (e.funnel.find((e) => e.mark === `ganho`)?.id ?? null),
  on = (e) => `firstIn:${e}`,
  sn = (e) => [...new Set(e)];
function cn(e) {
  let { db: t } = e,
    aaAgora = () => e.now(),
    n = () => (e.getStageRules ? e.getStageRules() : De(t)),
    r = new Map(),
    i = new Set(),
    a = new Set();
  function o(e, t) {
    let n = (r.get(e) ?? Promise.resolve())
      .then(t)
      .catch((e) => P.error(`Falha no bot`, { error: Kt(e) }));
    return (
      r.set(e, n),
      n.then(() => {
        r.get(e) === n && r.delete(e);
      }),
      n
    );
  }
  let s = () => e.now().toISOString();
  async function l(t) {
    if (e.sla)
      try {
        await e.sla(t);
      } catch (e) {
        P.error(`Falha ao registrar o tempo de atendimento`, { error: Kt(e) });
      }
  }
  let u = (e, t, n) =>
    l({ kind: `espera`, leadId: e, inboundAt: t, reason: n, botAtivo: !1 });
  async function d(e, n) {
    let r = await V(e, n),
      i = s();
    (await t.leads.update(e, { lastInboundAt: i }),
      r.firstResponseMs === null &&
        !(await t.kv.get(on(e))) &&
        (await t.kv.put({ key: on(e), value: i })));
  }
  async function f(n, r = !0) {
    let i = await t.leads.get(n);
    if (!i) return;
    let a = e.now(),
      o = { lastOutboundAt: a.toISOString() };
    if (r && i.firstResponseMs === null) {
      let e = (await t.kv.get(on(n)))?.value;
      typeof e == `string` &&
        ((o.firstResponseMs = Math.max(0, a.getTime() - Date.parse(e))),
        await t.kv.delete(on(n)));
    }
    await t.leads.update(n, o);
  }
  async function p(e, n) {
    await t.transaction(`rw`, t.leads, async () => {
      let r = await t.leads.get(e);
      r &&
        (await t.leads.put({
          ...r,
          botActive: !1,
          history: [...r.history, { at: s(), ...n }],
        }));
    });
  }
  let m = (t, n) => Y(e.bridge, t, n);
  async function h(n, r, i, o = {}) {
    if (a.has(n)) return !1;
    if (!i.trim() || (await t.sentKeys.get(r))) return !0;
    if ((m(n, !0), await e.delay(1500 + e.random() * 2500), a.has(n)))
      return (m(n, !1), !1);
    try {
      await t.sentKeys.add({ key: r, at: s() });
    } catch {
      return (m(n, !1), !0);
    }
    let c = await Jt(e.bridge, n, { text: i });
    return (
      m(n, !1),
      c.status === `not_sent`
        ? (await t.sentKeys.delete(r),
          P.error(`Falha ao enviar mensagem do bot`, { error: c.error }),
          !1)
        : (c.status === `uncertain` &&
            P.warn(`Envio do bot sem confirmação; não será repetido`, {
              error: c.error,
            }),
          await f(n, o.firstResponse ?? !0),
          !0)
    );
  }
  let g = (e) => t.botSessions.put(e);
  async function _(t, r, i) {
    await p(t, { type: `bot_transferiu`, reason: r, blockId: i });
    let a = rn(await n());
    (a && (await rt(t, a)),
      await e.distribute(t, r),
      await u(t, s(), `humano_pedido`));
  }
  async function v(e) {
    await t.leads.update(e, { botActive: !1 });
    let r = an(await n());
    r && (await rt(e, r));
  }
  async function y(r, i, o, s, l, u) {
    let d = i.leadId,
      f = i,
      p = (e) => {
        let t = u.get(e) ?? 0;
        return (u.set(e, t + 1), `${l}:${e}:${t}`);
      };
    for (let i of o) {
      if (a.has(d)) return { session: f, ok: !1 };
      switch (i.kind) {
        case `send`:
          if (!(await h(d, p(i.blockId), i.text)))
            return { session: f, ok: !1 };
          break;
        case `tag`: {
          let e = (await t.kv.get(`group`))?.value,
            n = qe(i.value.trim(), e?.renamedTags);
          (e?.tags?.includes(n) || !e?.removedTags?.includes(n)) &&
            (await Oe(d, n));
          break;
        }
        case `stage`:
          c((await n()).funnel, i.value) && (await rt(d, i.value));
          break;
        case `field`:
          f = { ...f, vars: { ...f.vars, [i.field]: i.value } };
          break;
        case `transfer`:
          await _(d, i.reason, i.blockId);
          break;
        case `conclude`:
          await v(d);
          break;
        case `end`:
          await t.leads.update(d, { botActive: !1 });
          break;
        case `ai`: {
          let t = (await e.ai(i.prompt, s)).trim();
          if (a.has(d)) return { session: f, ok: !1 };
          if (t) {
            let e = tn(r, f, i.blockId, t, aaAgora());
            return y(r, e.session, e.effects, s, l, u);
          }
          ((f = { ...f, at: null, done: !0 }),
            r.fallback.then === `concluir`
              ? await v(d)
              : await _(d, `Não entendeu (fallback)`, i.blockId));
          break;
        }
      }
    }
    return { session: f, ok: !0 };
  }
  async function b(e, t, n) {
    await g({ ...t, pending: n });
    let r = n.kind === `start` ? $t(e, t.leadId, t.vars, aaAgora()) : en(e, t, n.input, aaAgora()),
      i = `${t.leadId}:${t.stepSeq}`,
      { session: o, ok: s } = await y(
        e,
        r.session,
        r.effects,
        n.input,
        i,
        new Map(),
      );
    if (!s) {
      a.has(t.leadId) ||
        P.warn(`Passo do bot não terminou; será refeito na próxima mensagem`);
      return;
    }
    let c = {
      ...o,
      stepSeq: t.stepSeq + 1,
      handled: sn([...t.handled, ...n.msgIds]).slice(-20),
    };
    (delete c.pending, await g(c));
  }
  // 1.1.0 (item 17): horário do bot (aaDentroHorarioBot/aaPeriodoForaBot no ui.js). Os feriados do grupo
  // só são lidos quando o horário do bot está marcado para fechar nos feriados.
  async function aaFeriadosBot(e) {
    return aaHorarioBot(e)?.feriados
      ? ((await t.kv.get(`group`))?.value?.holidays ?? [])
      : [];
  }
  // Mensagem fora do horário: no máximo 1 vez por período fechado ao mesmo contato. A chave do período é a
  // próxima abertura (a mesma da 1.0.0 quando é o primeiro intervalo do dia); awayLast:<contato> guarda a
  // data/hora do último aviso enviado a ele.
  async function x(e, n, r) {
    let i = `away:${e.chatId}:${aaPeriodoForaBot(n, await aaFeriadosBot(n), r)}`;
    n.awayMessage.trim() &&
      !(await t.kv.get(i)) &&
      (await t.kv.put({ key: i, value: r.toISOString() }),
      (await h(e.chatId, i, aaInterpola(n.awayMessage, { nome: e.senderName ?? `` }, r), { firstResponse: !1 }))
        ? await t.kv.put({ key: `awayLast:${e.chatId}`, value: r.toISOString() })
        :
        (await t.kv.delete(i)));
  }
  // 1.1.0 (item 17): pausa quando um humano escreve. humano:<contato> guarda a hora da última mensagem
  // manual (celular ou WhatsApp Web). settings.botPausaMin: null (padrão, como na 1.0.0: o humano encerra
  // a conversa do bot e ele só volta quando o contato retorna depois de retornoDias); número > 0: o bot
  // fica parado X minutos e, depois disso, a próxima mensagem do cliente recomeça o fluxo; 0: só volta
  // manualmente (ligar de novo "Bot neste contato" no mini painel apaga a marca).
  async function aaPausaHumana(e, n, r) {
    let i = n?.botPausaMin;
    if (typeof i != `number` || !Number.isFinite(i) || i < 0) return null;
    let a = (await t.kv.get(`humano:${e}`))?.value;
    return typeof a != `string`
      ? null
      : i === 0 || r.getTime() - Date.parse(a) < i * 6e4
        ? `pausado`
        : `volta`;
  }
  async function S(r) {
    let i = r.chatId,
      a = await e.getSettings(),
      o = e.now(),
      c = (await t.leads.get(i)) ?? null,
      l = await t.botSessions.get(i);
    if (l?.handled?.includes(r.id)) return;
    let f = !!l && !l.done,
      p = st({ lead: c, msg: r, settings: a, now: o, hasActiveSession: f }),
      aaPausa = await aaPausaHumana(i, a, o);
    aaPausa === `pausado`
      ? (p = !1)
      : aaPausa === `volta` &&
        !f &&
        a.botEnabled &&
        !c?.noAutomation &&
        !c?.botOff &&
        (p = !0);
    await d(i, r.senderName);
    let m = s();
    if (z(r.body)) return C(i);
    c && Ie(c, s(), await n()) && (await w(i));
    let aaAberto = aaDentroHorarioBot(a, await aaFeriadosBot(a), o),
      h =
        a.botEnabled && !c?.noAutomation && !c?.botOff && (p || f)
          ? await e.getFlow()
          : null,
      g = !!h && (f || (p && aaAberto));
    if (
      (!f &&
        !c?.ownerId &&
        !g &&
        se(c, o, a.retornoDias) &&
        (await e.distribute(i, `Contato novo`, { onlyUnowned: !0 })),
      g || (await u(i, m, `cliente`)),
      h)
    ) {
      if (f && l.pending) {
        let { pending: e, ...t } = l;
        return b(
          h,
          { ...t, handled: t.handled ?? [], stepSeq: t.stepSeq ?? 0 },
          { ...e, msgIds: sn([...e.msgIds, r.id]) },
        );
      }
      return p
        ? aaAberto
          ? (await t.leads.update(i, { botActive: !0 }),
            await t.kv.delete(`humano:${i}`),
            b(
              h,
              {
                leadId: i,
                flowId: h.id,
                at: null,
                vars: { nome: r.senderName },
                misses: 0,
                done: !1,
                handled: l?.handled ?? [],
                stepSeq: l?.stepSeq ?? 0,
              },
              { kind: `start`, input: r.body, msgIds: [r.id] },
            ))
          : x(r, a, o)
        : b(
            h,
            { ...l, handled: l.handled ?? [], stepSeq: l.stepSeq ?? 0 },
            { kind: `step`, input: r.body, msgIds: [r.id] },
          );
    }
  }
  async function C(e) {
    await t.leads.update(e, { noAutomation: !0, botActive: !1 });
  }
  async function w(e) {
    let r = await n();
    await t.transaction(`rw`, t.leads, async () => {
      let n = await t.leads.get(e),
        i = s();
      n && Ie(n, i, r) && (await t.leads.put(Ee(n, i, r)));
    });
  }
  async function aaMarcaHumano(e, n) {
    await t.kv.put({ key: `humano:${e}`, value: n });
  }
  async function T(e) {
    a.delete(e);
    let n = await t.botSessions.get(e);
    if (!n || n.done) return;
    let { pending: r, ...i } = n;
    (await g({
      ...i,
      handled: i.handled ?? [],
      done: !0,
      at: null,
      stepSeq: (i.stepSeq ?? 0) + 1,
    }),
      await p(e, { type: `bot_saiu` }));
  }
  function E(e, t, n) {
    let r = e?.allBusy,
      i = e && Object.hasOwn(e.waits ?? {}, t) ? e.waits[t] : void 0;
    if (
      !e ||
      !r?.enabled ||
      !r.message.trim() ||
      !i ||
      i.closedAt ||
      i.busySentAt ||
      i.reason !== `humano_pedido`
    )
      return null;
    let a = { hours: e.hours ?? O(), holidays: e.holidays ?? [] };
    return !(j(n, new Date(n.getTime() + 1e3), a) > 0) ||
      !(j(new Date(i.openedAt), n, a) >= r.minutes * 6e4)
      ? null
      : { w: i, message: r.message };
  }
  async function D() {
    let n = e.allBusy;
    if (n && (await e.getSettings()).botEnabled)
      for (let r of Object.keys(n.state()?.waits ?? {}))
        E(n.state(), r, e.now()) &&
          (await o(r, async () => {
            let i = E(n.state(), r, e.now()),
              a = i ? await t.leads.get(r) : void 0;
            !i ||
              a?.noAutomation ||
              a?.botOff ||
              (await aaPausaHumana(r, await e.getSettings(), e.now())) === `pausado` ||
              ((await h(r, `busy:${r}:${i.w.openedAt}`, aaInterpola(i.message, { nome: a?.name ?? `` }), {
                firstResponse: !1,
              })) &&
                (await n.mark(r, i.w.openedAt)));
          }));
  }
  return {
    tickAllBusy: D,
    onMessage(e) {
      if (e.fromMe || e.isGroup || e.isStatus || !A(e.chatId))
        return Promise.resolve();
      let t = e.chatId;
      return i.has(t)
        ? o(t, () => d(t, e.senderName))
        : (i.add(t),
          o(t, async () => {
            try {
              await S(e);
            } finally {
              i.delete(t);
            }
          }));
    },
    onOutgoing(e) {
      if (!A(e.chatId)) return Promise.resolve();
      e.fromBot || a.add(e.chatId);
      let t = s();
      return o(e.chatId, async () => {
        (await f(e.chatId, !e.fromBot),
          e.fromBot ||
            (await aaMarcaHumano(e.chatId, t),
            await T(e.chatId),
            await l({ kind: `respondido`, leadId: e.chatId, sentAt: t })));
      });
    },
  };
}
var $ = F(),
  ln = 3e4,
  un = {
    ok: `text-gray-600`,
    late: `font-semibold text-red-700`,
    done: `text-green-700`,
  };
function dn(e = ln) {
  let [t, n] = (0, q.useState)(() => new Date());
  return (
    (0, q.useEffect)(() => {
      n(new Date());
      let t = setInterval(() => n(new Date()), e);
      return () => clearInterval(t);
    }, [e]),
    t
  );
}
function fn({ group: e, leadId: n }) {
  let r = dn();
  if (!e) return null;
  let i = s(t(e, n), r, e);
  return i
    ? (0, $.jsx)(`span`, {
        "data-testid": `wait-indicator`,
        className: `text-xs ${un[i.tone]}`,
        children: i.text,
      })
    : null;
}
function pn({
  chats: e,
  leads: t,
  sellers: n,
  activeChatId: r,
  onOpen: i,
  funnel: a = u,
  group: o,
}) {
  let [s, l] = (0, q.useState)(``),
    d = (0, q.useMemo)(() => new Map(t.map((e) => [e.id, e])), [t]),
    f = e.filter((e) => {
      if (!s) return !0;
      let t = d.get(e.chatId);
      return !!t && t.stage === s;
    });
  return (0, $.jsxs)(`section`, {
    "aria-label": `Conversas`,
    children: [
      (0, $.jsx)(`div`, {
        className: `flex gap-2 p-3`,
        children: (0, $.jsxs)(`select`, {
          "aria-label": `Filtrar por etapa`,
          className: `min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-1 py-1 text-xs`,
          value: s,
          onChange: (e) => l(e.target.value),
          children: [
            (0, $.jsx)(`option`, { value: ``, children: `Todas as etapas` }),
            a.map((e) =>
              (0, $.jsx)(`option`, { value: e.id, children: e.name }, e.id),
            ),
          ],
        }),
      }),
      f.length === 0
        ? (0, $.jsx)(ut, { children: `Nenhuma conversa para mostrar.` })
        : (0, $.jsx)(`ul`, {
            children: f.map((e) => {
              let t = d.get(e.chatId),
                s = t?.ownerId ? n.find((e) => e.id === t.ownerId) : void 0,
                l = t ? c(a, t.stage) : void 0;
              return (0, $.jsx)(
                `li`,
                {
                  children: (0, $.jsxs)(`button`, {
                    type: `button`,
                    onClick: () => i(e.chatId),
                    className: `flex w-full items-center gap-2 border-b border-gray-200 px-3 py-2 text-left hover:bg-white ${e.chatId === r ? `bg-white` : ``}`,
                    children: [
                      (0, $.jsx)(W, {
                        color: s?.color ?? null,
                        title: s ? `Atende: ${s.name}` : `Sem responsável`,
                      }),
                      (0, $.jsxs)(`span`, {
                        className: `min-w-0 flex-1`,
                        children: [
                          (0, $.jsx)(`span`, {
                            className: `block truncate text-sm font-medium`,
                            children: e.name || e.chatId,
                          }),
                          (0, $.jsxs)(`span`, {
                            className: `flex flex-wrap gap-1`,
                            children: [
                              t &&
                                (0, $.jsx)(ot, {
                                  color: l?.color,
                                  children: l?.name ?? `Etapa excluída`,
                                }),
                              t && (0, $.jsx)(fn, { group: o, leadId: t.id }),
                            ],
                          }),
                        ],
                      }),
                      e.unread > 0 &&
                        (0, $.jsx)(`span`, {
                          className: `rounded-full bg-primary px-1.5 text-xs text-white`,
                          children: e.unread,
                        }),
                    ],
                  }),
                },
                e.chatId,
              );
            }),
          }),
    ],
  });
}
function mn({ kits: t, marks: n, onApply: r, onToggle: i, onRemove: a }) {
  let [o, s] = (0, q.useState)(null),
    c = async (e) => {
      s(null);
      try {
        await e();
      } catch (e) {
        s(`Não foi possível: ${e?.message || `tente de novo.`}`);
      }
    },
    l = Object.values(t),
    u = l.filter((e) => Object.hasOwn(n, e.id)),
    d = l.filter((e) => !Object.hasOwn(n, e.id));
  return l.length
    ? (0, $.jsxs)(`div`, {
        className: `space-y-2`,
        children: [
          (0, $.jsx)(`h3`, {
            className: `text-xs font-semibold uppercase text-gray-500`,
            children: `Kits de documentos`,
          }),
          u.map((r) => {
            let o = D({ kits: { [r.id]: n[r.id] } }, t);
            return (0, $.jsxs)(
              `fieldset`,
              {
                "aria-label": r.name,
                className: `space-y-1 rounded-md border border-gray-200 p-2`,
                children: [
                  (0, $.jsxs)(`div`, {
                    className: `flex items-center gap-2 text-xs`,
                    children: [
                      (0, $.jsx)(`span`, {
                        className: `min-w-0 flex-1 font-semibold`,
                        children: r.name,
                      }),
                      (0, $.jsxs)(`span`, {
                        className: `text-gray-600`,
                        children: [o.done, ` de `, o.total],
                      }),
                      a &&
                        (0, $.jsx)(e, {
                          variant: `ghost`,
                          "aria-label": `Tirar kit ${r.name}`,
                          onClick: () => void c(() => a(r.id)),
                          children: `Tirar`,
                        }),
                    ],
                  }),
                  r.items.map((e) =>
                    (0, $.jsxs)(
                      `label`,
                      {
                        className: `flex items-center gap-2 text-sm`,
                        children: [
                          (0, $.jsx)(`input`, {
                            type: `checkbox`,
                            checked: !!n[r.id][e.id],
                            onChange: (t) => {
                              let n = t.target.checked;
                              c(() => i(r.id, e.id, n));
                            },
                          }),
                          (0, $.jsx)(`span`, {
                            className: `min-w-0 break-words`,
                            children: e.text,
                          }),
                        ],
                      },
                      e.id,
                    ),
                  ),
                ],
              },
              r.id,
            );
          }),
          d.length > 0 &&
            (0, $.jsxs)(`select`, {
              "aria-label": `Aplicar kit`,
              className: `block w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
              value: ``,
              onChange: (e) => {
                let t = e.target.value;
                t && c(() => r(t));
              },
              children: [
                (0, $.jsx)(`option`, { value: ``, children: `Aplicar kit` }),
                d.map((e) =>
                  (0, $.jsx)(`option`, { value: e.id, children: e.name }, e.id),
                ),
              ],
            }),
          o &&
            (0, $.jsx)(`p`, {
              role: `alert`,
              className: `text-xs text-red-700`,
              children: o,
            }),
        ],
      })
    : null;
}
function hn({ leadId: t, ensure: n }) {
  let [r, i] = (0, q.useState)([]),
    [a, o] = (0, q.useState)(``),
    s = (0, q.useCallback)(() => {
      t ? H(t).then(i) : i([]);
    }, [t]);
  return (
    (0, q.useEffect)(s, [s]),
    (0, $.jsxs)(`div`, {
      className: `space-y-2`,
      children: [
        (0, $.jsx)(`h3`, {
          className: `text-xs font-semibold uppercase text-gray-500`,
          children: `Anotações (só neste computador)`,
        }),
        (0, $.jsx)(`ul`, {
          className: `space-y-1`,
          children: r.map((e) =>
            (0, $.jsxs)(
              `li`,
              {
                className: `flex items-start justify-between gap-2 rounded-md bg-white p-2 text-xs`,
                children: [
                  (0, $.jsx)(`span`, {
                    className: `whitespace-pre-wrap`,
                    children: e.text,
                  }),
                  (0, $.jsx)(`button`, {
                    type: `button`,
                    "aria-label": `Excluir anotação`,
                    onClick: async () => {
                      (await ve(e.id), s());
                    },
                    children: `×`,
                  }),
                ],
              },
              e.id,
            ),
          ),
        }),
        (0, $.jsx)(`textarea`, {
          "aria-label": `Nova anotação`,
          className: `w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
          rows: 2,
          value: a,
          onChange: (e) => o(e.target.value),
        }),
        (0, $.jsx)(e, {
          variant: `ghost`,
          onClick: async () => {
            a.trim() && (await he(t ?? (await n()), a.trim()), o(``), s());
          },
          title: `Adicionar anotação`,
          "aria-label": `Adicionar anotação`,
          className: `aa-icon-btn`,
          children: (0, $.jsx)(C, { name: `plus`, size: 16 }),
        }),
      ],
    })
  );
}
var gn = {
  setStage: rt,
  setValue: ze,
  setOrigin: Je,
  applyKit: je,
  removeKit: ft,
  setKitItem: ct,
};
function _n({
  chatId: t,
  name: n,
  lead: r,
  onChanged: a,
  access: s = `editar`,
  actions: l = gn,
  onTake: d,
  funnel: f = u,
  owner: h,
  notes: g = !0,
  origins: _ = [],
  group: v,
  sellers: y = [],
  onDeliver: x,
  deliverLock: S,
  stageLock: C,
  kits: w = {},
  canRemoveKit: T = !1,
  canConclude: E,
}) {
  let [D, O] = (0, q.useState)(te(r?.value ?? null)),
    [ee, k] = (0, q.useState)(null),
    [A, j] = (0, q.useState)(null);
  (0, q.useEffect)(() => {
    (O(te(r?.value ?? null)), k(null));
  }, [r?.id, r?.value]);
  let ne = () => V(t, n),
    M = async (e) => {
      (await e(await ne()), a());
    },
    re = r?.name || n || r?.phone || t.split(`@`)[0],
    N = s === `editar`,
    P = r?.stage ?? p(f),
    F = c(f, P),
    I = C === void 0 ? !N : C !== null,
    ie = i(r),
    L = !!l.approveConclusion && !!l.returnConclusion,
    [ae, R] = (0, q.useState)(null),
    oe = async () => {
      R(null);
      try {
        await M((e) => l.conclude(e.id));
      } catch (e) {
        R(`Não foi possível: ${e?.message || `tente de novo.`}`);
      }
    },
    se = async (e) => {
      j(null);
      try {
        (j(await x(e)), a());
      } catch (e) {
        j(`Não foi possível: ${e?.message || `tente de novo.`}`);
      }
    };
  return s === null
    ? (0, $.jsx)(`p`, {
        className: `p-6 text-center text-sm text-gray-500`,
        children: r?.ownerId
          ? `Este contato é atendido por outro vendedor.`
          : `Este contato ainda não tem dono.`,
      })
    : (0, $.jsxs)(`section`, {
        "aria-label": `Cartão do contato`,
        className: `space-y-3 p-3`,
        children: [
          (0, $.jsxs)(`div`, {
            children: [
              (0, $.jsx)(`p`, {
                className: `text-sm font-semibold`,
                children: re,
              }),
              (0, $.jsx)(`p`, {
                className: `text-xs text-gray-500`,
                children: r?.phone || t.split(`@`)[0],
              }),
              r && (0, $.jsx)(fn, { group: v, leadId: r.id }),
            ],
          }),
          (0, $.jsxs)(`label`, {
            className: `block text-xs font-medium`,
            children: [
              `Etapa`,
              (0, $.jsxs)(`span`, {
                className: `flex items-center gap-2`,
                children: [
                  (0, $.jsx)(W, {
                    color: F?.color ?? null,
                    title: F ? `Cor da etapa ${F.name}` : o,
                  }),
                  (0, $.jsxs)(`select`, {
                    "aria-label": `Etapa`,
                    disabled: I,
                    title: C ?? void 0,
                    className: `min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                    value: P,
                    onChange: (e) => {
                      let t = e.target.value;
                      M((e) => l.setStage(e.id, t));
                    },
                    children: [
                      !m(f, P) &&
                        (0, $.jsx)(`option`, {
                          value: P,
                          disabled: !0,
                          children: `Etapa excluída`,
                        }),
                      f.map((e) =>
                        (0, $.jsx)(
                          `option`,
                          { value: e.id, children: e.name },
                          e.id,
                        ),
                      ),
                    ],
                  }),
                ],
              }),
            ],
          }),
          x &&
            (0, $.jsxs)(`label`, {
              className: `block text-xs font-medium`,
              children: [
                `Vendedor`,
                (0, $.jsxs)(`select`, {
                  "aria-label": `Vendedor do contato`,
                  disabled: !!S,
                  title: S ?? void 0,
                  value: r?.ownerId ?? ``,
                  className: `block w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                  onChange: (e) => void se(e.target.value),
                  children: [
                    (0, $.jsx)(`option`, {
                      value: ``,
                      disabled: !0,
                      children: `Sem responsável`,
                    }),
                    y.map((e) =>
                      (0, $.jsxs)(
                        `option`,
                        {
                          value: e.id,
                          children: [e.name, e.absent ? ` (ausente)` : ``],
                        },
                        e.id,
                      ),
                    ),
                  ],
                }),
              ],
            }),
          A &&
            (0, $.jsx)(`p`, {
              role: `status`,
              className: `text-xs text-gray-600`,
              children: A,
            }),
          h !== void 0 &&
            !x &&
            (0, $.jsxs)(`p`, {
              className: `flex items-center gap-2 text-xs`,
              children: [
                (0, $.jsx)(W, { color: h?.color ?? null }),
                h ? `Atende: ${h.name}` : `Sem responsável`,
              ],
            }),
          s === `pegar` &&
            (0, $.jsxs)(`div`, {
              className: `space-y-1`,
              children: [
                (0, $.jsx)(`p`, {
                  className: `text-xs text-gray-500`,
                  children: r?.provisional
                    ? `Contato novo, ainda sem responsável.`
                    : `Contato sem responsável.`,
                }),
                (0, $.jsx)(e, { onClick: () => d?.(), children: `Pegar` }),
              ],
            }),
          s === `ler` &&
            I &&
            (0, $.jsxs)(`p`, {
              className: `text-xs text-gray-500`,
              children: [
                `Somente leitura: `,
                r?.ownerId
                  ? `este contato é de outro vendedor.`
                  : `este contato ainda não tem dono.`,
              ],
            }),
          (0, $.jsxs)(`label`, {
            className: `block text-xs font-medium`,
            children: [
              `Valor (R$)`,
              (0, $.jsx)(`input`, {
                "aria-label": `Valor (R$)`,
                inputMode: `decimal`,
                placeholder: `0,00`,
                readOnly: !N,
                className: `block w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                value: D,
                onChange: (e) => {
                  (O(e.target.value), k(null));
                },
                onBlur: () => {
                  if (!N) return;
                  let e;
                  try {
                    e = b(D);
                  } catch (e) {
                    k(e.message);
                    return;
                  }
                  e !== (r?.value ?? null) && M((t) => l.setValue(t.id, e));
                },
                onKeyDown: (e) => {
                  e.key === `Enter` && e.currentTarget.blur();
                },
              }),
              ee &&
                (0, $.jsx)(`span`, {
                  role: `alert`,
                  className: `text-xs text-red-700`,
                  children: ee,
                }),
            ],
          }),
          _.length > 0 &&
            (0, $.jsxs)(`label`, {
              className: `block text-xs font-medium`,
              children: [
                `Origem`,
                (0, $.jsxs)(`select`, {
                  "aria-label": `Origem`,
                  disabled: !N,
                  className: `block w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                  value: r?.origin ?? ``,
                  onChange: (e) => {
                    let t = e.target.value || null;
                    M((e) => l.setOrigin(e.id, t));
                  },
                  children: [
                    (0, $.jsx)(`option`, { value: ``, children: `Sem origem` }),
                    _.map((e) =>
                      (0, $.jsx)(
                        `option`,
                        { value: e.id, children: e.name },
                        e.id,
                      ),
                    ),
                  ],
                }),
              ],
            }),
          r?.conclusion?.state === `devolvido` &&
            (0, $.jsxs)(`p`, {
              role: `status`,
              className: `rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-900`,
              children: [`Devolvido pelo gerente: `, r.conclusion.reason],
            }),
          ie &&
            L &&
            (0, $.jsxs)(`div`, {
              className: `space-y-1 rounded-md border border-amber-200 bg-amber-50 p-2`,
              children: [
                (0, $.jsx)(`p`, {
                  className: `text-xs font-semibold`,
                  children: `Aguardando aprovação`,
                }),
                (0, $.jsx)(`p`, {
                  className: `text-xs text-gray-600`,
                  children: `Aprovar: kit zera e o lead vai para Concluído. Devolver: volta ao vendedor com motivo.`,
                }),
                (0, $.jsx)(St, {
                  onApprove: () => M((e) => l.approveConclusion(e.id)),
                  onReturn: (e) => M((t) => l.returnConclusion(t.id, e)),
                }),
              ],
            }),
          ie &&
            !L &&
            (0, $.jsx)(`p`, {
              role: `status`,
              className: `text-xs font-semibold text-amber-800`,
              children: `Aguardando aprovação do gerente.`,
            }),
          !ie &&
            (E ?? N) &&
            l.conclude &&
            (0, $.jsxs)(`div`, {
              className: `space-y-1`,
              children: [
                (0, $.jsx)(e, {
                  variant: `ghost`,
                  onClick: () => void oe(),
                  children: `Concluir atendimento`,
                }),
                !L &&
                  (0, $.jsx)(`p`, {
                    className: `text-xs text-gray-500`,
                    children: `Sai do Kanban do vendedor e vai para o gerente aprovar.`,
                  }),
                ae &&
                  (0, $.jsx)(`p`, {
                    role: `alert`,
                    className: `text-xs text-red-700`,
                    children: ae,
                  }),
              ],
            }),
          (0, $.jsx)(mn, {
            kits: w,
            marks: r?.kits ?? {},
            onApply: (e) => M((t) => l.applyKit(t.id, e)),
            onToggle: (e, t, n) => M((r) => l.setKitItem(r.id, e, t, n)),
            onRemove:
              T && l.removeKit ? (e) => M((t) => l.removeKit(t.id, e)) : void 0,
          }),
          g &&
            (0, $.jsx)(hn, {
              leadId: r?.id ?? null,
              ensure: async () => {
                let e = await ne();
                return (a(), e.id);
              },
            }),
        ],
      });
}
var vn = {
  vencida: `Licença vencida`,
  sem_licenca: `Ative o AtendeAI`,
  relogio: `Relógio do computador errado`,
  invalida: `Licença inválida`,
};
function yn({ status: e }) {
  return e.alert
    ? (0, $.jsx)(`div`, {
        role: `alert`,
        className: `border-b border-amber-300 bg-amber-100 px-3 py-2 text-xs text-amber-900`,
        children: e.message,
      })
    : null;
}
function bn({ status: t, onOpen: n }) {
  return (0, $.jsxs)(`div`, {
    className: `flex h-full flex-col items-center justify-center gap-3 p-6 text-center`,
    children: [
      (0, $.jsx)(`h1`, {
        className: `text-lg font-semibold`,
        children: vn[t.state] ?? `Licença vencida`,
      }),
      (0, $.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: t.message,
      }),
      (0, $.jsx)(e, { onClick: n, children: `Abrir licença` }),
    ],
  });
}
function xn(e, t) {
  let n = /(?:^|\s)\/([^\s/]+)$/.exec(e.trim());
  if (!n) return null;
  let r = n[1].toLowerCase();
  return t.find((e) => We(e.shortcut) === r) ?? null;
}
function Sn(e) {
  return new Promise((t, n) => {
    let r = new FileReader();
    ((r.onload = () => t(String(r.result))),
      (r.onerror = () => n(r.error ?? Error(`Falha ao ler o arquivo`))),
      r.readAsDataURL(e));
  });
}
async function Cn(e, t, n) {
  try {
    if (n.text.trim()) {
      let r = await e.send({
        t: `wa:send`,
        origin: `human`,
        chatId: t,
        text: n.text,
      });
      if (!r.ok) return { ok: !1, error: r.error };
    }
    for (let r of n.attachments) {
      let n = await Sn(r.blob),
        i = await e.send({
          t: `wa:send`,
          origin: `human`,
          chatId: t,
          attachment: {
            name: r.name,
            mime: r.mime || `application/octet-stream`,
            dataUrl: n,
          },
        });
      if (!i.ok) return { ok: !1, error: i.error };
    }
    return { ok: !0 };
  } catch (e) {
    return {
      ok: !1,
      error: e instanceof Error ? e.message : `Falha ao enviar`,
    };
  }
}
var wn =
  `😀.😄.😉.😊.😍.🤝.👋.👍.👏.🙏.💪.🎉.✅.❌.⚠️.❗.❓.⭐.🔥.❤️.💰.💳.📄.📎.📅.⏰.📞.📍.🚗.🏠`.split(
    `.`,
  );
function Tn({
  wa: t,
  chatId: n,
  order: r,
  initial: i,
  onSaved: a,
  onCancel: o,
  team: s,
  onSent: c,
}) {
  let l = (0, q.useRef)(i?.id ?? N()),
    [u, d] = (0, q.useState)(i?.shortcut ?? ``),
    [f, p] = (0, q.useState)(i?.text ?? ``),
    [m, h] = (0, q.useState)(i?.attachments ?? []),
    [g, _] = (0, q.useState)(``),
    [v, y] = (0, q.useState)(!1),
    [b, x] = (0, q.useState)(!1),
    S = (0, q.useRef)(null),
    C = (0, q.useRef)(!1),
    w = (0, q.useRef)(null);
  (0, q.useLayoutEffect)(() => {
    w.current !== null &&
      (S.current?.setSelectionRange(w.current, w.current), (w.current = null));
  }, [f]);
  let T = (e) => {
      let t = S.current,
        n = C.current && t ? t.selectionStart : f.length,
        r = C.current && t ? t.selectionEnd : f.length;
      ((w.current = n + e.length),
        (C.current = !0),
        p(f.slice(0, n) + e + f.slice(r)));
    },
    [E, D] = (0, q.useState)([]),
    O = (0, q.useRef)(!1),
    [ee, k] = (0, q.useState)(!1),
    te = (0, q.useRef)(N()),
    A = async () => {
      if (!s || O.current) return;
      let e = j(),
        t = M(e);
      if (t) return _(t);
      ((O.current = !0), k(!0), _(`Enviando...`));
      try {
        await et(e);
        let t = await s.folder();
        if (!t) throw Error(`sem pasta`);
        (await ce(t, e, E, te.current),
          (te.current = N()),
          D([]),
          _(`Enviado para aprovação.`));
      } catch {
        _(`Não foi possível enviar. Confira a pasta de trabalho.`);
      } finally {
        ((O.current = !1), k(!1), c?.());
      }
    },
    j = () => {
      let e = u.trim().replace(/^\/+/, ``);
      return {
        id: l.current,
        shortcut: e ? `/${e}` : ``,
        text: f,
        attachments: m,
        order: i?.order ?? r,
      };
    },
    ne = (e) => {
      if (!e) return;
      let t = Array.from(e).map((e) => ({
        id: N(),
        name: e.name,
        mime: e.type,
        size: e.size,
        blob: e,
      }));
      h((e) => [...e, ...t]);
    },
    M = (e) =>
      e.shortcut
        ? !e.text.trim() && e.attachments.length === 0
          ? `Escreva uma mensagem ou anexe um arquivo.`
          : null
        : `Digite um atalho, por exemplo /ola.`,
    re = async () => {
      let e = j(),
        t = M(e);
      if (t) return _(t);
      (await et(e), _(`Salvo.`), a?.(e));
    },
    P = async () => {
      if (!n || v) return;
      (_(`Enviando...`), y(!0));
      let e = await Cn(t, n, j());
      (y(!1), _(e.ok ? `Enviado.` : `Não foi possível enviar. Tente de novo.`));
    },
    F = `w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`;
  return (0, $.jsxs)(`div`, {
    className: `space-y-2`,
    children: [
      (0, $.jsxs)(`label`, {
        className: `block text-xs font-medium`,
        children: [
          `Atalho`,
          (0, $.jsx)(`input`, {
            "aria-label": `Atalho`,
            className: F,
            placeholder: `/ola`,
            value: u,
            onChange: (e) => d(e.target.value),
          }),
        ],
      }),
      (0, $.jsxs)(`label`, {
        className: `block text-xs font-medium`,
        children: [
          `Mensagem`,
          (0, $.jsx)(`textarea`, {
            "aria-label": `Mensagem`,
            ref: S,
            className: F,
            rows: 4,
            value: f,
            onFocus: () => {
              C.current = !0;
            },
            onChange: (e) => p(e.target.value),
          }),
        ],
      }),
      (0, $.jsx)(e, {
        type: `button`,
        variant: `ghost`,
        "aria-expanded": b,
        onClick: () => x((e) => !e),
        children: `Emoji`,
      }),
      b &&
        (0, $.jsx)(`div`, {
          className: `flex flex-wrap gap-1`,
          children: wn.map((e) =>
            (0, $.jsx)(
              `button`,
              {
                type: `button`,
                className: `rounded px-1 text-lg hover:bg-gray-100`,
                onClick: () => T(e),
                children: e,
              },
              e,
            ),
          ),
        }),
      (0, $.jsxs)(`label`, {
        className: `block text-xs font-medium`,
        children: [
          `Anexar arquivos`,
          (0, $.jsx)(`input`, {
            "aria-label": `Anexar arquivos`,
            type: `file`,
            multiple: !0,
            className: `block w-full text-xs`,
            onChange: (e) => {
              (ne(e.target.files), (e.target.value = ``));
            },
          }),
        ],
      }),
      m.length > 0 &&
        (0, $.jsx)(`ul`, {
          className: `space-y-1`,
          children: m.map((e) =>
            (0, $.jsxs)(
              `li`,
              {
                className: `flex items-center justify-between text-xs`,
                children: [
                  (0, $.jsx)(`span`, {
                    className: `truncate`,
                    children: e.name,
                  }),
                  (0, $.jsx)(`button`, {
                    type: `button`,
                    "aria-label": `Remover ${e.name}`,
                    onClick: () => h((t) => t.filter((t) => t.id !== e.id)),
                    children: `×`,
                  }),
                ],
              },
              e.id,
            ),
          ),
        }),
      (0, $.jsxs)(`div`, {
        className: `flex gap-2`,
        children: [
          (0, $.jsx)(e, { onClick: re, children: `Salvar` }),
          (0, $.jsx)(e, {
            variant: `ghost`,
            onClick: P,
            disabled: !n || v,
            title: n ? void 0 : `Abra uma conversa para enviar`,
            children: `Enviar`,
          }),
          o &&
            (0, $.jsx)(e, { variant: `ghost`, onClick: o, children: `Fechar` }),
        ],
      }),
      s &&
        (0, $.jsxs)(`fieldset`, {
          className: `space-y-1 border-t border-gray-200 pt-2`,
          children: [
            (0, $.jsx)(`legend`, {
              className: `text-xs font-medium`,
              children: `Enviar para vendedor`,
            }),
            s.sellers.length === 0 &&
              (0, $.jsx)(`p`, {
                className: `text-xs text-gray-600`,
                children: `Nenhum vendedor no grupo ainda.`,
              }),
            s.sellers.map((e) =>
              (0, $.jsxs)(
                `label`,
                {
                  className: `flex items-center gap-2 text-sm`,
                  children: [
                    (0, $.jsx)(`input`, {
                      type: `checkbox`,
                      checked: E.includes(e.id),
                      onChange: (t) =>
                        D(
                          t.target.checked
                            ? [...E, e.id]
                            : E.filter((t) => t !== e.id),
                        ),
                    }),
                    ` `,
                    e.name,
                  ],
                },
                e.id,
              ),
            ),
            (0, $.jsx)(e, {
              type: `button`,
              disabled: !E.length || ee,
              onClick: () => void A(),
              children: `Enviar para aprovação`,
            }),
          ],
        }),
      g &&
        (0, $.jsx)(`p`, {
          role: `status`,
          className: `text-xs text-gray-600`,
          children: g,
        }),
    ],
  });
}
var En = 3e4;
function Dn({
  folder: t,
  sellerId: n,
  pcId: r,
  onAccepted: i,
  pollMs: a = En,
  onCount: o,
  empty: s,
}) {
  let [c, l] = (0, q.useState)([]),
    [u, d] = (0, q.useState)(null),
    f = c.filter((e) => e.kind !== `followup`),
    [p, m] = (0, q.useState)(null),
    [h, g] = (0, q.useState)([]),
    [_, v] = (0, q.useState)({}),
    y = (0, q.useCallback)(async () => {
      try {
        let e = await t();
        if (e) {
          let t = await be(e, n);
          (l(t), t.some((e) => e.kind === `followup`) && g(await ht()));
        }
      } catch {}
    }, [t, n]);
  (0, q.useEffect)(() => {
    y();
    let e = setInterval(() => void y(), a);
    return () => clearInterval(e);
  }, [y, a]);
  async function b(e, n) {
    (d(e.id), m(null));
    try {
      let a = await t();
      if (!a) throw Error(`sem pasta`);
      (n && e.kind === `followup`
        ? (await Ce(
            a,
            e,
            r,
            _[e.id] ?? { campaignId: h[0]?.id ?? null, mode: `add` },
          ),
          g(await ht()))
        : n
          ? (await pe(a, e, r), i?.())
          : await Te(a, e, r),
        l((t) => t.filter((t) => t.id !== e.id)));
    } catch (t) {
      m(
        n
          ? `Não foi possível ${e.kind === `followup` ? `aceitar` : `aplicar`}: ${t.message}`
          : `Não foi possível recusar. Tente de novo.`,
      );
    } finally {
      d(null);
    }
  }
  return (
    (0, q.useEffect)(() => {
      o?.(c.length);
    }, [c.length, o]),
    !c.length && !p
      ? s
        ? (0, $.jsx)(`p`, { className: `text-sm text-gray-500`, children: s })
        : null
      : (0, $.jsxs)(`section`, {
          "aria-label": `Sugestões de resposta`,
          className: `space-y-2 border-b border-gray-200 bg-accent/20 px-3 py-2`,
          children: [
            f.length > 0 &&
              (0, $.jsxs)(`div`, {
                className: `space-y-2 rounded-md border border-gray-200 bg-white p-2 text-sm`,
                children: [
                  (0, $.jsxs)(`p`, {
                    className: `font-semibold`,
                    children: [
                      `O gerente enviou `,
                      f.length,
                      ` resposta`,
                      f.length === 1 ? ` rápida` : `s rápidas`,
                    ],
                  }),
                  f.map((t) =>
                    (0, $.jsxs)(
                      `div`,
                      {
                        children: [
                          (0, $.jsx)(`p`, {
                            className: `text-xs font-medium`,
                            children: t.shortcut.replace(/^\//, ``),
                          }),
                          (0, $.jsx)(`p`, {
                            className: `line-clamp-3 whitespace-pre-wrap text-xs text-gray-700`,
                            children: t.text,
                          }),
                          t.attachments.length > 0 &&
                            (0, $.jsxs)(`p`, {
                              className: `text-xs text-gray-500`,
                              children: [
                                `Anexos: `,
                                t.attachments.map((e) => e.name).join(`, `),
                              ],
                            }),
                          (0, $.jsxs)(`div`, {
                            className: `mt-1 flex gap-2`,
                            children: [
                              // 1.1.0 (item 16): ✓ aceitar e ✗ recusar
                              (0, $.jsx)(e, {
                                disabled: u !== null,
                                onClick: () => void b(t, !0),
                                title: `Aceitar ${t.shortcut}`,
                                "aria-label": `Aceitar ${t.shortcut}`,
                                className: `aa-icon-btn`,
                                children: (0, $.jsx)(C, { name: `check`, size: 16 }),
                              }),
                              (0, $.jsx)(e, {
                                variant: `ghost`,
                                disabled: u !== null,
                                onClick: () => void b(t, !1),
                                title: `Recusar ${t.shortcut}`,
                                "aria-label": `Recusar ${t.shortcut}`,
                                className: `aa-icon-btn`,
                                children: (0, $.jsx)(C, { name: `x`, size: 16 }),
                              }),
                            ],
                          }),
                        ],
                      },
                      t.id,
                    ),
                  ),
                ],
              }),
            c
              .filter((e) => e.kind === `followup`)
              .map((t) =>
                (0, $.jsxs)(
                  `div`,
                  {
                    className: `rounded-md border border-gray-200 bg-white p-2 text-sm`,
                    children: [
                      (0, $.jsx)(`p`, {
                        className: `font-semibold`,
                        children: `Nova sugestão de follow-up`,
                      }),
                      (0, $.jsxs)(`p`, {
                        className: `text-xs text-gray-500`,
                        children: [
                          t.shortcut,
                          `: `,
                          t.messages?.length ?? 0,
                          ` mensage`,
                          (t.messages?.length ?? 0) === 1 ? `m` : `ns`,
                        ],
                      }),
                      (t.messages ?? []).map((e, t) =>
                        (0, $.jsx)(
                          `p`,
                          {
                            className: `line-clamp-2 text-xs text-gray-700`,
                            children: e.text || `(só anexo)`,
                          },
                          t,
                        ),
                      ),
                      (() => {
                        let e = _[t.id] ?? {
                            campaignId: h[0]?.id ?? null,
                            mode: `add`,
                          },
                          n = (n) =>
                            v((r) => ({ ...r, [t.id]: { ...e, ...n } }));
                        return (0, $.jsxs)(`div`, {
                          className: `mt-2 space-y-1 text-xs`,
                          children: [
                            (0, $.jsxs)(`label`, {
                              className: `block`,
                              children: [
                                `Colocar em`,
                                (0, $.jsxs)(`select`, {
                                  "aria-label": `Campanha`,
                                  className: `ml-1 rounded border border-gray-300`,
                                  value: e.campaignId ?? ``,
                                  onChange: (e) =>
                                    n({ campaignId: e.target.value || null }),
                                  children: [
                                    h.map((e) =>
                                      (0, $.jsx)(
                                        `option`,
                                        { value: e.id, children: e.name },
                                        e.id,
                                      ),
                                    ),
                                    (0, $.jsx)(`option`, {
                                      value: ``,
                                      children: `Criar campanha nova`,
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            e.campaignId &&
                              (0, $.jsxs)(`div`, {
                                className: `flex gap-3`,
                                children: [
                                  (0, $.jsxs)(`label`, {
                                    children: [
                                      (0, $.jsx)(`input`, {
                                        type: `radio`,
                                        name: `aa-mode-${t.id}`,
                                        checked: e.mode === `add`,
                                        onChange: () => n({ mode: `add` }),
                                      }),
                                      ` Adicionar às minhas (até 4)`,
                                    ],
                                  }),
                                  (0, $.jsxs)(`label`, {
                                    children: [
                                      (0, $.jsx)(`input`, {
                                        type: `radio`,
                                        name: `aa-mode-${t.id}`,
                                        checked: e.mode === `replace`,
                                        onChange: () => n({ mode: `replace` }),
                                      }),
                                      ` Substituir as minhas`,
                                    ],
                                  }),
                                ],
                              }),
                          ],
                        });
                      })(),
                      (0, $.jsxs)(`div`, {
                        className: `mt-2 flex gap-2`,
                        children: [
                          (0, $.jsx)(e, {
                            disabled: u !== null,
                            onClick: () => void b(t, !0),
                            children: `Aceitar`,
                          }),
                          (0, $.jsx)(e, {
                            variant: `ghost`,
                            disabled: u !== null,
                            onClick: () => void b(t, !1),
                            children: `Recusar`,
                          }),
                        ],
                      }),
                    ],
                  },
                  t.id,
                ),
              ),
            p &&
              (0, $.jsx)(`p`, {
                role: `alert`,
                className: `text-xs text-red-700`,
                children: p,
              }),
          ],
        })
  );
}
function On({ wa: t, chatId: n, list: r, onChanged: i, team: a }) {
  let [o, s] = (0, q.useState)(``),
    [c, l] = (0, q.useState)(null),
    [u, d] = (0, q.useState)([]),
    [f, p] = (0, q.useState)(``),
    [m, h] = (0, q.useState)(!1),
    g = a?.folder,
    _ = (a?.sellers ?? []).map((e) => e.id).join(`|`),
    v = (0, q.useCallback)(async () => {
      try {
        let e = await g?.();
        e && d(await ge(e, _.split(`|`)));
      } catch {}
    }, [g, _]);
  (0, q.useEffect)(() => {
    v();
    let e = setInterval(() => void v(), En);
    return () => clearInterval(e);
  }, [v]);
  let y = async (e) => {
      try {
        let t = await g?.();
        if (!t) throw Error(`sem pasta`);
        await Ae(t, e);
      } catch {
        p(`Não foi possível retirar. Confira a pasta de trabalho.`);
      }
      await v();
    },
    b = async (e) => {
      if (m) return;
      if (!n) return p(`Abra uma conversa no WhatsApp primeiro.`);
      (p(`Enviando...`), h(!0));
      let r = await Cn(t, n, e);
      (h(!1), p(r.ok ? `Enviado.` : `Não foi possível enviar. Tente de novo.`));
    },
    x = async () => {
      let e = xn(o, r);
      if (!e) return p(`Nenhuma resposta com esse atalho.`);
      (s(``), await b(e));
    };
  return (0, $.jsxs)(`section`, {
    "aria-label": `Respostas rápidas`,
    className: `space-y-2 p-3`,
    children: [
      (0, $.jsx)(`input`, {
        "aria-label": `Atalho rápido`,
        className: `w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
        placeholder: `Digite /atalho e Enter para enviar`,
        value: o,
        onChange: (e) => s(e.target.value),
        onKeyDown: (e) => {
          e.key === `Enter` && x();
        },
      }),
      f &&
        (0, $.jsx)(`p`, {
          role: `status`,
          className: `text-xs text-gray-600`,
          children: f,
        }),
      r.length === 0
        ? (0, $.jsx)(ut, { children: `Nenhuma resposta rápida ainda.` })
        : (0, $.jsx)(`ul`, {
            className: `space-y-1`,
            children: r.map((t) =>
              (0, $.jsxs)(
                `li`,
                {
                  className: `rounded-md border border-gray-200 bg-white p-2`,
                  children: [
                    (0, $.jsxs)(`div`, {
                      className: `flex items-center justify-between gap-2`,
                      children: [
                        (0, $.jsx)(`strong`, {
                          className: `text-sm`,
                          children: t.shortcut,
                        }),
                        (0, $.jsxs)(`span`, {
                          className: `flex gap-1`,
                          children: [
                            (0, $.jsx)(e, {
                              onClick: () => void b(t),
                              disabled: !n || m,
                              children: `Enviar`,
                            }),
                            (0, $.jsx)(e, {
                              variant: `ghost`,
                              onClick: () => l(t),
                              title: `Editar ${t.shortcut}`,
                              "aria-label": `Editar ${t.shortcut}`,
                              className: `aa-icon-btn`,
                              children: (0, $.jsx)(C, { name: `pencil`, size: 16 }),
                            }),
                            (0, $.jsx)(e, {
                              variant: `danger`,
                              "aria-label": `Excluir ${t.shortcut}`,
                              onClick: async () => {
                                (await it(t.id), i());
                              },
                              title: `Excluir ${t.shortcut}`,
                              className: `aa-icon-btn`,
                              children: (0, $.jsx)(C, { name: `trash`, size: 16 }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    (0, $.jsx)(`p`, {
                      className: `mt-1 line-clamp-2 text-xs text-gray-600`,
                      children: t.text,
                    }),
                    t.attachments.length > 0 &&
                      (0, $.jsxs)(`p`, {
                        className: `text-xs text-gray-500`,
                        children: [t.attachments.length, ` anexo(s)`],
                      }),
                  ],
                },
                t.id,
              ),
            ),
          }),
      (0, $.jsx)(e, {
        variant: `ghost`,
        onClick: () => l(`new`),
        title: `Nova resposta`,
        "aria-label": `Nova resposta`,
        className: `aa-icon-btn`,
        children: (0, $.jsx)(C, { name: `plus`, size: 16 }),
      }),
      a &&
        u.length > 0 &&
        (0, $.jsxs)(`section`, {
          "aria-label": `Enviadas`,
          className: `space-y-1`,
          children: [
            (0, $.jsx)(`h3`, {
              className: `text-sm font-semibold`,
              children: `Enviadas`,
            }),
            (0, $.jsx)(`ul`, {
              className: `space-y-1`,
              children: u.map((t) =>
                (0, $.jsxs)(
                  `li`,
                  {
                    className: `flex items-center justify-between gap-2 rounded-md border border-gray-200 bg-white p-2`,
                    children: [
                      (0, $.jsxs)(`span`, {
                        className: `min-w-0 text-xs`,
                        children: [
                          (0, $.jsx)(`strong`, {
                            className: `block`,
                            children: t.shortcut,
                          }),
                          (0, $.jsxs)(`span`, {
                            className: `text-gray-500`,
                            children: [
                              `Aguardando: `,
                              a.sellers
                                .filter((e) => t.pending.includes(e.id))
                                .map((e) => e.name)
                                .join(`, `),
                            ],
                          }),
                        ],
                      }),
                      (0, $.jsx)(e, {
                        variant: `ghost`,
                        "aria-label": `Retirar ${t.shortcut}`,
                        onClick: () => void y(t.id),
                        children: `Retirar`,
                      }),
                    ],
                  },
                  t.id,
                ),
              ),
            }),
          ],
        }),
      c &&
        (0, $.jsx)(pt, {
          title:
            c === `new` ? `Nova resposta rápida` : `Editar resposta rápida`,
          onClose: () => l(null),
          children: (0, $.jsx)(Tn, {
            wa: t,
            chatId: n,
            team: a,
            onSent: () => {
              (i(), v());
            },
            order: r.length,
            initial: c === `new` ? void 0 : c,
            onSaved: () => {
              (l(null), i());
            },
            onCancel: () => l(null),
          }),
        }),
    ],
  });
}
var kn = null,
  An = new Set(),
  jn = () => An.forEach((e) => e()),
  Mn = () => kn !== null;
function Nn(e) {
  return (
    An.add(e),
    () => {
      An.delete(e);
    }
  );
}
async function Pn(e) {
  let { ai: t } = await I();
  if (!t.provider) throw Error(`Nenhuma chave de IA salva.`);
  ((kn = { provider: t.provider, key: await T(e), keyEnc: t.keyEnc }), jn());
}
function Fn() {
  ((kn = null), jn());
}
async function In(e, t) {
  let n = kn;
  if (!n) return ``;
  let { ai: r, botPrompt: aaGeral } = await I(),
    // 1.1.0: prompt geral do bot vem antes da instrução do bloco (vazio = como antes).
    aaSistema =
      typeof aaGeral == `string` && aaGeral.trim()
        ? `${aaGeral.trim()}\n\n${e}`
        : e;
  return kn === n
    ? r.provider !== n.provider || r.keyEnc !== n.keyEnc
      ? (Fn(), ``)
      : Be(n.provider, n.key, aaSistema, t, r.model)
    : ``;
}
var Ln = 3e4;
async function Rn() {
  let e = await E.kv.get(`flow:active`);
  if (!e) return null;
  let t = Ge(
    e.value,
    f(await Ve()).map((e) => e.id),
  );
  return t.ok ? t.flow : null;
}
async function zn(e, t, n = {}) {
  let r = (await E.kv.get(`group`))?.value,
    i = r ? (Ze({ ...re(), ...r })?.id ?? null) : null;
  i &&
    (await E.transaction(`rw`, E.leads, async () => {
      let r = await E.leads.get(e);
      if (!r || r.ownerId === i || (n.onlyUnowned && r.ownerId)) return;
      let a = r.ownerId ? `transferido` : `atribuido`;
      await E.leads.put({
        ...r,
        ownerId: i,
        history: [
          ...r.history,
          { at: S(), type: a, from: r.ownerId, to: i, reason: t },
        ],
      });
    }));
}
function Bn(e, t, n = {}) {
  let r = cn({
    bridge: e,
    db: E,
    getSettings: I,
    getFlow: Rn,
    distribute: n.distribute ?? zn,
    now: () => new Date(),
    delay: n.delay ?? ((e) => new Promise((t) => setTimeout(t, e))),
    random: n.random ?? Math.random,
    ai: In,
    sla: n.sla,
    allBusy: n.allBusy,
  });
  Le(E).catch((e) =>
    P.error(`Falha ao instalar o fluxo de exemplo`, { error: Kt(e) }),
  );
  let i = n.allBusy
      ? setInterval(() => {
          t() || r.tickAllBusy?.();
        }, Ln)
      : null,
    a = e.onEvent((e) => {
      e.t === `wa:message` && !t()
        ? r.onMessage(e.msg)
        : e.t === `wa:outgoing` && r.onOutgoing(e);
    });
  return () => {
    (a(), i && clearInterval(i));
  };
}
var Vn = 864e5,
  Hn = 36e5,
  Un = `fu:sent`,
  Wn = (e) => `fu:last:${e}`,
  Gn = 6e4,
  Kn = (e) => !!e.text.trim() || e.attachments.length > 0;
async function qn(e, t, r, i, a, o) {
  return e.transaction(`rw`, e.leads, async () => {
    let s = await e.leads.get(t);
    return !s || s.stage === r || !o(s)
      ? !1
      : (await e.leads.put(n(s, r, a, i)), !0);
  });
}
function Jn(e) {
  let { db: t } = e,
    n = !1,
    r = -1 / 0;
  async function i(t) {
    return le((await e.funnel?.()) ?? null, t);
  }
  async function a(n, i) {
    let a = e.now();
    if (a.getTime() - r < 6e5) return !1;
    r = a.getTime();
    let o = a.toISOString(),
      s = await t.leads.toArray(),
      c = !1,
      l = n.filter((e) => e.enabled && e.kind === `followup`);
    if (l.length && i.lost !== null) {
      let e = Math.min(...l.map((e) => e.lostAfterDays));
      for (let { leadId: n, to: r } of _e(s, { lostAfterDays: e }, a, i))
        c =
          (await qn(
            t,
            n,
            r,
            `Sem resposta do cliente há ${e} dia${e > 1 ? `s` : ``}`,
            o,
            (t) => _e([t], { lostAfterDays: e }, a, i).length > 0,
          )) || c;
    }
    let u = i.exhausted;
    if (u !== null)
      for (let e of ke(s, a, i))
        c =
          (await qn(
            t,
            e,
            u,
            `Sem retorno após follow-up`,
            o,
            (e) => ke([e], a, i).length > 0,
          )) || c;
    return c;
  }
  let o = async (e) => {
      let n = e.getTime() - Hn;
      return ((await t.kv.get(Un))?.value ?? []).filter(
        (e) => Date.parse(e) > n,
      );
    },
    s = async (t) => (await o(e.now())).length < t;
  function c(t, n) {
    let r = e.chat?.(t.id);
    return r
      ? r.unread > 0 ||
          (n === `followup` &&
            Date.parse(r.lastAt) > Date.parse(ye(t) ?? ``) + Gn)
      : !1;
  }
  function l(e, n, r, i, a, s) {
    return t.transaction(`rw`, [t.sentKeys, t.leads, t.kv], async () => {
      let l = await t.leads.get(n);
      if (!l || !B([l], e, r, i, s).length || c(l, e.kind)) return null;
      let u = e.kind === `comunicado` ? 1 : l.followupAttempts + 1,
        d = `fu:${e.id}:${n}:${u}`,
        f = await t.sentKeys.get(d),
        p = e.kind === `followup` ? _(l, l.stage) : null,
        m = !!f && !!p && (f.at ?? ``) < p,
        h = f && !m ? `record` : `send`,
        g = h === `record` && f?.at ? f.at : i.toISOString(),
        v = Date.parse(g);
      if (h === `send`) {
        let e = await o(i);
        if (e.length >= a) return `cheio`;
        (await t.sentKeys.put({ key: d, at: g }),
          await t.kv.put({ key: Un, value: [...e, g] }));
      }
      let y =
          e.kind === `comunicado`
            ? { at: g, type: `comunicado_enviado`, campaignId: e.id }
            : {
                at: g,
                type: `followup_enviado`,
                campaignId: e.id,
                ...(u >= e.maxAttempts
                  ? {
                      concludeAt: new Date(
                        v + e.attemptEveryDays * Vn,
                      ).toISOString(),
                    }
                  : {}),
              },
        b = {
          followupAttempts: l.followupAttempts,
          followupLastAt: l.followupLastAt,
          lastOutboundAt: l.lastOutboundAt,
        };
      return (
        await t.leads.put({
          ...l,
          history: [...l.history, y],
          lastOutboundAt:
            !l.lastOutboundAt || g > l.lastOutboundAt ? g : l.lastOutboundAt,
          ...(e.kind === `followup`
            ? { followupAttempts: u, followupLastAt: g }
            : {}),
        }),
        { mode: h, key: d, attempt: u, stage: l.stage, event: y, prev: b }
      );
    });
  }
  async function u(e, n) {
    await t.transaction(`rw`, [t.sentKeys, t.leads, t.kv], async () => {
      await t.sentKeys.delete(e.key);
      let r = (await t.kv.get(Un))?.value ?? [],
        i = r.lastIndexOf(e.event.at);
      i >= 0 &&
        (await t.kv.put({
          key: Un,
          value: [...r.slice(0, i), ...r.slice(i + 1)],
        }));
      let a = await t.leads.get(n);
      if (!a) return;
      let o = a.history.filter(
        (t) =>
          t.at !== e.event.at ||
          t.type !== e.event.type ||
          t.campaignId !== e.event.campaignId,
      );
      await t.leads.put({ ...a, ...e.prev, history: o });
    });
  }
  async function d(e) {
    let t = e.text.trim() ? [{ text: e.text }] : [];
    for (let n of e.attachments)
      t.push({
        attachment: {
          name: n.name,
          mime: n.mime || `application/octet-stream`,
          dataUrl: await Yt(n.blob, n.mime),
        },
      });
    return t;
  }
  async function f(t, n) {
    let r = await d(n);
    for (let n = 0; n < r.length; n++) {
      let i = await Jt(e.bridge, t, r[n]);
      if (i.status !== `ok`) {
        if (i.status === `not_sent` && n === 0)
          return (P.error(`Falha ao enviar follow-up`, { error: i.error }), !1);
        if (
          (P.warn(`Follow-up sem confirmação de envio; não será repetido`, {
            error: i.error,
          }),
          i.status === `not_sent`)
        )
          return !0;
      }
    }
    return !0;
  }
  async function p(t, n, r, i) {
    i.role === `gerente`
      ? e.changed?.()
      : await e.request({
          kind: `followup`,
          leadId: n,
          campaignId: t.id,
          attempt: r.attempt,
          sentAt: r.event.at,
          ...(t.kind === `comunicado`
            ? { comunicado: !0 }
            : { stage: r.stage }),
          ...(r.event.concludeAt ? { concludeAt: r.event.concludeAt } : {}),
        });
  }
  async function m(n, r, i, a, o) {
    let s = n.messages.filter(Kn),
      { min: c, max: d } = n.gapSec;
    await e.delay(Math.round((c + e.random() * Math.max(0, d - c)) * 1e3));
    let m = e.now();
    if (!Me(n, m)) return !0;
    let h = await l(n, r, i, m, a, o);
    if (h === `cheio`) return !1;
    if (!h) return !0;
    if (h.mode === `record`) return (await p(n, r, h, i), !0);
    Y(e.bridge, r, !0);
    try {
      await e.delay(1500 + e.random() * 2500);
      let a = (await t.kv.get(Wn(r)))?.value ?? null,
        o = Pe(s, e.random, a);
      if (!(await f(r, o))) return (await u(h, r), !0);
      (await t.kv.put({ key: Wn(r), value: o.id }), await p(n, r, h, i));
    } finally {
      Y(e.bridge, r, !1);
    }
    return !0;
  }
  async function h() {
    let n = e.me(),
      r = await e.getCampaigns(),
      o = await i(r);
    n.role === `gerente` && (await a(r, o)) && e.changed?.();
    let c = await e.cap();
    for (let i of r) {
      if (!i.enabled || gt(i, o.funnel) || !Me(i, e.now())) continue;
      let r = at(i, c);
      for (let a of B(await t.leads.toArray(), i, n, e.now(), o.funnel)) {
        if (!Me(i, e.now())) break;
        if (!(await s(r)) || !(await m(i, a.id, n, r, o.funnel))) return;
      }
    }
  }
  return {
    async tick() {
      if (!n) {
        n = !0;
        try {
          await h();
        } catch (e) {
          P.error(`Falha no follow-up`, { error: Kt(e) });
        } finally {
          n = !1;
        }
      }
    },
  };
}
async function Yn(e, t) {
  if (e.fromMe || e.isGroup || e.isStatus || !A(e.chatId)) return;
  let n = await t.db.leads.get(e.chatId);
  if (!n) return;
  if (z(e.body)) {
    if (n.noAutomation) return;
    (await t.db.leads.update(n.id, { noAutomation: !0 }),
      await t.request({ kind: `optout`, leadId: n.id }));
    return;
  }
  let r = t.now().toISOString(),
    i = (await t.rules?.()) ?? h(null),
    a = await t.db.transaction(`rw`, t.db.leads, async () => {
      let e = await t.db.leads.get(n.id);
      if (!e) return null;
      await t.db.leads.put(Ee(e, r, i));
      let a = Ie(e, r, i);
      return !a && l(i.funnel, e.stage) !== `aberto`
        ? null
        : {
            followupStage:
              a && i.followupStages.includes(e.stage) ? e.stage : void 0,
          };
    });
  a &&
    (await t.request({
      kind: `respondeu`,
      leadId: n.id,
      inboundAt: r,
      ...(a.followupStage ? { followupStage: a.followupStage } : {}),
    }));
}
var Xn = 2e4,
  Zn = new Set([`wa:ready`, `wa:me`, `wa:message`, `wa:outgoing`, `wa:chats`]);
function Qn({
  parent: e = window.parent,
  win: t = window,
  timeoutMs: n = Xn,
} = {}) {
  let r = new Map(),
    i = new Set(),
    a = 0,
    o = (e) => {
      if (e.origin !== `https://web.whatsapp.com`) return;
      let t = e.data;
      if (t && typeof t == `object` && typeof t.t == `string`) {
        if (t.t === `wa:result`) {
          if (typeof t.reqId != `string`) return;
          let e = r.get(t.reqId);
          e && e(t);
        } else Zn.has(t.t) && i.forEach((e) => e(t));
      }
    };
  return (
    t.addEventListener(`message`, o),
    e.postMessage({ t: `panel:hello` }, k),
    {
      send(t) {
        let i = `p${Date.now().toString(36)}-${++a}`;
        return new Promise((a) => {
          let o = (e) => {
              (clearTimeout(s), r.delete(i), a(e));
            },
            s = setTimeout(
              () => o({ t: `wa:result`, reqId: i, ok: !1, error: `timeout` }),
              n,
            );
          (r.set(i, o), e.postMessage({ ...t, reqId: i }, k));
        });
      },
      onEvent(e) {
        return (i.add(e), () => i.delete(e));
      },
      dispose() {
        (t.removeEventListener(`message`, o), i.clear(), r.clear());
      },
    }
  );
}
function $n() {
  let [e] = (0, q.useState)(() => Qn());
  return ((0, q.useEffect)(() => () => e.dispose(), [e]), e);
}
function er(e, t, n, r) {
  return t
    ? e === `vendedor`
      ? i(r)
        ? L
        : n?.perms.transferir
          ? (!r || r.ownerId !== n.id) && !n.perms.distribuir
            ? `Você só pode trocar o vendedor dos contatos que atende.`
            : null
          : `O gerente não liberou a troca de vendedor para você.`
      : null
    : `Para transferir, conecte a pasta de trabalho do grupo (em Configurações).`;
}
function tr(e, t, n) {
  return e === `vendedor`
    ? i(n)
      ? L
      : t?.perms.moverFunil
        ? n?.ownerId !== t.id && !t.perms.distribuir
          ? `Você só pode mudar a etapa dos contatos que atende.`
          : null
        : `O gerente não liberou a mudança de etapa para você.`
    : null;
}
async function nr(e, t, n, r, i) {
  return (
    await V(n, r),
    await e.request({ kind: `transferir`, leadId: n, to: i }),
    t === `vendedor`
      ? `Pedido enviado. O gerente confirma em instantes.`
      : `Contato transferido.`
  );
}
function rr({
  chatId: t,
  name: n,
  lead: r,
  role: i,
  client: a,
  onChanged: o,
  me: s,
  sellers: c,
}) {
  let [l, u] = (0, q.useState)(``),
    [d, f] = (0, q.useState)(``),
    p = c.find((e) => e.id === r?.ownerId) ?? null,
    m = c.filter((e) => e.id !== r?.ownerId),
    h = er(i, a, s, r);
  if (!a || h)
    return (0, $.jsx)(`p`, { className: `text-sm text-gray-500`, children: h });
  let g = async () => {
    l && (f(``), f(await nr(a, i, t, n, l)), u(``), o());
  };
  return (0, $.jsxs)(`div`, {
    className: `space-y-3`,
    children: [
      (0, $.jsxs)(`p`, {
        className: `flex items-center gap-2 text-sm`,
        children: [
          (0, $.jsx)(W, { color: p?.color ?? null }),
          p ? `Atende agora: ${p.name}` : `Contato sem responsável.`,
        ],
      }),
      m.length === 0
        ? (0, $.jsx)(`p`, {
            className: `text-sm text-gray-500`,
            children: `Nenhum outro vendedor no grupo.`,
          })
        : (0, $.jsxs)($.Fragment, {
            children: [
              (0, $.jsxs)(`label`, {
                className: `block text-xs font-medium`,
                children: [
                  `Transferir para`,
                  (0, $.jsxs)(`select`, {
                    "aria-label": `Transferir para`,
                    className: `mt-1 w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                    value: l,
                    onChange: (e) => u(e.target.value),
                    children: [
                      (0, $.jsx)(`option`, {
                        value: ``,
                        children: `Escolha o vendedor`,
                      }),
                      m.map((e) =>
                        (0, $.jsxs)(
                          `option`,
                          {
                            value: e.id,
                            children: [e.name, e.absent ? ` (ausente)` : ``],
                          },
                          e.id,
                        ),
                      ),
                    ],
                  }),
                ],
              }),
              (0, $.jsx)(e, {
                disabled: !l,
                onClick: () => void g(),
                children: `Transferir contato`,
              }),
            ],
          }),
      d &&
        (0, $.jsx)(`p`, {
          role: `status`,
          className: `text-xs text-gray-600`,
          children: d,
        }),
    ],
  });
}
function ir({
  chatId: e,
  name: t,
  lead: n,
  role: r,
  client: i,
  onChanged: a,
  access: o,
}) {
  let s = !!n?.noAutomation,
    c = !s && !n?.botOff,
    l = !s && !n?.followupOff,
    u = r !== `vendedor` || o === `editar`,
    d = r !== `vendedor`,
    f = async (n, o) => {
      // 1.1.0 (item 17): ligar o bot neste contato devolve a conversa ao bot (apaga a pausa do humano).
      (n === `bot` && !o && (await E.kv.delete(`humano:${e}`).catch(() => {})),
        await V(e, t),
        await lt({
          id: e,
          ...(s && !o
            ? {
                noAutomation: !1,
                botOff: n !== `bot`,
                followupOff: n !== `followup`,
              }
            : n === `bot`
              ? { botOff: o }
              : { followupOff: o }),
        }),
        r === `vendedor`
          ? i?.request({ kind: `optout`, leadId: e, modulo: n })
          : i?.tick(),
        a());
    },
    p = (e, t, n) =>
      (0, $.jsxs)(`label`, {
        className: `flex items-center gap-2 font-medium`,
        children: [
          (0, $.jsx)(`input`, {
            type: `checkbox`,
            role: `switch`,
            "aria-label": t,
            checked: n,
            disabled: n ? !u : !d,
            onChange: () => void f(e, n),
          }),
          t,
          `: `,
          n ? `ligado` : `desligado`,
        ],
      });
  return (0, $.jsxs)(`div`, {
    className: `space-y-3 text-sm`,
    children: [
      p(`bot`, `Bot neste contato`, c),
      p(`followup`, `Follow-up neste contato`, l),
      (0, $.jsx)(`p`, {
        className: `text-xs text-gray-500`,
        children: `São independentes: desligar um não mexe no outro.`,
      }),
      s &&
        (0, $.jsx)(`p`, {
          className: `text-xs text-gray-600`,
          children: `O cliente pediu para sair (ou o contato foi desligado antes): os dois estão desligados.`,
        }),
      n?.botActive &&
        (0, $.jsx)(`p`, {
          className: `text-xs font-semibold text-primary`,
          children: `O bot está conversando com este contato agora.`,
        }),
      (!c || !l) &&
        !d &&
        (0, $.jsx)(`p`, {
          className: `text-xs text-gray-500`,
          children: `Para religar, fale com o gerente.`,
        }),
      (c || l) &&
        !u &&
        (0, $.jsx)(`p`, {
          className: `text-xs text-gray-500`,
          children: `Só quem atende este contato (ou o gerente) pode desligar.`,
        }),
    ],
  });
}
var ar = [
  { id: `lead`, label: `Lead`, icon: `user` },
  { id: `conversas`, label: `Conversas`, icon: `list` },
  { id: `rapido`, label: `Kanban rápido`, icon: `grid` },
  { id: `notas`, label: `Anotações`, icon: `note` },
  { id: `pendencias`, label: `Pendências`, icon: `check` },
  { id: `respostas`, label: `Respostas rápidas`, icon: `bolt` },
  // 1.2.0: Transferir saiu: a troca de vendedor fica no campo Vendedor da aba Lead.
  { id: `bot`, label: `Bot neste lead`, icon: `bot` },
  // 1.1.0: Sugestões do gerente saiu do mini painel; o vendedor responde no painel geral.
];
function or({
  active: e,
  onPick: t,
  badges: n = {},
  alert: r,
  onAlert: i,
  bell: a,
  onToggle: o,
}) {
  let s = r?.messages.join(` · `) ?? ``;
  return (0, $.jsxs)(`nav`, {
    role: `toolbar`,
    "aria-label": `Ações do AtendeAI`,
    "aria-orientation": `vertical`,
    className: `aa-mini-nav flex w-12 shrink-0 flex-col items-center gap-1 border-l border-gray-200 bg-surface py-2`,
    children: [
      o &&
        (0, $.jsx)(`button`, {
          type: `button`,
          "aria-label": e === null ? `Abrir o painel` : `Recolher o painel`,
          title: e === null ? `Abrir o painel` : `Recolher o painel`,
          onClick: o,
          className: `mb-1 rounded-md p-2 text-gray-600 hover:bg-white`,
          children: (0, $.jsx)(C, {
            name: e === null ? `chevronsLeft` : `chevronsRight`,
          }),
        }),
      a &&
        (0, $.jsxs)(`button`, {
          type: `button`,
          "aria-label": `Avisos (${a.unread} não lidos)`,
          title: `Avisos`,
          "aria-pressed": e === `avisos`,
          onClick: a.onClick,
          "data-glow": a.unread > 0 ? `true` : `false`,
          className: `relative mb-1 rounded-md p-2 ${e === `avisos` ? `bg-primary text-white` : `text-gray-600 hover:bg-white`} ${a.unread > 0 ? `text-amber-600 ring-2 ring-amber-300` : ``}`,
          children: [
            (0, $.jsx)(C, { name: `bell` }),
            a.unread > 0 &&
              (0, $.jsx)(`span`, {
                "aria-hidden": `true`,
                className: `absolute -right-0.5 -top-0.5 rounded-full bg-accent px-1 text-[10px] font-semibold text-ink`,
                children: a.unread,
              }),
          ],
        }),
      r &&
        (0, $.jsx)(`button`, {
          type: `button`,
          "aria-label": `Aviso: ${s}`,
          title: s,
          onClick: i,
          className: `mb-1 flex h-9 w-9 items-center justify-center rounded-md hover:bg-white`,
          children: (0, $.jsx)(`span`, {
            "aria-hidden": `true`,
            className: `block h-3.5 w-3.5 rounded-full bg-amber-500 ring-2 ring-white`,
          }),
        }),
      ar.flatMap((r) => {
        let i = n[r.id] ?? 0,
          a = e === r.id;
        let aaBotao = (0, $.jsxs)(
          `button`,
          {
            type: `button`,
            "aria-label": r.label,
            title: r.label,
            "aria-pressed": a,
            onClick: () => t(r.id),
            className: `relative rounded-md p-2 ${a ? `bg-primary text-white` : `text-gray-600 hover:bg-white`}`,
            children: [
              (0, $.jsx)(C, { name: r.icon }),
              i > 0 &&
                (0, $.jsx)(`span`, {
                  "aria-hidden": `true`,
                  className: `absolute -right-0.5 -top-0.5 rounded-full bg-accent px-1 text-[10px] font-semibold text-ink`,
                  children: i,
                }),
            ],
          },
          r.id,
        );
        // 1.1.0: divisor entre os atalhos principais e os outros menus.
        return r.id === `rapido`
          ? [
              aaBotao,
              (0, $.jsx)(
                `hr`,
                { className: `aa-mini-nav-div`, "aria-hidden": `true` },
                `aa-div-rapido`,
              ),
            ]
          : [aaBotao];
      }),
    ],
  });
}
function sr({
  role: t,
  status: n,
  palette: r,
  onPalette: i,
  botEnabled: a,
  onBot: o,
  onSettings: s,
  children: c,
  docked: l,
  onDocked: u,
}) {
  let [d, f] = (0, q.useState)(!1);
  return (0, $.jsxs)(`header`, {
    className: `bg-primary text-white`,
    children: [
      (0, $.jsxs)(`div`, {
        className: `flex items-center`,
        children: [
          (0, $.jsxs)(`button`, {
            type: `button`,
            "aria-expanded": d,
            "aria-controls": `aa-topo`,
            onClick: () => f(!d),
            className: `flex min-w-0 flex-1 items-center justify-between px-3 py-2 text-left`,
            children: [
              (0, $.jsx)(`strong`, { children: `AtendeAI` }),
              (0, $.jsx)(C, {
                name: d ? `chevronUp` : `chevronDown`,
                size: 18,
              }),
            ],
          }),
          u &&
            (0, $.jsxs)(`label`, {
              className: `flex shrink-0 items-center gap-1 pr-3 text-xs`,
              title: `O WhatsApp encolhe ao lado do painel, sem ficar por baixo dele.`,
              children: [
                (0, $.jsx)(`input`, {
                  type: `checkbox`,
                  checked: !!l,
                  onChange: (e) => u(e.target.checked),
                }),
                `Sempre visível`,
              ],
            }),
        ],
      }),
      d &&
        (0, $.jsxs)(`div`, {
          id: `aa-topo`,
          className: `space-y-2 bg-white px-3 py-2 text-xs text-ink`,
          children: [
            t === `gerente` &&
              (0, $.jsxs)(`label`, {
                className: `flex items-center gap-2 font-medium`,
                children: [
                  (0, $.jsx)(`input`, {
                    type: `checkbox`,
                    role: `switch`,
                    "aria-label": `Bot ligado`,
                    checked: a,
                    onChange: (e) => o(e.target.checked),
                  }),
                  a ? `Bot ligado` : `Bot desligado`,
                ],
              }),
            (0, $.jsxs)(`p`, {
              children: [`Licença: `, n ? n.message : `verificando…`],
            }),
            c,
            (0, $.jsxs)(`div`, {
              className: `flex flex-wrap gap-2`,
              children: [
                (0, $.jsx)(`div`, {
                  role: `group`,
                  "aria-label": `Cores`,
                  className: `flex items-center gap-1`,
                  children: aaPaletas.map((aaId) =>
                    (0, $.jsx)(
                      `button`,
                      {
                        type: `button`,
                        title: `Cores: ${v[aaId]}`,
                        "aria-label": `Cores: ${v[aaId]}`,
                        "aria-pressed": aaId === r,
                        onClick: () => i(aaId),
                        className: `aa-swatch`,
                        style: { background: aaTemas[aaId].primary },
                      },
                      aaId,
                    ),
                  ),
                }),
                (0, $.jsx)(e, {
                  onClick: s,
                  title: `Configurações`,
                  "aria-label": `Configurações`,
                  className: `aa-icon-btn`,
                  children: (0, $.jsx)(C, { name: `gear`, size: 16 }),
                }),
              ],
            }),
          ],
        }),
    ],
  });
}
var cr = (e) =>
  new Date(e).toLocaleString(`pt-BR`, {
    day: `2-digit`,
    month: `2-digit`,
    hour: `2-digit`,
    minute: `2-digit`,
  });
function lr({ items: e, onOpenLead: t, onRead: n, onSnooze: r }) {
  let [i, a] = (0, q.useState)(`todos`),
    [o, s] = (0, q.useState)(`todas`),
    c = e.filter(
      (e) =>
        (i === `todos` || e.kind === i) &&
        (o === `todas` || (o === `lidas`) === e.read),
    ),
    l = `rounded-md border border-gray-300 p-1 text-xs`;
  return (0, $.jsxs)(`section`, {
    "aria-label": `Avisos`,
    className: `space-y-2 p-3`,
    children: [
      (0, $.jsxs)(`div`, {
        className: `flex flex-wrap gap-2 text-xs`,
        children: [
          (0, $.jsxs)(`label`, {
            className: `flex items-center gap-1`,
            children: [
              `Tipo`,
              (0, $.jsxs)(`select`, {
                className: l,
                value: i,
                onChange: (e) => a(e.target.value),
                children: [
                  (0, $.jsx)(`option`, { value: `todos`, children: `Todos` }),
                  Object.keys(Pt).map((e) =>
                    (0, $.jsx)(`option`, { value: e, children: Pt[e] }, e),
                  ),
                ],
              }),
            ],
          }),
          (0, $.jsxs)(`label`, {
            className: `flex items-center gap-1`,
            children: [
              `Situação`,
              (0, $.jsxs)(`select`, {
                className: l,
                value: o,
                onChange: (e) => s(e.target.value),
                children: [
                  (0, $.jsx)(`option`, { value: `todas`, children: `Todas` }),
                  (0, $.jsx)(`option`, {
                    value: `nao_lidas`,
                    children: `Não lidas`,
                  }),
                  (0, $.jsx)(`option`, { value: `lidas`, children: `Lidas` }),
                ],
              }),
            ],
          }),
        ],
      }),
      c.length === 0
        ? (0, $.jsx)(`p`, {
            className: `text-sm text-gray-500`,
            children: `Nenhum aviso.`,
          })
        : (0, $.jsx)(`ul`, {
            className: `space-y-1`,
            children: c.map((e) =>
              (0, $.jsxs)(
                `li`,
                {
                  className: `rounded-md border p-2 text-sm ${e.read ? `border-gray-200 text-gray-600` : `border-amber-300 bg-amber-50`}`,
                  children: [
                    (0, $.jsxs)(`button`, {
                      type: `button`,
                      className: `block w-full text-left`,
                      onClick: () => {
                        (e.leadId && t(e.leadId), n(e.key));
                      },
                      children: [
                        (0, $.jsxs)(`span`, {
                          className: `block text-xs font-semibold`,
                          children: [Pt[e.kind], ` · `, cr(e.at)],
                        }),
                        (0, $.jsx)(`span`, {
                          className: `block`,
                          children: e.text,
                        }),
                      ],
                    }),
                    e.kind === `pendencia_vencida` &&
                      (0, $.jsx)(`button`, {
                        type: `button`,
                        className: `mt-1 text-xs text-primary underline`,
                        onClick: () => r(e.key),
                        children: `Lembrar em 30 min`,
                      }),
                  ],
                },
                e.key,
              ),
            ),
          }),
    ],
  });
}
var ur = (e) =>
  new Date(e).toLocaleString(`pt-BR`, {
    day: `2-digit`,
    month: `2-digit`,
    hour: `2-digit`,
    minute: `2-digit`,
  });
function dr({
  tasks: t,
  now: n,
  canCreate: r,
  notice: i,
  people: a,
  defaultAssignee: o,
  pending: s = [],
  onTake: c,
  onCreate: l,
  onResolve: u,
  hideList: aaOcultar = !1,
}) {
  let [d, f] = (0, q.useState)(``),
    [p, m] = (0, q.useState)(``),
    [h, _] = (0, q.useState)(null),
    [v, y] = (0, q.useState)(!1),
    [b, x] = (0, q.useState)(null),
    S = t.filter((e) => e.state === `aberta`),
    C = s.filter((e) => !t.some((t) => t.id === e.id)),
    w = d.trim(),
    T =
      p && Number.isFinite(new Date(p).getTime())
        ? new Date(p).toISOString()
        : null,
    E = [h, o].find((e) => a?.some((t) => t.id === e)) ?? ``,
    D = w.length >= 1 && w.length <= 200 && !!T && (!a || !!E),
    O = async (e) => {
      (y(!0), x(null));
      try {
        await e();
      } catch (e) {
        x(`Não foi possível: ${e?.message || `tente de novo.`}`);
      } finally {
        y(!1);
      }
    };
  return (0, $.jsxs)(`section`, {
    "aria-label": `Pendências`,
    className: `space-y-3 p-3`,
    children: [
      r &&
        (0, $.jsxs)(`form`, {
          className: `space-y-2`,
          onSubmit: (e) => {
            (e.preventDefault(),
              D &&
                T &&
                O(async () => {
                  (await (a ? l(w, T, E) : l(w, T)), f(``), m(``), _(null));
                }));
          },
          children: [
            (0, $.jsxs)(`label`, {
              className: `block text-xs font-medium`,
              children: [
                `Texto da pendência`,
                (0, $.jsx)(`input`, {
                  className: `mt-1 w-full rounded-md border border-gray-300 p-1 text-sm`,
                  value: d,
                  maxLength: 201,
                  onChange: (e) => f(e.target.value),
                }),
              ],
            }),
            (0, $.jsxs)(`label`, {
              className: `block text-xs font-medium`,
              children: [
                `Prazo`,
                (0, $.jsx)(`input`, {
                  type: `datetime-local`,
                  className: `mt-1 w-full rounded-md border border-gray-300 p-1 text-sm`,
                  value: p,
                  onChange: (e) => m(e.target.value),
                }),
              ],
            }),
            a &&
              (0, $.jsxs)(`label`, {
                className: `block text-xs font-medium`,
                children: [
                  `Para quem`,
                  (0, $.jsxs)(`select`, {
                    "aria-label": `Para quem`,
                    className: `mt-1 w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm`,
                    value: E,
                    onChange: (e) => _(e.target.value),
                    children: [
                      (0, $.jsx)(`option`, {
                        value: ``,
                        children: `Escolha o vendedor`,
                      }),
                      a.map((e) =>
                        (0, $.jsx)(
                          `option`,
                          { value: e.id, children: e.name },
                          e.id,
                        ),
                      ),
                    ],
                  }),
                ],
              }),
            (0, $.jsx)(e, {
              type: `submit`,
              disabled: !D || v,
              children: `Criar pendência`,
            }),
          ],
        }),
      !r &&
        i &&
        (0, $.jsx)(`p`, { className: `text-sm text-gray-600`, children: i }),
      !r &&
        c &&
        (0, $.jsx)(e, {
          disabled: v,
          onClick: () => void O(c),
          children: `Pegar este contato`,
        }),
      b &&
        (0, $.jsx)(`p`, {
          role: `alert`,
          className: `text-xs text-red-700`,
          children: b,
        }),
      !aaOcultar &&
        C.length > 0 &&
        (0, $.jsx)(`ul`, {
          className: `space-y-1`,
          children: C.map((e) =>
            (0, $.jsxs)(
              `li`,
              {
                className: `rounded-md border border-dashed border-gray-300 p-2 text-sm`,
                children: [
                  (0, $.jsx)(`span`, { className: `block`, children: e.text }),
                  (0, $.jsxs)(`span`, {
                    className: `block text-xs text-gray-600`,
                    children: [
                      `Prazo: `,
                      ur(e.dueAt),
                      (0, $.jsx)(`strong`, {
                        className: `ml-2 text-amber-700`,
                        children: `Aguardando o gerente`,
                      }),
                    ],
                  }),
                ],
              },
              e.id,
            ),
          ),
        }),
      aaOcultar
        ? null
        : S.length === 0
        ? C.length === 0 &&
          (0, $.jsx)(`p`, {
            className: `text-sm text-gray-500`,
            children: `Nenhuma pendência aberta neste contato.`,
          })
        : (0, $.jsx)(`ul`, {
            className: `space-y-1`,
            children: S.map((t) => {
              let r = g(t, n);
              return (0, $.jsxs)(
                `li`,
                {
                  className: `rounded-md border border-gray-200 p-2 text-sm ${r ? Ke : ``}`,
                  children: [
                    (0, $.jsx)(`span`, {
                      className: `block`,
                      children: t.text,
                    }),
                    (0, $.jsxs)(`span`, {
                      className: `block text-xs ${r ? `text-red-700` : `text-gray-600`}`,
                      children: [`Prazo: `, ur(t.dueAt)],
                    }),
                    r && (0, $.jsx)(Re, {}),
                    t.rejectReason &&
                      (0, $.jsxs)(`span`, {
                        className: `block text-xs text-red-700`,
                        children: [`Reprovada: `, t.rejectReason],
                      }),
                    (0, $.jsx)(e, {
                      variant: `ghost`,
                      className: `mt-1`,
                      disabled: v,
                      "aria-label": `Resolver ${t.text}`,
                      onClick: () => void O(() => u(t.id)),
                      children: `Resolver`,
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
// 1.2.0: aba Pendências do mini painel: lista todas as pendências da pessoa (gerente vê todas),
// em cards pequenos; clicar expande, abre a conversa e mostra as ações.
var aaLocalDT = (e) => {
  let t = new Date(e);
  if (!Number.isFinite(t.getTime())) return ``;
  let n = (e) => String(e).padStart(2, `0`);
  return `${t.getFullYear()}-${n(t.getMonth() + 1)}-${n(t.getDate())}T${n(t.getHours())}:${n(t.getMinutes())}`;
};
function aaSituacao(e, t) {
  return e.state === `resolvida`
    ? { k: `aguardando`, label: `aguardando aprovação`, cls: `aa-tag-info` }
    : g(e, t)
      ? { k: `atrasada`, label: `atrasada`, cls: `aa-tag-danger` }
      : e.rejectReason
        ? { k: `recusada`, label: `recusada`, cls: `aa-tag-warn` }
        : { k: `prazo`, label: ur(e.dueAt), cls: `aa-tag-neutral` };
}
function aaPendMini({
  items: t,
  now: n,
  isManager: r,
  onOpen: i,
  onResolve: a,
  onEdit: o,
  onApprove: s,
  onReject: c,
  children: l,
}) {
  let [u, d] = (0, q.useState)(null),
    [f, p] = (0, q.useState)(null),
    [m, h] = (0, q.useState)(``),
    [_, v] = (0, q.useState)(``),
    [y, b] = (0, q.useState)(``),
    [x, S] = (0, q.useState)(!1),
    [C2, w2] = (0, q.useState)(null),
    T = { atrasada: 0, recusada: 1, aguardando: 2, prazo: 3 },
    E = [...t].sort(
      (e, t) =>
        T[aaSituacao(e.t, n).k] - T[aaSituacao(t.t, n).k] ||
        Date.parse(e.t.dueAt) - Date.parse(t.t.dueAt),
    ),
    D = async (e) => {
      (S(!0), w2(null));
      try {
        (await e(), p(null), b(``));
      } catch (e) {
        w2(`Não foi possível: ${e?.message || `tente de novo.`}`);
      } finally {
        S(!1);
      }
    };
  return (0, $.jsxs)(`section`, {
    "aria-label": `Pendências`,
    className: `space-y-2 p-3`,
    children: [
      C2 &&
        (0, $.jsx)(`p`, { role: `alert`, className: `text-xs text-red-700`, children: C2 }),
      E.length === 0 &&
        (0, $.jsx)(`p`, {
          className: `text-sm text-gray-500`,
          children: `Nenhuma pendência aberta.`,
        }),
      E.map(({ t: e, leadName: t, color: l2, ownerName: g2 }) => {
        let m2 = aaSituacao(e, n),
          h2 = u === e.id,
          _2 = f === e.id,
          v2 = e.state === `aberta`;
        return (0, $.jsxs)(
          `div`,
          {
            className: `aa-pcard ${h2 ? `aa-pcard-open` : ``}`,
            children: [
              (0, $.jsxs)(`button`, {
                type: `button`,
                className: `aa-pcard-head`,
                "aria-expanded": h2,
                onClick: () => {
                  (d(h2 ? null : e.id), p(null), h2 || i(e.leadId));
                },
                children: [
                  (0, $.jsxs)(`span`, {
                    className: `aa-pcard-row`,
                    children: [
                      (0, $.jsx)(`span`, {
                        className: `aa-dot`,
                        style: { background: l2 || `#9ca3af` },
                      }),
                      (0, $.jsx)(`span`, { className: `aa-pcard-name`, children: t }),
                      (0, $.jsx)(`span`, { className: `aa-tag ${m2.cls}`, children: m2.label }),
                      (0, $.jsx)(C, { name: h2 ? `chevronUp` : `chevronDown`, size: 14 }),
                    ],
                  }),
                  !h2 &&
                    (0, $.jsx)(`span`, { className: `aa-pcard-text`, children: e.text }),
                ],
              }),
              h2 &&
                (0, $.jsxs)(`div`, {
                  className: `aa-pcard-body`,
                  children: [
                    _2
                      ? (0, $.jsxs)(`div`, {
                          className: `space-y-1`,
                          children: [
                            (0, $.jsx)(`input`, {
                              "aria-label": `Texto da pendência`,
                              className: `w-full rounded-md border border-gray-300 p-1 text-sm`,
                              maxLength: 200,
                              value: m,
                              onChange: (e) => h(e.target.value),
                            }),
                            (0, $.jsx)(`input`, {
                              type: `datetime-local`,
                              "aria-label": `Prazo`,
                              className: `w-full rounded-md border border-gray-300 p-1 text-sm`,
                              value: _,
                              onChange: (e) => v(e.target.value),
                            }),
                            (0, $.jsxs)(`div`, {
                              className: `aa-pcard-actions`,
                              children: [
                                (0, $.jsx)(`button`, {
                                  type: `button`,
                                  className: `aa-pbtn`,
                                  disabled: x || !m.trim() || !_,
                                  "aria-label": `Salvar`,
                                  title: `Salvar`,
                                  onClick: () =>
                                    void D(() => o(e.id, m.trim(), new Date(_).toISOString())),
                                  children: (0, $.jsx)(C, { name: `check`, size: 16 }),
                                }),
                                (0, $.jsx)(`button`, {
                                  type: `button`,
                                  className: `aa-pbtn`,
                                  "aria-label": `Cancelar`,
                                  title: `Cancelar`,
                                  onClick: () => p(null),
                                  children: (0, $.jsx)(C, { name: `x`, size: 16 }),
                                }),
                              ],
                            }),
                          ],
                        })
                      : (0, $.jsxs)(`div`, {
                          children: [
                            (0, $.jsx)(`p`, { className: `text-sm`, children: e.text }),
                            (0, $.jsxs)(`p`, {
                              className: `text-xs text-gray-600`,
                              children: [
                                `Prazo: `,
                                ur(e.dueAt),
                                g2 ? ` · ${g2}` : ``,
                                e.editedAt ? ` · editada` : ``,
                              ],
                            }),
                            e.rejectReason &&
                              v2 &&
                              (0, $.jsxs)(`p`, {
                                className: `text-xs text-red-700`,
                                children: [`Recusada: `, e.rejectReason],
                              }),
                          ],
                        }),
                    !_2 &&
                      (0, $.jsxs)(`div`, {
                        className: `aa-pcard-actions`,
                        children: [
                          (0, $.jsxs)(`button`, {
                            type: `button`,
                            className: `aa-pbtn aa-pbtn-wide`,
                            onClick: () => i(e.leadId),
                            children: [(0, $.jsx)(C, { name: `externalLink`, size: 14 }), ` Abrir conversa`],
                          }),
                          v2 &&
                            (0, $.jsx)(`button`, {
                              type: `button`,
                              className: `aa-pbtn`,
                              disabled: x,
                              "aria-label": `Resolver`,
                              title: `Resolver`,
                              onClick: () => void D(() => a(e.id)),
                              children: (0, $.jsx)(C, { name: `check`, size: 16 }),
                            }),
                          v2 &&
                            (0, $.jsx)(`button`, {
                              type: `button`,
                              className: `aa-pbtn`,
                              "aria-label": `Editar`,
                              title: `Editar`,
                              onClick: () => {
                                (h(e.text), v(aaLocalDT(e.dueAt)), p(e.id));
                              },
                              children: (0, $.jsx)(C, { name: `pencil`, size: 16 }),
                            }),
                          r &&
                            e.state === `resolvida` &&
                            (0, $.jsx)(`button`, {
                              type: `button`,
                              className: `aa-pbtn`,
                              disabled: x,
                              "aria-label": `Aprovar`,
                              title: `Aprovar`,
                              onClick: () => void D(() => s(e.id)),
                              children: (0, $.jsx)(C, { name: `check`, size: 16 }),
                            }),
                        ],
                      }),
                    r &&
                      e.state === `resolvida` &&
                      (0, $.jsxs)(`div`, {
                        className: `aa-pcard-actions`,
                        children: [
                          (0, $.jsx)(`input`, {
                            className: `min-w-0 flex-1 rounded-md border border-gray-300 p-1 text-sm`,
                            placeholder: `Motivo para recusar`,
                            "aria-label": `Motivo para recusar`,
                            value: y,
                            onChange: (e) => b(e.target.value),
                          }),
                          (0, $.jsx)(`button`, {
                            type: `button`,
                            className: `aa-pbtn`,
                            disabled: x || !y.trim(),
                            "aria-label": `Recusar`,
                            title: `Recusar`,
                            onClick: () => void D(() => c(e.id, y.trim())),
                            children: (0, $.jsx)(C, { name: `x`, size: 16 }),
                          }),
                        ],
                      }),
                  ],
                }),
            ],
          },
          e.id,
        );
      }),
      l,
    ],
  });
}
var fr = 6e4,
  pr = 3e3,
  mr = 3e4;
async function hr(e = async () => null) {
  return tt({ folder: e });
}
function gr(e, t) {
  let n = null;
  return async () => {
    if (n && Date.now() - n.at <= t) return n.value;
    let r = await e();
    return ((n = r.blocked ? null : { at: Date.now(), value: r }), r);
  };
}
var _r = `Este computador ainda não foi cadastrado pelo gerente.`,
  vr = `Este contato ainda não tem dono.`,
  yr = `${vr} Peça ao gerente para entregar este contato a você.`,
  br = `Pendências funcionam com a pasta da equipe.`;
function xr(e) {
  let t =
    e.pendingLocal > 0
      ? ` (${e.pendingLocal} pendente${e.pendingLocal > 1 ? `s` : ``})`
      : ``;
  return {
    ok: `Pasta de trabalho conectada.`,
    sem_pasta: `Sem pasta de trabalho: tudo fica só neste computador.`,
    offline: `Pasta de trabalho fora do alcance. As alterações ficam guardadas aqui e são enviadas quando ela voltar${t}.`,
    sem_permissao: `O navegador precisa de nova permissão para a pasta de trabalho${t}.`,
  }[e.folder];
}
var Sr = `Gerente offline — bot pausado. Contatos novos aparecem como “sem responsável”.`,
  Cr = `Você está ausente: não recebe contatos novos.`;
function wr(e) {
  let t = [];
  e.license?.alert && t.push(e.license.message);
  let n = e.sync?.status;
  return (
    n &&
      (n.folder === `offline` || n.folder === `sem_permissao`) &&
      t.push(xr(n)),
    n &&
      e.role === `vendedor` &&
      n.folder === `ok` &&
      !n.managerOnline &&
      t.push(Sr),
    n &&
      e.role === `gerente` &&
      n.aaEspera > 0 &&
      t.push(
        n.aaEspera === 1
          ? `Um computador pediu para entrar na equipe. Libere em Configurações → Vendedores.`
          : `${n.aaEspera} computadores pediram para entrar na equipe. Libere em Configurações → Vendedores.`,
      ),
    e.sync?.result && !e.sync.result.ok && t.push(e.sync.result.message),
    e.absent && t.push(Cr),
    t.length ? { messages: t } : null
  );
}
function Tr({ role: t, status: n, result: r, onReconnect: i, onDismiss: a }) {
  if (!n) return null;
  let o = xr(n);
  return (0, $.jsxs)(`div`, {
    role: `status`,
    className: `space-y-1 border-b border-gray-200 px-3 py-1 text-xs text-gray-600`,
    children: [
      (0, $.jsxs)(`div`, {
        className: `flex items-center gap-2`,
        children: [
          (0, $.jsx)(`span`, { className: `flex-1`, children: o }),
          n.folder === `sem_permissao` &&
            (0, $.jsx)(e, {
              variant: `ghost`,
              onClick: i,
              children: `Reconectar pasta`,
            }),
        ],
      }),
      t === `vendedor` &&
        n.folder === `ok` &&
        !n.managerOnline &&
        (0, $.jsx)(`p`, {
          className: `font-semibold text-amber-700`,
          children: Sr,
        }),
      r &&
        !r.ok &&
        (0, $.jsxs)(`p`, {
          className: `flex items-center gap-2 text-red-700`,
          children: [
            (0, $.jsx)(`span`, { className: `flex-1`, children: r.message }),
            (0, $.jsx)(e, { variant: `ghost`, onClick: a, children: `Fechar` }),
          ],
        }),
    ],
  });
}
var Er = {
    ok: !1,
    reason: `aguardando_aprovacao`,
    message: `Conectando ao grupo… aguarde alguns segundos.`,
  },
  Dr = {
    aguardando_aprovacao: `Aguardando liberação`,
    grupo_cheio: `Grupo completo`,
    numero_diferente: `Número diferente do da empresa`,
    sem_whatsapp: `Entre no WhatsApp Web`,
    removido: `Computador removido`,
    gerente_ativo: `Outro gerente ativo`,
    desativado: `Vendedor desativado`,
  };
function Or({
  access: t,
  canSwap: n,
  onConfirm: r,
  onCancel: i,
  onRejoin: a,
  rejoin: o,
  onCode: s,
}) {
  let c = n && t.reason === `numero_diferente`,
    l = t.reason === `removido`;
  return (0, $.jsxs)(`div`, {
    role: `alert`,
    className: `flex h-full flex-col items-center justify-center gap-3 p-6 text-center`,
    children: [
      (0, $.jsx)(`h1`, {
        className: `text-lg font-semibold`,
        children: c ? `Trocar o número da empresa?` : Dr[t.reason],
      }),
      (0, $.jsx)(`p`, {
        className: `text-sm text-gray-600`,
        children: t.message,
      }),
      l &&
        o === `pedido` &&
        (0, $.jsx)(e, { onClick: a, children: `Pedir para entrar de novo` }),
      l &&
        o === `codigo` &&
        (0, $.jsxs)($.Fragment, {
          children: [
            (0, $.jsx)(`p`, {
              className: `text-sm text-gray-600`,
              children: `Peça ao gerente o seu código de acesso e digite na página de licença.`,
            }),
            (0, $.jsx)(e, { onClick: s, children: `Entrar com código` }),
          ],
        }),
      c &&
        (0, $.jsxs)(`div`, {
          className: `flex gap-2`,
          children: [
            (0, $.jsx)(e, { onClick: r, children: `Confirmar` }),
            (0, $.jsx)(e, {
              variant: `ghost`,
              onClick: i,
              children: `Cancelar`,
            }),
          ],
        }),
    ],
  });
}
var kr = () => {
  try {
    return chrome.runtime.getManifest().version;
  } catch {
    return `1.1.0`;
  }
};
function Ar({ sync: t }) {
  let n = $n(),
    r = (0, q.useSyncExternalStore)(t.subscribe, t.get),
    i = (0, q.useRef)(r);
  i.current = r;
  let { role: o } = t,
    s = (0, q.useMemo)(() => r.state?.sellers ?? [], [r.state]),
    c = (0, q.useMemo)(() => f(r.state), [r.state]),
    l = (0, q.useMemo)(() => r.state?.origins ?? a(), [r.state]),
    u =
      s.find((e) => e.id === t.sellerId) ??
      s.find((e) => e.pcId === t.pcId) ??
      null,
    [d, p] = (0, q.useState)(`lead`),
    m = (0, q.useRef)(!1),
    h = (0, q.useRef)(`lead`);
  d && (h.current = d);
  let [_, v] = (0, q.useState)(!1),
    y = (0, q.useRef)(!1),
    [b, S] = (0, q.useState)(!1),
    [C, T] = (0, q.useState)([]),
    [D, O] = (0, q.useState)(!1),
    k = (0, q.useRef)(!1),
    [te, j] = (0, q.useState)(!1),
    [re, F] = (0, q.useState)(0),
    [ie, L] = (0, q.useState)(`brisa`),
    [R, se] = (0, q.useState)(null),
    [ce, le] = (0, q.useState)([]),
    [ue, de] = (0, q.useState)([]),
    [fe, pe] = (0, q.useState)([]),
    [z, he] = (0, q.useState)(null),
    [B, ge] = (0, q.useState)(null),
    [_e, ve] = (0, q.useState)(null),
    [ye, be] = (0, q.useState)(!1),
    [xe, Se] = (0, q.useState)(null),
    [Ce, Te] = (0, q.useState)(``),
    [Ee, Oe] = (0, q.useState)(``),
    [ke, Ae] = (0, q.useState)([]),
    [Me, Pe] = (0, q.useState)(0),
    Fe = (0, q.useSyncExternalStore)(Nn, Mn),
    H = r.status ? (r.status.access ?? { ok: !0 }) : t.client ? Er : { ok: !0 },
    Ie = H.ok ? `` : H.message;
  (0, q.useEffect)(() => {
    be(!1);
  }, [Ie]);
  let Le = (0, q.useRef)(H);
  Le.current = H;
  let Re = (0, q.useRef)(u);
  Re.current = u;
  let Be = (0, q.useRef)(new Map()),
    He = (0, q.useRef)(!1),
    Ue = (0, q.useRef)(!1),
    We = (0, q.useRef)(null);
  We.current = R;
  let U = (0, q.useCallback)(() => {
      Ne().then(de);
    }, []),
    Ge = (0, q.useCallback)(() => {
      we().then(pe);
    }, []);
  ((0, q.useEffect)(() => {
    (I().then((e) => {
      (L(e.palette), ae(e.palette), Se(e.ai.provider), j(e.botEnabled));
    }),
      _t().then((e) => {
        e === !1 && !m.current && p(null);
      }),
      xt()
        .then((e) => {
          (y.current || v(e.panelDocked),
            k.current || (S(e.quickPinned), T(e.quickHidden)));
        })
        .catch((e) =>
          P.error(`Falha ao ler as preferências do painel`, {
            error: String(e),
          }),
        ),
      U(),
      Ge());
  }, [U, Ge]),
    (0, q.useEffect)(() => {
      // 1.2.0: resposta rápida aceita (Ideias) ou editada no painel geral aparece aqui sem F5.
      let e = (e) => {
          e?.t === `aa:respostas` && Ge();
        },
        t = () => {
          document.visibilityState === `visible` && Ge();
        };
      try {
        chrome.runtime.onMessage.addListener(e);
      } catch {}
      return (
        document.addEventListener(`visibilitychange`, t),
        () => {
          try {
            chrome.runtime.onMessage.removeListener(e);
          } catch {}
          document.removeEventListener(`visibilitychange`, t);
        }
      );
    }, [Ge]),
    (0, q.useEffect)(() => {
      r.state && U();
    }, [r.state, U]),
    (0, q.useEffect)(() => {
      let e = () => {
        hr(t.folder)
          .then(se)
          .catch((e) =>
            P.error(`Falha ao verificar a licença`, { error: String(e) }),
          );
      };
      e();
      let n = setInterval(e, 3e5);
      return (
        window.addEventListener(`focus`, e),
        () => {
          (clearInterval(n), window.removeEventListener(`focus`, e));
        }
      );
    }, []));
  let Ke = (0, q.useRef)(!1);
  ((Ke.current = R?.blocked === !0),
    (0, q.useEffect)(() => {
      Ke.current &&
        hr(t.folder)
          .then(se)
          .catch((e) =>
            P.error(`Falha ao verificar a licença`, { error: String(e) }),
          );
    }, [r.state]),
    (0, q.useEffect)(() => {
      let e,
        r = (e) => {
          let n = i.current.status;
          if (
            o !== `vendedor` ||
            !Le.current.ok ||
            !t.client ||
            n?.folder !== `ok`
          )
            return;
          let r = nn(e, { managerOnline: n.managerOnline, now: new Date() });
          r &&
            t.client
              .request(r)
              .catch((e) =>
                P.error(`Falha ao registrar o tempo de atendimento`, {
                  error: String(e),
                }),
              );
        },
        a = n.onEvent((a) => {
          if (
            ((a.t === `wa:ready` || a.t === `wa:me` || a.t === `wa:chats`) &&
              (Ue.current = !0),
            a.t === `wa:me`)
          )
            t.client?.setWaNumber(a.number);
          else if (a.t === `wa:chats`)
            ((Be.current = new Map(a.chats.map((e) => [e.chatId, e]))),
              (He.current = !0),
              le(a.chats));
          else if (a.t === `wa:ready`) n.send({ t: `wa:listChats` });
          else if (a.t === `wa:message`) {
            let s = i.current.status,
              c = a.msg;
            if (
              (o === `vendedor` &&
                s?.folder === `ok` &&
                !s.managerOnline &&
                !c.fromMe &&
                A(c.chatId) &&
                Ye(c.chatId, c.senderName).then(U),
              o === `vendedor` && Le.current.ok && t.client)
            ) {
              let e = t.client;
              Yn(c, {
                db: E,
                now: () => new Date(),
                request: (t) => e.request(t),
                rules: () => De(),
              }).catch((e) =>
                P.error(`Falha ao registrar resposta do follow-up`, {
                  error: String(e),
                }),
              );
            }
            (r(a),
              clearTimeout(e),
              (e = setTimeout(() => void n.send({ t: `wa:listChats` }), 1500)));
          } else a.t === `wa:outgoing` && r(a);
        });
      return (
        n.send({ t: `wa:listChats` }),
        () => {
          (a(), clearTimeout(e));
        }
      );
    }, [n, o, t.client, U]));
  let qe = H.ok && !!o,
    Xe = u?.id ?? t.sellerId,
    Ze = (0, q.useCallback)(async (e) => {
      let t = await zt();
      (Ae(t.filter((t) => e.has(t.key))),
        Pe(await Ut(E.alerts, new Date(), e)));
    }, []),
    Qe = (0, q.useRef)(r.state);
  Qe.current = r.state;
  let W = (0, q.useCallback)(async () => {
    let e = Qe.current;
    if (!e || !o) return;
    let t = new Date(),
      n = It(e, { role: o, sellerId: Xe }, t),
      r = await Rt(n),
      i = new Set(n.map((e) => e.key)),
      a = (await Wt(E.alerts, t)).filter((e) => i.has(e.key));
    (await Lt([...r, ...a], { send: (e) => M(e) }).catch((e) =>
      P.error(`Falha ao notificar`, { error: String(e) }),
    ),
      await Ze(i));
  }, [o, Xe, Ze]);
  ((0, q.useEffect)(() => {
    if (!qe) return;
    W().catch((e) =>
      P.error(`Falha na central de avisos`, { error: String(e) }),
    );
    let e = setInterval(() => {
      W().catch((e) =>
        P.error(`Falha na central de avisos`, { error: String(e) }),
      );
    }, mr);
    return () => clearInterval(e);
  }, [qe, W, r.state]),
    (0, q.useEffect)(
      () =>
        o === `gerente`
          ? Bn(n, () => !We.current || We.current.blocked || !Le.current.ok, {
              distribute: (e, n, r) => {
                let a = i.current.status;
                return t.client && a?.folder !== `sem_pasta`
                  ? t.client.distribute(e, n, r)
                  : zn(e, n, r);
              },
              sla: (e) =>
                t.client ? t.client.request(e) : Promise.resolve(``),
              allBusy: t.client
                ? {
                    state: () => i.current.state ?? null,
                    mark: (e, n) =>
                      t.client.applyOp({
                        t: `markBusySent`,
                        leadId: e,
                        openedAt: n,
                      }),
                  }
                : void 0,
            })
          : void 0,
      [n, o, t],
    ),
    (0, q.useEffect)(() => {
      if (!o) return;
      let e = Jn({
          bridge: n,
          db: E,
          getCampaigns: () => ht(),
          cap: async () => i.current.state?.followupMaxPerHour,
          funnel: async () => i.current.state ?? (await Ve()),
          me: () => ({ sellerId: Re.current?.id ?? t.sellerId, role: o }),
          now: () => new Date(),
          random: Math.random,
          delay: (e) => new Promise((t) => setTimeout(t, e)),
          request: (e) =>
            t.client ? t.client.request(e) : Promise.resolve(``),
          changed: () => {
            t.client?.tick();
          },
          chat: (e) => Be.current.get(e),
        }),
        r = setInterval(() => {
          let t = We.current;
          t &&
            !t.blocked &&
            Le.current.ok &&
            Ue.current &&
            He.current &&
            e.tick();
        }, fr);
      return () => clearInterval(r);
    }, [n, o, t]),
    (0, q.useEffect)(() => {
      let e = !0,
        t = async () => {
          let t = await n.send({ t: `wa:activeChat` });
          e && t.ok && he(t.chatId ?? null);
        };
      t();
      let r = setInterval(() => void t(), 2e3);
      return () => {
        ((e = !1), clearInterval(r));
      };
    }, [n]));
  let et = (0, q.useCallback)(async () => {
    let e = ce.find((e) => e.chatId === z)?.name ?? ``;
    ge(await Gt(z, e));
  }, [z, ce]);
  (0, q.useEffect)(() => {
    et();
  }, [et]);
  let tt = (0, q.useMemo)(() => {
      let e = t.client;
      if (o !== `vendedor`) {
        let t = async (t) => {
            (await t, e?.tick());
          },
          n = async (t) => {
            let n = await e?.applyOp(t);
            if (n && !n.ok) throw Error(n.error || `alteração não salva.`);
          };
        return {
          applyKit: (e, t) => n({ t: `applyKit`, leadId: e, kitId: t }),
          removeKit: (e, t) => n({ t: `removeLeadKit`, leadId: e, kitId: t }),
          ...(e
            ? {
                conclude: (e) => n({ t: `approveConclusion`, leadId: e }),
                approveConclusion: (e) =>
                  n({ t: `approveConclusion`, leadId: e, onlyAwaiting: !0 }),
                returnConclusion: (e, t) =>
                  n({ t: `returnConclusion`, leadId: e, reason: t }),
              }
            : {}),
          setKitItem: (e, t, r, i) =>
            n({ t: `setKitItem`, leadId: e, kitId: t, itemId: r, done: i }),
          setStage: async (t, n) => {
            (await rt(t, n), await me(t), e?.tick());
          },
          setValue: (e, n) => t(ze(e, n)),
          setOrigin: (e, n) => t(Je(e, n)),
        };
      }
      let n = (t) => {
        e?.request(t);
      };
      return {
        applyKit: async (e, t) => {
          (await je(e, t),
            n({ kind: `kit`, leadId: e, kit: { op: `aplicar`, kitId: t } }));
        },
        setKitItem: async (e, t, r, i) => {
          (await ct(e, t, r, i),
            n({
              kind: `kit`,
              leadId: e,
              kit: { op: `marcar`, kitId: t, itemId: r, done: i },
            }));
        },
        setStage: async (e, t) => {
          (await rt(e, t), n({ kind: `etapa`, leadId: e, stage: t }));
        },
        ...(e
          ? {
              conclude: async (e) => {
                let r = Re.current?.id ?? t.sellerId;
                if (!r) throw Error(_r);
                (await oe(e, r), n({ kind: `concluir`, leadId: e }));
              },
            }
          : {}),
        setValue: async (e, t) => {
          (await ze(e, t), n({ kind: `valor`, leadId: e, value: t }));
        },
        setOrigin: async (e, t) => {
          (await Je(e, t), n({ kind: `origem`, leadId: e, origin: t }));
        },
      };
    }, [o, t]),
    [nt, it] = (0, q.useState)(0);
  (0, q.useEffect)(() => {
    let e = setInterval(() => it((e) => e + 1), 3e4);
    return () => clearInterval(e);
  }, []);
  let at = (0, q.useMemo)(() => new Date(), [nt, r.state]),
    ot = (0, q.useMemo)(() => new Map(ue.map((e) => [e.id, e])), [ue]),
    st = (e) => $e(ot.get(e), o, u) !== null,
    G = (0, q.useMemo)(
      () => ue.filter((e) => $e(e, o, u) !== null),
      [ue, o, u],
    ),
    ut = async (e, n) => {
      if (!u || !t.client) {
        ve(_r);
        return;
      }
      ve(null);
      let { state: r, status: a } = i.current,
        o = !a?.managerOnline || !r || !Object.hasOwn(r.leads, e);
      (await V(e, n),
        await lt({ id: e, ownerId: u.id, provisional: o }),
        t.client.request({ kind: o ? `provisorio` : `pegar`, leadId: e }),
        et(),
        U());
    },
    dt =
      _e ??
      (o === `vendedor` && !u
        ? `Este computador ainda não foi cadastrado pelo gerente.`
        : null);
  (0, q.useEffect)(() => {
    ve(null);
  }, [z]);
  let [ft, pt] = (0, q.useState)([]),
    mt = (0, q.useCallback)(async () => {
      let e = (await E.outbox.toArray()).sort(
        (e, t) => Number(e.order) - Number(t.order),
      );
      pt(
        e.flatMap((e) => {
          let t = e.req;
          if (t?.kind !== `pendencia` || t.task?.op !== `criar`) return [];
          let { id: n, leadId: r = ``, text: i = ``, dueAt: a = `` } = t.task;
          return [{ id: n, leadId: r, text: i, dueAt: a }];
        }),
      );
    }, []);
  (0, q.useEffect)(() => {
    o === `vendedor` && mt();
  }, [o, r, mt]);
  let gt = d !== null || !!R?.blocked || !H.ok;
  (0, q.useEffect)(() => {
    let e = () => Et(gt, _);
    e();
    let t = setInterval(e, pr);
    return () => clearInterval(t);
  }, [gt, _]);
  let St = (0, q.useCallback)(() => {
    O(!1);
    let e = (e) => {
      (P.error(`Falha ao abrir a janela do Kanban`, { error: String(e) }),
        O(!0));
    };
    M({ t: `kanban:window` }).then((t) => {
      t?.ok || e(`recusado`);
    }, e);
  }, []);
  let aaAbrirKanbanAba = (0, q.useCallback)(() => {
    let e = (e) => {
      (P.error(`Falha ao abrir o Kanban em outra aba`, { error: String(e) }),
        O(!0));
    };
    O(!1);
    try {
      chrome.tabs
        .create({ url: chrome.runtime.getURL(`app.html#kanban`) })
        .catch(() =>
          M({ t: `app:open`, page: `kanban` }).then((t) => {
            t?.ok || e(`recusado`);
          }, e),
        );
    } catch {
      M({ t: `app:open`, page: `kanban` }).then((t) => {
        t?.ok || e(`recusado`);
      }, e);
    }
  }, []);
  (0, q.useEffect)(() => {
    if (!D) return;
    let e = setTimeout(() => O(!1), 6e3);
    return () => clearTimeout(e);
  }, [D]);
  let K = (e) => {
      e === `kanban` ? St() : ((m.current = !0), p(e), vt(e !== null));
    },
    Dt = (0, q.useRef)(K);
  Dt.current = K;
  let Ot = (0, q.useCallback)((e) => {
      ((k.current = !0),
        S(e),
        yt({ quickPinned: e }).catch((e) =>
          P.error(`Falha ao guardar o Kanban rápido`, { error: String(e) }),
        ));
    }, []),
    kt = (0, q.useCallback)((e) => {
      ((k.current = !0),
        T(e),
        yt({ quickHidden: e }).catch((e) =>
          P.error(`Falha ao guardar o Kanban rápido`, { error: String(e) }),
        ));
    }, []),
    At = (0, q.useCallback)(
      (e) => {
        n.send({ t: `wa:openChat`, chatId: e });
      },
      [n],
    ),
    jt = (0, q.useCallback)(
      (e) => {
        (n.send({ t: `wa:openChat`, chatId: e }), Dt.current(`lead`));
      },
      [n],
    );
  (0, q.useEffect)(() => {
    // 1.2.0: o painel geral usa isto para mostrar as páginas do Supervisor.
    try {
      chrome.storage.local.set({ aaSupervisor: o === `vendedor` && u?.perms?.supervisor === !0 });
    } catch {}
  }, [o, u?.perms?.supervisor]);
  (0, q.useEffect)(() => {
    // 1.2.0: o painel geral (Pendências) pede para abrir a conversa de um contato aqui.
    let e = (e) => {
      e?.t === `aa:openChat` && typeof e.chatId == `string` && At(e.chatId);
    };
    try {
      chrome.runtime.onMessage.addListener(e);
    } catch {}
    return () => {
      try {
        chrome.runtime.onMessage.removeListener(e);
      } catch {}
    };
  }, [At]);
  let Mt = (e) => {
      ((y.current = !0),
        v(e),
        yt({ panelDocked: e }).catch((e) =>
          P.error(`Falha ao guardar "Sempre visível"`, { error: String(e) }),
        ));
    },
    Nt = !R?.blocked && H.ok,
    Pt = (0, q.useMemo)(() => {
      if (!Nt) return null;
      let e = {};
      for (let t of G) {
        let n = tr(o, u, t);
        n && (e[t.id] = n);
      }
      return {
        leads: G,
        group: wt(r.state, G),
        funnel: c,
        origins: l,
        sellers: s,
        role: o,
        me: u,
        now: at.toISOString(),
        locks: e,
      };
    }, [Nt, G, r.state, c, l, s, o, u, at]),
    Ft = (0, q.useRef)({
      move: async (e, t) => {},
      open: (e) => {},
      act: async (e, t, n) => {},
    });
  Ft.current = {
    move: async (e, t) => {
      if (!Nt) throw Error(`o Kanban não está disponível agora.`);
      let n = G.find((t) => t.id === e);
      if (!n) throw Error(`contato não encontrado.`);
      if (!c.some((e) => e.id === t)) throw Error(`etapa não encontrada.`);
      let r = tr(o, u, n);
      if (r) throw Error(r);
      n.stage !== t && (await tt.setStage(e, t), U());
    },
    open: (e) => {
      Nt &&
        G.some((t) => t.id === e) &&
        (n.send({ t: `wa:openChat`, chatId: e }), Dt.current(`lead`));
    },
    act: async (e, t, n) => {
      if (!Nt) throw Error(`o Kanban não está disponível agora.`);
      if (o !== `gerente` || !tt.approveConclusion || !tt.returnConclusion)
        throw Error(`só o gerente aprova ou devolve.`);
      if (!G.some((t) => t.id === e)) throw Error(`contato não encontrado.`);
      (t === `aprovar`
        ? await tt.approveConclusion(e)
        : await tt.returnConclusion(e, n ?? ``),
        U());
    },
  };
  let Ht = (0, q.useRef)(null);
  ((0, q.useEffect)(() => {
    let e = typeof chrome < `u` ? chrome.runtime : void 0;
    if (!e?.connect) return;
    let t = Ct({
      connect: () => e.connect({ name: bt }),
      session: chrome.storage?.session,
      events: chrome.storage?.onChanged,
      onMove: (e, t) => Ft.current.move(e, t),
      onOpen: (e) => Ft.current.open(e),
      onAct: (e, t, n) => Ft.current.act(e, t, n),
    });
    Ht.current = t;
    let n = () => {
      document.visibilityState === `visible` && t.visible();
    };
    return (
      document.addEventListener(`visibilitychange`, n),
      () => {
        (document.removeEventListener(`visibilitychange`, n),
          t.dispose(),
          (Ht.current = null));
      }
    );
  }, []),
    (0, q.useEffect)(() => {
      Ht.current?.publish(Pt);
    }, [Pt]));
  let Kt = async (e) => {
      (j(e), await ee({ botEnabled: e }));
    },
    qt = async (t) => {
      let e = typeof t == `string` && aaPaletas.includes(t) ? t : x(ie);
      (L(e), ae(e), await ee({ palette: e }));
    };
  (0, q.useEffect)(() => {
    let e = null;
    if (B && z && B.id === z && $e(B, o, u) !== null) {
      let t = B.ownerId ? (s.find((e) => e.id === B.ownerId) ?? null) : null,
        n = c.find((e) => e.id === B.stage) ?? null,
        i =
          r.state?.waits && Object.hasOwn(r.state.waits, z)
            ? r.state.waits[z]
            : null,
        a = i && !i.closedAt ? aaTempoAtend(i, at, r.state) : null,
        // o primeiro número é o tempo decorrido ("⏱ 5 de 30 min", "Atrasado · 42 min"); o segundo é a meta
        l = a ? /(\d+)/.exec(a.text) : null;
      e = {
        vendedor: t?.name ?? null,
        cor: t?.color ?? null,
        etapa: n?.name ?? null,
        corEtapa: n?.color ?? null,
        minutos: l ? Number(l[1]) : null,
        atrasado: a?.tone === `late`,
      };
    }
    try {
      window.parent !== window &&
        window.parent.postMessage(
          { t: `aa-faixa`, faixa: e },
          `https://web.whatsapp.com`,
        );
    } catch {}
  }, [B, z, o, u, s, c, r.state, at]);
  // 1.2.0: problema de acesso (removido, número diferente, aguardando) aparece antes da licença:
  // o vendedor sem acesso também fica sem licença, e a tela de licença escondia o "Pedir para entrar de novo".
  if (!H.ok)
    return (0, $.jsx)(Or, {
      access: H,
      canSwap: o === `gerente` && !ye,
      onConfirm: () => {
        t.client?.confirmCompanyNumber();
      },
      onCancel: () => be(!0),
      onRejoin: () => {
        t.client?.requestRejoin();
      },
      rejoin:
        o === `gerente` ? null : r.status?.setor === !0 ? `codigo` : `pedido`,
      onCode: () => void M({ t: `app:open`, page: `licenca` }),
    });
  if (R?.blocked)
    return (0, $.jsx)(bn, {
      status: R,
      onOpen: () => void M({ t: `app:open`, page: `licenca` }),
    });
  let J = ce.find((e) => e.chatId === z)?.name ?? ``,
    Jt = !!z && A(z),
    Y = $e(B, o, u),
    Yt = B?.ownerId ? (s.find((e) => e.id === B.ownerId) ?? null) : null,
    X = () => {
      (et(), U());
    },
    Z = (0, $.jsx)(`p`, {
      className: `p-6 text-center text-sm text-gray-500`,
      children: `Abra uma conversa no WhatsApp para ver o contato.`,
    }),
    Xt = { role: o ?? `vendedor`, sellerId: u?.id ?? null },
    Zt = (
      r.state ? w(r.state, Xt) : { abertas: [], aguardando: [] }
    ).abertas.filter((e) => g(e, at)).length,
    Qt =
      z && r.state?.tasks
        ? Object.values(r.state.tasks).filter(
            (e) => e.leadId === z && (o === `gerente` || e.assignee === u?.id),
          )
        : [],
    aaPendItens = r.state?.tasks
      ? Object.values(r.state.tasks)
          .filter(
            (e) =>
              (e.state === `aberta` || e.state === `resolvida`) &&
              (o === `gerente` || (!!u && e.assignee === u.id)),
          )
          .map((e) => {
            let t = s.find((t) => t.id === e.assignee);
            return {
              t: e,
              leadName:
                r.state.leads?.[e.leadId]?.name ||
                ce.find((t) => t.chatId === e.leadId)?.name ||
                String(e.leadId).replace(/@.*/, ``),
              color: t?.color,
              ownerName: o === `gerente` ? (t?.name ?? `(removido)`) : ``,
            };
          })
      : [],
    Q = B?.ownerId ?? null,
    $t = !!t.client && (o === `gerente` || (!!u && Q === u.id)),
    en = o === `vendedor` && !!u && !Q,
    tn = !!t.client && en && Y === `pegar`,
    rn = t.client ? (en ? (tn ? vr : yr) : null) : br,
    an = ne(s).filter((e) => r.state?.access?.sellers[e.id]?.active !== !1),
    on = async (e) => {
      let t = await e;
      if (!t.ok) throw Error(t.error || `alteração não salva.`);
    },
    sn = async (e, n, r) => {
      if (z && t.client) {
        if (o === `gerente`) {
          if (!r) throw Error(`escolha o vendedor.`);
          (await V(z, ce.find((e) => e.chatId === z)?.name ?? ``),
            await on(
              t.client.applyOp({
                t: `createTask`,
                task: { leadId: z, text: e, dueAt: n, assignee: r },
              }),
            ),
            X());
        } else
          (await t.client.request({
            kind: `pendencia`,
            task: { op: `criar`, id: N(), leadId: z, text: e, dueAt: n },
          }),
            await mt());
      }
    },
    cn = async (e) => {
      t.client &&
        (o === `gerente`
          ? await on(t.client.applyOp({ t: `resolveTask`, id: e }))
          : await t.client.request({
              kind: `pendencia`,
              task: { op: `resolver`, id: e },
            }));
    },
    ln = (e, t = !1) =>
      !Jt || !z
        ? Z
        : t && en
          ? e()
          : Y === null
            ? (0, $.jsx)(`p`, {
                className: `p-6 text-center text-sm text-gray-500`,
                children: B?.ownerId
                  ? `Este contato é atendido por outro vendedor.`
                  : u
                    ? vr
                    : _r,
              })
            : e(),
    un = d === `avisos` ? `Avisos` : (ar.find((e) => e.id === d)?.label ?? ``),
    dn = (e) =>
      (0, $.jsx)(Tt, {
        leads: G,
        funnel: c,
        group: r.state,
        role: o,
        me: u,
        now: at,
        activeChatId: z,
        hidden: C,
        onHidden: kt,
        pinned: b,
        onPin: Ot,
        onOpenFull: St,
        onOpenTab: aaAbrirKanbanAba,
        onOpen: e ? jt : At,
      });
  return (0, $.jsxs)(`div`, {
    className: `flex h-screen`,
    children: [
      (0, $.jsxs)(`div`, {
        hidden: d === null,
        className: `${d === null ? `hidden` : `flex`} min-w-0 flex-1 flex-col`,
        children: [
          (0, $.jsx)(sr, {
            role: o,
            status: R,
            palette: ie,
            onPalette: (e) => void qt(e),
            botEnabled: te,
            onBot: (e) => void Kt(e),
            docked: _,
            onDocked: Mt,
            onSettings: () =>
              void M({ t: `app:open`, page: o ? `dashboard` : `inicio` }),
            children:
              o === `vendedor` &&
              u &&
              t.client &&
              (0, $.jsx)(e, {
                variant: `ghost`,
                "aria-pressed": u.absent,
                onClick: () => {
                  t.client?.request({ kind: `ausente`, value: !u.absent });
                },
                children: u.absent ? `Voltei` : `Estou ausente`,
              }),
          }),
          R && (0, $.jsx)(yn, { status: R }),
          o === `gerente` &&
            xe &&
            !Fe &&
            (0, $.jsxs)(`form`, {
              className: `flex items-center gap-2 border-b border-gray-200 px-3 py-1 text-xs`,
              onSubmit: (e) => {
                (e.preventDefault(),
                  Pn(Ce).then(
                    () => {
                      (Te(``), Oe(``));
                    },
                    (e) => Oe(e.message),
                  ));
              },
              children: [
                (0, $.jsx)(`label`, {
                  htmlFor: `aa-ai-pin`,
                  className: `font-medium`,
                  children: `Desbloquear IA`,
                }),
                (0, $.jsx)(`input`, {
                  id: `aa-ai-pin`,
                  type: `password`,
                  autoComplete: `off`,
                  className: `w-24 rounded-md border border-gray-300 px-2 py-1`,
                  placeholder: `PIN`,
                  value: Ce,
                  onChange: (e) => Te(e.target.value),
                }),
                (0, $.jsx)(e, {
                  type: `submit`,
                  variant: `ghost`,
                  disabled: !Ce,
                  children: `Liberar`,
                }),
                Ee &&
                  (0, $.jsx)(`span`, {
                    role: `alert`,
                    className: `text-red-700`,
                    children: Ee,
                  }),
              ],
            }),
          o === `vendedor` &&
            u?.absent &&
            (0, $.jsx)(`p`, {
              className: `border-b border-gray-200 px-3 py-1 text-xs font-semibold text-amber-700`,
              children: Cr,
            }),
          t.client &&
            (0, $.jsx)(Tr, {
              role: o,
              status: r.status,
              result: r.result,
              onDismiss: t.dismissResult,
              onReconnect: () => void M({ t: `app:open`, page: `config` }),
            }),
          (0, $.jsxs)(`div`, {
            className: `flex items-center justify-between gap-2 border-b border-gray-200 px-3 py-1`,
            children: [
              (0, $.jsx)(`h2`, {
                className: `flex-1 text-sm font-semibold`,
                children: un,
              }),
              (0, $.jsx)(e, {
                variant: `ghost`,
                onClick: () => K(null),
                title: `Recolher o painel`,
                "aria-label": `Recolher o painel`,
                className: `aa-icon-btn`,
                children: (0, $.jsx)(aaIcone, { name: `chevronRight`, size: 16 }),
              }),
            ],
          }),
          D &&
            (0, $.jsx)(`p`, {
              role: `alert`,
              className: `border-b border-gray-200 px-3 py-1 text-xs text-red-700`,
              children: `Não foi possível abrir o Kanban.`,
            }),
          b &&
            d !== `rapido` &&
            (0, $.jsx)(`div`, {
              className: `max-h-[40vh] shrink-0 overflow-auto border-b border-gray-200`,
              children: dn(!1),
            }),
          (0, $.jsxs)(`main`, {
            className: `flex-1 overflow-auto`,
            children: [
              d === `rapido` && dn(!b),
              d === `avisos` &&
                (0, $.jsx)(lr, {
                  items: ke,
                  onOpenLead: (e) => {
                    n.send({ t: `wa:openChat`, chatId: e });
                  },
                  onRead: (e) => {
                    Bt(e).then(() => W());
                  },
                  onSnooze: (e) => {
                    Vt(e, 30).then(() => W());
                  },
                }),
              d === `lead` &&
                (0, $.jsxs)(`section`, {
                  "aria-label": `Lead`,
                  children: [
                    dt &&
                      (0, $.jsx)(`p`, {
                        role: `alert`,
                        className: `px-3 pt-3 text-xs text-red-700`,
                        children: dt,
                      }),
                    Jt && z
                      ? (0, $.jsx)(
                          _n,
                          {
                            chatId: z,
                            name: J,
                            lead: B,
                            onChanged: X,
                            owner: Yt,
                            notes: !1,
                            access: Y ?? (o === `vendedor` && u?.perms?.distribuir ? `ler` : null),
                            actions: tt,
                            funnel: c,
                            origins: l,
                            group: r.state,
                            kits: r.state?.kits,
                            canRemoveKit: o === `gerente`,
                            canConclude:
                              o === `gerente` || (!!u && B?.ownerId === u.id),
                            onTake: () => void ut(z, J),
                            sellers: s.filter(
                              (e) => e.id === B?.ownerId || an.includes(e),
                            ),
                            deliverLock: er(o, t.client, u, B),
                            stageLock: tr(o, u, B),
                            onDeliver: async (e) =>
                              t.client ? nr(t.client, o, z, J, e) : null,
                          },
                          z,
                        )
                      : Z,
                  ],
                }),
              d === `pendencias` &&
                (0, $.jsx)(aaPendMini, {
                  items: aaPendItens,
                  now: at,
                  isManager: o === `gerente`,
                  onOpen: At,
                  onResolve: async (e) => {
                    (await cn(e), o === `gerente` ? X() : await mt());
                  },
                  onEdit: async (e, n, r) => {
                    if (!t.client) return;
                    o === `gerente`
                      ? (await on(t.client.applyOp({ t: `editTask`, id: e, text: n, dueAt: r })), X())
                      : (await t.client.request({
                          kind: `pendencia`,
                          task: { op: `editar`, id: e, text: n, dueAt: r },
                        }),
                        await mt());
                  },
                  onApprove: async (e) => {
                    t.client && (await on(t.client.applyOp({ t: `approveTask`, id: e })), X());
                  },
                  onReject: async (e, n) => {
                    t.client &&
                      (await on(t.client.applyOp({ t: `rejectTask`, id: e, reason: n })), X());
                  },
                  children:
                    Jt && z && $t
                      ? (0, $.jsxs)(`div`, {
                          className: `aa-pcard-new`,
                          children: [
                            (0, $.jsxs)(`p`, {
                              className: `text-xs font-medium text-gray-600`,
                              children: [`Nova pendência para `, J || `este contato`],
                            }),
                            (0, $.jsx)(
                              dr,
                              {
                                tasks: Qt,
                                now: at,
                                canCreate: $t,
                                notice: rn,
                                people: o === `gerente` ? an : void 0,
                                defaultAssignee: Q,
                                onCreate: sn,
                                onResolve: cn,
                                pending: ft.filter((e) => e.leadId === z),
                                hideList: !0,
                              },
                              z,
                            ),
                          ],
                        })
                      : null,
                }),
              d === `respostas` &&
                (0, $.jsx)(`div`, {
                  children: (0, $.jsx)(On, {
                    wa: n,
                    chatId: z,
                    list: fe,
                    onChanged: Ge,
                    team:
                      (o === `gerente` || u?.perms?.supervisor === !0) && t.folder
                        ? {
                            sellers: an.filter((e) => e.id !== u?.id),
                            folder: t.folder,
                          }
                        : void 0,
                  }),
                }),
              d === `notas` &&
                (0, $.jsx)(`section`, {
                  "aria-label": `Anotações`,
                  className: `p-3`,
                  children: ln(() =>
                    (0, $.jsx)(
                      hn,
                      {
                        leadId: B?.id ?? null,
                        ensure: async () => {
                          let e = await V(z, J);
                          return (X(), e.id);
                        },
                      },
                      z,
                    ),
                  ),
                }),
              d === `transferir` &&
                (0, $.jsx)(`section`, {
                  "aria-label": `Transferir`,
                  className: `p-3`,
                  children: ln(() =>
                    (0, $.jsx)(
                      rr,
                      {
                        chatId: z,
                        name: J,
                        lead: B,
                        role: o,
                        client: t.client,
                        me: u,
                        sellers: s.filter(
                          (e) => e.id === B?.ownerId || an.includes(e),
                        ),
                        onChanged: X,
                      },
                      z,
                    ),
                  ),
                }),
              d === `bot` &&
                (0, $.jsx)(`section`, {
                  "aria-label": `Bot neste lead`,
                  className: `p-3`,
                  children: ln(() =>
                    (0, $.jsx)(
                      ir,
                      {
                        chatId: z,
                        name: J,
                        lead: B,
                        role: o,
                        client: t.client,
                        access: Y,
                        onChanged: X,
                      },
                      z,
                    ),
                  ),
                }),
              d === `conversas` &&
                (0, $.jsx)(pn, {
                  chats: ce.filter((e) => A(e.chatId) && st(e.chatId)),
                  leads: G,
                  sellers: s,
                  activeChatId: z,
                  funnel: c,
                  group: r.state,
                  onOpen: (e) => {
                    n.send({ t: `wa:openChat`, chatId: e });
                  },
                }),
            ],
          }),
          (0, $.jsxs)(`footer`, {
            className: `border-t border-gray-200 px-3 py-1 text-center text-xs text-gray-500`,
            children: [
              `AtendeAI v`,
              kr(),
              ` · `,
              (0, $.jsx)(`a`, {
                href: `https://lucasmendonca.ia.br/atendeai/novidades/`,
                target: `_blank`,
                rel: `noopener noreferrer`,
                className: `underline`,
                title: `Ver o que mudou nesta versão`,
                children: `O que mudou`,
              }),
              ` · por Lucas Mendonça`,
            ],
          }),
        ],
      }),
      (0, $.jsx)(or, {
        active: d,
        onPick: (e) => K(d === e ? null : e),
        onToggle: () => K(d === null ? h.current : null),
        badges: { pendencias: Zt },
        bell: o
          ? { unread: Me, onClick: () => K(d === `avisos` ? null : `avisos`) }
          : void 0,
        alert: wr({
          role: o,
          license: R,
          sync: t.client ? r : null,
          absent: o === `vendedor` && !!u?.absent,
        }),
        onAlert: () => K(d ?? `lead`),
      }),
    ],
  });
}
async function jr() {
  let e = await G();
  if (!e) return null;
  if (e.permission !== `granted`) throw new fe();
  return nt(e.handle);
}
var Mr = gr(async () => {
  let e = await hr(jr);
  return { expires: e.expires, state: e.state, blocked: e.blocked };
}, 3e5);
async function Nr() {
  let e = await chrome.storage.local.get([`role`, `pcId`]),
    t = e.role ?? null,
    n = e.pcId ?? ``,
    r = await I();
  (y(r.fontScale),
    setInterval(() => {
      I()
        .then((e) => y(e.fontScale))
        .catch(() => {});
    }, 5e3));
  let i = r?.sellerId ?? null,
    a = { state: null, status: null, result: null },
    o = new Set(),
    s = (e) => {
      ((a = { ...a, ...e }), o.forEach((e) => e()));
    },
    c = async () =>
      (await chrome.storage.local.get(`userName`)).userName?.trim() ?? null,
    l = (e) => s({ state: e }),
    u = (e) => s({ status: e }),
    d = (e) => {
      e.ok || s({ result: e });
    },
    f = xe(r),
    p =
      t && n
        ? Se({
            folder: jr,
            role: t,
            pcId: n,
            sellerId: i,
            intervalMs: f,
            now: () => new Date(),
            version: chrome.runtime.getManifest().version,
            license: Mr,
            managerLicense:
              t === `gerente`
                ? async () => {
                    let e = await chrome.storage.local.get([
                      `license`,
                      `licenseAnyPc`,
                      `trialStart`,
                    ]);
                    return {
                      code: e.license ?? null,
                      anyPc: e.licenseAnyPc === !0,
                      hw: He(await Qe()),
                      trialStart: e.trialStart ?? null,
                    };
                  }
                : void 0,
            userName: c,
            identity: async () => {
              let e = await c();
              return e ? { name: e, machineKey: await U(await Qe()) } : null;
            },
            onState: l,
            onStatus: u,
            onResult: d,
          })
        : null,
    m =
      p && t
        ? jt({
            writer: p,
            reader: At({
              role: t,
              intervalMs: f,
              now: () => new Date(),
              onState: l,
              onStatus: u,
              onResult: d,
              forward: (e) =>
                chrome.runtime.sendMessage({ t: `sync:call`, call: e }),
            }),
            acquire: Mt,
            onWriter: () => {
              chrome.runtime.onMessage.addListener((e, n, r) =>
                e?.t === `group:op` && t === `gerente`
                  ? (p
                      .applyOp(e.op)
                      .then(r, () =>
                        r({
                          ok: !1,
                          error: `Não foi possível aplicar a alteração.`,
                        }),
                      ),
                    !0)
                  : e?.t === `group:op` && t === `vendedor`
                    ? (p.request({ kind: `supervisor`, op: e.op }).then(
                        () => r({ ok: !0 }),
                        () => r({ ok: !1, error: `Não foi possível enviar ao gerente.` }),
                      ),
                      !0)
                    : e?.t === `group:req` && t === `vendedor`
                    ? (p.request(e.req).then(
                        () => r({ ok: !0 }),
                        (e) =>
                          r({
                            ok: !1,
                            error: String(e?.message || `Não foi possível enviar ao gerente.`),
                          }),
                      ),
                      !0)
                    : e?.t === `sync:call` &&
                      (kt(m, e.call).then(r, () => r(void 0)), !0),
              );
            },
          })
        : null;
  return (
    m?.start(),
    window.addEventListener(`pagehide`, () => m?.stop()),
    {
      role: t,
      pcId: n,
      sellerId: i,
      client: m,
      folder: jr,
      get: () => a,
      subscribe: (e) => (o.add(e), () => o.delete(e)),
      dismissResult: () => s({ result: null }),
    }
  );
}
Nr()
  .catch((e) => {
    P.error(`Falha ao iniciar a sincronização`, { error: String(e) });
    let t = { state: null, status: null, result: null };
    return {
      role: null,
      pcId: ``,
      sellerId: null,
      client: null,
      get: () => t,
      subscribe: () => () => {},
      dismissResult: () => {},
    };
  })
  .then((e) =>
    (0, K.createRoot)(document.getElementById(`root`)).render(
      (0, $.jsx)(Ar, { sync: e }),
    ),
  );
