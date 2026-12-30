"use strict";
(() => {
  var Es = Object.create;
  var qi = Object.defineProperty;
  var Ps = Object.getOwnPropertyDescriptor;
  var Rs = Object.getOwnPropertyNames;
  var Is = Object.getPrototypeOf,
    Ts = Object.prototype.hasOwnProperty;
  var Os = (o, s) => () => {
    try {
      return (s || o((s = { exports: {} }).exports, s), s.exports);
    } catch (c) {
      throw ((s = 0), c);
    }
  };
  var Ds = (o, s, c, p) => {
    if ((s && typeof s == "object") || typeof s == "function")
      for (let h of Rs(s))
        !Ts.call(o, h) &&
          h !== c &&
          qi(o, h, {
            get: () => s[h],
            enumerable: !(p = Ps(s, h)) || p.enumerable,
          });
    return o;
  };
  var Ks = (o, s, c) => (
    (c = o != null ? Es(Is(o)) : {}),
    Ds(
      s || !o || !o.__esModule
        ? qi(c, "default", { value: o, enumerable: !0 })
        : c,
      o,
    )
  );
  var zi = Os((_r, Er) => {
    (function (o, s) {
      typeof _r == "object" && typeof Er < "u"
        ? (Er.exports = s())
        : typeof define == "function" && define.amd
          ? define(s)
          : ((o = typeof globalThis < "u" ? globalThis : o || self),
            (o.Dexie = s()));
    })(_r, function () {
      "use strict";
      var o = function (e, t) {
        return (
          (o =
            Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array &&
              function (n, r) {
                n.__proto__ = r;
              }) ||
            function (n, r) {
              for (var i in r)
                Object.prototype.hasOwnProperty.call(r, i) && (n[i] = r[i]);
            }),
          o(e, t)
        );
      };
      function s(e, t) {
        if (typeof t != "function" && t !== null)
          throw new TypeError(
            "Class extends value " +
              String(t) +
              " is not a constructor or null",
          );
        o(e, t);
        function n() {
          this.constructor = e;
        }
        e.prototype =
          t === null
            ? Object.create(t)
            : ((n.prototype = t.prototype), new n());
      }
      var c = function () {
        return (
          (c =
            Object.assign ||
            function (t) {
              for (var n, r = 1, i = arguments.length; r < i; r++) {
                n = arguments[r];
                for (var a in n)
                  Object.prototype.hasOwnProperty.call(n, a) && (t[a] = n[a]);
              }
              return t;
            }),
          c.apply(this, arguments)
        );
      };
      function p(e, t, n) {
        if (n || arguments.length === 2)
          for (var r = 0, i = t.length, a; r < i; r++)
            (a || !(r in t)) &&
              (a || (a = Array.prototype.slice.call(t, 0, r)), (a[r] = t[r]));
        return e.concat(a || Array.prototype.slice.call(t));
      }
      typeof SuppressedError == "function" && SuppressedError;
      var h =
          typeof globalThis < "u"
            ? globalThis
            : typeof self < "u"
              ? self
              : typeof window < "u"
                ? window
                : global,
        m = Object.keys,
        x = Array.isArray;
      typeof Promise < "u" && !h.Promise && (h.Promise = Promise);
      function w(e, t) {
        return (
          typeof t != "object" ||
            m(t).forEach(function (n) {
              e[n] = t[n];
            }),
          e
        );
      }
      var I = Object.getPrototypeOf,
        O = {}.hasOwnProperty;
      function D(e, t) {
        return O.call(e, t);
      }
      function K(e, t) {
        (typeof t == "function" && (t = t(I(e))),
          (typeof Reflect > "u" ? m : Reflect.ownKeys)(t).forEach(function (n) {
            q(e, n, t[n]);
          }));
      }
      var H = Object.defineProperty;
      function q(e, t, n, r) {
        H(
          e,
          t,
          w(
            n && D(n, "get") && typeof n.get == "function"
              ? { get: n.get, set: n.set, configurable: !0 }
              : { value: n, configurable: !0, writable: !0 },
            r,
          ),
        );
      }
      function Y(e) {
        return {
          from: function (t) {
            return (
              (e.prototype = Object.create(t.prototype)),
              q(e.prototype, "constructor", e),
              { extend: K.bind(null, e.prototype) }
            );
          },
        };
      }
      var Q = Object.getOwnPropertyDescriptor;
      function X(e, t) {
        var n = Q(e, t),
          r;
        return n || ((r = I(e)) && X(r, t));
      }
      var de = [].slice;
      function le(e, t, n) {
        return de.call(e, t, n);
      }
      function ee(e, t) {
        return t(e);
      }
      function ue(e) {
        if (!e) throw new Error("Assertion Failed");
      }
      function ve(e) {
        h.setImmediate ? setImmediate(e) : setTimeout(e, 0);
      }
      function qe(e, t) {
        return e.reduce(function (n, r, i) {
          var a = t(r, i);
          return (a && (n[a[0]] = a[1]), n);
        }, {});
      }
      function ye(e, t) {
        if (typeof t == "string" && D(e, t)) return e[t];
        if (!t) return e;
        if (typeof t != "string") {
          for (var n = [], r = 0, i = t.length; r < i; ++r) {
            var a = ye(e, t[r]);
            n.push(a);
          }
          return n;
        }
        var u = t.indexOf(".");
        if (u !== -1) {
          var l = e[t.substr(0, u)];
          return l == null ? void 0 : ye(l, t.substr(u + 1));
        }
      }
      function re(e, t, n) {
        if (
          !(!e || t === void 0) &&
          !("isFrozen" in Object && Object.isFrozen(e))
        )
          if (typeof t != "string" && "length" in t) {
            ue(typeof n != "string" && "length" in n);
            for (var r = 0, i = t.length; r < i; ++r) re(e, t[r], n[r]);
          } else {
            var a = t.indexOf(".");
            if (a !== -1) {
              var u = t.substr(0, a),
                l = t.substr(a + 1);
              if (l === "")
                n === void 0
                  ? x(e) && !isNaN(parseInt(u))
                    ? e.splice(u, 1)
                    : delete e[u]
                  : (e[u] = n);
              else {
                var f = e[u];
                if (!f || !D(e, u)) {
                  if (n === void 0) return;
                  f = e[u] = {};
                }
                re(f, l, n);
              }
            } else
              n === void 0
                ? x(e) && !isNaN(parseInt(t))
                  ? e.splice(t, 1)
                  : delete e[t]
                : (e[t] = n);
          }
      }
      function Se(e, t) {
        typeof t == "string"
          ? re(e, t, void 0)
          : "length" in t &&
            [].map.call(t, function (n) {
              re(e, n, void 0);
            });
      }
      function ze(e) {
        var t = {};
        for (var n in e) D(e, n) && (t[n] = e[n]);
        return t;
      }
      var kt = [].concat;
      function Ve(e) {
        return kt.apply([], e);
      }
      var _t =
          "BigUint64Array,BigInt64Array,Array,Boolean,String,Date,RegExp,Blob,File,FileList,FileSystemFileHandle,FileSystemDirectoryHandle,ArrayBuffer,DataView,Uint8ClampedArray,ImageBitmap,ImageData,Map,Set,CryptoKey"
            .split(",")
            .concat(
              Ve(
                [8, 16, 32, 64].map(function (e) {
                  return ["Int", "Uint", "Float"].map(function (t) {
                    return t + e + "Array";
                  });
                }),
              ),
            )
            .filter(function (e) {
              return h[e];
            }),
        zt = new Set(
          _t.map(function (e) {
            return h[e];
          }),
        );
      function Et(e) {
        var t = {};
        for (var n in e)
          if (D(e, n)) {
            var r = e[n];
            t[n] =
              !r || typeof r != "object" || zt.has(r.constructor) ? r : Et(r);
          }
        return t;
      }
      var Pt = null;
      function Ye(e) {
        Pt = new WeakMap();
        var t = Ln(e);
        return ((Pt = null), t);
      }
      function Ln(e) {
        if (!e || typeof e != "object") return e;
        var t = Pt.get(e);
        if (t) return t;
        if (x(e)) {
          ((t = []), Pt.set(e, t));
          for (var n = 0, r = e.length; n < r; ++n) t.push(Ln(e[n]));
        } else if (zt.has(e.constructor)) t = e;
        else {
          var i = I(e);
          ((t = i === Object.prototype ? {} : Object.create(i)), Pt.set(e, t));
          for (var a in e) D(e, a) && (t[a] = Ln(e[a]));
        }
        return t;
      }
      var Zo = {}.toString;
      function Fn(e) {
        return Zo.call(e).slice(8, -1);
      }
      var Bn = typeof Symbol < "u" ? Symbol.iterator : "@@iterator",
        Qo =
          typeof Bn == "symbol"
            ? function (e) {
                var t;
                return e != null && (t = e[Bn]) && t.apply(e);
              }
            : function () {
                return null;
              };
      function Xe(e, t) {
        var n = e.indexOf(t);
        return (n >= 0 && e.splice(n, 1), n >= 0);
      }
      var pt = {};
      function Ie(e) {
        var t, n, r, i;
        if (arguments.length === 1) {
          if (x(e)) return e.slice();
          if (this === pt && typeof e == "string") return [e];
          if ((i = Qo(e))) {
            for (n = []; (r = i.next()), !r.done;) n.push(r.value);
            return n;
          }
          if (e == null) return [e];
          if (((t = e.length), typeof t == "number")) {
            for (n = new Array(t); t--;) n[t] = e[t];
            return n;
          }
          return [e];
        }
        for (t = arguments.length, n = new Array(t); t--;) n[t] = arguments[t];
        return n;
      }
      var Mn =
          typeof Symbol < "u"
            ? function (e) {
                return e[Symbol.toStringTag] === "AsyncFunction";
              }
            : function () {
                return !1;
              },
        Jo = [
          "Modify",
          "Bulk",
          "OpenFailed",
          "VersionChange",
          "Schema",
          "Upgrade",
          "InvalidTable",
          "MissingAPI",
          "NoSuchDatabase",
          "InvalidArgument",
          "SubTransaction",
          "Unsupported",
          "Internal",
          "DatabaseClosed",
          "PrematureCommit",
          "ForeignAwait",
        ],
        ii = [
          "Unknown",
          "Constraint",
          "Data",
          "TransactionInactive",
          "ReadOnly",
          "Version",
          "NotFound",
          "InvalidState",
          "InvalidAccess",
          "Abort",
          "Timeout",
          "QuotaExceeded",
          "Syntax",
          "DataClone",
        ],
        Hn = Jo.concat(ii),
        ea = {
          VersionChanged:
            "Database version changed by other database connection",
          DatabaseClosed: "Database has been closed",
          Abort: "Transaction aborted",
          TransactionInactive: "Transaction has already completed or failed",
          MissingAPI:
            "IndexedDB API missing. Please visit https://tinyurl.com/y2uuvskb",
        };
      function ht(e, t) {
        ((this.name = e), (this.message = t));
      }
      Y(ht)
        .from(Error)
        .extend({
          toString: function () {
            return this.name + ": " + this.message;
          },
        });
      function oi(e, t) {
        return (
          e +
          ". Errors: " +
          Object.keys(t)
            .map(function (n) {
              return t[n].toString();
            })
            .filter(function (n, r, i) {
              return i.indexOf(n) === r;
            }).join(`
`)
        );
      }
      function Vt(e, t, n, r) {
        ((this.failures = t),
          (this.failedKeys = r),
          (this.successCount = n),
          (this.message = oi(e, t)));
      }
      Y(Vt).from(ht);
      function yt(e, t) {
        ((this.name = "BulkError"),
          (this.failures = Object.keys(t).map(function (n) {
            return t[n];
          })),
          (this.failuresByPos = t),
          (this.message = oi(e, this.failures)));
      }
      Y(yt).from(ht);
      var Un = Hn.reduce(function (e, t) {
          return ((e[t] = t + "Error"), e);
        }, {}),
        ta = ht,
        $ = Hn.reduce(function (e, t) {
          var n = t + "Error";
          function r(i, a) {
            ((this.name = n),
              i
                ? typeof i == "string"
                  ? ((this.message = "".concat(i).concat(
                      a
                        ? `
 ` + a
                        : "",
                    )),
                    (this.inner = a || null))
                  : typeof i == "object" &&
                    ((this.message = "".concat(i.name, " ").concat(i.message)),
                    (this.inner = i))
                : ((this.message = ea[t] || n), (this.inner = null)));
          }
          return (Y(r).from(ta), (e[t] = r), e);
        }, {});
      (($.Syntax = SyntaxError), ($.Type = TypeError), ($.Range = RangeError));
      var ai = ii.reduce(function (e, t) {
        return ((e[t + "Error"] = $[t]), e);
      }, {});
      function na(e, t) {
        if (
          !e ||
          e instanceof ht ||
          e instanceof TypeError ||
          e instanceof SyntaxError ||
          !e.name ||
          !ai[e.name]
        )
          return e;
        var n = new ai[e.name](t || e.message, e);
        return (
          "stack" in e &&
            q(n, "stack", {
              get: function () {
                return this.inner.stack;
              },
            }),
          n
        );
      }
      var Yt = Hn.reduce(function (e, t) {
        return (
          ["Syntax", "Type", "Range"].indexOf(t) === -1 &&
            (e[t + "Error"] = $[t]),
          e
        );
      }, {});
      ((Yt.ModifyError = Vt), (Yt.DexieError = ht), (Yt.BulkError = yt));
      function te() {}
      function Rt(e) {
        return e;
      }
      function ra(e, t) {
        return e == null || e === Rt
          ? t
          : function (n) {
              return t(e(n));
            };
      }
      function Ze(e, t) {
        return function () {
          (e.apply(this, arguments), t.apply(this, arguments));
        };
      }
      function ia(e, t) {
        return e === te
          ? t
          : function () {
              var n = e.apply(this, arguments);
              n !== void 0 && (arguments[0] = n);
              var r = this.onsuccess,
                i = this.onerror;
              ((this.onsuccess = null), (this.onerror = null));
              var a = t.apply(this, arguments);
              return (
                r &&
                  (this.onsuccess = this.onsuccess ? Ze(r, this.onsuccess) : r),
                i && (this.onerror = this.onerror ? Ze(i, this.onerror) : i),
                a !== void 0 ? a : n
              );
            };
      }
      function oa(e, t) {
        return e === te
          ? t
          : function () {
              e.apply(this, arguments);
              var n = this.onsuccess,
                r = this.onerror;
              ((this.onsuccess = this.onerror = null),
                t.apply(this, arguments),
                n &&
                  (this.onsuccess = this.onsuccess ? Ze(n, this.onsuccess) : n),
                r && (this.onerror = this.onerror ? Ze(r, this.onerror) : r));
            };
      }
      function aa(e, t) {
        return e === te
          ? t
          : function () {
              var n = e.apply(this, arguments),
                r = arguments[0];
              w(r, n);
              var i = this.onsuccess,
                a = this.onerror;
              ((this.onsuccess = null), (this.onerror = null));
              var u = t.apply(this, arguments);
              return (
                i &&
                  (this.onsuccess = this.onsuccess ? Ze(i, this.onsuccess) : i),
                a && (this.onerror = this.onerror ? Ze(a, this.onerror) : a),
                n === void 0 ? (u === void 0 ? void 0 : u) : w(n, u)
              );
            };
      }
      function sa(e, t) {
        return e === te
          ? t
          : function () {
              return t.apply(this, arguments) === !1
                ? !1
                : e.apply(this, arguments);
            };
      }
      function jn(e, t) {
        return e === te
          ? t
          : function () {
              var n = e.apply(this, arguments);
              if (n && typeof n.then == "function") {
                for (var r = this, i = arguments.length, a = new Array(i); i--;)
                  a[i] = arguments[i];
                return n.then(function () {
                  return t.apply(r, a);
                });
              }
              return t.apply(this, arguments);
            };
      }
      var Ee =
        typeof location < "u" &&
        /^(http|https):\/\/(localhost|127\.0\.0\.1)/.test(location.href);
      function si(e, t) {
        Ee = e;
      }
      var It = {},
        ui = 100,
        Nn =
          typeof Promise > "u"
            ? []
            : (function () {
                var e = Promise.resolve();
                if (typeof crypto > "u" || !crypto.subtle) return [e, I(e), e];
                var t = crypto.subtle.digest("SHA-512", new Uint8Array([0]));
                return [t, I(t), e];
              })(),
        ci = Nn[0],
        li = Nn[1],
        ua = Nn[2],
        ca = li && li.then,
        Qe = ci && ci.constructor,
        Gn = !!ua;
      function la() {
        queueMicrotask(da);
      }
      var Tt = function (e, t) {
          (Ot.push([e, t]), Xt && (la(), (Xt = !1)));
        },
        Wn = !0,
        Xt = !0,
        Je = [],
        Zt = [],
        $n = Rt,
        Te = {
          id: "global",
          global: !0,
          ref: 0,
          unhandleds: [],
          onunhandled: te,
          pgp: !1,
          env: {},
          finalize: te,
        },
        N = Te,
        Ot = [],
        et = 0,
        Qt = [];
      function B(e) {
        if (typeof this != "object")
          throw new TypeError("Promises must be constructed via new");
        ((this._listeners = []), (this._lib = !1));
        var t = (this._PSD = N);
        if (typeof e != "function") {
          if (e !== It) throw new TypeError("Not a function");
          ((this._state = arguments[1]),
            (this._value = arguments[2]),
            this._state === !1 && zn(this, this._value));
          return;
        }
        ((this._state = null), (this._value = null), ++t.ref, di(this, e));
      }
      var qn = {
        get: function () {
          var e = N,
            t = nn;
          function n(r, i) {
            var a = this,
              u = !e.global && (e !== N || t !== nn),
              l = u && !Fe(),
              f = new B(function (d, y) {
                Vn(a, new fi(yi(r, e, u, l), yi(i, e, u, l), d, y, e));
              });
            return (
              this._consoleTask && (f._consoleTask = this._consoleTask),
              f
            );
          }
          return ((n.prototype = It), n);
        },
        set: function (e) {
          q(
            this,
            "then",
            e && e.prototype === It
              ? qn
              : {
                  get: function () {
                    return e;
                  },
                  set: qn.set,
                },
          );
        },
      };
      (K(B.prototype, {
        then: qn,
        _then: function (e, t) {
          Vn(this, new fi(null, null, e, t, N));
        },
        catch: function (e) {
          if (arguments.length === 1) return this.then(null, e);
          var t = arguments[0],
            n = arguments[1];
          return typeof t == "function"
            ? this.then(null, function (r) {
                return r instanceof t ? n(r) : Jt(r);
              })
            : this.then(null, function (r) {
                return r && r.name === t ? n(r) : Jt(r);
              });
        },
        finally: function (e) {
          return this.then(
            function (t) {
              return B.resolve(e()).then(function () {
                return t;
              });
            },
            function (t) {
              return B.resolve(e()).then(function () {
                return Jt(t);
              });
            },
          );
        },
        timeout: function (e, t) {
          var n = this;
          return e < 1 / 0
            ? new B(function (r, i) {
                var a = setTimeout(function () {
                  return i(new $.Timeout(t));
                }, e);
                n.then(r, i).finally(clearTimeout.bind(null, a));
              })
            : this;
        },
      }),
        typeof Symbol < "u" &&
          Symbol.toStringTag &&
          q(B.prototype, Symbol.toStringTag, "Dexie.Promise"),
        (Te.env = hi()));
      function fi(e, t, n, r, i) {
        ((this.onFulfilled = typeof e == "function" ? e : null),
          (this.onRejected = typeof t == "function" ? t : null),
          (this.resolve = n),
          (this.reject = r),
          (this.psd = i));
      }
      (K(B, {
        all: function () {
          var e = Ie.apply(null, arguments).map(rn);
          return new B(function (t, n) {
            e.length === 0 && t([]);
            var r = e.length;
            e.forEach(function (i, a) {
              return B.resolve(i).then(function (u) {
                ((e[a] = u), --r || t(e));
              }, n);
            });
          });
        },
        resolve: function (e) {
          if (e instanceof B) return e;
          if (e && typeof e.then == "function")
            return new B(function (n, r) {
              e.then(n, r);
            });
          var t = new B(It, !0, e);
          return t;
        },
        reject: Jt,
        race: function () {
          var e = Ie.apply(null, arguments).map(rn);
          return new B(function (t, n) {
            e.map(function (r) {
              return B.resolve(r).then(t, n);
            });
          });
        },
        PSD: {
          get: function () {
            return N;
          },
          set: function (e) {
            return (N = e);
          },
        },
        totalEchoes: {
          get: function () {
            return nn;
          },
        },
        newPSD: Le,
        usePSD: tt,
        scheduler: {
          get: function () {
            return Tt;
          },
          set: function (e) {
            Tt = e;
          },
        },
        rejectionMapper: {
          get: function () {
            return $n;
          },
          set: function (e) {
            $n = e;
          },
        },
        follow: function (e, t) {
          return new B(function (n, r) {
            return Le(
              function (i, a) {
                var u = N;
                ((u.unhandleds = []),
                  (u.onunhandled = a),
                  (u.finalize = Ze(function () {
                    var l = this;
                    pa(function () {
                      l.unhandleds.length === 0 ? i() : a(l.unhandleds[0]);
                    });
                  }, u.finalize)),
                  e());
              },
              t,
              n,
              r,
            );
          });
        },
      }),
        Qe &&
          (Qe.allSettled &&
            q(B, "allSettled", function () {
              var e = Ie.apply(null, arguments).map(rn);
              return new B(function (t) {
                e.length === 0 && t([]);
                var n = e.length,
                  r = new Array(n);
                e.forEach(function (i, a) {
                  return B.resolve(i)
                    .then(
                      function (u) {
                        return (r[a] = { status: "fulfilled", value: u });
                      },
                      function (u) {
                        return (r[a] = { status: "rejected", reason: u });
                      },
                    )
                    .then(function () {
                      return --n || t(r);
                    });
                });
              });
            }),
          Qe.any &&
            typeof AggregateError < "u" &&
            q(B, "any", function () {
              var e = Ie.apply(null, arguments).map(rn);
              return new B(function (t, n) {
                e.length === 0 && n(new AggregateError([]));
                var r = e.length,
                  i = new Array(r);
                e.forEach(function (a, u) {
                  return B.resolve(a).then(
                    function (l) {
                      return t(l);
                    },
                    function (l) {
                      ((i[u] = l), --r || n(new AggregateError(i)));
                    },
                  );
                });
              });
            }),
          Qe.withResolvers && (B.withResolvers = Qe.withResolvers)));
      function di(e, t) {
        try {
          t(
            function (n) {
              if (e._state === null) {
                if (n === e)
                  throw new TypeError(
                    "A promise cannot be resolved with itself.",
                  );
                var r = e._lib && gt();
                (n && typeof n.then == "function"
                  ? di(e, function (i, a) {
                      n instanceof B ? n._then(i, a) : n.then(i, a);
                    })
                  : ((e._state = !0), (e._value = n), pi(e)),
                  r && mt());
              }
            },
            zn.bind(null, e),
          );
        } catch (n) {
          zn(e, n);
        }
      }
      function zn(e, t) {
        if ((Zt.push(t), e._state === null)) {
          var n = e._lib && gt();
          ((t = $n(t)),
            (e._state = !1),
            (e._value = t),
            ha(e),
            pi(e),
            n && mt());
        }
      }
      function pi(e) {
        var t = e._listeners;
        e._listeners = [];
        for (var n = 0, r = t.length; n < r; ++n) Vn(e, t[n]);
        var i = e._PSD;
        (--i.ref || i.finalize(),
          et === 0 &&
            (++et,
            Tt(function () {
              --et === 0 && Yn();
            }, [])));
      }
      function Vn(e, t) {
        if (e._state === null) {
          e._listeners.push(t);
          return;
        }
        var n = e._state ? t.onFulfilled : t.onRejected;
        if (n === null) return (e._state ? t.resolve : t.reject)(e._value);
        (++t.psd.ref, ++et, Tt(fa, [n, e, t]));
      }
      function fa(e, t, n) {
        try {
          var r,
            i = t._value;
          (!t._state && Zt.length && (Zt = []),
            (r =
              Ee && t._consoleTask
                ? t._consoleTask.run(function () {
                    return e(i);
                  })
                : e(i)),
            !t._state && Zt.indexOf(i) === -1 && ya(t),
            n.resolve(r));
        } catch (a) {
          n.reject(a);
        } finally {
          (--et === 0 && Yn(), --n.psd.ref || n.psd.finalize());
        }
      }
      function da() {
        tt(Te, function () {
          gt() && mt();
        });
      }
      function gt() {
        var e = Wn;
        return ((Wn = !1), (Xt = !1), e);
      }
      function mt() {
        var e, t, n;
        do
          for (; Ot.length > 0;)
            for (e = Ot, Ot = [], n = e.length, t = 0; t < n; ++t) {
              var r = e[t];
              r[0].apply(null, r[1]);
            }
        while (Ot.length > 0);
        ((Wn = !0), (Xt = !0));
      }
      function Yn() {
        var e = Je;
        ((Je = []),
          e.forEach(function (r) {
            r._PSD.onunhandled.call(null, r._value, r);
          }));
        for (var t = Qt.slice(0), n = t.length; n;) t[--n]();
      }
      function pa(e) {
        function t() {
          (e(), Qt.splice(Qt.indexOf(t), 1));
        }
        (Qt.push(t),
          ++et,
          Tt(function () {
            --et === 0 && Yn();
          }, []));
      }
      function ha(e) {
        Je.some(function (t) {
          return t._value === e._value;
        }) || Je.push(e);
      }
      function ya(e) {
        for (var t = Je.length; t;)
          if (Je[--t]._value === e._value) {
            Je.splice(t, 1);
            return;
          }
      }
      function Jt(e) {
        return new B(It, !1, e);
      }
      function ie(e, t) {
        var n = N;
        return function () {
          var r = gt(),
            i = N;
          try {
            return (Be(n, !0), e.apply(this, arguments));
          } catch (a) {
            t && t(a);
          } finally {
            (Be(i, !1), r && mt());
          }
        };
      }
      var ce = { awaits: 0, echoes: 0, id: 0 },
        ga = 0,
        en = [],
        tn = 0,
        nn = 0,
        ma = 0;
      function Le(e, t, n, r) {
        var i = N,
          a = Object.create(i);
        ((a.parent = i),
          (a.ref = 0),
          (a.global = !1),
          (a.id = ++ma),
          Te.env,
          (a.env = Gn
            ? {
                Promise: B,
                PromiseProp: { value: B, configurable: !0, writable: !0 },
                all: B.all,
                race: B.race,
                allSettled: B.allSettled,
                any: B.any,
                resolve: B.resolve,
                reject: B.reject,
              }
            : {}),
          t && w(a, t),
          ++i.ref,
          (a.finalize = function () {
            --this.parent.ref || this.parent.finalize();
          }));
        var u = tt(a, e, n, r);
        return (a.ref === 0 && a.finalize(), u);
      }
      function vt() {
        return (ce.id || (ce.id = ++ga), ++ce.awaits, (ce.echoes += ui), ce.id);
      }
      function Fe() {
        return ce.awaits
          ? (--ce.awaits === 0 && (ce.id = 0), (ce.echoes = ce.awaits * ui), !0)
          : !1;
      }
      ("" + ca).indexOf("[native code]") === -1 && (vt = Fe = te);
      function rn(e) {
        return ce.echoes && e && e.constructor === Qe
          ? (vt(),
            e.then(
              function (t) {
                return (Fe(), t);
              },
              function (t) {
                return (Fe(), ae(t));
              },
            ))
          : e;
      }
      function va(e) {
        (++nn,
          (!ce.echoes || --ce.echoes === 0) &&
            (ce.echoes = ce.awaits = ce.id = 0),
          en.push(N),
          Be(e, !0));
      }
      function ba() {
        var e = en[en.length - 1];
        (en.pop(), Be(e, !1));
      }
      function Be(e, t) {
        var n = N;
        if (
          ((t ? ce.echoes && (!tn++ || e !== N) : tn && (!--tn || e !== N)) &&
            queueMicrotask(t ? va.bind(null, e) : ba),
          e !== N && ((N = e), n === Te && (Te.env = hi()), Gn))
        ) {
          var r = Te.env.Promise,
            i = e.env;
          (n.global || e.global) &&
            (Object.defineProperty(h, "Promise", i.PromiseProp),
            (r.all = i.all),
            (r.race = i.race),
            (r.resolve = i.resolve),
            (r.reject = i.reject),
            i.allSettled && (r.allSettled = i.allSettled),
            i.any && (r.any = i.any));
        }
      }
      function hi() {
        var e = h.Promise;
        return Gn
          ? {
              Promise: e,
              PromiseProp: Object.getOwnPropertyDescriptor(h, "Promise"),
              all: e.all,
              race: e.race,
              allSettled: e.allSettled,
              any: e.any,
              resolve: e.resolve,
              reject: e.reject,
            }
          : {};
      }
      function tt(e, t, n, r, i) {
        var a = N;
        try {
          return (Be(e, !0), t(n, r, i));
        } finally {
          Be(a, !1);
        }
      }
      function yi(e, t, n, r) {
        return typeof e != "function"
          ? e
          : function () {
              var i = N;
              (n && vt(), Be(t, !0));
              try {
                return e.apply(this, arguments);
              } finally {
                (Be(i, !1), r && queueMicrotask(Fe));
              }
            };
      }
      function Xn(e) {
        Promise === Qe && ce.echoes === 0
          ? tn === 0
            ? e()
            : enqueueNativeMicroTask(e)
          : setTimeout(e, 0);
      }
      var ae = B.reject;
      function Zn(e, t, n, r) {
        if (!e.idbdb || (!e._state.openComplete && !N.letThrough && !e._vip)) {
          if (e._state.openComplete)
            return ae(new $.DatabaseClosed(e._state.dbOpenError));
          if (!e._state.isBeingOpened) {
            if (!e._state.autoOpen) return ae(new $.DatabaseClosed());
            e.open().catch(te);
          }
          return e._state.dbReadyPromise.then(function () {
            return Zn(e, t, n, r);
          });
        } else {
          var i = e._createTransaction(t, n, e._dbSchema);
          try {
            (i.create(), (e._state.PR1398_maxLoop = 3));
          } catch (a) {
            return a.name === Un.InvalidState &&
              e.isOpen() &&
              --e._state.PR1398_maxLoop > 0
              ? (console.warn("Dexie: Need to reopen db"),
                e.close({ disableAutoOpen: !1 }),
                e.open().then(function () {
                  return Zn(e, t, n, r);
                }))
              : ae(a);
          }
          return i
            ._promise(t, function (a, u) {
              return Le(function () {
                return ((N.trans = i), r(a, u, i));
              });
            })
            .then(function (a) {
              if (t === "readwrite")
                try {
                  i.idbtrans.commit();
                } catch {}
              return t === "readonly"
                ? a
                : i._completion.then(function () {
                    return a;
                  });
            });
        }
      }
      var gi = "4.4.7",
        nt = "\uFFFF",
        Qn = -1 / 0,
        Oe =
          "Invalid key provided. Keys must be of type string, number, Date or Array<string | number | Date>.",
        mi = "String expected.",
        vi = 1e3,
        on = "__dbnames",
        Jn = "readonly",
        er = "readwrite";
      function rt(e, t) {
        return e
          ? t
            ? function () {
                return e.apply(this, arguments) && t.apply(this, arguments);
              }
            : e
          : t;
      }
      var bi = {
        type: 3,
        lower: -1 / 0,
        lowerOpen: !1,
        upper: [[]],
        upperOpen: !1,
      };
      function an(e) {
        return typeof e == "string" && !/\./.test(e)
          ? function (t) {
              return (
                t[e] === void 0 && e in t && ((t = Ye(t)), delete t[e]),
                t
              );
            }
          : function (t) {
              return t;
            };
      }
      function wi() {
        throw $.Type(
          "Entity instances must never be new:ed. Instances are generated by the framework bypassing the constructor.",
        );
      }
      function J(e, t) {
        try {
          var n = xi(e),
            r = xi(t);
          if (n !== r)
            return n === "Array"
              ? 1
              : r === "Array"
                ? -1
                : n === "binary"
                  ? 1
                  : r === "binary"
                    ? -1
                    : n === "string"
                      ? 1
                      : r === "string"
                        ? -1
                        : n === "Date"
                          ? 1
                          : r !== "Date"
                            ? NaN
                            : -1;
          switch (n) {
            case "number":
            case "Date":
            case "string":
              return e > t ? 1 : e < t ? -1 : 0;
            case "binary":
              return xa(Si(e), Si(t));
            case "Array":
              return wa(e, t);
          }
        } catch {}
        return NaN;
      }
      function wa(e, t) {
        for (
          var n = e.length, r = t.length, i = n < r ? n : r, a = 0;
          a < i;
          ++a
        ) {
          var u = J(e[a], t[a]);
          if (u !== 0) return u;
        }
        return n === r ? 0 : n < r ? -1 : 1;
      }
      function xa(e, t) {
        for (
          var n = e.length, r = t.length, i = n < r ? n : r, a = 0;
          a < i;
          ++a
        )
          if (e[a] !== t[a]) return e[a] < t[a] ? -1 : 1;
        return n === r ? 0 : n < r ? -1 : 1;
      }
      function xi(e) {
        var t = typeof e;
        if (t !== "object") return t;
        if (ArrayBuffer.isView(e)) return "binary";
        var n = Fn(e);
        return n === "ArrayBuffer" ? "binary" : n;
      }
      function Si(e) {
        return e instanceof Uint8Array
          ? e
          : ArrayBuffer.isView(e)
            ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength)
            : new Uint8Array(e);
      }
      function sn(e, t, n) {
        var r = e.schema.yProps;
        return r
          ? (t &&
              n.numFailures > 0 &&
              (t = t.filter(function (i, a) {
                return !n.failures[a];
              })),
            Promise.all(
              r.map(function (i) {
                var a = i.updatesTable;
                return t
                  ? e.db.table(a).where("k").anyOf(t).delete()
                  : e.db.table(a).clear();
              }),
            ).then(function () {
              return n;
            }))
          : n;
      }
      var Dt = (function () {
        function e(t) {
          this["@@propmod"] = t;
        }
        return (
          (e.prototype.execute = function (t) {
            var n,
              r = this["@@propmod"];
            if (r.add !== void 0) {
              var i = r.add;
              if (x(i)) return p(p([], x(t) ? t : [], !0), i, !0).sort();
              if (typeof i == "number") return (Number(t) || 0) + i;
              if (typeof i == "bigint")
                try {
                  return BigInt(t) + i;
                } catch {
                  return BigInt(0) + i;
                }
              throw new TypeError("Invalid term ".concat(i));
            }
            if (r.remove !== void 0) {
              var a = r.remove;
              if (x(a))
                return x(t)
                  ? t
                      .filter(function (l) {
                        return !a.includes(l);
                      })
                      .sort()
                  : [];
              if (typeof a == "number") return Number(t) - a;
              if (typeof a == "bigint")
                try {
                  return BigInt(t) - a;
                } catch {
                  return BigInt(0) - a;
                }
              throw new TypeError("Invalid subtrahend ".concat(a));
            }
            var u =
              (n = r.replacePrefix) === null || n === void 0 ? void 0 : n[0];
            return u && typeof t == "string" && t.startsWith(u)
              ? r.replacePrefix[1] + t.substring(u.length)
              : t;
          }),
          e
        );
      })();
      function Ai(e, t) {
        for (var n = m(t), r = n.length, i = !1, a = 0; a < r; ++a) {
          var u = n[a],
            l = t[u],
            f = ye(e, u);
          l instanceof Dt
            ? (re(e, u, l.execute(f)), (i = !0))
            : f !== l && (re(e, u, l), (i = !0));
        }
        return i;
      }
      var ki = (function () {
        function e() {}
        return (
          (e.prototype._trans = function (t, n, r) {
            var i = this._tx || N.trans,
              a = this.name,
              u =
                Ee &&
                typeof console < "u" &&
                console.createTask &&
                console.createTask(
                  "Dexie: "
                    .concat(t === "readonly" ? "read" : "write", " ")
                    .concat(this.name),
                );
            function l(y, b, S) {
              if (!S.schema[a])
                throw new $.NotFound("Table " + a + " not part of transaction");
              return n(S.idbtrans, S);
            }
            var f = gt();
            try {
              var d =
                i && i.db._novip === this.db._novip
                  ? i === N.trans
                    ? i._promise(t, l, r)
                    : Le(
                        function () {
                          return i._promise(t, l, r);
                        },
                        { trans: i, transless: N.transless || N },
                      )
                  : Zn(this.db, t, [this.name], l);
              return (
                u &&
                  ((d._consoleTask = u),
                  (d = d.catch(function (y) {
                    return (console.trace(y), ae(y));
                  }))),
                d
              );
            } finally {
              f && mt();
            }
          }),
          (e.prototype.get = function (t, n) {
            var r = this;
            return t && t.constructor === Object
              ? this.where(t).first(n)
              : t == null
                ? ae(new $.Type("Invalid argument to Table.get()"))
                : this._trans("readonly", function (i) {
                    return r.core.get({ trans: i, key: t }).then(function (a) {
                      return r.hook.reading.fire(a);
                    });
                  }).then(n);
          }),
          (e.prototype.where = function (t) {
            if (typeof t == "string") return new this.db.WhereClause(this, t);
            if (x(t))
              return new this.db.WhereClause(
                this,
                "[".concat(t.join("+"), "]"),
              );
            var n = m(t);
            if (n.length === 1) return this.where(n[0]).equals(t[n[0]]);
            var r = this.schema.indexes
              .concat(this.schema.primKey)
              .filter(function (y) {
                if (
                  y.compound &&
                  n.every(function (S) {
                    return y.keyPath.indexOf(S) >= 0;
                  })
                ) {
                  for (var b = 0; b < n.length; ++b)
                    if (n.indexOf(y.keyPath[b]) === -1) return !1;
                  return !0;
                }
                return !1;
              })
              .sort(function (y, b) {
                return y.keyPath.length - b.keyPath.length;
              })[0];
            if (r && this.db._maxKey !== nt) {
              var i = r.keyPath.slice(0, n.length);
              return this.where(i).equals(
                i.map(function (y) {
                  return t[y];
                }),
              );
            }
            !r &&
              Ee &&
              console.warn(
                "The query "
                  .concat(JSON.stringify(t), " on ")
                  .concat(this.name, " would benefit from a ") +
                  "compound index [".concat(n.join("+"), "]"),
              );
            var a = this.schema.idxByName;
            function u(y, b) {
              return J(y, b) === 0;
            }
            var l = n.reduce(
                function (y, b) {
                  var S = y[0],
                    P = y[1],
                    g = a[b],
                    v = t[b];
                  return [
                    S || g,
                    S || !g
                      ? rt(
                          P,
                          g && g.multi
                            ? function (k) {
                                var A = ye(k, b);
                                return (
                                  x(A) &&
                                  A.some(function (T) {
                                    return u(v, T);
                                  })
                                );
                              }
                            : function (k) {
                                return u(v, ye(k, b));
                              },
                        )
                      : P,
                  ];
                },
                [null, null],
              ),
              f = l[0],
              d = l[1];
            return f
              ? this.where(f.name).equals(t[f.keyPath]).filter(d)
              : r
                ? this.filter(d)
                : this.where(n).equals("");
          }),
          (e.prototype.filter = function (t) {
            return this.toCollection().and(t);
          }),
          (e.prototype.count = function (t) {
            return this.toCollection().count(t);
          }),
          (e.prototype.offset = function (t) {
            return this.toCollection().offset(t);
          }),
          (e.prototype.limit = function (t) {
            return this.toCollection().limit(t);
          }),
          (e.prototype.each = function (t) {
            return this.toCollection().each(t);
          }),
          (e.prototype.toArray = function (t) {
            return this.toCollection().toArray(t);
          }),
          (e.prototype.toCollection = function () {
            return new this.db.Collection(new this.db.WhereClause(this));
          }),
          (e.prototype.orderBy = function (t) {
            return new this.db.Collection(
              new this.db.WhereClause(
                this,
                x(t) ? "[".concat(t.join("+"), "]") : t,
              ),
            );
          }),
          (e.prototype.reverse = function () {
            return this.toCollection().reverse();
          }),
          (e.prototype.mapToClass = function (t) {
            var n = this,
              r = n.db,
              i = n.name;
            ((this.schema.mappedClass = t),
              t.prototype instanceof wi &&
                (t = (function (f) {
                  s(d, f);
                  function d() {
                    return (f !== null && f.apply(this, arguments)) || this;
                  }
                  return (
                    Object.defineProperty(d.prototype, "db", {
                      get: function () {
                        return r;
                      },
                      enumerable: !1,
                      configurable: !0,
                    }),
                    (d.prototype.table = function () {
                      return i;
                    }),
                    d
                  );
                })(t)));
            for (var a = new Set(), u = t.prototype; u; u = I(u))
              Object.getOwnPropertyNames(u).forEach(function (f) {
                return a.add(f);
              });
            var l = function (f) {
              if (!f) return f;
              var d = Object.create(t.prototype);
              for (var y in f)
                if (!a.has(y))
                  try {
                    d[y] = f[y];
                  } catch {}
              return d;
            };
            return (
              this.schema.readHook &&
                this.hook.reading.unsubscribe(this.schema.readHook),
              (this.schema.readHook = l),
              this.hook("reading", l),
              t
            );
          }),
          (e.prototype.defineClass = function () {
            function t(n) {
              w(this, n);
            }
            return this.mapToClass(t);
          }),
          (e.prototype.add = function (t, n) {
            var r = this,
              i = this.schema.primKey,
              a = i.auto,
              u = i.keyPath,
              l = t;
            return (
              u && a && (l = an(u)(t)),
              this._trans("readwrite", function (f) {
                return r.core.mutate({
                  trans: f,
                  type: "add",
                  keys: n != null ? [n] : null,
                  values: [l],
                });
              })
                .then(function (f) {
                  return f.numFailures ? B.reject(f.failures[0]) : f.lastResult;
                })
                .then(function (f) {
                  if (u)
                    try {
                      re(t, u, f);
                    } catch {}
                  return f;
                })
            );
          }),
          (e.prototype.upsert = function (t, n) {
            var r = this,
              i = this.schema.primKey.keyPath;
            return this._trans("readwrite", function (a) {
              return r.core.get({ trans: a, key: t }).then(function (u) {
                var l = u ?? {};
                return (
                  Ai(l, n),
                  i && re(l, i, t),
                  r.core
                    .mutate({
                      trans: a,
                      type: "put",
                      values: [l],
                      keys: [t],
                      upsert: !0,
                      updates: { keys: [t], changeSpecs: [n] },
                    })
                    .then(function (f) {
                      return f.numFailures ? B.reject(f.failures[0]) : !!u;
                    })
                );
              });
            });
          }),
          (e.prototype.update = function (t, n) {
            if (typeof t == "object" && !x(t)) {
              var r = ye(t, this.schema.primKey.keyPath);
              return r === void 0
                ? ae(
                    new $.InvalidArgument(
                      "Given object does not contain its primary key",
                    ),
                  )
                : this.where(":id").equals(r).modify(n);
            } else return this.where(":id").equals(t).modify(n);
          }),
          (e.prototype.put = function (t, n) {
            var r = this,
              i = this.schema.primKey,
              a = i.auto,
              u = i.keyPath,
              l = t;
            return (
              u && a && (l = an(u)(t)),
              this._trans("readwrite", function (f) {
                return r.core.mutate({
                  trans: f,
                  type: "put",
                  values: [l],
                  keys: n != null ? [n] : null,
                });
              })
                .then(function (f) {
                  return f.numFailures ? B.reject(f.failures[0]) : f.lastResult;
                })
                .then(function (f) {
                  if (u)
                    try {
                      re(t, u, f);
                    } catch {}
                  return f;
                })
            );
          }),
          (e.prototype.delete = function (t) {
            var n = this;
            return this._trans("readwrite", function (r) {
              return n.core
                .mutate({ trans: r, type: "delete", keys: [t] })
                .then(function (i) {
                  return sn(n, [t], i);
                })
                .then(function (i) {
                  return i.numFailures ? B.reject(i.failures[0]) : void 0;
                });
            });
          }),
          (e.prototype.clear = function () {
            var t = this;
            return this._trans("readwrite", function (n) {
              return t.core
                .mutate({ trans: n, type: "deleteRange", range: bi })
                .then(function (r) {
                  return sn(t, null, r);
                });
            }).then(function (n) {
              return n.numFailures ? B.reject(n.failures[0]) : void 0;
            });
          }),
          (e.prototype.bulkGet = function (t) {
            var n = this;
            return this._trans("readonly", function (r) {
              return n.core.getMany({ keys: t, trans: r }).then(function (i) {
                return i.map(function (a) {
                  return n.hook.reading.fire(a);
                });
              });
            });
          }),
          (e.prototype.bulkAdd = function (t, n, r) {
            var i = this,
              a = Array.isArray(n) ? n : void 0;
            r = r || (a ? void 0 : n);
            var u = r ? r.allKeys : void 0;
            return this._trans("readwrite", function (l) {
              var f = i.schema.primKey,
                d = f.auto,
                y = f.keyPath;
              if (y && a)
                throw new $.InvalidArgument(
                  "bulkAdd(): keys argument invalid on tables with inbound keys",
                );
              if (a && a.length !== t.length)
                throw new $.InvalidArgument(
                  "Arguments objects and keys must have the same length",
                );
              var b = t.length,
                S = y && d ? t.map(an(y)) : t;
              return i.core
                .mutate({
                  trans: l,
                  type: "add",
                  keys: a,
                  values: S,
                  wantResults: u,
                })
                .then(function (P) {
                  var g = P.numFailures,
                    v = P.results,
                    k = P.lastResult,
                    A = P.failures,
                    T = u ? v : k;
                  if (g === 0) return T;
                  throw new yt(
                    ""
                      .concat(i.name, ".bulkAdd(): ")
                      .concat(g, " of ")
                      .concat(b, " operations failed"),
                    A,
                  );
                });
            });
          }),
          (e.prototype.bulkPut = function (t, n, r) {
            var i = this,
              a = Array.isArray(n) ? n : void 0;
            r = r || (a ? void 0 : n);
            var u = r ? r.allKeys : void 0;
            return this._trans("readwrite", function (l) {
              var f = i.schema.primKey,
                d = f.auto,
                y = f.keyPath;
              if (y && a)
                throw new $.InvalidArgument(
                  "bulkPut(): keys argument invalid on tables with inbound keys",
                );
              if (a && a.length !== t.length)
                throw new $.InvalidArgument(
                  "Arguments objects and keys must have the same length",
                );
              var b = t.length,
                S = y && d ? t.map(an(y)) : t;
              return i.core
                .mutate({
                  trans: l,
                  type: "put",
                  keys: a,
                  values: S,
                  wantResults: u,
                })
                .then(function (P) {
                  var g = P.numFailures,
                    v = P.results,
                    k = P.lastResult,
                    A = P.failures,
                    T = u ? v : k;
                  if (g === 0) return T;
                  throw new yt(
                    ""
                      .concat(i.name, ".bulkPut(): ")
                      .concat(g, " of ")
                      .concat(b, " operations failed"),
                    A,
                  );
                });
            });
          }),
          (e.prototype.bulkUpdate = function (t) {
            var n = this,
              r = t.map(function (u) {
                return u.key;
              }),
              i = t.map(function (u) {
                return u.changes;
              }),
              a = [];
            return this._trans("readwrite", function (u) {
              var l = n.core;
              return l
                .getMany({ trans: u, keys: r, cache: "clone" })
                .then(function (f) {
                  var d = l.schema.primaryKey,
                    y = d.outbound,
                    b = d.extractKey,
                    S = [],
                    P = [];
                  t.forEach(function (v, k) {
                    var A = v.key,
                      T = v.changes,
                      R = f[k];
                    if (R) {
                      for (var _ = 0, E = Object.keys(T); _ < E.length; _++) {
                        var F = E[_];
                        re(R, F, T[F]);
                      }
                      if (!y && J(b(R), A) !== 0)
                        throw new $.Constraint(
                          "Cannot update primary key in bulkUpdate()",
                        );
                      (a.push(k), S.push(A), P.push(R));
                    }
                  });
                  var g = S.length;
                  return l
                    .mutate({
                      trans: u,
                      type: "put",
                      keys: S,
                      values: P,
                      updates: { keys: r, changeSpecs: i },
                    })
                    .then(function (v) {
                      var k = v.numFailures,
                        A = v.failures;
                      if (k === 0) return g;
                      for (var T = 0, R = Object.keys(A); T < R.length; T++) {
                        var _ = R[T],
                          E = a[Number(_)];
                        if (E != null) {
                          var F = A[_];
                          (delete A[_], (A[E] = F));
                        }
                      }
                      throw new yt(
                        ""
                          .concat(n.name, ".bulkUpdate(): ")
                          .concat(k, " of ")
                          .concat(g, " operations failed"),
                        A,
                      );
                    });
                });
            });
          }),
          (e.prototype.bulkDelete = function (t) {
            var n = this,
              r = t.length;
            return this._trans("readwrite", function (i) {
              return n.core
                .mutate({ trans: i, type: "delete", keys: t })
                .then(function (a) {
                  return sn(n, t, a);
                });
            }).then(function (i) {
              var a = i.numFailures,
                u = i.lastResult,
                l = i.failures;
              if (a === 0) return u;
              throw new yt(
                ""
                  .concat(n.name, ".bulkDelete(): ")
                  .concat(a, " of ")
                  .concat(r, " operations failed"),
                l,
              );
            });
          }),
          e
        );
      })();
      function Kt(e) {
        var t = {},
          n = function (l, f) {
            if (f) {
              for (var d = arguments.length, y = new Array(d - 1); --d;)
                y[d - 1] = arguments[d];
              return (t[l].subscribe.apply(null, y), e);
            } else if (typeof l == "string") return t[l];
          };
        n.addEventType = a;
        for (var r = 1, i = arguments.length; r < i; ++r) a(arguments[r]);
        return n;
        function a(l, f, d) {
          if (typeof l == "object") return u(l);
          (f || (f = sa), d || (d = te));
          var y = {
            subscribers: [],
            fire: d,
            subscribe: function (b) {
              y.subscribers.indexOf(b) === -1 &&
                (y.subscribers.push(b), (y.fire = f(y.fire, b)));
            },
            unsubscribe: function (b) {
              ((y.subscribers = y.subscribers.filter(function (S) {
                return S !== b;
              })),
                (y.fire = y.subscribers.reduce(f, d)));
            },
          };
          return ((t[l] = n[l] = y), y);
        }
        function u(l) {
          m(l).forEach(function (f) {
            var d = l[f];
            if (x(d)) a(f, l[f][0], l[f][1]);
            else if (d === "asap")
              var y = a(f, Rt, function () {
                for (var S = arguments.length, P = new Array(S); S--;)
                  P[S] = arguments[S];
                y.subscribers.forEach(function (g) {
                  ve(function () {
                    g.apply(null, P);
                  });
                });
              });
            else throw new $.InvalidArgument("Invalid event config");
          });
        }
      }
      function Ct(e, t) {
        return (Y(t).from({ prototype: e }), t);
      }
      function Sa(e) {
        return Ct(ki.prototype, function (n, r, i) {
          ((this.db = e),
            (this._tx = i),
            (this.name = n),
            (this.schema = r),
            (this.hook = e._allTables[n]
              ? e._allTables[n].hook
              : Kt(null, {
                  creating: [ia, te],
                  reading: [ra, Rt],
                  updating: [aa, te],
                  deleting: [oa, te],
                })));
        });
      }
      function bt(e, t) {
        return (
          !(e.filter || e.algorithm || e.or) &&
          (t ? e.justLimit : !e.replayFilter)
        );
      }
      function tr(e, t) {
        e.filter = rt(e.filter, t);
      }
      function nr(e, t, n) {
        var r = e.replayFilter;
        ((e.replayFilter = r
          ? function () {
              return rt(r(), t());
            }
          : t),
          (e.justLimit = n && !r));
      }
      function Aa(e, t) {
        e.isMatch = rt(e.isMatch, t);
      }
      function un(e, t) {
        if (e.isPrimKey) return t.primaryKey;
        var n = t.getIndexByKeyPath(e.index);
        if (!n)
          throw new $.Schema(
            "KeyPath " +
              e.index +
              " on object store " +
              t.name +
              " is not indexed",
          );
        return n;
      }
      function _i(e, t, n) {
        var r = un(e, t.schema);
        return t.openCursor({
          trans: n,
          values: !e.keysOnly,
          reverse: e.dir === "prev",
          unique: !!e.unique,
          query: { index: r, range: e.range },
        });
      }
      function cn(e, t, n, r) {
        var i = e.replayFilter ? rt(e.filter, e.replayFilter()) : e.filter;
        if (e.or) {
          var a = {},
            u = function (l, f, d) {
              if (
                !i ||
                i(
                  f,
                  d,
                  function (S) {
                    return f.stop(S);
                  },
                  function (S) {
                    return f.fail(S);
                  },
                )
              ) {
                var y = f.primaryKey,
                  b = "" + y;
                (b === "[object ArrayBuffer]" && (b = "" + new Uint8Array(y)),
                  D(a, b) || ((a[b] = !0), t(l, f, d)));
              }
            };
          return Promise.all([
            e.or._iterate(u, n),
            Ei(_i(e, r, n), e.algorithm, u, !e.keysOnly && e.valueMapper),
          ]);
        } else
          return Ei(
            _i(e, r, n),
            rt(e.algorithm, i),
            t,
            !e.keysOnly && e.valueMapper,
          );
      }
      function Ei(e, t, n, r) {
        var i = r
            ? function (u, l, f) {
                return n(r(u), l, f);
              }
            : n,
          a = ie(i);
        return e.then(function (u) {
          if (u)
            return u.start(function () {
              var l = function () {
                return u.continue();
              };
              ((!t ||
                t(
                  u,
                  function (f) {
                    return (l = f);
                  },
                  function (f) {
                    (u.stop(f), (l = te));
                  },
                  function (f) {
                    (u.fail(f), (l = te));
                  },
                )) &&
                a(u.value, u, function (f) {
                  return (l = f);
                }),
                l());
            });
        });
      }
      var ka = (function () {
          function e() {}
          return (
            (e.prototype._read = function (t, n) {
              var r = this._ctx;
              return r.error
                ? r.table._trans(null, ae.bind(null, r.error))
                : r.table._trans("readonly", t).then(n);
            }),
            (e.prototype._write = function (t) {
              var n = this._ctx;
              return n.error
                ? n.table._trans(null, ae.bind(null, n.error))
                : n.table._trans("readwrite", t, "locked");
            }),
            (e.prototype._addAlgorithm = function (t) {
              var n = this._ctx;
              n.algorithm = rt(n.algorithm, t);
            }),
            (e.prototype._iterate = function (t, n) {
              return cn(this._ctx, t, n, this._ctx.table.core);
            }),
            (e.prototype.clone = function (t) {
              var n = Object.create(this.constructor.prototype),
                r = Object.create(this._ctx);
              return (t && w(r, t), (n._ctx = r), n);
            }),
            (e.prototype.raw = function () {
              return ((this._ctx.valueMapper = null), this);
            }),
            (e.prototype.each = function (t) {
              var n = this._ctx;
              return this._read(function (r) {
                return cn(n, t, r, n.table.core);
              });
            }),
            (e.prototype.count = function (t) {
              var n = this;
              return this._read(function (r) {
                var i = n._ctx,
                  a = i.table.core;
                if (bt(i, !0))
                  return a
                    .count({
                      trans: r,
                      query: { index: un(i, a.schema), range: i.range },
                    })
                    .then(function (l) {
                      return Math.min(l, i.limit);
                    });
                var u = 0;
                return cn(
                  i,
                  function () {
                    return (++u, !1);
                  },
                  r,
                  a,
                ).then(function () {
                  return u;
                });
              }).then(t);
            }),
            (e.prototype.sortBy = function (t, n) {
              var r = t.split(".").reverse(),
                i = r[0],
                a = r.length - 1;
              function u(d, y) {
                return y ? u(d[r[y]], y - 1) : d[i];
              }
              var l = this._ctx.dir === "next" ? 1 : -1;
              function f(d, y) {
                var b = u(d, a),
                  S = u(y, a);
                return J(b, S) * l;
              }
              return this.toArray(function (d) {
                return d.slice().sort(f);
              }).then(n);
            }),
            (e.prototype.toArray = function (t) {
              var n = this;
              return this._read(function (r) {
                var i = n._ctx;
                if (bt(i, !0) && i.limit > 0) {
                  var a = i.valueMapper,
                    u = un(i, i.table.core.schema);
                  return i.table.core
                    .query({
                      trans: r,
                      limit: i.limit,
                      values: !0,
                      direction: i.dir === "prev" ? "prev" : void 0,
                      query: { index: u, range: i.range },
                    })
                    .then(function (f) {
                      var d = f.result;
                      return a ? d.map(a) : d;
                    });
                } else {
                  var l = [];
                  return cn(
                    i,
                    function (f) {
                      return l.push(f);
                    },
                    r,
                    i.table.core,
                  ).then(function () {
                    return l;
                  });
                }
              }, t);
            }),
            (e.prototype.offset = function (t) {
              var n = this._ctx;
              return t <= 0
                ? this
                : ((n.offset += t),
                  bt(n)
                    ? nr(n, function () {
                        var r = t;
                        return function (i, a) {
                          return r === 0
                            ? !0
                            : r === 1
                              ? (--r, !1)
                              : (a(function () {
                                  (i.advance(r), (r = 0));
                                }),
                                !1);
                        };
                      })
                    : nr(n, function () {
                        var r = t;
                        return function () {
                          return --r < 0;
                        };
                      }),
                  this);
            }),
            (e.prototype.limit = function (t) {
              return (
                (this._ctx.limit = Math.min(this._ctx.limit, t)),
                nr(
                  this._ctx,
                  function () {
                    var n = t;
                    return function (r, i, a) {
                      return (--n <= 0 && i(a), n >= 0);
                    };
                  },
                  !0,
                ),
                this
              );
            }),
            (e.prototype.until = function (t, n) {
              return (
                tr(this._ctx, function (r, i, a) {
                  return t(r.value) ? (i(a), n) : !0;
                }),
                this
              );
            }),
            (e.prototype.first = function (t) {
              return this.limit(1)
                .toArray(function (n) {
                  return n[0];
                })
                .then(t);
            }),
            (e.prototype.last = function (t) {
              return this.reverse().first(t);
            }),
            (e.prototype.filter = function (t) {
              return (
                tr(this._ctx, function (n) {
                  return t(n.value);
                }),
                Aa(this._ctx, t),
                this
              );
            }),
            (e.prototype.and = function (t) {
              return this.filter(t);
            }),
            (e.prototype.or = function (t) {
              return new this.db.WhereClause(this._ctx.table, t, this);
            }),
            (e.prototype.reverse = function () {
              return (
                (this._ctx.dir = this._ctx.dir === "prev" ? "next" : "prev"),
                this._ondirectionchange &&
                  this._ondirectionchange(this._ctx.dir),
                this
              );
            }),
            (e.prototype.desc = function () {
              return this.reverse();
            }),
            (e.prototype.eachKey = function (t) {
              var n = this._ctx;
              return (
                (n.keysOnly = !n.isMatch),
                this.each(function (r, i) {
                  t(i.key, i);
                })
              );
            }),
            (e.prototype.eachUniqueKey = function (t) {
              return ((this._ctx.unique = "unique"), this.eachKey(t));
            }),
            (e.prototype.eachPrimaryKey = function (t) {
              var n = this._ctx;
              return (
                (n.keysOnly = !n.isMatch),
                this.each(function (r, i) {
                  t(i.primaryKey, i);
                })
              );
            }),
            (e.prototype.keys = function (t) {
              var n = this._ctx;
              n.keysOnly = !n.isMatch;
              var r = [];
              return this.each(function (i, a) {
                r.push(a.key);
              })
                .then(function () {
                  return r;
                })
                .then(t);
            }),
            (e.prototype.primaryKeys = function (t) {
              var n = this._ctx;
              if (bt(n, !0) && n.limit > 0)
                return this._read(function (i) {
                  var a = un(n, n.table.core.schema);
                  return n.table.core.query({
                    trans: i,
                    values: !1,
                    limit: n.limit,
                    direction: n.dir === "prev" ? "prev" : void 0,
                    query: { index: a, range: n.range },
                  });
                })
                  .then(function (i) {
                    var a = i.result;
                    return a;
                  })
                  .then(t);
              n.keysOnly = !n.isMatch;
              var r = [];
              return this.each(function (i, a) {
                r.push(a.primaryKey);
              })
                .then(function () {
                  return r;
                })
                .then(t);
            }),
            (e.prototype.uniqueKeys = function (t) {
              return ((this._ctx.unique = "unique"), this.keys(t));
            }),
            (e.prototype.firstKey = function (t) {
              return this.limit(1)
                .keys(function (n) {
                  return n[0];
                })
                .then(t);
            }),
            (e.prototype.lastKey = function (t) {
              return this.reverse().firstKey(t);
            }),
            (e.prototype.distinct = function () {
              var t = this._ctx,
                n = t.index && t.table.schema.idxByName[t.index];
              if (!n || !n.multi) return this;
              var r = {};
              return (
                tr(this._ctx, function (i) {
                  var a = i.primaryKey.toString(),
                    u = D(r, a);
                  return ((r[a] = !0), !u);
                }),
                this
              );
            }),
            (e.prototype.modify = function (t) {
              var n = this,
                r = this._ctx;
              return this._write(function (i) {
                var a;
                typeof t == "function"
                  ? (a = t)
                  : (a = function (A) {
                      return Ai(A, t);
                    });
                var u = r.table.core,
                  l = u.schema.primaryKey,
                  f = l.outbound,
                  d = l.extractKey,
                  y = 200,
                  b = n.db._options.modifyChunkSize;
                b &&
                  (typeof b == "object"
                    ? (y = b[u.name] || b["*"] || 200)
                    : (y = b));
                var S = [],
                  P = 0,
                  g = [],
                  v = function (A, T) {
                    var R = T.failures,
                      _ = T.numFailures;
                    P += A - _;
                    for (var E = 0, F = m(R); E < F.length; E++) {
                      var C = F[E];
                      S.push(R[C]);
                    }
                  },
                  k = t === Pi;
                return n
                  .clone()
                  .primaryKeys()
                  .then(function (A) {
                    var T = bt(r) &&
                        r.limit === 1 / 0 &&
                        (typeof t != "function" || k) && {
                          index: r.index,
                          range: r.range,
                        },
                      R = function (_) {
                        var E = Math.min(y, A.length - _),
                          F = A.slice(_, _ + E);
                        return (
                          k
                            ? Promise.resolve([])
                            : u.getMany({
                                trans: i,
                                keys: F,
                                cache: "immutable",
                              })
                        ).then(function (C) {
                          var L = [],
                            U = [],
                            Z = f ? [] : null,
                            G = k ? F : [];
                          if (!k)
                            for (var j = 0; j < E; ++j) {
                              var z = C[j],
                                V = { value: Ye(z), primKey: A[_ + j] };
                              a.call(V, V.value, V) !== !1 &&
                                (V.value == null
                                  ? G.push(A[_ + j])
                                  : !f && J(d(z), d(V.value)) !== 0
                                    ? (G.push(A[_ + j]), L.push(V.value))
                                    : (U.push(V.value), f && Z.push(A[_ + j])));
                            }
                          return Promise.resolve(
                            L.length > 0 &&
                              u
                                .mutate({ trans: i, type: "add", values: L })
                                .then(function (ne) {
                                  for (var W in ne.failures)
                                    G.splice(parseInt(W), 1);
                                  v(L.length, ne);
                                }),
                          )
                            .then(function () {
                              return (
                                (U.length > 0 || (T && typeof t == "object")) &&
                                u
                                  .mutate({
                                    trans: i,
                                    type: "put",
                                    keys: Z,
                                    values: U,
                                    criteria: T,
                                    changeSpec: typeof t != "function" && t,
                                    isAdditionalChunk: _ > 0,
                                  })
                                  .then(function (ne) {
                                    return v(U.length, ne);
                                  })
                              );
                            })
                            .then(function () {
                              return (
                                (G.length > 0 || (T && k)) &&
                                u
                                  .mutate({
                                    trans: i,
                                    type: "delete",
                                    keys: G,
                                    criteria: T,
                                    isAdditionalChunk: _ > 0,
                                  })
                                  .then(function (ne) {
                                    return sn(r.table, G, ne);
                                  })
                                  .then(function (ne) {
                                    return v(G.length, ne);
                                  })
                              );
                            })
                            .then(function () {
                              return A.length > _ + E && R(_ + y);
                            });
                        });
                      };
                    return R(0).then(function () {
                      if (S.length > 0)
                        throw new Vt(
                          "Error modifying one or more objects",
                          S,
                          P,
                          g,
                        );
                      return A.length;
                    });
                  });
              });
            }),
            (e.prototype.delete = function () {
              var t = this._ctx,
                n = t.range;
              return bt(t) &&
                !t.table.schema.yProps &&
                (t.isPrimKey || n.type === 3)
                ? this._write(function (r) {
                    var i = t.table.core.schema.primaryKey,
                      a = n;
                    return t.table.core
                      .count({ trans: r, query: { index: i, range: a } })
                      .then(function (u) {
                        return t.table.core
                          .mutate({ trans: r, type: "deleteRange", range: a })
                          .then(function (l) {
                            var f = l.failures,
                              d = l.numFailures;
                            if (d)
                              throw new Vt(
                                "Could not delete some values",
                                Object.keys(f).map(function (y) {
                                  return f[y];
                                }),
                                u - d,
                              );
                            return u - d;
                          });
                      });
                  })
                : this.modify(Pi);
            }),
            e
          );
        })(),
        Pi = function (e, t) {
          return (t.value = null);
        };
      function _a(e) {
        return Ct(ka.prototype, function (n, r) {
          this.db = e;
          var i = bi,
            a = null;
          if (r)
            try {
              i = r();
            } catch (d) {
              a = d;
            }
          var u = n._ctx,
            l = u.table,
            f = l.hook.reading.fire;
          this._ctx = {
            table: l,
            index: u.index,
            isPrimKey:
              !u.index ||
              (l.schema.primKey.keyPath && u.index === l.schema.primKey.name),
            range: i,
            keysOnly: !1,
            dir: "next",
            unique: "",
            algorithm: null,
            filter: null,
            replayFilter: null,
            justLimit: !0,
            isMatch: null,
            offset: 0,
            limit: 1 / 0,
            error: a,
            or: u.or,
            valueMapper: f !== Rt ? f : null,
          };
        });
      }
      function Ea(e, t) {
        return e < t ? -1 : e === t ? 0 : 1;
      }
      function Pa(e, t) {
        return e > t ? -1 : e === t ? 0 : 1;
      }
      function be(e, t, n) {
        var r = e instanceof Ii ? new e.Collection(e) : e;
        return ((r._ctx.error = n ? new n(t) : new TypeError(t)), r);
      }
      function wt(e) {
        var t = new e.Collection(e, function () {
          return Ri("");
        });
        return (
          t._addAlgorithm(function () {
            return !1;
          }),
          t
        );
      }
      function Ra(e) {
        return e === "next"
          ? function (t) {
              return t.toUpperCase();
            }
          : function (t) {
              return t.toLowerCase();
            };
      }
      function Ia(e) {
        return e === "next"
          ? function (t) {
              return t.toLowerCase();
            }
          : function (t) {
              return t.toUpperCase();
            };
      }
      function Ta(e, t, n, r, i, a) {
        for (var u = Math.min(e.length, r.length), l = -1, f = 0; f < u; ++f) {
          var d = t[f];
          if (d !== r[f])
            return i(e[f], n[f]) < 0
              ? e.substr(0, f) + n[f] + n.substr(f + 1)
              : i(e[f], r[f]) < 0
                ? e.substr(0, f) + r[f] + n.substr(f + 1)
                : l >= 0
                  ? e.substr(0, l) + t[l] + n.substr(l + 1)
                  : null;
          i(e[f], d) < 0 && (l = f);
        }
        return u < r.length && a === "next"
          ? e + n.substr(e.length)
          : u < e.length && a === "prev"
            ? e.substr(0, n.length)
            : l < 0
              ? null
              : e.substr(0, l) + r[l] + n.substr(l + 1);
      }
      function ln(e, t, n, r) {
        var i,
          a,
          u,
          l,
          f,
          d,
          y,
          b = n.length;
        if (
          !n.every(function (v) {
            return typeof v == "string";
          })
        )
          return be(e, mi);
        function S(v) {
          ((i = Ra(v)), (a = Ia(v)), (u = v === "next" ? Ea : Pa));
          var k = n
            .map(function (A) {
              return { lower: a(A), upper: i(A) };
            })
            .sort(function (A, T) {
              return u(A.lower, T.lower);
            });
          ((l = k.map(function (A) {
            return A.upper;
          })),
            (f = k.map(function (A) {
              return A.lower;
            })),
            (d = v),
            (y = v === "next" ? "" : r));
        }
        S("next");
        var P = new e.Collection(e, function () {
          return Me(l[0], f[b - 1] + r);
        });
        P._ondirectionchange = function (v) {
          S(v);
        };
        var g = 0;
        return (
          P._addAlgorithm(function (v, k, A) {
            var T = v.key;
            if (typeof T != "string") return !1;
            var R = a(T);
            if (t(R, f, g)) return !0;
            for (var _ = null, E = g; E < b; ++E) {
              var F = Ta(T, R, l[E], f[E], u, d);
              F === null && _ === null
                ? (g = E + 1)
                : (_ === null || u(_, F) > 0) && (_ = F);
            }
            return (
              k(
                _ !== null
                  ? function () {
                      v.continue(_ + y);
                    }
                  : A,
              ),
              !1
            );
          }),
          P
        );
      }
      function Me(e, t, n, r) {
        return { type: 2, lower: e, upper: t, lowerOpen: n, upperOpen: r };
      }
      function Ri(e) {
        return { type: 1, lower: e, upper: e };
      }
      var Ii = (function () {
        function e() {}
        return (
          Object.defineProperty(e.prototype, "Collection", {
            get: function () {
              return this._ctx.table.db.Collection;
            },
            enumerable: !1,
            configurable: !0,
          }),
          (e.prototype.between = function (t, n, r, i) {
            ((r = r !== !1), (i = i === !0));
            try {
              return this._cmp(t, n) > 0 ||
                (this._cmp(t, n) === 0 && (r || i) && !(r && i))
                ? wt(this)
                : new this.Collection(this, function () {
                    return Me(t, n, !r, !i);
                  });
            } catch {
              return be(this, Oe);
            }
          }),
          (e.prototype.equals = function (t) {
            return t == null
              ? be(this, Oe)
              : new this.Collection(this, function () {
                  return Ri(t);
                });
          }),
          (e.prototype.above = function (t) {
            return t == null
              ? be(this, Oe)
              : new this.Collection(this, function () {
                  return Me(t, void 0, !0);
                });
          }),
          (e.prototype.aboveOrEqual = function (t) {
            return t == null
              ? be(this, Oe)
              : new this.Collection(this, function () {
                  return Me(t, void 0, !1);
                });
          }),
          (e.prototype.below = function (t) {
            return t == null
              ? be(this, Oe)
              : new this.Collection(this, function () {
                  return Me(void 0, t, !1, !0);
                });
          }),
          (e.prototype.belowOrEqual = function (t) {
            return t == null
              ? be(this, Oe)
              : new this.Collection(this, function () {
                  return Me(void 0, t);
                });
          }),
          (e.prototype.startsWith = function (t) {
            return typeof t != "string"
              ? be(this, mi)
              : this.between(t, t + nt, !0, !0);
          }),
          (e.prototype.startsWithIgnoreCase = function (t) {
            return t === ""
              ? this.startsWith(t)
              : ln(
                  this,
                  function (n, r) {
                    return n.indexOf(r[0]) === 0;
                  },
                  [t],
                  nt,
                );
          }),
          (e.prototype.equalsIgnoreCase = function (t) {
            return ln(
              this,
              function (n, r) {
                return n === r[0];
              },
              [t],
              "",
            );
          }),
          (e.prototype.anyOfIgnoreCase = function () {
            var t = Ie.apply(pt, arguments);
            return t.length === 0
              ? wt(this)
              : ln(
                  this,
                  function (n, r) {
                    return r.indexOf(n) !== -1;
                  },
                  t,
                  "",
                );
          }),
          (e.prototype.startsWithAnyOfIgnoreCase = function () {
            var t = Ie.apply(pt, arguments);
            return t.length === 0
              ? wt(this)
              : ln(
                  this,
                  function (n, r) {
                    return r.some(function (i) {
                      return n.indexOf(i) === 0;
                    });
                  },
                  t,
                  nt,
                );
          }),
          (e.prototype.anyOf = function () {
            var t = this,
              n = Ie.apply(pt, arguments),
              r = this._cmp;
            try {
              n.sort(r);
            } catch {
              return be(this, Oe);
            }
            if (n.length === 0) return wt(this);
            var i = new this.Collection(this, function () {
              return Me(n[0], n[n.length - 1]);
            });
            i._ondirectionchange = function (u) {
              ((r = u === "next" ? t._ascending : t._descending), n.sort(r));
            };
            var a = 0;
            return (
              i._addAlgorithm(function (u, l, f) {
                for (var d = u.key; r(d, n[a]) > 0;)
                  if ((++a, a === n.length)) return (l(f), !1);
                return r(d, n[a]) === 0
                  ? !0
                  : (l(function () {
                      u.continue(n[a]);
                    }),
                    !1);
              }),
              i
            );
          }),
          (e.prototype.notEqual = function (t) {
            return this.inAnyRange(
              [
                [Qn, t],
                [t, this.db._maxKey],
              ],
              { includeLowers: !1, includeUppers: !1 },
            );
          }),
          (e.prototype.noneOf = function () {
            var t = Ie.apply(pt, arguments);
            if (t.length === 0) return new this.Collection(this);
            try {
              t.sort(this._ascending);
            } catch {
              return be(this, Oe);
            }
            var n = t.reduce(function (r, i) {
              return r ? r.concat([[r[r.length - 1][1], i]]) : [[Qn, i]];
            }, null);
            return (
              n.push([t[t.length - 1], this.db._maxKey]),
              this.inAnyRange(n, { includeLowers: !1, includeUppers: !1 })
            );
          }),
          (e.prototype.inAnyRange = function (t, n) {
            var r = this,
              i = this._cmp,
              a = this._ascending,
              u = this._descending,
              l = this._min,
              f = this._max;
            if (t.length === 0) return wt(this);
            if (
              !t.every(function (E) {
                return E[0] !== void 0 && E[1] !== void 0 && a(E[0], E[1]) <= 0;
              })
            )
              return be(
                this,
                "First argument to inAnyRange() must be an Array of two-value Arrays [lower,upper] where upper must not be lower than lower",
                $.InvalidArgument,
              );
            var d = !n || n.includeLowers !== !1,
              y = n && n.includeUppers === !0;
            function b(E, F) {
              for (var C = 0, L = E.length; C < L; ++C) {
                var U = E[C];
                if (i(F[0], U[1]) < 0 && i(F[1], U[0]) > 0) {
                  ((U[0] = l(U[0], F[0])), (U[1] = f(U[1], F[1])));
                  break;
                }
              }
              return (C === L && E.push(F), E);
            }
            var S = a;
            function P(E, F) {
              return S(E[0], F[0]);
            }
            var g;
            try {
              ((g = t.reduce(b, [])), g.sort(P));
            } catch {
              return be(this, Oe);
            }
            var v = 0,
              k = y
                ? function (E) {
                    return a(E, g[v][1]) > 0;
                  }
                : function (E) {
                    return a(E, g[v][1]) >= 0;
                  },
              A = d
                ? function (E) {
                    return u(E, g[v][0]) > 0;
                  }
                : function (E) {
                    return u(E, g[v][0]) >= 0;
                  };
            function T(E) {
              return !k(E) && !A(E);
            }
            var R = k,
              _ = new this.Collection(this, function () {
                return Me(g[0][0], g[g.length - 1][1], !d, !y);
              });
            return (
              (_._ondirectionchange = function (E) {
                (E === "next" ? ((R = k), (S = a)) : ((R = A), (S = u)),
                  g.sort(P));
              }),
              _._addAlgorithm(function (E, F, C) {
                for (var L = E.key; R(L);)
                  if ((++v, v === g.length)) return (F(C), !1);
                return T(L)
                  ? !0
                  : (r._cmp(L, g[v][1]) === 0 ||
                      r._cmp(L, g[v][0]) === 0 ||
                      F(function () {
                        S === a ? E.continue(g[v][0]) : E.continue(g[v][1]);
                      }),
                    !1);
              }),
              _
            );
          }),
          (e.prototype.startsWithAnyOf = function () {
            var t = Ie.apply(pt, arguments);
            return t.every(function (n) {
              return typeof n == "string";
            })
              ? t.length === 0
                ? wt(this)
                : this.inAnyRange(
                    t.map(function (n) {
                      return [n, n + nt];
                    }),
                  )
              : be(this, "startsWithAnyOf() only works with strings");
          }),
          e
        );
      })();
      function Oa(e) {
        return Ct(Ii.prototype, function (n, r, i) {
          if (
            ((this.db = e),
            (this._ctx = { table: n, index: r === ":id" ? null : r, or: i }),
            (this._cmp = this._ascending = J),
            (this._descending = function (a, u) {
              return J(u, a);
            }),
            (this._max = function (a, u) {
              return J(a, u) > 0 ? a : u;
            }),
            (this._min = function (a, u) {
              return J(a, u) < 0 ? a : u;
            }),
            (this._IDBKeyRange = e._deps.IDBKeyRange),
            !this._IDBKeyRange)
          )
            throw new $.MissingAPI();
        });
      }
      function Ae(e) {
        return ie(function (t) {
          return (Lt(t), e(t.target.error), !1);
        });
      }
      function Lt(e) {
        (e.stopPropagation && e.stopPropagation(),
          e.preventDefault && e.preventDefault());
      }
      var fn = "storagemutated",
        rr = "x-storagemutated-1",
        He = Kt(null, fn),
        Da = (function () {
          function e() {}
          return (
            (e.prototype._lock = function () {
              return (
                ue(!N.global),
                ++this._reculock,
                this._reculock === 1 && !N.global && (N.lockOwnerFor = this),
                this
              );
            }),
            (e.prototype._unlock = function () {
              if ((ue(!N.global), --this._reculock === 0))
                for (
                  N.global || (N.lockOwnerFor = null);
                  this._blockedFuncs.length > 0 && !this._locked();
                ) {
                  var t = this._blockedFuncs.shift();
                  try {
                    tt(t[1], t[0]);
                  } catch {}
                }
              return this;
            }),
            (e.prototype._locked = function () {
              return this._reculock && N.lockOwnerFor !== this;
            }),
            (e.prototype.create = function (t) {
              var n = this;
              if (!this.mode) return this;
              var r = this.db.idbdb,
                i = this.db._state.dbOpenError;
              if ((ue(!this.idbtrans), !t && !r))
                switch (i && i.name) {
                  case "DatabaseClosedError":
                    throw new $.DatabaseClosed(i);
                  case "MissingAPIError":
                    throw new $.MissingAPI(i.message, i);
                  default:
                    throw new $.OpenFailed(i);
                }
              if (!this.active) throw new $.TransactionInactive();
              return (
                ue(this._completion._state === null),
                (t = this.idbtrans =
                  t ||
                  (this.db.core
                    ? this.db.core.transaction(this.storeNames, this.mode, {
                        durability: this.chromeTransactionDurability,
                      })
                    : r.transaction(this.storeNames, this.mode, {
                        durability: this.chromeTransactionDurability,
                      }))),
                (t.onerror = ie(function (a) {
                  (Lt(a), n._reject(t.error));
                })),
                (t.onabort = ie(function (a) {
                  (Lt(a),
                    n.active && n._reject(new $.Abort(t.error)),
                    (n.active = !1),
                    n.on("abort").fire(a));
                })),
                (t.oncomplete = ie(function () {
                  ((n.active = !1),
                    n._resolve(),
                    "mutatedParts" in t &&
                      He.storagemutated.fire(t.mutatedParts));
                })),
                this
              );
            }),
            (e.prototype._promise = function (t, n, r) {
              var i = this;
              if (t === "readwrite" && this.mode !== "readwrite")
                return ae(new $.ReadOnly("Transaction is readonly"));
              if (!this.active) return ae(new $.TransactionInactive());
              if (this._locked())
                return new B(function (u, l) {
                  i._blockedFuncs.push([
                    function () {
                      i._promise(t, n, r).then(u, l);
                    },
                    N,
                  ]);
                });
              if (r)
                return Le(function () {
                  var u = new B(function (l, f) {
                    i._lock();
                    var d = n(l, f, i);
                    d && d.then && d.then(l, f);
                  });
                  return (
                    u.finally(function () {
                      return i._unlock();
                    }),
                    (u._lib = !0),
                    u
                  );
                });
              var a = new B(function (u, l) {
                var f = n(u, l, i);
                f && f.then && f.then(u, l);
              });
              return ((a._lib = !0), a);
            }),
            (e.prototype._root = function () {
              return this.parent ? this.parent._root() : this;
            }),
            (e.prototype.waitFor = function (t) {
              var n = this._root(),
                r = B.resolve(t);
              if (n._waitingFor)
                n._waitingFor = n._waitingFor.then(function () {
                  return r;
                });
              else {
                ((n._waitingFor = r), (n._waitingQueue = []));
                var i = n.idbtrans.objectStore(n.storeNames[0]);
                (function u() {
                  for (++n._spinCount; n._waitingQueue.length;)
                    n._waitingQueue.shift()();
                  n._waitingFor && (i.get(-1 / 0).onsuccess = u);
                })();
              }
              var a = n._waitingFor;
              return new B(function (u, l) {
                r.then(
                  function (f) {
                    return n._waitingQueue.push(ie(u.bind(null, f)));
                  },
                  function (f) {
                    return n._waitingQueue.push(ie(l.bind(null, f)));
                  },
                ).finally(function () {
                  n._waitingFor === a && (n._waitingFor = null);
                });
              });
            }),
            (e.prototype.abort = function () {
              this.active &&
                ((this.active = !1),
                this.idbtrans && this.idbtrans.abort(),
                this._reject(new $.Abort()));
            }),
            (e.prototype.table = function (t) {
              var n = this._memoizedTables || (this._memoizedTables = {});
              if (D(n, t)) return n[t];
              var r = this.schema[t];
              if (!r)
                throw new $.NotFound("Table " + t + " not part of transaction");
              var i = new this.db.Table(t, r, this);
              return ((i.core = this.db.core.table(t)), (n[t] = i), i);
            }),
            e
          );
        })();
      function Ka(e) {
        return Ct(Da.prototype, function (n, r, i, a, u) {
          var l = this;
          (n !== "readonly" &&
            r.forEach(function (f) {
              var d,
                y = (d = i[f]) === null || d === void 0 ? void 0 : d.yProps;
              y &&
                (r = r.concat(
                  y.map(function (b) {
                    return b.updatesTable;
                  }),
                ));
            }),
            (this.db = e),
            (this.mode = n),
            (this.storeNames = r),
            (this.schema = i),
            (this.chromeTransactionDurability = a),
            (this.idbtrans = null),
            (this.on = Kt(this, "complete", "error", "abort")),
            (this.parent = u || null),
            (this.active = !0),
            (this._reculock = 0),
            (this._blockedFuncs = []),
            (this._resolve = null),
            (this._reject = null),
            (this._waitingFor = null),
            (this._waitingQueue = null),
            (this._spinCount = 0),
            (this._completion = new B(function (f, d) {
              ((l._resolve = f), (l._reject = d));
            })),
            this._completion.then(
              function () {
                ((l.active = !1), l.on.complete.fire());
              },
              function (f) {
                var d = l.active;
                return (
                  (l.active = !1),
                  l.on.error.fire(f),
                  l.parent
                    ? l.parent._reject(f)
                    : d && l.idbtrans && l.idbtrans.abort(),
                  ae(f)
                );
              },
            ));
        });
      }
      function ir(e, t, n, r, i, a, u, l) {
        return {
          name: e,
          keyPath: t,
          unique: n,
          multi: r,
          auto: i,
          compound: a,
          src: (n && !u ? "&" : "") + (r ? "*" : "") + (i ? "++" : "") + Ti(t),
          type: l,
        };
      }
      function Ti(e) {
        return typeof e == "string"
          ? e
          : e
            ? "[" + [].join.call(e, "+") + "]"
            : "";
      }
      function or(e, t, n) {
        return {
          name: e,
          primKey: t,
          indexes: n,
          mappedClass: null,
          idxByName: qe(n, function (r) {
            return [r.name, r];
          }),
        };
      }
      function Ca(e) {
        return e.length === 1 ? e[0] : e;
      }
      var Ft = function (e) {
        try {
          return (
            e.only([[]]),
            (Ft = function () {
              return [[]];
            }),
            [[]]
          );
        } catch {
          return (
            (Ft = function () {
              return nt;
            }),
            nt
          );
        }
      };
      function ar(e) {
        return e == null
          ? function () {}
          : typeof e == "string"
            ? La(e)
            : function (t) {
                return ye(t, e);
              };
      }
      function La(e) {
        var t = e.split(".");
        return t.length === 1
          ? function (n) {
              return n[e];
            }
          : function (n) {
              return ye(n, e);
            };
      }
      function Oi(e) {
        return [].slice.call(e);
      }
      var Fa = 0;
      function Bt(e) {
        return e == null
          ? ":id"
          : typeof e == "string"
            ? e
            : "[".concat(e.join("+"), "]");
      }
      function Ba(e, t, n) {
        function r(S, P) {
          var g = Oi(S.objectStoreNames),
            v = g.length > 0 ? P.objectStore(g[0]) : {};
          return {
            schema: {
              name: S.name,
              tables: g
                .map(function (k) {
                  return P.objectStore(k);
                })
                .map(function (k) {
                  var A = k.keyPath,
                    T = k.autoIncrement,
                    R = x(A),
                    _ = A == null,
                    E = {},
                    F = {
                      name: k.name,
                      primaryKey: {
                        name: null,
                        isPrimaryKey: !0,
                        outbound: _,
                        compound: R,
                        keyPath: A,
                        autoIncrement: T,
                        unique: !0,
                        extractKey: ar(A),
                      },
                      indexes: Oi(k.indexNames)
                        .map(function (C) {
                          return k.index(C);
                        })
                        .map(function (C) {
                          var L = C.name,
                            U = C.unique,
                            Z = C.multiEntry,
                            G = C.keyPath,
                            j = x(G),
                            z = {
                              name: L,
                              compound: j,
                              keyPath: G,
                              unique: U,
                              multiEntry: Z,
                              extractKey: ar(G),
                            };
                          return ((E[Bt(G)] = z), z);
                        }),
                      getIndexByKeyPath: function (C) {
                        return E[Bt(C)];
                      },
                    };
                  return (
                    (E[":id"] = F.primaryKey),
                    A != null && (E[Bt(A)] = F.primaryKey),
                    F
                  );
                }),
            },
            hasGetAll:
              g.length > 0 &&
              "getAll" in v &&
              !(
                typeof navigator < "u" &&
                /Safari/.test(navigator.userAgent) &&
                !/(Chrome\/|Edge\/)/.test(navigator.userAgent) &&
                [].concat(navigator.userAgent.match(/Safari\/(\d*)/))[1] < 604
              ),
            hasIdb3Features: "getAllRecords" in v,
          };
        }
        function i(S) {
          if (S.type === 3) return null;
          if (S.type === 4)
            throw new Error("Cannot convert never type to IDBKeyRange");
          var P = S.lower,
            g = S.upper,
            v = S.lowerOpen,
            k = S.upperOpen,
            A =
              P === void 0
                ? g === void 0
                  ? null
                  : t.upperBound(g, !!k)
                : g === void 0
                  ? t.lowerBound(P, !!v)
                  : t.bound(P, g, !!v, !!k);
          return A;
        }
        function a(S) {
          var P = S.name;
          function g(A) {
            var T = A.trans,
              R = A.type,
              _ = A.keys,
              E = A.values,
              F = A.range;
            return new Promise(function (C, L) {
              C = ie(C);
              var U = T.objectStore(P),
                Z = U.keyPath == null,
                G = R === "put" || R === "add";
              if (!G && R !== "delete" && R !== "deleteRange")
                throw new Error("Invalid operation type: " + R);
              var j = (_ || E || { length: 1 }).length;
              if (_ && E && _.length !== E.length)
                throw new Error(
                  "Given keys array must have same length as given values array.",
                );
              if (j === 0)
                return C({
                  numFailures: 0,
                  failures: {},
                  results: [],
                  lastResult: void 0,
                });
              var z,
                V = [],
                ne = [],
                W = 0,
                se = function (fe) {
                  (++W, Lt(fe));
                };
              if (R === "deleteRange") {
                if (F.type === 4)
                  return C({
                    numFailures: W,
                    failures: ne,
                    results: [],
                    lastResult: void 0,
                  });
                F.type === 3
                  ? V.push((z = U.clear()))
                  : V.push((z = U.delete(i(F))));
              } else {
                var we = G ? (Z ? [E, _] : [E, null]) : [_, null],
                  ge = we[0],
                  at = we[1];
                if (G)
                  for (var he = 0; he < j; ++he)
                    (V.push(
                      (z =
                        at && at[he] !== void 0
                          ? U[R](ge[he], at[he])
                          : U[R](ge[he])),
                    ),
                      (z.onerror = se));
                else
                  for (var he = 0; he < j; ++he)
                    (V.push((z = U[R](ge[he]))), (z.onerror = se));
              }
              var xe = function (fe) {
                var st = fe.target.result;
                (V.forEach(function (ke, An) {
                  return ke.error != null && (ne[An] = ke.error);
                }),
                  C({
                    numFailures: W,
                    failures: ne,
                    results:
                      R === "delete"
                        ? _
                        : V.map(function (ke) {
                            return ke.result;
                          }),
                    lastResult: st,
                  }));
              };
              ((z.onerror = function (fe) {
                (se(fe), xe(fe));
              }),
                (z.onsuccess = xe));
            });
          }
          function v(A) {
            var T = A.trans,
              R = A.values,
              _ = A.query,
              E = A.reverse,
              F = A.unique;
            return new Promise(function (C, L) {
              C = ie(C);
              var U = _.index,
                Z = _.range,
                G = T.objectStore(P),
                j = U.isPrimaryKey ? G : G.index(U.name),
                z = E ? (F ? "prevunique" : "prev") : F ? "nextunique" : "next",
                V =
                  R || !("openKeyCursor" in j)
                    ? j.openCursor(i(Z), z)
                    : j.openKeyCursor(i(Z), z);
              ((V.onerror = Ae(L)),
                (V.onsuccess = ie(function (ne) {
                  var W = V.result;
                  if (!W) {
                    C(null);
                    return;
                  }
                  ((W.___id = ++Fa), (W.done = !1));
                  var se = W.continue.bind(W),
                    we = W.continuePrimaryKey;
                  we && (we = we.bind(W));
                  var ge = W.advance.bind(W),
                    at = function () {
                      throw new Error("Cursor not started");
                    },
                    he = function () {
                      throw new Error("Cursor not stopped");
                    };
                  ((W.trans = T),
                    (W.stop =
                      W.continue =
                      W.continuePrimaryKey =
                      W.advance =
                        at),
                    (W.fail = ie(L)),
                    (W.next = function () {
                      var xe = this,
                        fe = 1;
                      return this.start(function () {
                        return fe-- ? xe.continue() : xe.stop();
                      }).then(function () {
                        return xe;
                      });
                    }),
                    (W.start = function (xe) {
                      var fe = new Promise(function (ke, An) {
                          ((ke = ie(ke)),
                            (V.onerror = Ae(An)),
                            (W.fail = An),
                            (W.stop = function (_s) {
                              ((W.stop =
                                W.continue =
                                W.continuePrimaryKey =
                                W.advance =
                                  he),
                                ke(_s));
                            }));
                        }),
                        st = function () {
                          if (V.result)
                            try {
                              xe();
                            } catch (ke) {
                              W.fail(ke);
                            }
                          else
                            ((W.done = !0),
                              (W.start = function () {
                                throw new Error("Cursor behind last entry");
                              }),
                              W.stop());
                        };
                      return (
                        (V.onsuccess = ie(function (ke) {
                          ((V.onsuccess = st), st());
                        })),
                        (W.continue = se),
                        (W.continuePrimaryKey = we),
                        (W.advance = ge),
                        st(),
                        fe
                      );
                    }),
                    C(W));
                }, L)));
            });
          }
          function k(A, T) {
            return function (R) {
              return new Promise(function (_, E) {
                var F;
                _ = ie(_);
                var C = R.trans,
                  L = R.values,
                  U = R.limit,
                  Z = R.query,
                  G = (F = R.direction) !== null && F !== void 0 ? F : "next",
                  j = U === 1 / 0 ? void 0 : U,
                  z = Z.index,
                  V = Z.range,
                  ne = C.objectStore(P),
                  W = z.isPrimaryKey ? ne : ne.index(z.name),
                  se = i(V);
                if (U === 0) return _({ result: [] });
                if (T) {
                  var we = { query: se, count: j, direction: G },
                    ge = L ? W.getAll(we) : W.getAllKeys(we);
                  ((ge.onsuccess = function (fe) {
                    return _({ result: fe.target.result });
                  }),
                    (ge.onerror = Ae(E)));
                } else if (A && G === "next") {
                  var ge = L ? W.getAll(se, j) : W.getAllKeys(se, j);
                  ((ge.onsuccess = function (st) {
                    return _({ result: st.target.result });
                  }),
                    (ge.onerror = Ae(E)));
                } else {
                  var at = 0,
                    he =
                      L || !("openKeyCursor" in W)
                        ? W.openCursor(se, G)
                        : W.openKeyCursor(se, G),
                    xe = [];
                  ((he.onsuccess = function () {
                    var fe = he.result;
                    if (!fe) return _({ result: xe });
                    if ((xe.push(L ? fe.value : fe.primaryKey), ++at === U))
                      return _({ result: xe });
                    fe.continue();
                  }),
                    (he.onerror = Ae(E)));
                }
              });
            };
          }
          return {
            name: P,
            schema: S,
            mutate: g,
            getMany: function (A) {
              var T = A.trans,
                R = A.keys;
              return new Promise(function (_, E) {
                _ = ie(_);
                for (
                  var F = T.objectStore(P),
                    C = R.length,
                    L = new Array(C),
                    U = 0,
                    Z = 0,
                    G,
                    j = function (W) {
                      var se = W.target;
                      ((L[se._pos] = se.result) != null, ++Z === U && _(L));
                    },
                    z = Ae(E),
                    V = 0;
                  V < C;
                  ++V
                ) {
                  var ne = R[V];
                  ne != null &&
                    ((G = F.get(R[V])),
                    (G._pos = V),
                    (G.onsuccess = j),
                    (G.onerror = z),
                    ++U);
                }
                U === 0 && _(L);
              });
            },
            get: function (A) {
              var T = A.trans,
                R = A.key;
              return new Promise(function (_, E) {
                _ = ie(_);
                var F = T.objectStore(P),
                  C = F.get(R);
                ((C.onsuccess = function (L) {
                  return _(L.target.result);
                }),
                  (C.onerror = Ae(E)));
              });
            },
            query: k(f, d),
            openCursor: v,
            count: function (A) {
              var T = A.query,
                R = A.trans,
                _ = T.index,
                E = T.range;
              return new Promise(function (F, C) {
                var L = R.objectStore(P),
                  U = _.isPrimaryKey ? L : L.index(_.name),
                  Z = i(E),
                  G = Z ? U.count(Z) : U.count();
                ((G.onsuccess = ie(function (j) {
                  return F(j.target.result);
                })),
                  (G.onerror = Ae(C)));
              });
            },
          };
        }
        var u = r(e, n),
          l = u.schema,
          f = u.hasGetAll,
          d = u.hasIdb3Features,
          y = l.tables.map(function (S) {
            return a(S);
          }),
          b = {};
        return (
          y.forEach(function (S) {
            return (b[S.name] = S);
          }),
          {
            stack: "dbcore",
            transaction: e.transaction.bind(e),
            table: function (S) {
              var P = b[S];
              if (!P) throw new Error("Table '".concat(S, "' not found"));
              return b[S];
            },
            MIN_KEY: -1 / 0,
            MAX_KEY: Ft(t),
            schema: l,
          }
        );
      }
      function Ma(e, t) {
        return t.reduce(function (n, r) {
          var i = r.create;
          return c(c({}, n), i(n));
        }, e);
      }
      function Ha(e, t, n, r) {
        var i = n.IDBKeyRange;
        n.indexedDB;
        var a = Ma(Ba(t, i, r), e.dbcore);
        return { dbcore: a };
      }
      function dn(e, t) {
        var n = t.db,
          r = Ha(e._middlewares, n, e._deps, t);
        ((e.core = r.dbcore),
          e.tables.forEach(function (i) {
            var a = i.name;
            e.core.schema.tables.some(function (u) {
              return u.name === a;
            }) &&
              ((i.core = e.core.table(a)),
              e[a] instanceof e.Table && (e[a].core = i.core));
          }));
      }
      function pn(e, t, n, r) {
        n.forEach(function (i) {
          var a = r[i];
          t.forEach(function (u) {
            var l = X(u, i);
            (!l || ("value" in l && l.value === void 0)) &&
              (u === e.Transaction.prototype || u instanceof e.Transaction
                ? q(u, i, {
                    get: function () {
                      return this.table(i);
                    },
                    set: function (f) {
                      H(this, i, {
                        value: f,
                        writable: !0,
                        configurable: !0,
                        enumerable: !0,
                      });
                    },
                  })
                : (u[i] = new e.Table(i, a)));
          });
        });
      }
      function sr(e, t) {
        t.forEach(function (n) {
          for (var r in n) n[r] instanceof e.Table && delete n[r];
        });
      }
      function Ua(e, t) {
        return e._cfg.version - t._cfg.version;
      }
      function ja(e, t, n, r) {
        var i = e._dbSchema;
        n.objectStoreNames.contains("$meta") &&
          !i.$meta &&
          ((i.$meta = or("$meta", Ki("")[0], [])), e._storeNames.push("$meta"));
        var a = e._createTransaction("readwrite", e._storeNames, i);
        (a.create(n), a._completion.catch(r));
        var u = a._reject.bind(a),
          l = N.transless || N;
        Le(function () {
          if (((N.trans = a), (N.transless = l), t === 0))
            (m(i).forEach(function (f) {
              cr(n, f, i[f].primKey, i[f].indexes);
            }),
              dn(e, n),
              B.follow(function () {
                return e.on.populate.fire(a);
              }).catch(u));
          else
            return (
              dn(e, n),
              Ga(e, a, t)
                .then(function (f) {
                  return Wa(e, f, a, n);
                })
                .catch(u)
            );
        });
      }
      function Na(e, t) {
        (Di(e._dbSchema, t),
          t.db.version % 10 === 0 &&
            !t.objectStoreNames.contains("$meta") &&
            t.db
              .createObjectStore("$meta")
              .add(Math.ceil(t.db.version / 10 - 1), "version"));
        var n = yn(e, e.idbdb, t);
        gn(e, e._dbSchema, t);
        for (
          var r = ur(n, e._dbSchema),
            i = function (d) {
              if (d.change.length || d.recreate)
                return (
                  console.warn(
                    "Unable to patch indexes of table ".concat(
                      d.name,
                      " because it has changes on the type of index or primary key.",
                    ),
                  ),
                  { value: void 0 }
                );
              var y = t.objectStore(d.name);
              d.add.forEach(function (b) {
                (Ee &&
                  console.debug(
                    "Dexie upgrade patch: Creating missing index "
                      .concat(d.name, ".")
                      .concat(b.src),
                  ),
                  hn(y, b));
              });
            },
            a = 0,
            u = r.change;
          a < u.length;
          a++
        ) {
          var l = u[a],
            f = i(l);
          if (typeof f == "object") return f.value;
        }
      }
      function Ga(e, t, n) {
        return t.storeNames.includes("$meta")
          ? t
              .table("$meta")
              .get("version")
              .then(function (r) {
                return r ?? n;
              })
          : B.resolve(n);
      }
      function Wa(e, t, n, r) {
        var i = [],
          a = e._versions,
          u = (e._dbSchema = yn(e, e.idbdb, r)),
          l = a.filter(function (d) {
            return d._cfg.version >= t;
          });
        if (l.length === 0) return B.resolve();
        l.forEach(function (d) {
          (i.push(function () {
            var y = u,
              b = d._cfg.dbschema;
            (gn(e, y, r), gn(e, b, r), (u = e._dbSchema = b));
            var S = ur(y, b);
            (S.add.forEach(function (T) {
              cr(r, T[0], T[1].primKey, T[1].indexes);
            }),
              S.change.forEach(function (T) {
                if (T.recreate)
                  throw new $.Upgrade(
                    "Not yet support for changing primary key",
                  );
                var R = r.objectStore(T.name);
                (T.add.forEach(function (_) {
                  return hn(R, _);
                }),
                  T.change.forEach(function (_) {
                    (R.deleteIndex(_.name), hn(R, _));
                  }),
                  T.del.forEach(function (_) {
                    return R.deleteIndex(_);
                  }));
              }));
            var P = d._cfg.contentUpgrade;
            if (P && d._cfg.version > t) {
              (dn(e, r), (n._memoizedTables = {}));
              var g = ze(b);
              (S.del.forEach(function (T) {
                g[T] = y[T];
              }),
                sr(e, [e.Transaction.prototype]),
                pn(e, [e.Transaction.prototype], m(g), g),
                (n.schema = g));
              var v = Mn(P);
              v && vt();
              var k,
                A = B.follow(function () {
                  if (((k = P(n)), k && v)) {
                    var T = Fe.bind(null, null);
                    k.then(T, T);
                  }
                });
              return k && typeof k.then == "function"
                ? B.resolve(k)
                : A.then(function () {
                    return k;
                  });
            }
          }),
            i.push(function (y) {
              var b = d._cfg.dbschema;
              ($a(b, y),
                sr(e, [e.Transaction.prototype]),
                pn(e, [e.Transaction.prototype], e._storeNames, e._dbSchema),
                (n.schema = e._dbSchema));
            }),
            i.push(function (y) {
              e.idbdb.objectStoreNames.contains("$meta") &&
                (Math.ceil(e.idbdb.version / 10) === d._cfg.version
                  ? (e.idbdb.deleteObjectStore("$meta"),
                    delete e._dbSchema.$meta,
                    (e._storeNames = e._storeNames.filter(function (b) {
                      return b !== "$meta";
                    })))
                  : y.objectStore("$meta").put(d._cfg.version, "version"));
            }));
        });
        function f() {
          return i.length
            ? B.resolve(i.shift()(n.idbtrans)).then(f)
            : B.resolve();
        }
        return f().then(function () {
          Di(u, r);
        });
      }
      function ur(e, t) {
        var n = { del: [], add: [], change: [] },
          r;
        for (r in e) t[r] || n.del.push(r);
        for (r in t) {
          var i = e[r],
            a = t[r];
          if (!i) n.add.push([r, a]);
          else {
            var u = {
              name: r,
              def: a,
              recreate: !1,
              del: [],
              add: [],
              change: [],
            };
            if (
              "" + (i.primKey.keyPath || "") !=
                "" + (a.primKey.keyPath || "") ||
              i.primKey.auto !== a.primKey.auto
            )
              ((u.recreate = !0), n.change.push(u));
            else {
              var l = i.idxByName,
                f = a.idxByName,
                d = void 0;
              for (d in l) f[d] || u.del.push(d);
              for (d in f) {
                var y = l[d],
                  b = f[d];
                y ? y.src !== b.src && u.change.push(b) : u.add.push(b);
              }
              (u.del.length > 0 || u.add.length > 0 || u.change.length > 0) &&
                n.change.push(u);
            }
          }
        }
        return n;
      }
      function cr(e, t, n, r) {
        var i = e.db.createObjectStore(
          t,
          n.keyPath
            ? { keyPath: n.keyPath, autoIncrement: n.auto }
            : { autoIncrement: n.auto },
        );
        return (
          r.forEach(function (a) {
            return hn(i, a);
          }),
          i
        );
      }
      function Di(e, t) {
        m(e).forEach(function (n) {
          t.db.objectStoreNames.contains(n) ||
            (Ee && console.debug("Dexie: Creating missing table", n),
            cr(t, n, e[n].primKey, e[n].indexes));
        });
      }
      function $a(e, t) {
        [].slice.call(t.db.objectStoreNames).forEach(function (n) {
          return e[n] == null && t.db.deleteObjectStore(n);
        });
      }
      function hn(e, t) {
        e.createIndex(t.name, t.keyPath, {
          unique: t.unique,
          multiEntry: t.multi,
        });
      }
      function yn(e, t, n) {
        var r = {},
          i = le(t.objectStoreNames, 0);
        return (
          i.forEach(function (a) {
            for (
              var u = n.objectStore(a),
                l = u.keyPath,
                f = ir(
                  Ti(l),
                  l || "",
                  !0,
                  !1,
                  !!u.autoIncrement,
                  l && typeof l != "string",
                  !0,
                ),
                d = [],
                y = 0;
              y < u.indexNames.length;
              ++y
            ) {
              var b = u.index(u.indexNames[y]);
              l = b.keyPath;
              var S = ir(
                b.name,
                l,
                !!b.unique,
                !!b.multiEntry,
                !1,
                l && typeof l != "string",
                !1,
              );
              d.push(S);
            }
            r[a] = or(a, f, d);
          }),
          r
        );
      }
      function qa(e, t, n) {
        e.verno = t.version / 10;
        var r = (e._dbSchema = yn(e, t, n));
        ((e._storeNames = le(t.objectStoreNames, 0)),
          pn(e, [e._allTables], m(r), r));
      }
      function za(e, t) {
        var n = yn(e, e.idbdb, t),
          r = ur(n, e._dbSchema);
        return !(
          r.add.length ||
          r.change.some(function (i) {
            return i.add.length || i.change.length;
          })
        );
      }
      function gn(e, t, n) {
        for (var r = n.db.objectStoreNames, i = 0; i < r.length; ++i) {
          var a = r[i],
            u = n.objectStore(a);
          e._hasGetAll = "getAll" in u;
          for (var l = 0; l < u.indexNames.length; ++l) {
            var f = u.indexNames[l],
              d = u.index(f).keyPath,
              y = typeof d == "string" ? d : "[" + le(d).join("+") + "]";
            if (t[a]) {
              var b = t[a].idxByName[y];
              b &&
                ((b.name = f),
                delete t[a].idxByName[y],
                (t[a].idxByName[f] = b));
            }
          }
        }
        typeof navigator < "u" &&
          /Safari/.test(navigator.userAgent) &&
          !/(Chrome\/|Edge\/)/.test(navigator.userAgent) &&
          h.WorkerGlobalScope &&
          h instanceof h.WorkerGlobalScope &&
          [].concat(navigator.userAgent.match(/Safari\/(\d*)/))[1] < 604 &&
          (e._hasGetAll = !1);
      }
      function Ki(e) {
        return e.split(",").map(function (t, n) {
          var r,
            i = t.split(":"),
            a = (r = i[1]) === null || r === void 0 ? void 0 : r.trim();
          t = i[0].trim();
          var u = t.replace(/([&*]|\+\+)/g, ""),
            l = /^\[/.test(u) ? u.match(/^\[(.*)\]$/)[1].split("+") : u;
          return ir(
            u,
            l || null,
            /\&/.test(t),
            /\*/.test(t),
            /\+\+/.test(t),
            x(l),
            n === 0,
            a,
          );
        });
      }
      var Va = (function () {
        function e() {}
        return (
          (e.prototype._createTableSchema = function (t, n, r) {
            return or(t, n, r);
          }),
          (e.prototype._parseIndexSyntax = function (t) {
            return Ki(t);
          }),
          (e.prototype._parseStoresSpec = function (t, n) {
            var r = this;
            m(t).forEach(function (i) {
              if (t[i] !== null) {
                var a = r._parseIndexSyntax(t[i]),
                  u = a.shift();
                if (!u)
                  throw new $.Schema(
                    "Invalid schema for table " + i + ": " + t[i],
                  );
                if (((u.unique = !0), u.multi))
                  throw new $.Schema("Primary key cannot be multiEntry*");
                a.forEach(function (f) {
                  if (f.auto)
                    throw new $.Schema(
                      "Only primary key can be marked as autoIncrement (++)",
                    );
                  if (!f.keyPath)
                    throw new $.Schema(
                      "Index must have a name and cannot be an empty string",
                    );
                });
                var l = r._createTableSchema(i, u, a);
                n[i] = l;
              }
            });
          }),
          (e.prototype.stores = function (t) {
            var n = this.db;
            this._cfg.storesSource = this._cfg.storesSource
              ? w(this._cfg.storesSource, t)
              : t;
            var r = n._versions,
              i = {},
              a = {};
            return (
              r.forEach(function (u) {
                (w(i, u._cfg.storesSource),
                  (a = u._cfg.dbschema = {}),
                  u._parseStoresSpec(i, a));
              }),
              (n._dbSchema = a),
              sr(n, [n._allTables, n, n.Transaction.prototype]),
              pn(
                n,
                [n._allTables, n, n.Transaction.prototype, this._cfg.tables],
                m(a),
                a,
              ),
              (n._storeNames = m(a)),
              this
            );
          }),
          (e.prototype.upgrade = function (t) {
            return (
              (this._cfg.contentUpgrade = jn(
                this._cfg.contentUpgrade || te,
                t,
              )),
              this
            );
          }),
          e
        );
      })();
      function Ya(e) {
        return Ct(Va.prototype, function (n) {
          ((this.db = e),
            (this._cfg = {
              version: n,
              storesSource: null,
              dbschema: {},
              tables: {},
              contentUpgrade: null,
            }));
        });
      }
      var Mt = Xa();
      function Xa() {
        if (typeof FinalizationRegistry < "u" && typeof WeakRef < "u") {
          var e = new Set(),
            t = new FinalizationRegistry(function (u) {
              e.delete(u);
            }),
            n = function () {
              return Array.from(e)
                .map(function (u) {
                  return u.deref();
                })
                .filter(function (u) {
                  return u !== void 0;
                });
            },
            r = function (u) {
              var l = new WeakRef(u._novip);
              if (
                (e.add(l),
                t.register(u._novip, l, l),
                e.size > u._options.maxConnections)
              ) {
                var f = e.values().next().value;
                (e.delete(f), t.unregister(f));
              }
            },
            i = function (u) {
              if (u)
                for (var l = e.values(), f = l.next(); !f.done;) {
                  var d = f.value;
                  if (d.deref() === u._novip) {
                    (e.delete(d), t.unregister(d));
                    return;
                  }
                  f = l.next();
                }
            };
          return { toArray: n, add: r, remove: i };
        } else {
          var a = [],
            n = function () {
              return a;
            },
            r = function (d) {
              a.push(d._novip);
            },
            i = function (d) {
              if (d) {
                var y = a.indexOf(d._novip);
                y !== -1 && a.splice(y, 1);
              }
            };
          return { toArray: n, add: r, remove: i };
        }
      }
      function lr(e, t) {
        var n = e._dbNamesDB;
        return (
          n ||
            ((n = e._dbNamesDB =
              new De(on, { addons: [], indexedDB: e, IDBKeyRange: t })),
            n.version(1).stores({ dbnames: "name" })),
          n.table("dbnames")
        );
      }
      function fr(e) {
        return e && typeof e.databases == "function";
      }
      function Za(e) {
        var t = e.indexedDB,
          n = e.IDBKeyRange;
        return fr(t)
          ? Promise.resolve(t.databases()).then(function (r) {
              return r
                .map(function (i) {
                  return i.name;
                })
                .filter(function (i) {
                  return i !== on;
                });
            })
          : lr(t, n).toCollection().primaryKeys();
      }
      function Qa(e, t) {
        var n = e.indexedDB,
          r = e.IDBKeyRange;
        !fr(n) && t !== on && lr(n, r).put({ name: t }).catch(te);
      }
      function Ja(e, t) {
        var n = e.indexedDB,
          r = e.IDBKeyRange;
        !fr(n) && t !== on && lr(n, r).delete(t).catch(te);
      }
      function dr(e) {
        return Le(function () {
          return ((N.letThrough = !0), e());
        });
      }
      function es() {
        var e =
          !navigator.userAgentData &&
          /Safari\//.test(navigator.userAgent) &&
          !/Chrom(e|ium)\//.test(navigator.userAgent);
        if (!e || !indexedDB.databases) return Promise.resolve();
        var t;
        return new Promise(function (n) {
          var r = function () {
            return indexedDB.databases().finally(n);
          };
          ((t = setInterval(r, 100)), r());
        }).finally(function () {
          return clearInterval(t);
        });
      }
      var pr;
      function hr(e) {
        return !("from" in e);
      }
      var pe = function (e, t) {
        if (this)
          w(
            this,
            arguments.length
              ? { d: 1, from: e, to: arguments.length > 1 ? t : e }
              : { d: 0 },
          );
        else {
          var n = new pe();
          return (e && "d" in e && w(n, e), n);
        }
      };
      K(
        pe.prototype,
        ((pr = {
          add: function (e) {
            return (Ut(this, e), this);
          },
          addKey: function (e) {
            return (Ht(this, e, e), this);
          },
          addKeys: function (e) {
            var t = this;
            return (
              e.forEach(function (n) {
                return Ht(t, n, n);
              }),
              this
            );
          },
          hasKey: function (e) {
            var t = mn(this).next(e).value;
            return t && J(t.from, e) <= 0 && J(t.to, e) >= 0;
          },
        }),
        (pr[Bn] = function () {
          return mn(this);
        }),
        pr),
      );
      function Ht(e, t, n) {
        var r = J(t, n);
        if (!isNaN(r)) {
          if (r > 0) throw RangeError();
          if (hr(e)) return w(e, { from: t, to: n, d: 1 });
          var i = e.l,
            a = e.r;
          if (J(n, e.from) < 0)
            return (
              i
                ? Ht(i, t, n)
                : (e.l = { from: t, to: n, d: 1, l: null, r: null }),
              Li(e)
            );
          if (J(t, e.to) > 0)
            return (
              a
                ? Ht(a, t, n)
                : (e.r = { from: t, to: n, d: 1, l: null, r: null }),
              Li(e)
            );
          (J(t, e.from) < 0 &&
            ((e.from = t), (e.l = null), (e.d = a ? a.d + 1 : 1)),
            J(n, e.to) > 0 &&
              ((e.to = n), (e.r = null), (e.d = e.l ? e.l.d + 1 : 1)));
          var u = !e.r;
          (i && !e.l && Ut(e, i), a && u && Ut(e, a));
        }
      }
      function Ut(e, t) {
        function n(r, i) {
          var a = i.from,
            u = i.to,
            l = i.l,
            f = i.r;
          (Ht(r, a, u), l && n(r, l), f && n(r, f));
        }
        hr(t) || n(e, t);
      }
      function Ci(e, t) {
        var n = mn(t),
          r = n.next();
        if (r.done) return !1;
        for (
          var i = r.value, a = mn(e), u = a.next(i.from), l = u.value;
          !r.done && !u.done;
        ) {
          if (J(l.from, i.to) <= 0 && J(l.to, i.from) >= 0) return !0;
          J(i.from, l.from) < 0
            ? (i = (r = n.next(l.from)).value)
            : (l = (u = a.next(i.from)).value);
        }
        return !1;
      }
      function mn(e) {
        var t = hr(e) ? null : { s: 0, n: e };
        return {
          next: function (n) {
            for (var r = arguments.length > 0; t;)
              switch (t.s) {
                case 0:
                  if (((t.s = 1), r))
                    for (; t.n.l && J(n, t.n.from) < 0;)
                      t = { up: t, n: t.n.l, s: 1 };
                  else for (; t.n.l;) t = { up: t, n: t.n.l, s: 1 };
                case 1:
                  if (((t.s = 2), !r || J(n, t.n.to) <= 0))
                    return { value: t.n, done: !1 };
                case 2:
                  if (t.n.r) {
                    ((t.s = 3), (t = { up: t, n: t.n.r, s: 0 }));
                    continue;
                  }
                case 3:
                  t = t.up;
              }
            return { done: !0 };
          },
        };
      }
      function Li(e) {
        var t,
          n,
          r =
            (((t = e.r) === null || t === void 0 ? void 0 : t.d) || 0) -
            (((n = e.l) === null || n === void 0 ? void 0 : n.d) || 0),
          i = r > 1 ? "r" : r < -1 ? "l" : "";
        if (i) {
          var a = i === "r" ? "l" : "r",
            u = c({}, e),
            l = e[i];
          ((e.from = l.from),
            (e.to = l.to),
            (e[i] = l[i]),
            (u[i] = l[a]),
            (e[a] = u),
            (u.d = Fi(u)));
        }
        e.d = Fi(e);
      }
      function Fi(e) {
        var t = e.r,
          n = e.l;
        return (t ? (n ? Math.max(t.d, n.d) : t.d) : n ? n.d : 0) + 1;
      }
      function vn(e, t) {
        return (
          m(t).forEach(function (n) {
            e[n] ? Ut(e[n], t[n]) : (e[n] = Et(t[n]));
          }),
          e
        );
      }
      function yr(e, t) {
        return (
          e.all ||
          t.all ||
          Object.keys(e).some(function (n) {
            return t[n] && Ci(t[n], e[n]);
          })
        );
      }
      var it = {},
        gr = {},
        mr = !1;
      function bn(e, t) {
        (vn(gr, e),
          mr ||
            ((mr = !0),
            setTimeout(function () {
              mr = !1;
              var n = gr;
              ((gr = {}), vr(n, !1));
            }, 0)));
      }
      function vr(e, t) {
        t === void 0 && (t = !1);
        var n = new Set();
        if (e.all)
          for (var r = 0, i = Object.values(it); r < i.length; r++) {
            var a = i[r];
            Bi(a, e, n, t);
          }
        else
          for (var u in e) {
            var l = /^idb\:\/\/(.*)\/(.*)\//.exec(u);
            if (l) {
              var f = l[1],
                d = l[2],
                a = it["idb://".concat(f, "/").concat(d)];
              a && Bi(a, e, n, t);
            }
          }
        n.forEach(function (y) {
          return y();
        });
      }
      function Bi(e, t, n, r) {
        for (
          var i = [], a = 0, u = Object.entries(e.queries.query);
          a < u.length;
          a++
        ) {
          for (
            var l = u[a], f = l[0], d = l[1], y = [], b = 0, S = d;
            b < S.length;
            b++
          ) {
            var P = S[b];
            yr(t, P.obsSet)
              ? P.subscribers.forEach(function (A) {
                  return n.add(A);
                })
              : r && y.push(P);
          }
          r && i.push([f, y]);
        }
        if (r)
          for (var g = 0, v = i; g < v.length; g++) {
            var k = v[g],
              f = k[0],
              y = k[1];
            e.queries.query[f] = y;
          }
      }
      function ts(e) {
        var t = e._state,
          n = e._deps.indexedDB;
        if (t.isBeingOpened || e.idbdb)
          return t.dbReadyPromise.then(function () {
            return t.dbOpenError ? ae(t.dbOpenError) : e;
          });
        ((t.isBeingOpened = !0), (t.dbOpenError = null), (t.openComplete = !1));
        var r = t.openCanceller,
          i = Math.round(e.verno * 10),
          a = !1;
        function u() {
          if (t.openCanceller !== r)
            throw new $.DatabaseClosed("db.open() was cancelled");
        }
        var l = t.dbReadyResolve,
          f = null,
          d = !1,
          y = function () {
            return new B(function (S, P) {
              if ((u(), !n)) throw new $.MissingAPI();
              var g = e.name,
                v = t.autoSchema || !i ? n.open(g) : n.open(g, i);
              if (!v) throw new $.MissingAPI();
              ((v.onerror = Ae(P)),
                (v.onblocked = ie(e._fireOnBlocked)),
                (v.onupgradeneeded = ie(function (k) {
                  if (
                    ((f = v.transaction),
                    t.autoSchema && !e._options.allowEmptyDB)
                  ) {
                    ((v.onerror = Lt), f.abort(), v.result.close());
                    var A = n.deleteDatabase(g);
                    A.onsuccess = A.onerror = ie(function () {
                      P(
                        new $.NoSuchDatabase(
                          "Database ".concat(g, " doesnt exist"),
                        ),
                      );
                    });
                  } else {
                    f.onerror = Ae(P);
                    var T = k.oldVersion > Math.pow(2, 62) ? 0 : k.oldVersion;
                    ((d = T < 1),
                      (e.idbdb = v.result),
                      a && Na(e, f),
                      ja(e, T / 10, f, P));
                  }
                }, P)),
                (v.onsuccess = ie(function () {
                  f = null;
                  var k = (e.idbdb = v.result),
                    A = le(k.objectStoreNames);
                  if (A.length > 0)
                    try {
                      var T = k.transaction(Ca(A), "readonly");
                      if (t.autoSchema) qa(e, k, T);
                      else if ((gn(e, e._dbSchema, T), !za(e, T) && !a))
                        return (
                          console.warn(
                            "Dexie SchemaDiff: Schema was extended without increasing the number passed to db.version(). Dexie will add missing parts and increment native version number to workaround this.",
                          ),
                          k.close(),
                          (i = k.version + 1),
                          (a = !0),
                          S(y())
                        );
                      dn(e, T);
                    } catch {}
                  (Mt.add(e),
                    (k.onversionchange = ie(function (R) {
                      ((t.vcFired = !0), e.on("versionchange").fire(R));
                    })),
                    (k.onclose = ie(function () {
                      e.close({ disableAutoOpen: !1 });
                    })),
                    d && Qa(e._deps, g),
                    S());
                }, P)));
            }).catch(function (S) {
              switch (S?.name) {
                case "UnknownError":
                  if (t.PR1398_maxLoop > 0)
                    return (
                      t.PR1398_maxLoop--,
                      console.warn(
                        "Dexie: Workaround for Chrome UnknownError on open()",
                      ),
                      y()
                    );
                  break;
                case "VersionError":
                  if (i > 0) return ((i = 0), y());
                  break;
              }
              return B.reject(S);
            });
          },
          b = typeof navigator < "u" && !!n && n === h.indexedDB;
        return B.race([r, (b ? es() : B.resolve()).then(y)])
          .then(function () {
            return (
              u(),
              (t.onReadyBeingFired = []),
              B.resolve(
                dr(function () {
                  return e.on.ready.fire(e.vip);
                }),
              ).then(function S() {
                if (t.onReadyBeingFired.length > 0) {
                  var P = t.onReadyBeingFired.reduce(jn, te);
                  return (
                    (t.onReadyBeingFired = []),
                    B.resolve(
                      dr(function () {
                        return P(e.vip);
                      }),
                    ).then(S)
                  );
                }
              })
            );
          })
          .finally(function () {
            t.openCanceller === r &&
              ((t.onReadyBeingFired = null), (t.isBeingOpened = !1));
          })
          .catch(function (S) {
            t.dbOpenError = S;
            try {
              f && f.abort();
            } catch {}
            return (r === t.openCanceller && e._close(), ae(S));
          })
          .finally(function () {
            ((t.openComplete = !0), l());
          })
          .then(function () {
            if (d) {
              var S = {};
              (e.tables.forEach(function (P) {
                (P.schema.indexes.forEach(function (g) {
                  g.name &&
                    (S[
                      "idb://"
                        .concat(e.name, "/")
                        .concat(P.name, "/")
                        .concat(g.name)
                    ] = new pe(-1 / 0, [[[]]]));
                }),
                  (S["idb://".concat(e.name, "/").concat(P.name, "/")] = S[
                    "idb://".concat(e.name, "/").concat(P.name, "/:dels")
                  ] =
                    new pe(-1 / 0, [[[]]])));
              }),
                He(fn).fire(S),
                vr(S, !0));
            }
            return e;
          });
      }
      function br(e) {
        var t = function (u) {
            return e.next(u);
          },
          n = function (u) {
            return e.throw(u);
          },
          r = a(t),
          i = a(n);
        function a(u) {
          return function (l) {
            var f = u(l),
              d = f.value;
            return f.done
              ? d
              : !d || typeof d.then != "function"
                ? x(d)
                  ? Promise.all(d).then(r, i)
                  : r(d)
                : d.then(r, i);
          };
        }
        return a(t)();
      }
      function ns(e, t, n) {
        var r = arguments.length;
        if (r < 2) throw new $.InvalidArgument("Too few arguments");
        for (var i = new Array(r - 1); --r;) i[r - 1] = arguments[r];
        n = i.pop();
        var a = Ve(i);
        return [e, a, n];
      }
      function Mi(e, t, n, r, i) {
        return B.resolve().then(function () {
          var a = N.transless || N,
            u = e._createTransaction(t, n, e._dbSchema, r);
          u.explicit = !0;
          var l = { trans: u, transless: a };
          if (r) u.idbtrans = r.idbtrans;
          else
            try {
              (u.create(),
                (u.idbtrans._explicit = !0),
                (e._state.PR1398_maxLoop = 3));
            } catch (b) {
              return b.name === Un.InvalidState &&
                e.isOpen() &&
                --e._state.PR1398_maxLoop > 0
                ? (console.warn("Dexie: Need to reopen db"),
                  e.close({ disableAutoOpen: !1 }),
                  e.open().then(function () {
                    return Mi(e, t, n, null, i);
                  }))
                : ae(b);
            }
          var f = Mn(i);
          f && vt();
          var d,
            y = B.follow(function () {
              if (((d = i.call(u, u)), d))
                if (f) {
                  var b = Fe.bind(null, null);
                  d.then(b, b);
                } else
                  typeof d.next == "function" &&
                    typeof d.throw == "function" &&
                    (d = br(d));
            }, l);
          return (
            d && typeof d.then == "function"
              ? B.resolve(d).then(function (b) {
                  return u.active
                    ? b
                    : ae(
                        new $.PrematureCommit(
                          "Transaction committed too early. See http://bit.ly/2kdckMn",
                        ),
                      );
                })
              : y.then(function () {
                  return d;
                })
          )
            .then(function (b) {
              return (
                r && u._resolve(),
                u._completion.then(function () {
                  return b;
                })
              );
            })
            .catch(function (b) {
              return (u._reject(b), ae(b));
            });
        });
      }
      function wn(e, t, n) {
        for (var r = x(e) ? e.slice() : [e], i = 0; i < n; ++i) r.push(t);
        return r;
      }
      function rs(e) {
        return c(c({}, e), {
          table: function (t) {
            var n = e.table(t),
              r = n.schema,
              i = Object.create(null),
              a = [];
            function u(v, k, A) {
              var T = Bt(v),
                R = (i[T] = i[T] || []),
                _ = v == null ? 0 : typeof v == "string" ? 1 : v.length,
                E = k > 0,
                F = c(c({}, A), {
                  name: E
                    ? "".concat(T, "(virtual-from:").concat(A.name, ")")
                    : A.name,
                  lowLevelIndex: A,
                  isVirtual: E,
                  keyTail: k,
                  keyLength: _,
                  extractKey: ar(v),
                  unique: !E && A.unique,
                });
              if ((R.push(F), F.isPrimaryKey || a.push(F), _ > 1)) {
                var C = _ === 2 ? v[0] : v.slice(0, _ - 1);
                u(C, k + 1, A);
              }
              return (
                R.sort(function (L, U) {
                  return L.keyTail - U.keyTail;
                }),
                F
              );
            }
            var l = u(r.primaryKey.keyPath, 0, r.primaryKey);
            i[":id"] = [l];
            for (var f = 0, d = r.indexes; f < d.length; f++) {
              var y = d[f];
              u(y.keyPath, 0, y);
            }
            function b(v) {
              var k = i[Bt(v)];
              return k && k[0];
            }
            function S(v, k) {
              return {
                type: v.type === 1 ? 2 : v.type,
                lower: wn(v.lower, v.lowerOpen ? e.MAX_KEY : e.MIN_KEY, k),
                lowerOpen: !0,
                upper: wn(v.upper, v.upperOpen ? e.MIN_KEY : e.MAX_KEY, k),
                upperOpen: !0,
              };
            }
            function P(v) {
              var k = v.query.index;
              return k.isVirtual
                ? c(c({}, v), {
                    query: {
                      index: k.lowLevelIndex,
                      range: S(v.query.range, k.keyTail),
                    },
                  })
                : v;
            }
            var g = c(c({}, n), {
              schema: c(c({}, r), {
                primaryKey: l,
                indexes: a,
                getIndexByKeyPath: b,
              }),
              count: function (v) {
                return n.count(P(v));
              },
              query: function (v) {
                return n.query(P(v));
              },
              openCursor: function (v) {
                var k = v.query.index,
                  A = k.keyTail,
                  T = k.isVirtual,
                  R = k.keyLength;
                if (!T) return n.openCursor(v);
                function _(E) {
                  function F(L) {
                    L != null
                      ? E.continue(wn(L, v.reverse ? e.MAX_KEY : e.MIN_KEY, A))
                      : v.unique
                        ? E.continue(
                            E.key
                              .slice(0, R)
                              .concat(v.reverse ? e.MIN_KEY : e.MAX_KEY, A),
                          )
                        : E.continue();
                  }
                  var C = Object.create(E, {
                    continue: { value: F },
                    continuePrimaryKey: {
                      value: function (L, U) {
                        E.continuePrimaryKey(wn(L, e.MAX_KEY, A), U);
                      },
                    },
                    primaryKey: {
                      get: function () {
                        return E.primaryKey;
                      },
                    },
                    key: {
                      get: function () {
                        var L = E.key;
                        return R === 1 ? L[0] : L.slice(0, R);
                      },
                    },
                    value: {
                      get: function () {
                        return E.value;
                      },
                    },
                  });
                  return C;
                }
                return n.openCursor(P(v)).then(function (E) {
                  return E && _(E);
                });
              },
            });
            return g;
          },
        });
      }
      var is = {
        stack: "dbcore",
        name: "VirtualIndexMiddleware",
        level: 1,
        create: rs,
      };
      function wr(e, t, n, r) {
        return (
          (n = n || {}),
          (r = r || ""),
          m(e).forEach(function (i) {
            if (!D(t, i)) n[r + i] = void 0;
            else {
              var a = e[i],
                u = t[i];
              if (typeof a == "object" && typeof u == "object" && a && u) {
                var l = Fn(a),
                  f = Fn(u);
                l !== f
                  ? (n[r + i] = t[i])
                  : l === "Object"
                    ? wr(a, u, n, r + i + ".")
                    : a !== u && (n[r + i] = t[i]);
              } else a !== u && (n[r + i] = t[i]);
            }
          }),
          m(t).forEach(function (i) {
            D(e, i) || (n[r + i] = t[i]);
          }),
          n
        );
      }
      function xr(e, t) {
        return t.type === "delete"
          ? t.keys
          : t.keys || t.values.map(e.extractKey);
      }
      var os = {
        stack: "dbcore",
        name: "HooksMiddleware",
        level: 2,
        create: function (e) {
          return c(c({}, e), {
            table: function (t) {
              var n = e.table(t),
                r = n.schema.primaryKey,
                i = c(c({}, n), {
                  mutate: function (a) {
                    var u = N.trans,
                      l = u.table(t).hook,
                      f = l.deleting,
                      d = l.creating,
                      y = l.updating;
                    switch (a.type) {
                      case "add":
                        if (d.fire === te) break;
                        return u._promise(
                          "readwrite",
                          function () {
                            return b(a);
                          },
                          !0,
                        );
                      case "put":
                        if (d.fire === te && y.fire === te) break;
                        return u._promise(
                          "readwrite",
                          function () {
                            return b(a);
                          },
                          !0,
                        );
                      case "delete":
                        if (f.fire === te) break;
                        return u._promise(
                          "readwrite",
                          function () {
                            return b(a);
                          },
                          !0,
                        );
                      case "deleteRange":
                        if (f.fire === te) break;
                        return u._promise(
                          "readwrite",
                          function () {
                            return S(a);
                          },
                          !0,
                        );
                    }
                    return n.mutate(a);
                    function b(g) {
                      var v = N.trans,
                        k = g.keys || xr(r, g);
                      if (!k) throw new Error("Keys missing");
                      return (
                        (g =
                          g.type === "add" || g.type === "put"
                            ? c(c({}, g), { keys: k })
                            : c({}, g)),
                        g.type !== "delete" && (g.values = p([], g.values, !0)),
                        g.keys && (g.keys = p([], g.keys, !0)),
                        as(n, g, k).then(function (A) {
                          var T = k.map(function (R, _) {
                            var E = A[_],
                              F = { onerror: null, onsuccess: null };
                            if (g.type === "delete") f.fire.call(F, R, E, v);
                            else if (g.type === "add" || E === void 0) {
                              var C = d.fire.call(F, R, g.values[_], v);
                              R == null &&
                                C != null &&
                                ((R = C),
                                (g.keys[_] = R),
                                r.outbound || re(g.values[_], r.keyPath, R));
                            } else {
                              var L = wr(E, g.values[_]),
                                U = y.fire.call(F, L, R, E, v);
                              if (U) {
                                var Z = g.values[_];
                                Object.keys(U).forEach(function (G) {
                                  D(Z, G) ? (Z[G] = U[G]) : re(Z, G, U[G]);
                                });
                              }
                            }
                            return F;
                          });
                          return n
                            .mutate(g)
                            .then(function (R) {
                              for (
                                var _ = R.failures,
                                  E = R.results,
                                  F = R.numFailures,
                                  C = R.lastResult,
                                  L = 0;
                                L < k.length;
                                ++L
                              ) {
                                var U = E ? E[L] : k[L],
                                  Z = T[L];
                                U == null
                                  ? Z.onerror && Z.onerror(_[L])
                                  : Z.onsuccess &&
                                    Z.onsuccess(
                                      g.type === "put" && A[L]
                                        ? g.values[L]
                                        : U,
                                    );
                              }
                              return {
                                failures: _,
                                results: E,
                                numFailures: F,
                                lastResult: C,
                              };
                            })
                            .catch(function (R) {
                              return (
                                T.forEach(function (_) {
                                  return _.onerror && _.onerror(R);
                                }),
                                Promise.reject(R)
                              );
                            });
                        })
                      );
                    }
                    function S(g) {
                      return P(g.trans, g.range, 1e4);
                    }
                    function P(g, v, k) {
                      return n
                        .query({
                          trans: g,
                          values: !1,
                          query: { index: r, range: v },
                          limit: k,
                        })
                        .then(function (A) {
                          var T = A.result;
                          return b({ type: "delete", keys: T, trans: g }).then(
                            function (R) {
                              return R.numFailures > 0
                                ? Promise.reject(R.failures[0])
                                : T.length < k
                                  ? {
                                      failures: [],
                                      numFailures: 0,
                                      lastResult: void 0,
                                    }
                                  : P(
                                      g,
                                      c(c({}, v), {
                                        lower: T[T.length - 1],
                                        lowerOpen: !0,
                                      }),
                                      k,
                                    );
                            },
                          );
                        });
                    }
                  },
                });
              return i;
            },
          });
        },
      };
      function as(e, t, n) {
        return t.type === "add"
          ? Promise.resolve([])
          : e.getMany({ trans: t.trans, keys: n, cache: "immutable" });
      }
      function Hi(e, t, n) {
        try {
          if (!t || t.keys.length < e.length) return null;
          for (var r = [], i = 0, a = 0; i < t.keys.length && a < e.length; ++i)
            J(t.keys[i], e[a]) === 0 &&
              (r.push(n ? Ye(t.values[i]) : t.values[i]), ++a);
          return r.length === e.length ? r : null;
        } catch {
          return null;
        }
      }
      var ss = {
        stack: "dbcore",
        level: -1,
        create: function (e) {
          return {
            table: function (t) {
              var n = e.table(t);
              return c(c({}, n), {
                getMany: function (r) {
                  if (!r.cache) return n.getMany(r);
                  var i = Hi(r.keys, r.trans._cache, r.cache === "clone");
                  return i
                    ? B.resolve(i)
                    : n.getMany(r).then(function (a) {
                        return (
                          (r.trans._cache = {
                            keys: r.keys,
                            values: r.cache === "clone" ? Ye(a) : a,
                          }),
                          a
                        );
                      });
                },
                mutate: function (r) {
                  return (
                    r.type !== "add" && (r.trans._cache = null),
                    n.mutate(r)
                  );
                },
              });
            },
          };
        },
      };
      function Ui(e, t) {
        return (
          e.trans.mode === "readonly" &&
          !!e.subscr &&
          !e.trans.explicit &&
          e.trans.db._options.cache !== "disabled" &&
          !t.schema.primaryKey.outbound
        );
      }
      function ji(e, t) {
        switch (e) {
          case "query":
            return t.values && !t.unique;
          case "get":
            return !1;
          case "getMany":
            return !1;
          case "count":
            return !1;
          case "openCursor":
            return !1;
        }
      }
      var us = {
        stack: "dbcore",
        level: 0,
        name: "Observability",
        create: function (e) {
          var t = e.schema.name,
            n = new pe(e.MIN_KEY, e.MAX_KEY);
          return c(c({}, e), {
            transaction: function (r, i, a) {
              if (N.subscr && i !== "readonly")
                throw new $.ReadOnly(
                  "Readwrite transaction in liveQuery context. Querier source: ".concat(
                    N.querier,
                  ),
                );
              return e.transaction(r, i, a);
            },
            table: function (r) {
              var i = e.table(r),
                a = i.schema,
                u = a.primaryKey,
                l = a.indexes,
                f = u.extractKey,
                d = u.outbound,
                y =
                  u.autoIncrement &&
                  l.filter(function (g) {
                    return g.compound && g.keyPath.includes(u.keyPath);
                  }),
                b = c(c({}, i), {
                  mutate: function (g) {
                    var v,
                      k,
                      A = g.trans,
                      T = g.mutatedParts || (g.mutatedParts = {}),
                      R = function (z) {
                        var V = "idb://"
                          .concat(t, "/")
                          .concat(r, "/")
                          .concat(z);
                        return T[V] || (T[V] = new pe());
                      },
                      _ = R(""),
                      E = R(":dels"),
                      F = g.type,
                      C =
                        g.type === "deleteRange"
                          ? [g.range]
                          : g.type === "delete"
                            ? [g.keys]
                            : g.values.length < 50
                              ? [
                                  xr(u, g).filter(function (z) {
                                    return z != null;
                                  }),
                                  g.values,
                                ]
                              : [],
                      L = C[0],
                      U = C[1],
                      Z = g.trans._cache;
                    if (x(L)) {
                      _.addKeys(L);
                      var G =
                        F === "delete" || L.length === U.length
                          ? Hi(L, Z)
                          : null;
                      (G || E.addKeys(L), (G || U) && cs(R, a, G, U));
                    } else if (L) {
                      var j = {
                        from:
                          (v = L.lower) !== null && v !== void 0
                            ? v
                            : e.MIN_KEY,
                        to:
                          (k = L.upper) !== null && k !== void 0
                            ? k
                            : e.MAX_KEY,
                      };
                      (E.add(j), _.add(j));
                    } else
                      (_.add(n),
                        E.add(n),
                        a.indexes.forEach(function (z) {
                          return R(z.name).add(n);
                        }));
                    return i.mutate(g).then(function (z) {
                      return (
                        L &&
                          (g.type === "add" || g.type === "put") &&
                          (_.addKeys(z.results),
                          y &&
                            y.forEach(function (V) {
                              for (
                                var ne = g.values.map(function (ge) {
                                    return V.extractKey(ge);
                                  }),
                                  W = V.keyPath.findIndex(function (ge) {
                                    return ge === u.keyPath;
                                  }),
                                  se = 0,
                                  we = z.results.length;
                                se < we;
                                ++se
                              )
                                ne[se][W] = z.results[se];
                              R(V.name).addKeys(ne);
                            })),
                        (A.mutatedParts = vn(A.mutatedParts || {}, T)),
                        z
                      );
                    });
                  },
                }),
                S = function (g) {
                  var v,
                    k,
                    A = g.query,
                    T = A.index,
                    R = A.range;
                  return [
                    T,
                    new pe(
                      (v = R.lower) !== null && v !== void 0 ? v : e.MIN_KEY,
                      (k = R.upper) !== null && k !== void 0 ? k : e.MAX_KEY,
                    ),
                  ];
                },
                P = {
                  get: function (g) {
                    return [u, new pe(g.key)];
                  },
                  getMany: function (g) {
                    return [u, new pe().addKeys(g.keys)];
                  },
                  count: S,
                  query: S,
                  openCursor: S,
                };
              return (
                m(P).forEach(function (g) {
                  b[g] = function (v) {
                    var k = N.subscr,
                      A = !!k,
                      T = Ui(N, i) && ji(g, v),
                      R = T ? (v.obsSet = {}) : k;
                    if (A) {
                      var _ = function (G) {
                          var j = "idb://"
                            .concat(t, "/")
                            .concat(r, "/")
                            .concat(G);
                          return R[j] || (R[j] = new pe());
                        },
                        E = _(""),
                        F = _(":dels"),
                        C = P[g](v),
                        L = C[0],
                        U = C[1];
                      if (
                        (g === "query" && L.isPrimaryKey && !v.values
                          ? F.add(U)
                          : _(L.name || "").add(U),
                        !L.isPrimaryKey)
                      )
                        if (g === "count") F.add(n);
                        else {
                          var Z =
                            g === "query" &&
                            d &&
                            v.values &&
                            i.query(c(c({}, v), { values: !1 }));
                          return i[g].apply(this, arguments).then(function (G) {
                            if (g === "query") {
                              if (d && v.values)
                                return Z.then(function (ne) {
                                  var W = ne.result;
                                  return (E.addKeys(W), G);
                                });
                              var j = v.values ? G.result.map(f) : G.result;
                              v.values ? E.addKeys(j) : F.addKeys(j);
                            } else if (g === "openCursor") {
                              var z = G,
                                V = v.values;
                              return (
                                z &&
                                Object.create(z, {
                                  key: {
                                    get: function () {
                                      return (F.addKey(z.primaryKey), z.key);
                                    },
                                  },
                                  primaryKey: {
                                    get: function () {
                                      var ne = z.primaryKey;
                                      return (F.addKey(ne), ne);
                                    },
                                  },
                                  value: {
                                    get: function () {
                                      return (
                                        V && E.addKey(z.primaryKey),
                                        z.value
                                      );
                                    },
                                  },
                                })
                              );
                            }
                            return G;
                          });
                        }
                    }
                    return i[g].apply(this, arguments);
                  };
                }),
                b
              );
            },
          });
        },
      };
      function cs(e, t, n, r) {
        function i(a) {
          var u = e(a.name || "");
          function l(d) {
            return d != null ? a.extractKey(d) : null;
          }
          var f = function (d) {
            return a.multiEntry && x(d)
              ? d.forEach(function (y) {
                  return u.addKey(y);
                })
              : u.addKey(d);
          };
          (n || r).forEach(function (d, y) {
            var b = n && l(n[y]),
              S = r && l(r[y]);
            J(b, S) !== 0 && (b != null && f(b), S != null && f(S));
          });
        }
        t.indexes.forEach(i);
      }
      function Ni(e, t, n) {
        if (n.numFailures === 0) return t;
        if (t.type === "deleteRange") return null;
        var r = t.keys
          ? t.keys.length
          : "values" in t && t.values
            ? t.values.length
            : 1;
        if (n.numFailures === r) return null;
        var i = c({}, t);
        return (
          x(i.keys) &&
            (i.keys = i.keys.filter(function (a, u) {
              return !(u in n.failures);
            })),
          "values" in i &&
            x(i.values) &&
            (i.values = i.values.filter(function (a, u) {
              return !(u in n.failures);
            })),
          i
        );
      }
      function ls(e, t) {
        return t.lower === void 0
          ? !0
          : t.lowerOpen
            ? J(e, t.lower) > 0
            : J(e, t.lower) >= 0;
      }
      function fs(e, t) {
        return t.upper === void 0
          ? !0
          : t.upperOpen
            ? J(e, t.upper) < 0
            : J(e, t.upper) <= 0;
      }
      function Sr(e, t) {
        return ls(e, t) && fs(e, t);
      }
      function Gi(e, t, n, r, i, a) {
        if (!n || n.length === 0) return e;
        var u = t.query.index,
          l = u.multiEntry,
          f = t.query.range,
          d = r.schema.primaryKey,
          y = d.extractKey,
          b = u.extractKey,
          S = (u.lowLevelIndex || u).extractKey,
          P = n.reduce(function (v, k) {
            var A = v,
              T = [];
            if (k.type === "add" || k.type === "put")
              for (var R = new pe(), _ = k.values.length - 1; _ >= 0; --_) {
                var E = k.values[_],
                  F = y(E);
                if (!R.hasKey(F)) {
                  var C = b(E);
                  (l && x(C)
                    ? C.some(function (j) {
                        return Sr(j, f);
                      })
                    : Sr(C, f)) && (R.addKey(F), T.push(E));
                }
              }
            switch (k.type) {
              case "add": {
                var L = new pe().addKeys(
                  t.values
                    ? v.map(function (j) {
                        return y(j);
                      })
                    : v,
                );
                A = v.concat(
                  t.values
                    ? T.filter(function (j) {
                        var z = y(j);
                        return L.hasKey(z) ? !1 : (L.addKey(z), !0);
                      })
                    : T.map(function (j) {
                        return y(j);
                      }).filter(function (j) {
                        return L.hasKey(j) ? !1 : (L.addKey(j), !0);
                      }),
                );
                break;
              }
              case "put": {
                var U = new pe().addKeys(
                  k.values.map(function (j) {
                    return y(j);
                  }),
                );
                A = v
                  .filter(function (j) {
                    return !U.hasKey(t.values ? y(j) : j);
                  })
                  .concat(
                    t.values
                      ? T
                      : T.map(function (j) {
                          return y(j);
                        }),
                  );
                break;
              }
              case "delete":
                var Z = new pe().addKeys(k.keys);
                A = v.filter(function (j) {
                  return !Z.hasKey(t.values ? y(j) : j);
                });
                break;
              case "deleteRange":
                var G = k.range;
                A = v.filter(function (j) {
                  return !Sr(y(j), G);
                });
                break;
            }
            return A;
          }, e);
        if (P === e) return e;
        var g = function (v, k) {
          return J(S(v), S(k)) || J(y(v), y(k));
        };
        return (
          P.sort(
            t.direction === "prev" || t.direction === "prevunique"
              ? function (v, k) {
                  return g(k, v);
                }
              : g,
          ),
          t.limit &&
            t.limit < 1 / 0 &&
            (P.length > t.limit
              ? (P.length = t.limit)
              : e.length === t.limit && P.length < t.limit && (i.dirty = !0)),
          a ? Object.freeze(P) : P
        );
      }
      function Wi(e, t) {
        return (
          J(e.lower, t.lower) === 0 &&
          J(e.upper, t.upper) === 0 &&
          !!e.lowerOpen == !!t.lowerOpen &&
          !!e.upperOpen == !!t.upperOpen
        );
      }
      function ds(e, t, n, r) {
        if (e === void 0) return t !== void 0 ? -1 : 0;
        if (t === void 0) return 1;
        var i = J(e, t);
        if (i === 0) {
          if (n && r) return 0;
          if (n) return 1;
          if (r) return -1;
        }
        return i;
      }
      function ps(e, t, n, r) {
        if (e === void 0) return t !== void 0 ? 1 : 0;
        if (t === void 0) return -1;
        var i = J(e, t);
        if (i === 0) {
          if (n && r) return 0;
          if (n) return -1;
          if (r) return 1;
        }
        return i;
      }
      function hs(e, t) {
        return (
          ds(e.lower, t.lower, e.lowerOpen, t.lowerOpen) <= 0 &&
          ps(e.upper, t.upper, e.upperOpen, t.upperOpen) >= 0
        );
      }
      function ys(e, t, n, r) {
        var i,
          a = it["idb://".concat(e, "/").concat(t)];
        if (!a) return [];
        var u = a.queries[n];
        if (!u) return [null, !1, a, null];
        var l = r.query ? r.query.index.name : null,
          f = u[l || ""];
        if (!f) return [null, !1, a, null];
        switch (n) {
          case "query":
            var d = (i = r.direction) !== null && i !== void 0 ? i : "next",
              y = f.find(function (P) {
                var g;
                return (
                  P.req.limit === r.limit &&
                  P.req.values === r.values &&
                  ((g = P.req.direction) !== null && g !== void 0
                    ? g
                    : "next") === d &&
                  Wi(P.req.query.range, r.query.range)
                );
              });
            if (y) return [y, !0, a, f];
            var b = f.find(function (P) {
              var g,
                v = "limit" in P.req ? P.req.limit : 1 / 0;
              return (
                v >= r.limit &&
                ((g = P.req.direction) !== null && g !== void 0
                  ? g
                  : "next") === d &&
                (r.values ? P.req.values : !0) &&
                hs(P.req.query.range, r.query.range)
              );
            });
            return [b, !1, a, f];
          case "count":
            var S = f.find(function (P) {
              return Wi(P.req.query.range, r.query.range);
            });
            return [S, !!S, a, f];
        }
      }
      function gs(e, t, n, r) {
        (e.subscribers.add(n),
          r.addEventListener("abort", function () {
            (e.subscribers.delete(n), e.subscribers.size === 0 && ms(e, t));
          }));
      }
      function ms(e, t) {
        setTimeout(function () {
          e.subscribers.size === 0 && Xe(t, e);
        }, 3e3);
      }
      var vs = {
        stack: "dbcore",
        level: 0,
        name: "Cache",
        create: function (e) {
          var t = e.schema.name,
            n = c(c({}, e), {
              transaction: function (r, i, a) {
                var u = e.transaction(r, i, a);
                if (i === "readwrite") {
                  var l = new AbortController(),
                    f = l.signal,
                    d = function (y) {
                      return function () {
                        if ((l.abort(), i === "readwrite")) {
                          for (
                            var b = new Set(), S = 0, P = r;
                            S < P.length;
                            S++
                          ) {
                            var g = P[S],
                              v = it["idb://".concat(t, "/").concat(g)];
                            if (v) {
                              var k = e.table(g),
                                A = v.optimisticOps.filter(function (V) {
                                  return V.trans === u;
                                });
                              if (u._explicit && y && u.mutatedParts)
                                for (
                                  var T = 0, R = Object.values(v.queries.query);
                                  T < R.length;
                                  T++
                                )
                                  for (
                                    var _ = R[T], E = 0, F = _.slice();
                                    E < F.length;
                                    E++
                                  ) {
                                    var C = F[E];
                                    yr(C.obsSet, u.mutatedParts) &&
                                      (Xe(_, C),
                                      C.subscribers.forEach(function (V) {
                                        return b.add(V);
                                      }));
                                  }
                              else if (A.length > 0) {
                                v.optimisticOps = v.optimisticOps.filter(
                                  function (V) {
                                    return V.trans !== u;
                                  },
                                );
                                for (
                                  var L = 0, U = Object.values(v.queries.query);
                                  L < U.length;
                                  L++
                                )
                                  for (
                                    var _ = U[L], Z = 0, G = _.slice();
                                    Z < G.length;
                                    Z++
                                  ) {
                                    var C = G[Z];
                                    if (C.res != null && u.mutatedParts)
                                      if (y && !C.dirty) {
                                        var j = Object.isFrozen(C.res),
                                          z = Gi(C.res, C.req, A, k, C, j);
                                        C.dirty
                                          ? (Xe(_, C),
                                            C.subscribers.forEach(function (W) {
                                              return b.add(W);
                                            }))
                                          : z !== C.res &&
                                            ((C.res = z),
                                            (C.promise = B.resolve({
                                              result: z,
                                            })));
                                      } else
                                        (C.dirty && Xe(_, C),
                                          C.subscribers.forEach(function (W) {
                                            return b.add(W);
                                          }));
                                  }
                              }
                            }
                          }
                          b.forEach(function (V) {
                            return V();
                          });
                        }
                      };
                    };
                  (u.addEventListener("abort", d(!1), { signal: f }),
                    u.addEventListener("error", d(!1), { signal: f }),
                    u.addEventListener("complete", d(!0), { signal: f }));
                }
                return u;
              },
              table: function (r) {
                var i = e.table(r),
                  a = i.schema.primaryKey,
                  u = c(c({}, i), {
                    mutate: function (l) {
                      var f = N.trans;
                      if (
                        a.outbound ||
                        f.db._options.cache === "disabled" ||
                        f.explicit ||
                        f.idbtrans.mode !== "readwrite"
                      )
                        return i.mutate(l);
                      var d = it["idb://".concat(t, "/").concat(r)];
                      if (!d) return i.mutate(l);
                      var y = i.mutate(l);
                      return (
                        (l.type === "add" || l.type === "put") &&
                        (l.values.length >= 50 ||
                          xr(a, l).some(function (b) {
                            return b == null;
                          }))
                          ? y.then(function (b) {
                              var S = c(c({}, l), {
                                  values: l.values.map(function (g, v) {
                                    var k;
                                    if (b.failures[v]) return g;
                                    var A =
                                      !(
                                        (k = a.keyPath) === null || k === void 0
                                      ) && k.includes(".")
                                        ? Ye(g)
                                        : c({}, g);
                                    return (re(A, a.keyPath, b.results[v]), A);
                                  }),
                                }),
                                P = Ni(d, S, b);
                              (d.optimisticOps.push(P),
                                queueMicrotask(function () {
                                  return l.mutatedParts && bn(l.mutatedParts);
                                }));
                            })
                          : (d.optimisticOps.push(l),
                            l.mutatedParts && bn(l.mutatedParts),
                            y.then(function (b) {
                              if (b.numFailures > 0) {
                                Xe(d.optimisticOps, l);
                                var S = Ni(d, l, b);
                                (S && d.optimisticOps.push(S),
                                  l.mutatedParts && bn(l.mutatedParts));
                              }
                            }),
                            y.catch(function () {
                              (Xe(d.optimisticOps, l),
                                l.mutatedParts && bn(l.mutatedParts));
                            })),
                        y
                      );
                    },
                    query: function (l) {
                      var f;
                      if (!Ui(N, i) || !ji("query", l)) return i.query(l);
                      var d =
                          ((f = N.trans) === null || f === void 0
                            ? void 0
                            : f.db._options.cache) === "immutable",
                        y = N,
                        b = y.requery,
                        S = y.signal,
                        P = ys(t, r, "query", l),
                        g = P[0],
                        v = P[1],
                        k = P[2],
                        A = P[3];
                      if (g && v) g.obsSet = l.obsSet;
                      else {
                        var T = i
                          .query(l)
                          .then(function (R) {
                            var _ = R.result;
                            if ((g && (g.res = _), d)) {
                              for (var E = 0, F = _.length; E < F; ++E)
                                Object.freeze(_[E]);
                              Object.freeze(_);
                            }
                            return R;
                          })
                          .catch(function (R) {
                            return (A && g && Xe(A, g), Promise.reject(R));
                          });
                        ((g = {
                          obsSet: l.obsSet,
                          promise: T,
                          subscribers: new Set(),
                          type: "query",
                          req: l,
                          dirty: !1,
                        }),
                          A
                            ? A.push(g)
                            : ((A = [g]),
                              k ||
                                (k = it["idb://".concat(t, "/").concat(r)] =
                                  {
                                    queries: { query: {}, count: {} },
                                    objs: new Map(),
                                    optimisticOps: [],
                                    unsignaledParts: {},
                                  }),
                              (k.queries.query[l.query.index.name || ""] = A)));
                      }
                      return (
                        gs(g, A, b, S),
                        g.promise.then(function (R) {
                          var _ = Gi(R.result, l, k?.optimisticOps, i, g, d);
                          return { result: d ? _ : Ye(_) };
                        })
                      );
                    },
                  });
                return u;
              },
            });
          return n;
        },
      };
      function xn(e, t) {
        return new Proxy(e, {
          get: function (n, r, i) {
            return r === "db" ? t : Reflect.get(n, r, i);
          },
        });
      }
      var De = (function () {
          function e(t, n) {
            var r = this;
            ((this._middlewares = {}), (this.verno = 0));
            var i = e.dependencies;
            ((this._options = n =
              c(
                {
                  addons: e.addons,
                  autoOpen: !0,
                  indexedDB: i.indexedDB,
                  IDBKeyRange: i.IDBKeyRange,
                  cache: "cloned",
                  maxConnections: vi,
                },
                n,
              )),
              (this._deps = {
                indexedDB: n.indexedDB,
                IDBKeyRange: n.IDBKeyRange,
              }));
            var a = n.addons;
            ((this._dbSchema = {}),
              (this._versions = []),
              (this._storeNames = []),
              (this._allTables = {}),
              (this.idbdb = null),
              (this._novip = this));
            var u = {
              dbOpenError: null,
              isBeingOpened: !1,
              onReadyBeingFired: null,
              openComplete: !1,
              dbReadyResolve: te,
              dbReadyPromise: null,
              cancelOpen: te,
              openCanceller: null,
              autoSchema: !0,
              PR1398_maxLoop: 3,
              autoOpen: n.autoOpen,
            };
            ((u.dbReadyPromise = new B(function (f) {
              u.dbReadyResolve = f;
            })),
              (u.openCanceller = new B(function (f, d) {
                u.cancelOpen = d;
              })),
              (this._state = u),
              (this.name = t),
              (this.on = Kt(
                this,
                "populate",
                "blocked",
                "versionchange",
                "close",
                { ready: [jn, te] },
              )),
              (this.once = function (f, d) {
                var y = function () {
                  for (var b = [], S = 0; S < arguments.length; S++)
                    b[S] = arguments[S];
                  (r.on(f).unsubscribe(y), d.apply(r, b));
                };
                return r.on(f, y);
              }),
              (this.on.ready.subscribe = ee(
                this.on.ready.subscribe,
                function (f) {
                  return function (d, y) {
                    e.vip(function () {
                      var b = r._state;
                      if (b.openComplete)
                        (b.dbOpenError || B.resolve().then(d), y && f(d));
                      else if (b.onReadyBeingFired)
                        (b.onReadyBeingFired.push(d), y && f(d));
                      else {
                        f(d);
                        var S = r;
                        y ||
                          f(function P() {
                            (S.on.ready.unsubscribe(d),
                              S.on.ready.unsubscribe(P));
                          });
                      }
                    });
                  };
                },
              )),
              (this.Collection = _a(this)),
              (this.Table = Sa(this)),
              (this.Transaction = Ka(this)),
              (this.Version = Ya(this)),
              (this.WhereClause = Oa(this)),
              this.on("versionchange", function (f) {
                (f.newVersion > 0
                  ? console.warn(
                      "Another connection wants to upgrade database '".concat(
                        r.name,
                        "'. Closing db now to resume the upgrade.",
                      ),
                    )
                  : console.warn(
                      "Another connection wants to delete database '".concat(
                        r.name,
                        "'. Closing db now to resume the delete request.",
                      ),
                    ),
                  r.close({ disableAutoOpen: !1 }));
              }),
              this.on("blocked", function (f) {
                !f.newVersion || f.newVersion < f.oldVersion
                  ? console.warn(
                      "Dexie.delete('".concat(r.name, "') was blocked"),
                    )
                  : console.warn(
                      "Upgrade '"
                        .concat(
                          r.name,
                          "' blocked by other connection holding version ",
                        )
                        .concat(f.oldVersion / 10),
                    );
              }),
              (this._maxKey = Ft(n.IDBKeyRange)),
              (this._createTransaction = function (f, d, y, b) {
                return new r.Transaction(
                  f,
                  d,
                  y,
                  r._options.chromeTransactionDurability,
                  b,
                );
              }),
              (this._fireOnBlocked = function (f) {
                (r.on("blocked").fire(f),
                  Mt.toArray()
                    .filter(function (d) {
                      return d.name === r.name && d !== r && !d._state.vcFired;
                    })
                    .map(function (d) {
                      return d.on("versionchange").fire(f);
                    }));
              }),
              this.use(ss),
              this.use(vs),
              this.use(us),
              this.use(is),
              this.use(os));
            var l = new Proxy(this, {
              get: function (f, d, y) {
                if (d === "_vip") return !0;
                if (d === "table")
                  return function (S) {
                    return xn(r.table(S), l);
                  };
                var b = Reflect.get(f, d, y);
                return b instanceof ki
                  ? xn(b, l)
                  : d === "tables"
                    ? b.map(function (S) {
                        return xn(S, l);
                      })
                    : d === "_createTransaction"
                      ? function () {
                          var S = b.apply(this, arguments);
                          return xn(S, l);
                        }
                      : b;
              },
            });
            ((this.vip = l),
              a.forEach(function (f) {
                return f(r);
              }));
          }
          return (
            (e.prototype.version = function (t) {
              if (isNaN(t) || t < 0.1)
                throw new $.Type("Given version is not a positive number");
              if (
                ((t = Math.round(t * 10) / 10),
                this.idbdb || this._state.isBeingOpened)
              )
                throw new $.Schema("Cannot add version when database is open");
              this.verno = Math.max(this.verno, t);
              var n = this._versions,
                r = n.filter(function (i) {
                  return i._cfg.version === t;
                })[0];
              return (
                r ||
                ((r = new this.Version(t)),
                n.push(r),
                n.sort(Ua),
                r.stores({}),
                (this._state.autoSchema = !1),
                r)
              );
            }),
            (e.prototype._whenReady = function (t) {
              var n = this;
              return this.idbdb &&
                (this._state.openComplete || N.letThrough || this._vip)
                ? t()
                : new B(function (r, i) {
                    if (n._state.openComplete)
                      return i(new $.DatabaseClosed(n._state.dbOpenError));
                    if (!n._state.isBeingOpened) {
                      if (!n._state.autoOpen) {
                        i(new $.DatabaseClosed());
                        return;
                      }
                      n.open().catch(te);
                    }
                    n._state.dbReadyPromise.then(r, i);
                  }).then(t);
            }),
            (e.prototype.use = function (t) {
              var n = t.stack,
                r = t.create,
                i = t.level,
                a = t.name;
              a && this.unuse({ stack: n, name: a });
              var u = this._middlewares[n] || (this._middlewares[n] = []);
              return (
                u.push({ stack: n, create: r, level: i ?? 10, name: a }),
                u.sort(function (l, f) {
                  return l.level - f.level;
                }),
                this
              );
            }),
            (e.prototype.unuse = function (t) {
              var n = t.stack,
                r = t.name,
                i = t.create;
              return (
                n &&
                  this._middlewares[n] &&
                  (this._middlewares[n] = this._middlewares[n].filter(
                    function (a) {
                      return i ? a.create !== i : r ? a.name !== r : !1;
                    },
                  )),
                this
              );
            }),
            (e.prototype.open = function () {
              var t = this;
              return tt(Te, function () {
                return ts(t);
              });
            }),
            (e.prototype._close = function () {
              this.on.close.fire(new CustomEvent("close"));
              var t = this._state;
              if ((Mt.remove(this), this.idbdb)) {
                try {
                  this.idbdb.close();
                } catch {}
                this.idbdb = null;
              }
              t.isBeingOpened ||
                ((t.dbReadyPromise = new B(function (n) {
                  t.dbReadyResolve = n;
                })),
                (t.openCanceller = new B(function (n, r) {
                  t.cancelOpen = r;
                })));
            }),
            (e.prototype.close = function (t) {
              var n = t === void 0 ? { disableAutoOpen: !0 } : t,
                r = n.disableAutoOpen,
                i = this._state;
              r
                ? (i.isBeingOpened && i.cancelOpen(new $.DatabaseClosed()),
                  this._close(),
                  (i.autoOpen = !1),
                  (i.dbOpenError = new $.DatabaseClosed()))
                : (this._close(),
                  (i.autoOpen = this._options.autoOpen || i.isBeingOpened),
                  (i.openComplete = !1),
                  (i.dbOpenError = null));
            }),
            (e.prototype.delete = function (t) {
              var n = this;
              t === void 0 && (t = { disableAutoOpen: !0 });
              var r = arguments.length > 0 && typeof arguments[0] != "object",
                i = this._state;
              return new B(function (a, u) {
                var l = function () {
                  n.close(t);
                  var f = n._deps.indexedDB.deleteDatabase(n.name);
                  ((f.onsuccess = ie(function () {
                    (Ja(n._deps, n.name), a());
                  })),
                    (f.onerror = Ae(u)),
                    (f.onblocked = n._fireOnBlocked));
                };
                if (r)
                  throw new $.InvalidArgument(
                    "Invalid closeOptions argument to db.delete()",
                  );
                i.isBeingOpened ? i.dbReadyPromise.then(l) : l();
              });
            }),
            (e.prototype.backendDB = function () {
              return this.idbdb;
            }),
            (e.prototype.isOpen = function () {
              return this.idbdb !== null;
            }),
            (e.prototype.hasBeenClosed = function () {
              var t = this._state.dbOpenError;
              return t && t.name === "DatabaseClosedError";
            }),
            (e.prototype.hasFailed = function () {
              return this._state.dbOpenError !== null;
            }),
            (e.prototype.dynamicallyOpened = function () {
              return this._state.autoSchema;
            }),
            Object.defineProperty(e.prototype, "tables", {
              get: function () {
                var t = this;
                return m(this._allTables).map(function (n) {
                  return t._allTables[n];
                });
              },
              enumerable: !1,
              configurable: !0,
            }),
            (e.prototype.transaction = function () {
              var t = ns.apply(this, arguments);
              return this._transaction.apply(this, t);
            }),
            (e.prototype._transaction = function (t, n, r) {
              var i = this,
                a = N.trans;
              (!a || a.db !== this || t.indexOf("!") !== -1) && (a = null);
              var u = t.indexOf("?") !== -1;
              t = t.replace("!", "").replace("?", "");
              var l, f;
              try {
                if (
                  ((f = n.map(function (y) {
                    var b = y instanceof i.Table ? y.name : y;
                    if (typeof b != "string")
                      throw new TypeError(
                        "Invalid table argument to Dexie.transaction(). Only Table or String are allowed",
                      );
                    return b;
                  })),
                  t == "r" || t === Jn)
                )
                  l = Jn;
                else if (t == "rw" || t == er) l = er;
                else
                  throw new $.InvalidArgument("Invalid transaction mode: " + t);
                if (a) {
                  if (a.mode === Jn && l === er)
                    if (u) a = null;
                    else
                      throw new $.SubTransaction(
                        "Cannot enter a sub-transaction with READWRITE mode when parent transaction is READONLY",
                      );
                  (a &&
                    f.forEach(function (y) {
                      if (a && a.storeNames.indexOf(y) === -1)
                        if (u) a = null;
                        else
                          throw new $.SubTransaction(
                            "Table " +
                              y +
                              " not included in parent transaction.",
                          );
                    }),
                    u && a && !a.active && (a = null));
                }
              } catch (y) {
                return a
                  ? a._promise(null, function (b, S) {
                      S(y);
                    })
                  : ae(y);
              }
              var d = Mi.bind(null, this, l, f, a, r);
              return a
                ? a._promise(l, d, "lock")
                : N.trans
                  ? tt(N.transless, function () {
                      return i._whenReady(d);
                    })
                  : this._whenReady(d);
            }),
            (e.prototype.table = function (t) {
              if (!D(this._allTables, t))
                throw new $.InvalidTable("Table ".concat(t, " does not exist"));
              return this._allTables[t];
            }),
            e
          );
        })(),
        bs =
          typeof Symbol < "u" && "observable" in Symbol
            ? Symbol.observable
            : "@@observable",
        ws = (function () {
          function e(t) {
            this._subscribe = t;
          }
          return (
            (e.prototype.subscribe = function (t, n, r) {
              return this._subscribe(
                !t || typeof t == "function"
                  ? { next: t, error: n, complete: r }
                  : t,
              );
            }),
            (e.prototype[bs] = function () {
              return this;
            }),
            e
          );
        })(),
        Sn;
      try {
        Sn = {
          indexedDB:
            h.indexedDB || h.mozIndexedDB || h.webkitIndexedDB || h.msIndexedDB,
          IDBKeyRange: h.IDBKeyRange || h.webkitIDBKeyRange,
        };
      } catch {
        Sn = { indexedDB: null, IDBKeyRange: null };
      }
      function $i(e) {
        var t = !1,
          n,
          r = new ws(function (i) {
            var a = Mn(e);
            function u(A) {
              var T = gt();
              try {
                a && vt();
                var R = Le(e, A);
                return (a && (R = R.finally(Fe)), R);
              } finally {
                T && mt();
              }
            }
            var l = !1,
              f,
              d = {},
              y = {},
              b = {
                get closed() {
                  return l;
                },
                unsubscribe: function () {
                  l ||
                    ((l = !0),
                    f && f.abort(),
                    S && He.storagemutated.unsubscribe(v));
                },
              };
            i.start && i.start(b);
            var S = !1,
              P = function () {
                return Xn(k);
              };
            function g() {
              return yr(y, d);
            }
            var v = function (A) {
                (vn(d, A), g() && P());
              },
              k = function () {
                if (!(l || !Sn.indexedDB)) {
                  d = {};
                  var A = {};
                  (f && f.abort(), (f = new AbortController()));
                  var T = {
                      subscr: A,
                      signal: f.signal,
                      requery: P,
                      querier: e,
                      trans: null,
                    },
                    R = u(T);
                  (S || (He.storagemutated.subscribe(v), (S = !0)),
                    Promise.resolve(R).then(
                      function (_) {
                        ((t = !0),
                          (n = _),
                          !(l || T.signal.aborted) &&
                            (g()
                              ? P()
                              : ((y = A),
                                g()
                                  ? P()
                                  : ((d = {}),
                                    Xn(function () {
                                      return !l && i.next && i.next(_);
                                    })))));
                      },
                      function (_) {
                        l ||
                          T.signal.aborted ||
                          ((t = !1),
                          ["DatabaseClosedError", "AbortError"].includes(
                            _?.name,
                          ) ||
                            l ||
                            Xn(function () {
                              l || (i.error && i.error(_));
                            }));
                      },
                    ));
                }
              };
            return (setTimeout(P, 0), b);
          });
        return (
          (r.hasValue = function () {
            return t;
          }),
          (r.getValue = function () {
            return n;
          }),
          r
        );
      }
      var ot = De;
      (K(
        ot,
        c(c({}, Yt), {
          delete: function (e) {
            var t = new ot(e, { addons: [] });
            return t.delete();
          },
          exists: function (e) {
            return new ot(e, { addons: [] })
              .open()
              .then(function (t) {
                return (t.close(), !0);
              })
              .catch("NoSuchDatabaseError", function () {
                return !1;
              });
          },
          getDatabaseNames: function (e) {
            try {
              return Za(ot.dependencies).then(e);
            } catch {
              return ae(new $.MissingAPI());
            }
          },
          defineClass: function () {
            function e(t) {
              w(this, t);
            }
            return e;
          },
          ignoreTransaction: function (e) {
            return N.trans ? tt(N.transless || Te, e) : e();
          },
          vip: dr,
          async: function (e) {
            return function () {
              try {
                var t = br(e.apply(this, arguments));
                return !t || typeof t.then != "function" ? B.resolve(t) : t;
              } catch (n) {
                return ae(n);
              }
            };
          },
          spawn: function (e, t, n) {
            try {
              var r = br(e.apply(n, t || []));
              return !r || typeof r.then != "function" ? B.resolve(r) : r;
            } catch (i) {
              return ae(i);
            }
          },
          currentTransaction: {
            get: function () {
              return N.trans || null;
            },
          },
          waitFor: function (e, t) {
            var n = B.resolve(
              typeof e == "function" ? ot.ignoreTransaction(e) : e,
            ).timeout(t || 6e4);
            return N.trans ? N.trans.waitFor(n) : n;
          },
          Promise: B,
          debug: {
            get: function () {
              return Ee;
            },
            set: function (e) {
              si(e);
            },
          },
          derive: Y,
          extend: w,
          props: K,
          override: ee,
          Events: Kt,
          on: He,
          liveQuery: $i,
          extendObservabilitySet: vn,
          getByKeyPath: ye,
          setByKeyPath: re,
          delByKeyPath: Se,
          shallowClone: ze,
          deepClone: Ye,
          getObjectDiff: wr,
          cmp: J,
          asap: ve,
          minKey: Qn,
          addons: [],
          connections: { get: Mt.toArray },
          errnames: Un,
          dependencies: Sn,
          cache: it,
          semVer: gi,
          version: gi
            .split(".")
            .map(function (e) {
              return parseInt(e);
            })
            .reduce(function (e, t, n) {
              return e + t / Math.pow(10, n * 2);
            }),
        }),
      ),
        (ot.maxKey = Ft(ot.dependencies.IDBKeyRange)),
        typeof dispatchEvent < "u" &&
          typeof addEventListener < "u" &&
          (He(fn, function (e) {
            if (!Ue) {
              var t;
              ((t = new CustomEvent(rr, { detail: e })),
                (Ue = !0),
                dispatchEvent(t),
                (Ue = !1));
            }
          }),
          addEventListener(rr, function (e) {
            var t = e.detail;
            Ue || Ar(t);
          })));
      function Ar(e) {
        var t = Ue;
        try {
          ((Ue = !0), He.storagemutated.fire(e), vr(e, !0));
        } finally {
          Ue = t;
        }
      }
      var Ue = !1,
        je,
        kr = function () {};
      (typeof BroadcastChannel < "u" &&
        ((kr = function () {
          ((je = new BroadcastChannel(rr)),
            (je.onmessage = function (e) {
              return e.data && Ar(e.data);
            }));
        }),
        kr(),
        typeof je.unref == "function" && je.unref(),
        He(fn, function (e) {
          Ue || je.postMessage(e);
        })),
        typeof addEventListener < "u" &&
          (addEventListener("pagehide", function (e) {
            if (!De.disableBfCache && e.persisted) {
              (Ee && console.debug("Dexie: handling persisted pagehide"),
                je?.close());
              for (var t = 0, n = Mt.toArray(); t < n.length; t++) {
                var r = n[t];
                r.close({ disableAutoOpen: !1 });
              }
            }
          }),
          addEventListener("pageshow", function (e) {
            !De.disableBfCache &&
              e.persisted &&
              (Ee && console.debug("Dexie: handling persisted pageshow"),
              kr(),
              Ar({ all: new pe(-1 / 0, [[]]) }));
          })));
      function xs(e) {
        return new Dt({ add: e });
      }
      function Ss(e) {
        return new Dt({ remove: e });
      }
      function As(e, t) {
        return new Dt({ replacePrefix: [e, t] });
      }
      ((B.rejectionMapper = na), si(Ee));
      var ks = Object.freeze({
        __proto__: null,
        DEFAULT_MAX_CONNECTIONS: vi,
        Dexie: De,
        Entity: wi,
        PropModification: Dt,
        RangeSet: pe,
        add: xs,
        cmp: J,
        default: De,
        liveQuery: $i,
        mergeRanges: Ut,
        rangesOverlap: Ci,
        remove: Ss,
        replacePrefix: As,
      });
      return (c(De, ks, { default: De }), De);
    });
  });
  var kn = Ks(zi(), 1),
    Vi = Symbol.for("Dexie"),
    _n = globalThis[Vi] || (globalThis[Vi] = kn.default);
  if (kn.default.semVer !== _n.semVer)
    throw new Error(
      `Two different versions of Dexie loaded in the same app: ${kn.default.semVer} and ${_n.semVer}`,
    );
  var {
    liveQuery: Vu,
    mergeRanges: Yu,
    rangesOverlap: Xu,
    RangeSet: Zu,
    cmp: Qu,
    Entity: Ju,
    PropModification: ec,
    replacePrefix: tc,
    add: nc,
    remove: rc,
    DexieYProvider: ic,
  } = _n;
  var Yi = _n;
  var Pr = class extends Yi {
      leads;
      notes;
      quickReplies;
      tags;
      botSessions;
      sentKeys;
      messages;
      kv;
      outbox;
      alerts;
      constructor(s = "AtendeAI") {
        (super(s),
          this.version(1).stores({
            leads: "id, ownerId, stage, *tags, lastInboundAt",
            notes: "id, leadId",
            quickReplies: "id, shortcut, order",
            tags: "name",
            botSessions: "leadId",
            sentKeys: "key",
            messages: "id, chatId, at",
            kv: "key",
            outbox: "id, createdAt",
          }),
          this.version(2).stores({ alerts: "key, at" }));
      }
    },
    jt = new Pr();
  async function Xi(o, s = 30, c = jt.alerts, p = new Date()) {
    await c.update(o, {
      snoozeUntil: new Date(p.getTime() + s * 6e4).toISOString(),
      read: !1,
    });
  }
  function Rr() {
    return crypto.randomUUID();
  }
  function Nt(o = new Date()) {
    let s = (c) => String(c).padStart(2, "0");
    return `${o.getFullYear()}-${s(o.getMonth() + 1)}-${s(o.getDate())}`;
  }
  var Cs = Object.freeze(
      [
        { id: "novo", name: "Novo", color: "#5B8DEF", mark: "aberto" },
        {
          id: "atendimento",
          name: "Em atendimento",
          color: "#7FD1B9",
          mark: "aberto",
        },
        {
          id: "aguardando",
          name: "Aguardando",
          color: "#E5C07B",
          mark: "aberto",
        },
        { id: "perdido", name: "Perdido", color: "#E06C75", mark: "perdido" },
        {
          id: "sem_retorno",
          name: "Sem retorno",
          color: "#9CA3AF",
          mark: "perdido",
        },
        {
          id: "concluido",
          name: "Conclu\xEDdo",
          color: "#98C379",
          mark: "ganho",
        },
      ].map((o) => Object.freeze(o)),
    ),
    Ls = Object.freeze({
      lostStageId: "perdido",
      exhaustedStageId: "sem_retorno",
      replyStageId: "atendimento",
    }),
    Fs = { aberto: "Em aberto", ganho: "Ganho", perdido: "Perdido" },
    fc = Object.keys(Fs);
  var Bs = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var Ir = `[${Bs}]`,
    pc = new RegExp(`^MESTRE-${Ir}{4}-${Ir}{4}$`),
    hc = new RegExp(`^([A-Z0-9]{2,6})-GER-${Ir}{8}$`);
  var gc = new TextEncoder();
  function Zi() {
    let o = { open: "08:00", close: "18:00" };
    return {
      0: null,
      1: { ...o },
      2: { ...o },
      3: { ...o },
      4: { ...o },
      5: { ...o },
      6: { open: "08:00", close: "12:00" },
    };
  }
  var Ms =
    "Todos os atendentes est\xE3o ocupados no momento, j\xE1 j\xE1 algu\xE9m te responde.";
  var Hs = [
      { name: "F\xE9rias", kind: "temp" },
      { name: "Afastamento", kind: "temp" },
      { name: "Licen\xE7a", kind: "temp" },
      { name: "Dispensa", kind: "def" },
    ],
    Us = () => [
      { id: "ig", name: "Instagram" },
      { id: "gg", name: "Google" },
      { id: "ind", name: "Indica\xE7\xE3o" },
      { id: "site", name: "Site" },
      { id: "out", name: "Outros" },
    ];
  function js(o) {
    let { verOutros: s, ...c } = o.perms ?? {},
      p = o.visibility ?? (s ? "todos" : "meus_sem_dono");
    return { ...o, perms: c, visibility: p };
  }
  function Qi(o) {
    let s = {};
    for (let [h, m] of Object.entries(o.leads ?? {}))
      s[h] = { ...m, value: m.value ?? null, origin: m.origin ?? null };
    let c = new Set(o.removedTags ?? []),
      p = Object.values(s)
        .flatMap((h) => h.tags ?? [])
        .filter((h) => !c.has(h));
    return {
      ...o,
      tags: [...new Set([...(o.tags ?? []), ...p])],
      tagColors: o.tagColors ?? {},
      kits: o.kits ?? {},
      sellers: (o.sellers ?? []).map(js),
      leads: s,
      origins: o.origins ?? Us(),
      holidays: o.holidays ?? [],
      sla: o.sla ?? { enabled: !0, metaMin: 15 },
      hours: o.hours ?? Zi(),
      waits: o.waits ?? {},
      waitLog: o.waitLog ?? [],
      tasks: o.tasks ?? {},
      allBusy: o.allBusy ?? { enabled: !1, minutes: 5, message: Ms },
      managerHw: o.managerHw ?? null,
      deactReasons: o.deactReasons?.length
        ? o.deactReasons
        : Hs.map((h) => ({ ...h })),
    };
  }
  var Dc = 2 * 6e4,
    Tr = {
      root: "atendeai.json",
      estado: "gerente/estado.json",
      licencaGerente: "gerente/licenca.json",
      historico: "gerente/historico.json",
      historicoIlegivel: "gerente/historico-ilegivel.json",
      sugestao: (o) => `gerente/sugestoes/${o}.json`,
      sugestaoAnexo: (o, s) => `gerente/sugestoes/${o}/${s}`,
      pedidos: (o) => `pcs/${o}/pedidos.json`,
      presenca: (o) => `pcs/${o}/presenca.json`,
      entrada: (o) => `pcs/${o}/entrada.json`,
      respostas: (o) => `pcs/${o}/respostas.json`,
      backup: (o, s) => `backup/${o}/${s}.json`,
      trial: "trial.json",
    };
  async function Or(o, s) {
    let c = await o.readText(s);
    if (c === null) return null;
    try {
      return JSON.parse(c);
    } catch {
      return null;
    }
  }
  async function Ji(o) {
    let s = await Or(o, Tr.estado);
    return s && Qi(s.pcs && typeof s.pcs == "object" ? s : { ...s, pcs: {} });
  }
  async function eo(o) {
    let s = await Or(o, Tr.licencaGerente);
    return typeof s?.code == "string" && s.code.trim() ? s.code.trim() : null;
  }
  async function to(o) {
    let s = await Or(o, Tr.trial);
    return typeof s?.date == "string" ? s.date : null;
  }
  var Dr = "installId";
  async function Ns() {
    let s = (await chrome.storage.local.get(Dr))[Dr];
    if (typeof s == "string" && s) return s;
    let c = Rr();
    return (await chrome.storage.local.set({ [Dr]: c }), c);
  }
  function Gs() {
    try {
      if (typeof OffscreenCanvas > "u") return "";
      let o = new OffscreenCanvas(1, 1).getContext("webgl"),
        s = o?.getExtension("WEBGL_debug_renderer_info");
      return !o || !s
        ? ""
        : String(o.getParameter(s.UNMASKED_RENDERER_WEBGL) ?? "");
    } catch {
      return "";
    }
  }
  async function no() {
    let [o, s, c, p] = await Promise.all([
      chrome.system.cpu.getInfo(),
      chrome.system.memory.getInfo(),
      chrome.runtime.getPlatformInfo(),
      Ns(),
    ]);
    return {
      cpu: o.modelName + "|" + o.numOfProcessors,
      board: c.os + "|" + c.arch + "|" + s.capacity,
      disk: Gs(),
      guid: p,
    };
  }
  var uo = Object.freeze,
    xt = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn,
    In = 0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3edn,
    En = 0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3n,
    Cr = 0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51an,
    Lr = 0x6666666666666666666666666666666666666666666666666666666666666658n,
    Pn = xt - 1n,
    Ws = uo({ p: xt, n: In, h: 8n, a: Pn, d: En, Gx: Cr, Gy: Lr }),
    Rn = 32,
    ro = (o) =>
      o instanceof Uint8Array ||
      (ArrayBuffer.isView(o) &&
        o.constructor.name === "Uint8Array" &&
        o.BYTES_PER_ELEMENT === 1),
    Ne = (o, s, c = "") => {
      if (ro(o) && (s === void 0 || o.length === s)) return o;
      let p = ro(o),
        h = s !== void 0 ? ` of length ${s}` : "",
        m = p ? `length=${o.length}` : `type=${typeof o}`,
        x = (c ? `"${c}" ` : "") + "expected Uint8Array" + h + ", got " + m;
      throw p ? new RangeError(x) : new TypeError(x);
    },
    $s = (o, s = "", c) => Uint8Array.from(Ne(o, c, s)),
    co = (o, s) => o.toString(16).padStart(s, "0"),
    lo = (o) => {
      let s = "";
      for (let c of Ne(o)) s += co(c, 2);
      return s;
    },
    fo = (o) => {
      let s = "hex invalid";
      if (typeof o != "string") throw new TypeError(s);
      if (o.length % 2 || !/^[\da-f]*$/i.test(o)) throw new RangeError(s);
      let c = new Uint8Array(o.length / 2);
      for (let p = 0, h = 0; p < c.length; p++, h += 2) {
        let m = o.charCodeAt(h),
          x = o.charCodeAt(h + 1);
        c[p] = ((m & 15) + (m >> 6) * 9) * 16 + (x & 15) + (x >> 6) * 9;
      }
      return c;
    },
    Fr = (...o) => {
      let s = 0;
      for (let h of o) s += Ne(h).length;
      let c = new Uint8Array(s),
        p = 0;
      for (let h of o) (c.set(h, p), (p += h.length));
      return c;
    };
  var ut = (o, s, c, p = "bad number: out of range") => {
      if (typeof o != "bigint") throw new TypeError(p);
      if (s <= o && o < c) return o;
      throw new RangeError(p);
    },
    oe = (o, s = xt) => ((o %= s) >= 0n ? o : s + o),
    io = (1n << 255n) - 1n,
    M = (o) => {
      if (o < 0n) throw new RangeError("negative coordinate");
      let s = (o >> 255n) * 19n + (o & io);
      return ((s = (s >> 255n) * 19n + (s & io)), s % xt);
    },
    qs = (o) => oe(o, In),
    zs = (o, s) => {
      if (o === 0n) throw new Error("invert: expected non-zero number");
      if (s <= 1n) throw new Error("invert: expected modulus > 1, got " + s);
      let c = oe(o, s),
        p = s,
        h = 0n,
        m = 1n;
      for (; c !== 0n;) {
        let w = p / c,
          I = p - c * w,
          O = h - m * w;
        ((p = c), (c = I), (h = m), (m = O));
      }
      if (p !== 1n) throw new Error("invert: does not exist");
      return oe(h, s);
    },
    Vs = (o) => {
      let s = Mr[o];
      if (typeof s != "function") throw new Error("hashes." + o + " not set");
      return s;
    };
  var Ys = async (o, ...s) => Ne(await Vs(o)(Fr(...s)), 64, "digest");
  var Kr = (o) => {
      if (o instanceof Ke) return o;
      throw new TypeError("Point expected");
    },
    po = 2n ** 256n,
    Ke = class o {
      static BASE;
      static ZERO;
      X;
      Y;
      Z;
      T;
      constructor(s, c, p, h) {
        let m = po;
        ((this.X = ut(s, 0n, m)),
          (this.Y = ut(c, 0n, m)),
          (this.Z = ut(p, 1n, m)),
          (this.T = ut(h, 0n, m)),
          uo(this));
      }
      static CURVE() {
        return Ws;
      }
      static fromAffine(s) {
        return new o(s.x, s.y, 1n, M(s.x * s.y));
      }
      static fromBytes(s, c = !1) {
        let p = $s(s, "point", Rn),
          h = p[31];
        p[31] = h & -129;
        let m = Br(p);
        c || ut(m, 0n, xt);
        let x = M(m * m),
          w = oe(x - 1n),
          I = M(En * x + 1n),
          { isValid: O, value: D } = Qs(w, I);
        if (!O) throw new Error("bad point: y not sqrt");
        let K = !!(h & 128);
        if (!c && D === 0n && K)
          throw new Error("bad point: x==0, isLastByteOdd");
        return (K !== !!(D & 1n) && (D = oe(-D)), new o(D, m, 1n, M(D * m)));
      }
      static fromHex(s, c) {
        return o.fromBytes(fo(s), c);
      }
      get x() {
        return this.toAffine().x;
      }
      get y() {
        return this.toAffine().y;
      }
      assertValidity() {
        let s = Pn,
          c = En,
          p = this;
        if (p.is0()) throw new Error("bad point: ZERO");
        let { X: h, Y: m, Z: x, T: w } = p,
          I = M(h * h),
          O = M(m * m),
          D = M(x * x),
          K = M(D * D),
          H = M(I * s),
          q = M(D * (H + O)),
          Y = oe(K + M(c * M(I * O)));
        if (q !== Y) throw new Error("bad point: equation left != right (1)");
        let Q = M(h * m),
          X = M(x * w);
        if (Q !== X) throw new Error("bad point: equation left != right (2)");
        return this;
      }
      equals(s) {
        let { X: c, Y: p, Z: h } = this,
          { X: m, Y: x, Z: w } = Kr(s);
        return M(c * w) === M(m * h) && M(p * w) === M(x * h);
      }
      is0() {
        return this.equals(ct);
      }
      negate() {
        return new o(oe(-this.X), this.Y, this.Z, oe(-this.T));
      }
      double() {
        let { X: s, Y: c, Z: p } = this,
          h = Pn,
          m = M(s * s),
          x = M(c * c),
          w = M(2n * p * p),
          I = M(h * m),
          O = oe(s + c),
          D = oe(M(O * O) - m - x),
          K = oe(I + x),
          H = oe(K - w),
          q = oe(I - x),
          Y = M(D * H),
          Q = M(K * q),
          X = M(D * q),
          de = M(H * K);
        return new o(Y, Q, de, X);
      }
      add(s) {
        let { X: c, Y: p, Z: h, T: m } = this,
          { X: x, Y: w, Z: I, T: O } = Kr(s),
          D = Pn,
          K = En,
          H = M(c * x),
          q = M(p * w),
          Y = M(M(m * K) * O),
          Q = M(h * I),
          X = oe(M(oe(c + p) * oe(x + w)) - H - q),
          de = oe(Q - Y),
          le = oe(Q + Y),
          ee = oe(q - M(D * H)),
          ue = M(X * de),
          ve = M(le * ee),
          qe = M(X * ee),
          ye = M(de * le);
        return new o(ue, ve, ye, qe);
      }
      subtract(s) {
        return this.add(Kr(s).negate());
      }
      multiply(s, c = !0) {
        if ((!c && s === 0n) || (ut(s, 1n, In), !c && this.is0())) return ct;
        if (s === 1n) return this;
        if (this.equals(St)) return iu(s).p;
        let p = ct,
          h = St,
          m = this;
        for (let x = 0; c ? x < 256 : s > 0n; x++)
          (s & 1n ? (p = p.add(m)) : c && (h = h.add(m)),
            (m = m.double()),
            (s >>= 1n));
        return p;
      }
      multiplyUnsafe(s) {
        return this.multiply(s, !1);
      }
      toAffine() {
        let { X: s, Y: c, Z: p } = this;
        if (this.equals(ct)) return { x: 0n, y: 1n };
        let h = zs(p, xt);
        if (M(p * h) !== 1n) throw new Error("invalid inverse");
        return { x: M(s * h), y: M(c * h) };
      }
      toBytes() {
        let { x: s, y: c } = this.toAffine(),
          p = Xs(c);
        return ((p[31] |= s & 1n ? 128 : 0), p);
      }
      toHex() {
        return lo(this.toBytes());
      }
      clearCofactor() {
        return this.multiply(8n, !1);
      }
      isSmallOrder() {
        return this.clearCofactor().is0();
      }
      isTorsionFree() {
        return this.multiply(In / 2n, !1)
          .double()
          .add(this)
          .is0();
      }
    },
    St = new Ke(Cr, Lr, 1n, oe(Cr * Lr)),
    ct = new Ke(0n, 1n, 1n, 0n);
  Ke.BASE = St;
  Ke.ZERO = ct;
  var Xs = (o) => fo(co(ut(o, 0n, po), 64)).reverse(),
    Br = (o) => BigInt("0x" + lo(Uint8Array.from(Ne(o)).reverse())),
    Pe = (o, s) => {
      let c = o;
      for (; s-- > 0;) c = M(c * c);
      return c;
    },
    Zs = (o) => {
      let s = M(o * o),
        c = M(s * o),
        p = M(Pe(c, 2) * c),
        h = M(Pe(p, 1) * o),
        m = M(Pe(h, 5) * h),
        x = M(Pe(m, 10) * m),
        w = M(Pe(x, 20) * x),
        I = M(Pe(w, 40) * w),
        O = M(Pe(I, 80) * I),
        D = M(Pe(O, 80) * I),
        K = M(Pe(D, 10) * m);
      return M(Pe(K, 2) * o);
    },
    oo = 0x2b8324804fc1df0b2b4d00993dfbd7a72f431806ad2fe478c4ee1b274a0ea0b0n,
    Qs = (o, s) => {
      let c = M(s * M(s * s)),
        p = M(M(c * c) * s),
        h = Zs(M(o * p)),
        m = M(o * M(c * h)),
        x = M(s * M(m * m)),
        w = m,
        I = M(m * oo),
        O = x === o,
        D = x === oe(-o),
        K = x === oe(-o * oo);
      return (
        O && (m = w),
        (D || K) && (m = I),
        (oe(m) & 1n) === 1n && (m = oe(-m)),
        { isValid: O || D, value: m }
      );
    },
    Js = (o) => qs(Br(o));
  var eu = async (o) => o[1](await Ys("sha512Async", o[0]));
  var tu = (o) => {
      if (o === null || typeof o != "object")
        throw new TypeError("expected valid options object");
      return o.zip215 ?? !0;
    },
    nu = (o, s, c, p) => {
      ((o = Ne(o, 64, "signature")),
        (s = Ne(s, void 0, "message")),
        (c = Ne(c, Rn, "publicKey")));
      let h = tu(p),
        m = o.subarray(0, Rn),
        x = Br(o.subarray(Rn, 64)),
        w,
        I,
        O,
        D = Uint8Array.of(),
        K = !1;
      try {
        ((w = Ke.fromBytes(c, h)),
          (I = Ke.fromBytes(m, h)),
          (O = St.multiply(x, !1)),
          (D = Fr(m, c, s)),
          (K = !0));
      } catch {}
      return [
        D,
        (q) => {
          if (!K || (!h && w.isSmallOrder())) return !1;
          let Y = Js(q);
          return I.add(w.multiply(Y, !1)).subtract(O).clearCofactor().is0();
        },
      ];
    },
    ho = async (o, s, c, p = {}) => eu(nu(o, s, c, p));
  var Mr = {
    sha512Async: async (o) => {
      let s = globalThis?.crypto?.subtle;
      if (!s)
        throw new Error("crypto.subtle must be defined, consider polyfill");
      return new Uint8Array(await s.digest("SHA-512", Fr(o)));
    },
    sha512: void 0,
  };
  var ru = () => {
      let o = [],
        s = St,
        c;
      for (let p = 0; p < 33; p++) {
        ((c = s), o.push(c));
        for (let h = 1; h < 128; h++) ((c = c.add(s)), o.push(c));
        s = c.double();
      }
      return o;
    },
    ao,
    so = (o, s) => {
      let c = s.negate();
      return o ? c : s;
    },
    iu = (o) => {
      let s = ao || (ao = ru()),
        c = ct,
        p = St;
      for (let h = 0; h < 33; h++) {
        let m = Number(o & 255n);
        ((o >>= 8n), m > 128 && ((m -= 256), (o += 1n)));
        let x = h * 128,
          w = x + Math.abs(m) - 1,
          I = h % 2 !== 0,
          O = m < 0;
        m === 0 ? (p = p.add(so(I, s[x]))) : (c = c.add(so(O, s[w])));
      }
      if (o !== 0n) throw new Error("invalid wnaf");
      return { p: c, f: p };
    };
  var Tn = BigInt(4294967295),
    yo = BigInt(32);
  function au(o, s = !1) {
    return s
      ? { h: Number(o & Tn), l: Number((o >> yo) & Tn) }
      : { h: Number((o >> yo) & Tn) | 0, l: Number(o & Tn) | 0 };
  }
  function go(o, s = !1) {
    let c = o.length,
      p = new Uint32Array(c),
      h = new Uint32Array(c);
    for (let m = 0; m < c; m++) {
      let { h: x, l: w } = au(o[m], s);
      [p[m], h[m]] = [x, w];
    }
    return [p, h];
  }
  var su = (o) => (o / 2 ** 32) | 0,
    uu = (o) => o >>> 0;
  function mo(o, s, c, p) {
    let h = su(c),
      m = uu(c);
    (o.setUint32(s, p ? m : h, p), o.setUint32(s + 4, p ? h : m, p));
  }
  var Hr = (o, s, c) => o >>> c,
    Ur = (o, s, c) => (o << (32 - c)) | (s >>> c),
    lt = (o, s, c) => (o >>> c) | (s << (32 - c)),
    ft = (o, s, c) => (o << (32 - c)) | (s >>> c),
    Gt = (o, s, c) => (o << (64 - c)) | (s >>> (c - 32)),
    Wt = (o, s, c) => (o >>> (c - 32)) | (s << (64 - c));
  function Re(o, s, c, p) {
    let h = (s >>> 0) + (p >>> 0);
    return { h: (o + c + ((h / 2 ** 32) | 0)) | 0, l: h | 0 };
  }
  var vo = (o, s, c) => (o >>> 0) + (s >>> 0) + (c >>> 0),
    bo = (o, s, c, p) => (s + c + p + ((o / 2 ** 32) | 0)) | 0,
    wo = (o, s, c, p) => (o >>> 0) + (s >>> 0) + (c >>> 0) + (p >>> 0),
    xo = (o, s, c, p, h) => (s + c + p + h + ((o / 2 ** 32) | 0)) | 0,
    So = (o, s, c, p, h) =>
      (o >>> 0) + (s >>> 0) + (c >>> 0) + (p >>> 0) + (h >>> 0),
    Ao = (o, s, c, p, h, m) => (s + c + p + h + m + ((o / 2 ** 32) | 0)) | 0;
  function ko(o) {
    return (
      o instanceof Uint8Array ||
      (ArrayBuffer.isView(o) &&
        o.constructor.name === "Uint8Array" &&
        "BYTES_PER_ELEMENT" in o &&
        o.BYTES_PER_ELEMENT === 1)
    );
  }
  var jr = (o) => (o ? `"${o}" ` : "");
  function lu(o, s = "") {
    if (typeof o != "number")
      throw new TypeError(jr(s) + "expected number, got " + typeof o);
    if (!Number.isSafeInteger(o) || o < 0)
      throw new RangeError(jr(s) + "expected integer >= 0, got " + o);
    return o;
  }
  function Nr(o, s, c = "") {
    if (ko(o) && (s === void 0 || o.length === s)) return o;
    s !== void 0 && lu(s, "length");
    let p = ko(o),
      h = s !== void 0 ? ` of length ${s}` : "",
      m = p ? `length=${o.length}` : `type=${typeof o}`,
      x = jr(c) + "expected Uint8Array" + h + ", got " + m;
    throw p ? new RangeError(x) : new TypeError(x);
  }
  var fu = (o, s) => {
      if (o === null || typeof o != "object" || Array.isArray(o))
        throw new TypeError(
          (s === "object" ? "" : `"${s}" `) +
            "expected object, got type=" +
            typeof o,
        );
    },
    _o = (o, s) => {
      fu(o, s);
      let c = Object.getPrototypeOf(o);
      if (c !== Object.prototype && c !== null)
        throw new TypeError(`"${s}" expected plain object`);
      if (Object.hasOwn(o, "__proto__"))
        throw new TypeError(`"${s}.__proto__" is not allowed`);
    };
  function Gr(o, s = !0) {
    if (o.destroyed) throw new Error("hash was destroyed");
    if (s && o.finished) throw new Error("digest() was already called");
  }
  function Eo(o, s) {
    Nr(o, void 0, "output");
    let c = s.outputLen;
    if (!(o.length >= c))
      throw new RangeError('"output" expected length >= ' + c);
  }
  function $t(...o) {
    for (let s = 0; s < o.length; s++) o[s].fill(0);
  }
  function On(o) {
    return new DataView(o.buffer, o.byteOffset, o.byteLength);
  }
  function _e(o, s) {
    return (o << (32 - s)) | (o >>> s);
  }
  function du(o, s, c = "opts") {
    return (
      _o(o, "defaults"),
      s !== void 0 && _o(s, c),
      Object.assign(Object.create(null), o, s)
    );
  }
  function Wr(o, s = {}) {
    if (typeof o != "function")
      throw new TypeError('"hashCons" expected function, got type=' + typeof o);
    s = du({}, s, "info");
    let c = (h, m) => o(m).update(h).digest(),
      p = o(void 0);
    return (
      (c.outputLen = p.outputLen),
      (c.blockLen = p.blockLen),
      (c.canXOF = p.canXOF),
      (c.create = (h) => o(h)),
      Object.assign(c, s),
      Object.freeze(c)
    );
  }
  var $r = (o) => ({
    oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, o]),
  });
  function Po(o, s, c) {
    return (o & s) ^ (~o & c);
  }
  function Ro(o, s, c) {
    return (o & s) ^ (o & c) ^ (s & c);
  }
  var qt = class {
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
      constructor(s, c, p, h) {
        ((this.blockLen = s),
          (this.outputLen = c),
          (this.padOffset = p),
          (this.isLE = h),
          (this.buffer = new Uint8Array(s)),
          (this.view = On(this.buffer)));
      }
      update(s) {
        (Gr(this), Nr(s));
        let { view: c, buffer: p, blockLen: h } = this,
          m = s.length,
          x = !1;
        for (let w = 0; w < m;) {
          let I = Math.min(h - this.pos, m - w);
          if (I === h) {
            let O = On(s);
            for (; h <= m - w; w += h) this.process(O, w);
            x = !0;
            continue;
          }
          (p.set(w === 0 && I === m ? s : s.subarray(w, w + I), this.pos),
            (this.pos += I),
            (w += I),
            this.pos === h && (this.process(c, 0), (this.pos = 0), (x = !0)));
        }
        return ((this.length += s.length), x && this.roundClean(), this);
      }
      digestInto(s) {
        (Gr(this), Eo(s, this), (this.finished = !0));
        let { buffer: c, view: p, blockLen: h, isLE: m } = this,
          { pos: x } = this;
        ((c[x++] = 128),
          c.fill(0, x),
          this.padOffset > h - x && (this.process(p, 0), c.fill(0)),
          mo(p, h - 8, this.length * 8, m),
          this.process(p, 0),
          this.roundClean());
        let w = s === c ? p : On(s),
          I = this.outputLen,
          O = I / 4,
          D = this.get();
        if (I % 4 || O > D.length) throw new Error("invalid outputLen");
        for (let K = 0; K < O; K++) w.setUint32(4 * K, D[K], m);
      }
      digest() {
        let { buffer: s, outputLen: c } = this;
        this.digestInto(s);
        let p = s.slice(0, c);
        return (this.destroy(), p);
      }
      _cloneIntoMeta(s) {
        let { buffer: c, length: p, finished: h, destroyed: m, pos: x } = this;
        return (
          (s.destroyed = m),
          (s.finished = h),
          (s.length = p),
          (s.pos = x),
          x && s.buffer.set(c),
          s
        );
      }
      clone() {
        return this._cloneInto();
      }
    },
    Io = Uint32Array.from([
      1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924,
      528734635, 1541459225,
    ]);
  var To = Uint32Array.from([
    1779033703, 4089235720, 3144134277, 2227873595, 1013904242, 4271175723,
    2773480762, 1595750129, 1359893119, 2917565137, 2600822924, 725511199,
    528734635, 4215389547, 1541459225, 327033209,
  ]);
  var pu = Uint32Array.from([
      1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993,
      2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987,
      1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774,
      264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986,
      2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711,
      113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291,
      1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411,
      3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344,
      430227734, 506948616, 659060556, 883997877, 958139571, 1322822218,
      1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424,
      2428436474, 2756734187, 3204031479, 3329325298,
    ]),
    Ge = new Uint32Array(64),
    qr = class extends qt {
      A = 0;
      B = 0;
      C = 0;
      D = 0;
      E = 0;
      F = 0;
      G = 0;
      H = 0;
      constructor(s, c) {
        (super(64, s, 8, !1),
          (this.A = c[0] | 0),
          (this.B = c[1] | 0),
          (this.C = c[2] | 0),
          (this.D = c[3] | 0),
          (this.E = c[4] | 0),
          (this.F = c[5] | 0),
          (this.G = c[6] | 0),
          (this.H = c[7] | 0));
      }
      get() {
        let { A: s, B: c, C: p, D: h, E: m, F: x, G: w, H: I } = this;
        return [s, c, p, h, m, x, w, I];
      }
      set(s, c, p, h, m, x, w, I) {
        ((this.A = s | 0),
          (this.B = c | 0),
          (this.C = p | 0),
          (this.D = h | 0),
          (this.E = m | 0),
          (this.F = x | 0),
          (this.G = w | 0),
          (this.H = I | 0));
      }
      _cloneInto(s) {
        return (
          (s ||= new this.constructor()).set(...this.get()),
          this._cloneIntoMeta(s)
        );
      }
      process(s, c) {
        for (let K = 0; K < 16; K++, c += 4) Ge[K] = s.getUint32(c, !1);
        for (let K = 16; K < 64; K++) {
          let H = Ge[K - 15],
            q = Ge[K - 2],
            Y = _e(H, 7) ^ _e(H, 18) ^ (H >>> 3),
            Q = _e(q, 17) ^ _e(q, 19) ^ (q >>> 10);
          Ge[K] = (Q + Ge[K - 7] + Y + Ge[K - 16]) | 0;
        }
        let { A: p, B: h, C: m, D: x, E: w, F: I, G: O, H: D } = this;
        for (let K = 0; K < 64; K++) {
          let H = _e(w, 6) ^ _e(w, 11) ^ _e(w, 25),
            q = (D + H + Po(w, I, O) + pu[K] + Ge[K]) | 0,
            Q = ((_e(p, 2) ^ _e(p, 13) ^ _e(p, 22)) + Ro(p, h, m)) | 0;
          ((D = O),
            (O = I),
            (I = w),
            (w = (x + q) | 0),
            (x = m),
            (m = h),
            (h = p),
            (p = (q + Q) | 0));
        }
        ((p = (p + this.A) | 0),
          (h = (h + this.B) | 0),
          (m = (m + this.C) | 0),
          (x = (x + this.D) | 0),
          (w = (w + this.E) | 0),
          (I = (I + this.F) | 0),
          (O = (O + this.G) | 0),
          (D = (D + this.H) | 0),
          this.set(p, h, m, x, w, I, O, D));
      }
      roundClean() {
        $t(Ge);
      }
      destroy() {
        ((this.destroyed = !0),
          this.set(0, 0, 0, 0, 0, 0, 0, 0),
          $t(this.buffer));
      }
    },
    zr = class extends qr {
      constructor() {
        super(32, Io);
      }
    };
  var Oo = go(
      [
        "0x428a2f98d728ae22",
        "0x7137449123ef65cd",
        "0xb5c0fbcfec4d3b2f",
        "0xe9b5dba58189dbbc",
        "0x3956c25bf348b538",
        "0x59f111f1b605d019",
        "0x923f82a4af194f9b",
        "0xab1c5ed5da6d8118",
        "0xd807aa98a3030242",
        "0x12835b0145706fbe",
        "0x243185be4ee4b28c",
        "0x550c7dc3d5ffb4e2",
        "0x72be5d74f27b896f",
        "0x80deb1fe3b1696b1",
        "0x9bdc06a725c71235",
        "0xc19bf174cf692694",
        "0xe49b69c19ef14ad2",
        "0xefbe4786384f25e3",
        "0x0fc19dc68b8cd5b5",
        "0x240ca1cc77ac9c65",
        "0x2de92c6f592b0275",
        "0x4a7484aa6ea6e483",
        "0x5cb0a9dcbd41fbd4",
        "0x76f988da831153b5",
        "0x983e5152ee66dfab",
        "0xa831c66d2db43210",
        "0xb00327c898fb213f",
        "0xbf597fc7beef0ee4",
        "0xc6e00bf33da88fc2",
        "0xd5a79147930aa725",
        "0x06ca6351e003826f",
        "0x142929670a0e6e70",
        "0x27b70a8546d22ffc",
        "0x2e1b21385c26c926",
        "0x4d2c6dfc5ac42aed",
        "0x53380d139d95b3df",
        "0x650a73548baf63de",
        "0x766a0abb3c77b2a8",
        "0x81c2c92e47edaee6",
        "0x92722c851482353b",
        "0xa2bfe8a14cf10364",
        "0xa81a664bbc423001",
        "0xc24b8b70d0f89791",
        "0xc76c51a30654be30",
        "0xd192e819d6ef5218",
        "0xd69906245565a910",
        "0xf40e35855771202a",
        "0x106aa07032bbd1b8",
        "0x19a4c116b8d2d0c8",
        "0x1e376c085141ab53",
        "0x2748774cdf8eeb99",
        "0x34b0bcb5e19b48a8",
        "0x391c0cb3c5c95a63",
        "0x4ed8aa4ae3418acb",
        "0x5b9cca4f7763e373",
        "0x682e6ff3d6b2b8a3",
        "0x748f82ee5defb2fc",
        "0x78a5636f43172f60",
        "0x84c87814a1f0ab72",
        "0x8cc702081a6439ec",
        "0x90befffa23631e28",
        "0xa4506cebde82bde9",
        "0xbef9a3f7b2c67915",
        "0xc67178f2e372532b",
        "0xca273eceea26619c",
        "0xd186b8c721c0c207",
        "0xeada7dd6cde0eb1e",
        "0xf57d4f7fee6ed178",
        "0x06f067aa72176fba",
        "0x0a637dc5a2c898a6",
        "0x113f9804bef90dae",
        "0x1b710b35131c471b",
        "0x28db77f523047d84",
        "0x32caab7b40c72493",
        "0x3c9ebe0a15c9bebc",
        "0x431d67c49c100d4c",
        "0x4cc5d4becb3e42b6",
        "0x597f299cfc657e2a",
        "0x5fcb6fab3ad6faec",
        "0x6c44198c4a475817",
      ].map((o) => BigInt(o)),
    ),
    hu = Oo[0],
    yu = Oo[1],
    We = new Uint32Array(80),
    $e = new Uint32Array(80),
    Vr = class extends qt {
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
      constructor(s, c) {
        (super(128, s, 16, !1),
          (this.Ah = c[0] | 0),
          (this.Al = c[1] | 0),
          (this.Bh = c[2] | 0),
          (this.Bl = c[3] | 0),
          (this.Ch = c[4] | 0),
          (this.Cl = c[5] | 0),
          (this.Dh = c[6] | 0),
          (this.Dl = c[7] | 0),
          (this.Eh = c[8] | 0),
          (this.El = c[9] | 0),
          (this.Fh = c[10] | 0),
          (this.Fl = c[11] | 0),
          (this.Gh = c[12] | 0),
          (this.Gl = c[13] | 0),
          (this.Hh = c[14] | 0),
          (this.Hl = c[15] | 0));
      }
      get() {
        let {
          Ah: s,
          Al: c,
          Bh: p,
          Bl: h,
          Ch: m,
          Cl: x,
          Dh: w,
          Dl: I,
          Eh: O,
          El: D,
          Fh: K,
          Fl: H,
          Gh: q,
          Gl: Y,
          Hh: Q,
          Hl: X,
        } = this;
        return [s, c, p, h, m, x, w, I, O, D, K, H, q, Y, Q, X];
      }
      set(s, c, p, h, m, x, w, I, O, D, K, H, q, Y, Q, X) {
        ((this.Ah = s | 0),
          (this.Al = c | 0),
          (this.Bh = p | 0),
          (this.Bl = h | 0),
          (this.Ch = m | 0),
          (this.Cl = x | 0),
          (this.Dh = w | 0),
          (this.Dl = I | 0),
          (this.Eh = O | 0),
          (this.El = D | 0),
          (this.Fh = K | 0),
          (this.Fl = H | 0),
          (this.Gh = q | 0),
          (this.Gl = Y | 0),
          (this.Hh = Q | 0),
          (this.Hl = X | 0));
      }
      _cloneInto(s) {
        return (
          (s ||= new this.constructor()).set(...this.get()),
          this._cloneIntoMeta(s)
        );
      }
      process(s, c) {
        for (let ee = 0; ee < 16; ee++, c += 4)
          ((We[ee] = s.getUint32(c)), ($e[ee] = s.getUint32((c += 4))));
        for (let ee = 16; ee < 80; ee++) {
          let ue = We[ee - 15] | 0,
            ve = $e[ee - 15] | 0,
            qe = lt(ue, ve, 1) ^ lt(ue, ve, 8) ^ Hr(ue, ve, 7),
            ye = ft(ue, ve, 1) ^ ft(ue, ve, 8) ^ Ur(ue, ve, 7),
            re = We[ee - 2] | 0,
            Se = $e[ee - 2] | 0,
            ze = lt(re, Se, 19) ^ Gt(re, Se, 61) ^ Hr(re, Se, 6),
            kt = ft(re, Se, 19) ^ Wt(re, Se, 61) ^ Ur(re, Se, 6),
            Ve = wo(ye, kt, $e[ee - 7], $e[ee - 16]),
            _t = xo(Ve, qe, ze, We[ee - 7], We[ee - 16]);
          ((We[ee] = _t | 0), ($e[ee] = Ve | 0));
        }
        let {
          Ah: p,
          Al: h,
          Bh: m,
          Bl: x,
          Ch: w,
          Cl: I,
          Dh: O,
          Dl: D,
          Eh: K,
          El: H,
          Fh: q,
          Fl: Y,
          Gh: Q,
          Gl: X,
          Hh: de,
          Hl: le,
        } = this;
        for (let ee = 0; ee < 80; ee++) {
          let ue = lt(K, H, 14) ^ lt(K, H, 18) ^ Gt(K, H, 41),
            ve = ft(K, H, 14) ^ ft(K, H, 18) ^ Wt(K, H, 41),
            qe = (K & q) ^ (~K & Q),
            ye = (H & Y) ^ (~H & X),
            re = So(le, ve, ye, yu[ee], $e[ee]),
            Se = Ao(re, de, ue, qe, hu[ee], We[ee]),
            ze = re | 0,
            kt = lt(p, h, 28) ^ Gt(p, h, 34) ^ Gt(p, h, 39),
            Ve = ft(p, h, 28) ^ Wt(p, h, 34) ^ Wt(p, h, 39),
            _t = (p & m) ^ (p & w) ^ (m & w),
            zt = (h & x) ^ (h & I) ^ (x & I);
          ((de = Q | 0),
            (le = X | 0),
            (Q = q | 0),
            (X = Y | 0),
            (q = K | 0),
            (Y = H | 0),
            ({ h: K, l: H } = Re(O | 0, D | 0, Se | 0, ze | 0)),
            (O = w | 0),
            (D = I | 0),
            (w = m | 0),
            (I = x | 0),
            (m = p | 0),
            (x = h | 0));
          let Et = vo(ze, Ve, zt);
          ((p = bo(Et, Se, kt, _t)), (h = Et | 0));
        }
        (({ h: p, l: h } = Re(this.Ah | 0, this.Al | 0, p | 0, h | 0)),
          ({ h: m, l: x } = Re(this.Bh | 0, this.Bl | 0, m | 0, x | 0)),
          ({ h: w, l: I } = Re(this.Ch | 0, this.Cl | 0, w | 0, I | 0)),
          ({ h: O, l: D } = Re(this.Dh | 0, this.Dl | 0, O | 0, D | 0)),
          ({ h: K, l: H } = Re(this.Eh | 0, this.El | 0, K | 0, H | 0)),
          ({ h: q, l: Y } = Re(this.Fh | 0, this.Fl | 0, q | 0, Y | 0)),
          ({ h: Q, l: X } = Re(this.Gh | 0, this.Gl | 0, Q | 0, X | 0)),
          ({ h: de, l: le } = Re(this.Hh | 0, this.Hl | 0, de | 0, le | 0)),
          this.set(p, h, m, x, w, I, O, D, K, H, q, Y, Q, X, de, le));
      }
      roundClean() {
        $t(We, $e);
      }
      destroy() {
        ((this.destroyed = !0),
          $t(this.buffer),
          this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
      }
    },
    Yr = class extends Vr {
      constructor() {
        super(64, To);
      }
    };
  var Do = Wr(() => new zr(), $r(1));
  var Ko = Wr(() => new Yr(), $r(3));
  Mr.sha512 = Ko;
  var Zr = "atendeai",
    gu = ["cpu", "board", "disk", "guid"],
    mu = 3,
    vu = "afiliado-suite/hwid/v1",
    Co = "0000000000000000",
    bu = new Set([
      "",
      "none",
      "null",
      "n/a",
      "na",
      "0",
      "unknown",
      "default string",
      "to be filled by o.e.m.",
      "not specified",
      "system serial number",
      "system product name",
      "base board serial number",
    ]);
  var wu = "2099-12-31",
    Lo = new TextEncoder(),
    xu = (o) => Array.from(o, (s) => s.toString(16).padStart(2, "0")).join("");
  function Xr(o) {
    let s = o.replace(/-/g, "+").replace(/_/g, "/"),
      c = atob(s + "=".repeat((4 - (s.length % 4)) % 4));
    return Uint8Array.from(c, (p) => p.charCodeAt(0));
  }
  function Su(o, s) {
    let c = String(s ?? "")
      .trim()
      .toLowerCase();
    return bu.has(c)
      ? new Uint8Array(8)
      : Do(Lo.encode(vu + "|" + o + "|" + c)).subarray(0, 8);
  }
  var Au = (o) => gu.map((s) => Su(s, o[s]));
  function Fo(o, s) {
    let [c, p, h] = o.split("-").map(Number);
    return new Date(Date.UTC(c, p - 1, h + s)).toISOString().slice(0, 10);
  }
  function Dn(o, s) {
    let c = (p) => {
      let [h, m, x] = p.split("-").map(Number);
      return Date.UTC(h, m - 1, x);
    };
    return Math.round((c(s) - c(o)) / 864e5);
  }
  var ku = (o) => Au(o).map(xu);
  async function Bo(o, s) {
    return Ho(o, { ...s, hw: ku(s.machineRaw) });
  }
  async function Mo(o, s) {
    return Ho(o, { ...s, hw: s.managerHw ?? [] });
  }
  async function Ho(o, s) {
    let {
        publicKey: c,
        product: p,
        hw: h,
        now: m = new Date(),
        lastSeen: x = null,
      } = s,
      w = (Y, Q) => ({ ok: !1, reason: Y, message: Q }),
      I = String(o || "")
        .trim()
        .split(".");
    if (I.length !== 3 || I[0] !== "LIC1")
      return w("formato", "C\xF3digo de licen\xE7a inv\xE1lido.");
    let O;
    try {
      if (!(await ho(Xr(I[2]), Lo.encode(I[0] + "." + I[1]), Xr(c))))
        return w("assinatura", "Licen\xE7a inv\xE1lida.");
      O = JSON.parse(new TextDecoder().decode(Xr(I[1])));
    } catch {
      return w("formato", "C\xF3digo de licen\xE7a inv\xE1lido.");
    }
    if (O.product !== p)
      return w("produto", "Esta licen\xE7a \xE9 de outro programa.");
    let D = O.hw || [],
      K = D.filter((Y) => Y !== Co).length,
      H = D.filter((Y, Q) => Y !== Co && Y === h[Q]).length;
    if (!s.anyPc && (K === 0 || H < Math.min(mu, K)))
      return w("pc", "Esta licen\xE7a foi emitida para outro computador.");
    let q = Nt(m);
    return x && q < x
      ? w(
          "relogio",
          "A data do computador est\xE1 errada. Ajuste o rel\xF3gio.",
        )
      : q > O.expires
        ? w("vencida", "Licen\xE7a vencida em " + O.expires + ".")
        : {
            ok: !0,
            info: {
              name: O.name,
              doc: O.doc,
              product: O.product,
              issued: O.issued,
              expires: O.expires,
              lifetime: O.expires === wu,
              daysLeft: Dn(q, O.expires),
            },
            lastSeen: x && x > q ? x : q,
          };
  }
  var Qr = "qKjJwe7UpV5JPEay0w-3cEP3Jlb_a_5DKlK2UqlfVfE";
  var _u = /^\d{4}-\d{2}-\d{2}$/,
    Jr = 3,
    Eu = 10,
    Pu = (o) =>
      typeof o == "string" && _u.test(o) && !Number.isNaN(Date.parse(o));
  function jo(o) {
    return o.filter(Pu).sort()[0] ?? null;
  }
  function No(o) {
    return Fo(o, Eu - 1);
  }
  var Go = (o, s) => (o && o > s ? o : s);
  async function Ru(o) {
    let {
        license: s,
        trialStart: c,
        machineRaw: p,
        now: h,
        lastSeen: m,
        publicKey: x = Qr,
        anyPc: aaQualquerPc,
      } = o,
      w = Nt(h),
      I = Go(m, w),
      O = (H, q, Y, Q, X) => ({
        state: H,
        expires: q,
        daysLeft: Y,
        blocked: Q,
        alert: Y !== null && Y <= Jr && !Q,
        message: X,
        lastSeen: I,
      });
    if (s) {
      let H = await Bo(s, {
        publicKey: x,
        product: Zr,
        machineRaw: p,
        now: h,
        lastSeen: m,
        anyPc: aaQualquerPc === !0,
      });
      if (H.ok)
        return O(
          "paga",
          H.info.expires,
          H.info.daysLeft,
          !1,
          H.info.lifetime
            ? "Licen\xE7a vital\xEDcia ativa."
            : "Licen\xE7a ativa at\xE9 " + H.info.expires + ".",
        );
      let q =
        H.reason === "relogio"
          ? "relogio"
          : H.reason === "vencida"
            ? "vencida"
            : "invalida";
      return O(q, null, null, !0, H.message);
    }
    if (!c)
      return O(
        "sem_licenca",
        null,
        null,
        !0,
        "Ative o teste gr\xE1tis ou informe sua licen\xE7a.",
      );
    if (m && w < m)
      return O(
        "relogio",
        null,
        null,
        !0,
        "A data do computador est\xE1 errada. Ajuste o rel\xF3gio.",
      );
    let D = No(c);
    if (w > D)
      return O(
        "vencida",
        D,
        null,
        !0,
        "Seu teste gr\xE1tis terminou em " + D + ".",
      );
    let K = Dn(w, D);
    return O(
      "teste",
      D,
      K,
      !1,
      K === 0
        ? "\xDAltimo dia do teste gr\xE1tis."
        : "Teste gr\xE1tis: faltam " + K + " dia(s).",
    );
  }
  var Uo = "Licen\xE7a do setor vencida \u2014 fale com o gerente.",
    Iu = "Aguardando o gerente ativar a licen\xE7a do setor.",
    Tu = "Este PC ainda n\xE3o foi liberado pelo gerente.",
    Ou =
      "A licen\xE7a do setor n\xE3o confere com o PC do gerente \u2014 fale com o gerente.";
  async function ei(o) {
    let {
      role: s,
      setorCode: c,
      managerHw: p,
      trialStart: h,
      machineRaw: m,
      now: x,
      lastSeen: w,
      publicKey: I = Qr,
      pcApproved: O,
      anyPc: aaQualquerPc,
    } = o;
    if (s === "gerente")
      return Ru({
        license: c,
        trialStart: h,
        machineRaw: m,
        now: x,
        lastSeen: w,
        publicKey: I,
        anyPc: aaQualquerPc,
      });
    let D = Nt(x),
      K = Go(w, D),
      H = (X, de, le, ee, ue) => ({
        state: X,
        expires: de,
        daysLeft: le,
        blocked: ee,
        alert: le !== null && le <= Jr && !ee,
        message: ue,
        lastSeen: K,
      }),
      q = (X, de) =>
        X <= Jr
          ? X === 0
            ? "A licen\xE7a do setor vence hoje \u2014 fale com o gerente."
            : `A licen\xE7a do setor vence em ${X} dia(s) \u2014 fale com o gerente.`
          : de;
    if (O === !1) return H("sem_licenca", null, null, !0, Tu);
    if (c) {
      let X = await Mo(c, {
        publicKey: I,
        product: Zr,
        managerHw: p,
        now: x,
        lastSeen: w,
        anyPc: aaQualquerPc === !0,
      });
      return X.ok
        ? H(
            "paga",
            X.info.expires,
            X.info.daysLeft,
            !1,
            q(
              X.info.daysLeft,
              X.info.lifetime
                ? "Licen\xE7a do setor vital\xEDcia."
                : "Licen\xE7a do setor ativa at\xE9 " + X.info.expires + ".",
            ),
          )
        : X.reason === "relogio"
          ? H("relogio", null, null, !0, X.message)
          : X.reason === "vencida"
            ? H("vencida", null, null, !0, Uo)
            : H("invalida", null, null, !0, X.reason === "pc" ? Ou : X.message);
    }
    if (!h) return H("sem_licenca", null, null, !0, Iu);
    if (w && D < w)
      return H(
        "relogio",
        null,
        null,
        !0,
        "A data do computador est\xE1 errada. Ajuste o rel\xF3gio.",
      );
    let Y = No(h);
    if (D > Y) return H("vencida", Y, null, !0, Uo);
    let Q = Dn(D, Y);
    return H(
      "teste",
      Y,
      Q,
      !1,
      q(Q, "Setor em teste gr\xE1tis: faltam " + Q + " dia(s)."),
    );
  }
  var ti = "setorLicense",
    dt = "setorTrialStart";
  async function Du(o, s) {
    try {
      let c = await o();
      if (!c) return null;
      let [p, h, m, aaArq] = await Promise.all([
        eo(c),
        Ji(c),
        to(c),
        Or(c, Tr.licencaGerente).catch(() => null),
      ]);
      return {
        code: p,
        anyPc: aaArq?.anyPc === !0,
        managerHw: h?.managerHw ?? null,
        trialStart: m,
        approved: !!s && h?.pcs[s]?.approved === !0,
      };
    } catch {
      return null;
    }
  }
  async function Ku(o) {
    try {
      return (await chrome.storage.sync?.get(o)) ?? {};
    } catch {
      return {};
    }
  }
  async function Wo(o) {
    let s = await chrome.storage.local.get([
        "role",
        "pcId",
        "license",
        "licenseAnyPc",
        "trialStart",
        "lastSeen",
        ti,
        dt,
      ]),
      c = s.role === "vendedor" ? "vendedor" : "gerente",
      p = await (o.machineRaw ?? no)(),
      h = s.lastSeen ?? null,
      m = o.now ?? new Date(),
      x;
    if (c === "gerente")
      x = await ei({
        role: c,
        setorCode: s.license ?? null,
        anyPc: s.licenseAnyPc === !0,
        managerHw: null,
        trialStart: s.trialStart ?? null,
        machineRaw: p,
        now: m,
        lastSeen: h,
        publicKey: o.publicKey,
      });
    else {
      let w = await Du(o.folder, s.pcId ?? ""),
        O = w ?? {
          ...{ code: null, managerHw: null, trialStart: null, approved: !1 },
          ...s[ti],
        };
      w && (await chrome.storage.local.set({ [ti]: w }));
      let D = await Ku(["trialStart", dt]),
        K = jo([s[dt], D[dt], O.trialStart, s.trialStart, D.trialStart]);
      if (K && (await chrome.storage.local.set({ [dt]: K }), D[dt] !== K))
        try {
          await chrome.storage.sync?.set({ [dt]: K });
        } catch {}
      x = await ei({
        role: c,
        setorCode: O.code,
        managerHw: O.managerHw,
        trialStart: K,
        machineRaw: p,
        now: m,
        lastSeen: h,
        publicKey: o.publicKey,
        pcApproved: O.approved === !0,
        anyPc: O.anyPc === !0,
      });
    }
    return (await chrome.storage.local.set({ lastSeen: x.lastSeen }), x);
  }
  var Cn = class extends Error {
      constructor(s = "A pasta de trabalho n\xE3o est\xE1 acess\xEDvel.", c) {
        (super(s, c), (this.name = "FolderOfflineError"));
      }
    },
    Kn = (o) => o.split("/").filter(Boolean);
  var ni = (o) =>
      ["NotFoundError", "TypeMismatchError"].includes(o?.name ?? ""),
    Cu = () =>
      typeof FileSystemFileHandle < "u" &&
      "move" in FileSystemFileHandle.prototype;
  function Lu(o) {
    async function s(m, x) {
      let w = o;
      for (let I of m)
        try {
          w = await w.getDirectoryHandle(I, { create: x });
        } catch (O) {
          if (ni(O)) return null;
          throw O;
        }
      return w;
    }
    async function c(m) {
      let x = Kn(m),
        w = x.pop(),
        I = await s(x, !1);
      if (!I) return null;
      try {
        return await (await I.getFileHandle(w)).getFile();
      } catch (O) {
        if (ni(O)) return null;
        throw O;
      }
    }
    async function p(m, x) {
      let w = Kn(m),
        I = w.pop(),
        O = await s(w, !0),
        D = async (H) => {
          let q = await H.createWritable();
          (await q.write(x), await q.close());
        };
      if (!Cu()) {
        await D(await O.getFileHandle(I, { create: !0 }));
        return;
      }
      let K = await O.getFileHandle(I + ".tmp", { create: !0 });
      await D(K);
      try {
        await K.move(I);
      } catch {
        (await D(await O.getFileHandle(I, { create: !0 })),
          await O.removeEntry(I + ".tmp").catch(() => {}));
      }
    }
    let h = async (m) => {
      try {
        return await m();
      } catch (x) {
        throw x instanceof Cn ? x : new Cn(void 0, { cause: x });
      }
    };
    return {
      readText: (m) => h(async () => (await c(m))?.text() ?? null),
      readBlob: (m) => h(async () => (await c(m)) ?? null),
      writeText: (m, x) => h(() => p(m, x)),
      writeBlob: (m, x) => h(() => p(m, x)),
      list: (m) =>
        h(async () => {
          let x = await s(Kn(m), !1);
          if (!x) return [];
          let w = [];
          for await (let [I] of x.entries()) w.push(I);
          return w;
        }),
      remove: (m) =>
        h(async () => {
          let x = Kn(m),
            w = x.pop(),
            I = await s(x, !1);
          if (I)
            try {
              await I.removeEntry(w);
            } catch (O) {
              if (!ni(O)) throw O;
            }
        }),
    };
  }
  var Fu = "folder",
    Bu = { mode: "readwrite" };
  async function Mu() {
    let o = await jt.kv.get(Fu);
    if (!o?.value) return null;
    let s = o.value;
    return { handle: s, permission: await s.queryPermission(Bu) };
  }
  async function $o() {
    let o = await Mu();
    return o && o.permission === "granted" ? Lu(o.handle) : null;
  }
  var Hu = "kanban:panel",
    Uu = "kanban:window",
    Ce = "kanbanWindow",
    qo = "Abra o WhatsApp Web para usar o Kanban.";
  var me = (o, s) => {
      try {
        o?.postMessage(s);
      } catch {}
    },
    zo = (o) => !!o && typeof o == "object",
    At = (o) => typeof o == "string" && o.length > 0 && o.length < 300,
    ju = (o) => o === "aprovar" || o === "devolver",
    Nu = (o) =>
      At(o.reqId) && At(o.leadId) && ju(o.act)
        ? {
            t: "kanban:act",
            reqId: o.reqId,
            leadId: o.leadId,
            act: o.act,
            ...(typeof o.reason == "string"
              ? { reason: o.reason.slice(0, 500) }
              : {}),
          }
        : null;
  function Vo(o) {
    let s = [],
      c = null,
      p = null,
      h = (w, I = !1) => {
        (w === c && !I) ||
          (p && c && c !== w && me(c, { t: "kanban:watch", on: !1 }),
          (c = w),
          p &&
            (c
              ? me(c, { t: "kanban:watch", on: !0 })
              : me(p, { t: "kanban:none" })));
      },
      m = (w) => {
        (s.push(w),
          h(w),
          w.onMessage.addListener((I) => {
            if (zo(I)) {
              if (I.t === "kanban:visible") {
                h(w);
                return;
              }
              w !== c ||
                !p ||
                (I.t === "kanban:state"
                  ? me(p, { t: "kanban:state", model: I.model ?? null })
                  : I.t === "kanban:reply" &&
                    At(I.reqId) &&
                    me(p, {
                      t: "kanban:reply",
                      reqId: I.reqId,
                      ok: I.ok === !0,
                      ...(typeof I.error == "string" ? { error: I.error } : {}),
                    }));
            }
          }),
          w.onDisconnect.addListener(() => {
            let I = s.indexOf(w);
            (I >= 0 && s.splice(I, 1),
              w === c && ((c = null), h(s.at(-1) ?? null, !0)));
          }));
      },
      x = (w) => {
        if (p && p !== w) {
          let O = p;
          ((p = null), me(O, { t: "kanban:replaced" }));
          try {
            O.disconnect();
          } catch {}
        }
        p = w;
        let I = w.sender?.tab?.windowId;
        // 1.1.0: Kanban embutido no painel geral (iframe) também precisa que o painel do WhatsApp se conecte.
        w.sender?.frameId > 0 && o.onEmbed?.(!0);
        (I !== void 0 && !(w.sender?.frameId > 0) && o.onWindow?.(I),
          c
            ? me(c, { t: "kanban:watch", on: !0 })
            : me(p, { t: "kanban:none" }),
          w.onMessage.addListener((O) => {
            if (!(w !== p || !zo(O))) {
              if (
                O.t === "kanban:move" &&
                At(O.reqId) &&
                At(O.leadId) &&
                typeof O.stage == "string"
              ) {
                if (!c) {
                  me(p, {
                    t: "kanban:reply",
                    reqId: O.reqId,
                    ok: !1,
                    error: qo,
                  });
                  return;
                }
                me(c, {
                  t: "kanban:move",
                  reqId: O.reqId,
                  leadId: O.leadId,
                  stage: O.stage,
                });
              } else if (O.t === "kanban:act") {
                let D = Nu(O);
                if (!D) return;
                if (!c) {
                  me(p, {
                    t: "kanban:reply",
                    reqId: D.reqId,
                    ok: !1,
                    error: qo,
                  });
                  return;
                }
                me(c, D);
              } else if (O.t === "kanban:open" && At(O.leadId)) {
                if (!c) {
                  me(p, { t: "kanban:none" });
                  return;
                }
                me(c, { t: "kanban:open", leadId: O.leadId });
                let D = c.sender?.tab;
                D?.id !== void 0 &&
                  Promise.resolve(o.focus(D.id, D.windowId)).catch(() => {});
              }
            }
          }),
          w.onDisconnect.addListener(() => {
            (w.sender?.frameId > 0 && o.onEmbed?.(!1),
              w === p && ((p = null), me(c, { t: "kanban:watch", on: !1 })));
          }));
      };
    return {
      connect(w) {
        w.name === Hu ? m(w) : w.name === Uu && x(w);
      },
      windowId: () =>
        p && !(p.sender?.frameId > 0) ? p.sender?.tab?.windowId : void 0,
    };
  }
  async function Gu(o) {
    let s = (await o.session.get(Ce))[Ce];
    if (
      typeof s == "number" &&
      (await o.windows.get(s).then(
        () => !0,
        () => !1,
      ))
    ) {
      await o.windows.update(s, { focused: !0 });
      return;
    }
    let c = await o.windows.create({
      url: o.url,
      type: "popup",
      focused: !0,
      width: 1200,
      height: 800,
    });
    typeof c?.id == "number" && (await o.session.set({ [Ce]: c.id }));
  }
  function Yo(o) {
    let s = Promise.resolve();
    return () => {
      let c = s.catch(() => {}).then(() => Gu(o));
      return ((s = c), c);
    };
  }
  var Xo = Vo({
      focus: async (o, s) => {
        (await chrome.tabs.update(o, { active: !0 }),
          s !== void 0 && (await chrome.windows.update(s, { focused: !0 })));
      },
      onWindow: (o) => {
        chrome.storage.session.set({ [Ce]: o }).catch(() => {});
      },
      onEmbed: (o) => {
        (o
          ? chrome.storage.session.set({ kanbanEmbed: Date.now() })
          : chrome.storage.session.remove("kanbanEmbed")
        ).catch(() => {});
      },
    }),
    Wu = Yo({
      windows: chrome.windows,
      session: chrome.storage.session,
      url: chrome.runtime.getURL("kanban.html"),
    });
  chrome.runtime.onConnect.addListener((o) => {
    o.sender?.id !== chrome.runtime.id ||
      !o.sender?.url?.startsWith(chrome.runtime.getURL("")) ||
      Xo.connect(o);
  });
  chrome.windows.onRemoved.addListener((o) => {
    chrome.storage.session
      .get(Ce)
      .then((s) => {
        if (s[Ce] !== o) return;
        let c = Xo.windowId();
        return c !== void 0 && c !== o
          ? chrome.storage.session.set({ [Ce]: c })
          : chrome.storage.session.remove(Ce);
      })
      .catch(() => {});
  });
  async function ri(o) {
    let s = chrome.runtime.getURL("app.html#" + o),
      c = chrome.runtime.getURL("app.html"),
      [p] = await chrome.tabs.query({ url: c + "*" });
    p?.id !== void 0
      ? (await chrome.tabs.update(p.id, { url: s, active: !0 }),
        p.windowId !== void 0 &&
          (await chrome.windows.update(p.windowId, { focused: !0 })))
      : await chrome.tabs.create({ url: s });
  }
  async function $u() {
    let o = await Wo({ folder: () => $o().catch(() => null) });
    return { ok: !0, status: o.state, daysLeft: o.daysLeft };
  }
  chrome.runtime.onInstalled.addListener(async () => {
    let { role: o } = await chrome.storage.local.get("role");
    o || (await ri("inicio"));
  });
  chrome.action.onClicked.addListener(() => {
    ri("inicio");
  });
  var qu = "Lembrar em 30 min";
  chrome.notifications.onButtonClicked.addListener((o, s) => {
    s === 0 &&
      Xi(o, 30)
        .then(() => chrome.notifications.clear(o))
        .catch((c) => console.error("Falha ao adiar o aviso", c));
  });
  chrome.runtime.onMessage.addListener((o, s, c) => {
    if (o?.t === "license:status")
      return (
        $u().then(c, (p) => c({ ok: !1, error: String(p?.message ?? p) })),
        !0
      );
    if (o?.t === "app:open")
      return (
        ri(o.page).then(
          () => c({ ok: !0 }),
          (p) => c({ ok: !1, error: String(p?.message ?? p) }),
        ),
        !0
      );
    if (o?.t === "kanban:window")
      return (
        Wu().then(
          () => c({ ok: !0 }),
          (p) => c({ ok: !1, error: String(p?.message ?? p) }),
        ),
        !0
      );
    if (o?.t === "alert:notify") {
      for (let p of o.items)
        chrome.notifications.create(p.key, {
          type: "basic",
          iconUrl: chrome.runtime.getURL("icons/icon128.png"),
          title: "AtendeAI",
          message: p.text,
          silent: o.silent,
          ...(p.snoozable ? { buttons: [{ title: qu }] } : {}),
        });
      return (c({ ok: !0 }), !1);
    }
    return !1;
  });
})();
/*! Bundled license information:

@noble/ed25519/index.js:
  (*! noble-ed25519 - MIT License (c) 2019 Paul Miller (paulmillr.com) *)
*/
