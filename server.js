const http = require("http"),
  fs = require("fs"),
  path = require("path"),
  crypto = require("crypto");
const home = fs.readFileSync(
  path.join(__dirname, "TFI-Banisa-free.html"),
  "utf8",
);
const roster = require('./tfi-characters.json').characters;
const BASE = roster.map(person => person.name);
const pools = {
  core: roster.filter(p=>p.source_card).map(p=>p.name),
  photos: roster.filter(p=>p.image_type==='portrait').map(p=>p.name)
};
const verifyMovie = require('./verify');
const rooms = new Map();
const token = () => crypto.randomBytes(24).toString("hex");
const code = () => crypto.randomBytes(4).toString("hex").toUpperCase();
function fail(message, status = 400) {
  const e = new Error(message);
  e.status = status;
  throw e;
}
function nameOf(value) {
  const name = String(value || "").trim();
  if (!name || name.length > 30 || /[\x00-\x1f]/.test(name))
    fail("Enter a name of 1–30 characters");
  return name;
}
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = "",
      large = false;
    req.setEncoding("utf8");
    req.on("data", (c) => {
      if (s.length + c.length > 100000) large = true;
      else s += c;
    });
    req.on("end", () => {
      if (large) return reject(new Error("Request too large"));
      try {
        resolve(JSON.parse(s || "{}"));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}
function roomOf(value) {
  const r = rooms.get(String(value || "").toUpperCase());
  if (!r) fail("Room not found", 404);
  r.touched = Date.now();
  return r;
}
function playerOf(r, req) {
  const t = String(req.headers.authorization || "").replace(/^Bearer /, "");
  const index = r.players.findIndex((p) => p.token === t);
  if (index < 0) fail("Invalid player token", 401);
  return index;
}
async function handler(req, res) {
  try {
    const u = new URL(req.url, "http://localhost");
    if (req.method === "GET" && ["/brand.js", "/brand.css"].includes(u.pathname)) {
      res.writeHead(200, {"Content-Type": u.pathname.endsWith(".js") ? "text/javascript" : "text/css"});
      return res.end(fs.readFileSync(path.join(__dirname, u.pathname)));
    }
    if (
      req.method === "GET" &&
      ["/", "/TFI-Banisa-free.html", "/online"].includes(u.pathname)
    ) {
      const body =
        u.pathname === "/online"
          ? fs.readFileSync(path.join(__dirname, "online.html"), "utf8")
          : home;
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      });
      return res.end(body);
    }
    if (req.method === "GET" && /^\/photos\/[A-Za-z0-9-]+\.(jpg|png|webp)$/.test(u.pathname)) {
      const file = path.join(__dirname, u.pathname);
      if (!fs.existsSync(file)) fail("Not found", 404);
      const ext = path.extname(file).slice(1);
      res.writeHead(200, {"Content-Type": "image/" + (ext === "jpg" ? "jpeg" : ext), "Cache-Control": "public, max-age=86400"});
      return fs.createReadStream(file).pipe(res);
    }
    if (req.method === "GET" && u.pathname === "/api/state") {
      const r = roomOf(u.searchParams.get("code"));
      const i = playerOf(r, req);
      return send(res, 200, {
        code: r.code,
        players: r.players.map((p) => ({ name: p.name, count: p.hand.length })),
        you: i,
        started: r.started,
        turn: r.turn,
        face: r.face,
        hand: r.players[i].hand,
        stock: r.stock.length,
        message: r.message,
        winner: r.winner,
        pending: r.pending || null,
      });
    }
    if (req.method !== "POST") fail("Not found", 404);
    const b = await readBody(req);
    if (u.pathname === "/api/create") {
      for (const [k, r] of rooms)
        if (Date.now() - r.touched > 43200000) rooms.delete(k);
      const name = nameOf(b.name);
      const extras = Array.isArray(b.extras)
        ? b.extras
            .slice(0, 200)
            .filter((x) => typeof x === "string")
            .map((x) => x.trim())
            .filter((x) => x && x.length <= 60 && !/[\x00-\x1f]/.test(x))
        : [];
      const unique = new Map();
      [...(Object.hasOwn(pools,b.pool) ? pools[b.pool] : BASE), ...extras].forEach((n) => unique.set(n.toLowerCase(), n));
      let c;
      do {
        c = code();
      } while (rooms.has(c));
      const t = token();
      rooms.set(c, {
        code: c,
        touched: Date.now(),
        players: [{ name, token: t, hand: [] }],
        deck: [...unique.values()],
        started: false,
        turn: 0,
        face: null,
        stock: [],
        discard: [],
        message: "Waiting for players",
        winner: null,
      });
      return send(res, 201, { code: c, token: t });
    }
    if (u.pathname === "/api/join") {
      const r = roomOf(b.code),
        name = nameOf(b.name);
      if (r.started) fail("Game already started");
      if (r.players.length >= 8) fail("Room is full");
      if (r.players.some((p) => p.name.toLowerCase() === name.toLowerCase()))
        fail("Name already in use");
      const t = token();
      r.players.push({ name, token: t, hand: [] });
      r.message = name + " joined";
      notify(r.code);
      return send(res, 200, { code: r.code, token: t });
    }
    if (u.pathname === "/api/action") {
      const r = roomOf(b.code),
        i = playerOf(r, req);
      const p = r.players[i];
      if (b.action === "start") {
        if (i !== 0) fail("Only the host can start", 403);
        if (r.started || r.players.length < 2)
          fail("Need at least two players and an unstarted room");
        if (r.deck.length < r.players.length * 5 + 1) fail("Not enough cards");
        r.stock = shuffle(r.deck);
        r.players.forEach((p) => {
          p.hand = Array.from({ length: 5 }, () => r.stock.pop());
        });
        r.face = r.stock.pop();
        r.started = true;
        r.turn = 0;
        r.message = "Cards dealt";
      } else if (b.action === "play") {
        if (!r.started || r.winner || r.pending || i !== r.turn)
          fail("Not your turn");
        const film = typeof b.film === "string" ? b.film.trim() : "";
        if (
          !Number.isInteger(b.index) ||
          b.index < 0 ||
          b.index >= p.hand.length ||
          !film ||
          film.length > 100 ||
          /[\x00-\x1f]/.test(film)
        )
          fail("Select a card and enter a film");
        const old = r.face;
        r.discard.push(old);
        r.face = p.hand.splice(b.index, 1)[0];
        const match = verifyMovie(film, old, r.face);
        if (match) {
          r.message = "Verified · " + match.film + " credits both " + old + " and " + r.face + ".";
          if (!p.hand.length) r.winner = p.name;
          else r.turn = (i + 1) % r.players.length;
          notify(r.code);
          return send(res, 200, {ok:true, verified:true});
        }
        const pending = (r.pending = {
          player: i,
          old,
          card: r.face,
          film,
          deadline: Date.now() + 15000,
        });
        r.message =
          p.name + " says " + old + " and " + r.face + " were both in " + film;
        setTimeout(() => {
          if (r.pending !== pending) return;
          r.pending = null;
          if (!p.hand.length) r.winner = p.name;
          else r.turn = (i + 1) % r.players.length;
          r.message = "Claim accepted automatically.";
          notify(r.code);
        }, 15000).unref();
      } else if (b.action === "accept" || b.action === "challenge") {
        if (!r.pending || i === r.pending.player)
          fail("No claim to respond to");
        const claim = r.pending,
          played = r.players[claim.player];
        if (b.action === "challenge") {
          played.hand.push(claim.card);
          r.face = claim.old;
          r.discard.pop();
          if (!r.stock.length && r.discard.length) {
            r.stock = shuffle(r.discard);
            r.discard = [];
          }
          const penalty = r.stock.pop();
          if (penalty) played.hand.push(penalty);
          r.message =
            p.name +
            " challenged " +
            played.name +
            ". The card was returned" +
            (penalty ? " with one from the pile." : ".");
        } else {
          if (!played.hand.length) r.winner = played.name;
          r.message = p.name + " accepted " + played.name + "'s claim.";
        }
        r.turn = (claim.player + 1) % r.players.length;
        r.pending = null;
      } else if (b.action === "draw") {
        if (!r.started || r.winner || r.pending || i !== r.turn) fail("Not your turn");
        if (!r.stock.length && r.discard.length) {
          r.stock = shuffle(r.discard);
          r.discard = [];
        }
        const card = r.stock.pop();
        if (card) p.hand.push(card);
        r.message = p.name + " passed.";
        r.turn = (r.turn + 1) % r.players.length;
      } else fail("Unknown action");
      notify(r.code);
      return send(res, 200, { ok: true });
    }
    fail("Not found", 404);
  } catch (e) {
    if (!res.headersSent) send(res, e.status || 400, { error: e.message });
  }
}
const server = http.createServer(handler);
const notify = require("./realtime")(server, rooms);
if (require.main === module)
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "127.0.0.1",
    () => console.log("TFI table: http://127.0.0.1:" + server.address().port),
  );
module.exports = { server, rooms, BASE };
