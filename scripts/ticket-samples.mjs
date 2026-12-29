// 빈 티켓 화면에 돌려 보여 주는 팀별 견본 티켓(public/ticket-samples)을 다시 만든다.
// 티켓 테마를 고친 뒤 실행한다. 직관 사진 자리에는 public/ticket-samples/photo-1~3.jpg(AI로 만든 견본 사진)를 번갈아 넣으며,
// 로컬 DB에 임시 계정을 만들고 지운다.
//   npx next build && npx next start -p 3100   (다른 터미널)
//   node --env-file=.env scripts/ticket-samples.mjs
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";

const prisma = new PrismaClient();
const BASE = "http://localhost:3100";
const ID = "ticket_sample_user";
const COOKIE = "authjs.session-token";
const OUT = "public/ticket-samples";
const TEAMS = ["samsung", "kia", "lg", "doosan", "kt", "ssg", "lotte", "hanwha", "nc", "kiwoom"];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 화면의 두 캔버스를 한 장으로 잇고, 도장을 찍고, 모서리와 홈을 파낸다.
const compose = (team) => `(async () => {
  const [top, bottom] = document.querySelectorAll("[role=dialog] canvas");
  const full = document.createElement("canvas");
  full.width = top.width;
  full.height = top.height + bottom.height;
  const c = full.getContext("2d");
  c.drawImage(top, 0, 0);
  c.drawImage(bottom, 0, top.height);
  const k = full.width / 300;
  c.scale(k, k);
  const stamp = new Image();
  stamp.src = "/stamps/${team}-win.webp";
  await stamp.decode();
  c.save();
  c.translate(243, 499);
  c.rotate((-8 * Math.PI) / 180);
  c.globalCompositeOperation = "multiply";
  c.drawImage(stamp, -35, -35, 70, 70);
  c.restore();
  c.globalCompositeOperation = "destination-in";
  c.beginPath();
  c.roundRect(0, 0, 300, 720, 20);
  c.fill();
  c.globalCompositeOperation = "destination-out";
  for (const x of [0, 300]) {
    c.beginPath();
    c.arc(x, 580, 13, 0, Math.PI * 2);
    c.fill();
  }
  const small = document.createElement("canvas");
  small.width = 500;
  small.height = 1200;
  small.getContext("2d").drawImage(full, 0, 0, 500, 1200);
  return small.toDataURL("image/webp", 0.82);
})()`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ticket-samples-"));
let chrome;
try {
  await prisma.user.upsert({ where: { id: ID }, create: { id: ID, team: TEAMS[0], name: "sample" }, update: {} });
  const token = await encode({ token: { id: ID, sub: ID }, secret: process.env.AUTH_SECRET, salt: COOKIE });
  chrome = spawn(
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ["--headless=new", "--remote-debugging-port=9336", `--user-data-dir=${profile}`, "--no-first-run", "--use-mock-keychain", "about:blank"],
    { stdio: "ignore" },
  );
  await wait(2500);
  const tabs = await (await fetch("http://localhost:9336/json")).json();
  const ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let seq = 0;
  const pending = {};
  ws.onmessage = (e) => {
    const message = JSON.parse(e.data);
    if (message.id) pending[message.id]?.(message.result);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      pending[++seq] = r;
      ws.send(JSON.stringify({ id: seq, method, params }));
    });
  const run = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;

  await send("Network.setCookie", { name: COOKIE, value: token, url: BASE });
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 1000, deviceScaleFactor: 2, mobile: true });

  // 옆에 놓이는 티켓끼리(처음과 끝 포함) 같은 사진이 오지 않는 순서
  const PHOTOS = [1, 2, 3, 1, 2, 3, 1, 2, 3, 2];
  for (const [i, team] of TEAMS.entries()) {
    await prisma.ticket.deleteMany({ where: { userId: ID } });
    await prisma.user.update({ where: { id: ID }, data: { team } });
    await prisma.ticket.create({
      data: {
        userId: ID, gameId: "sample", team, date: "2027-03-20", time: "14:00",
        home: team, away: team === "lg" ? "doosan" : "lg",
        homeScore: 5, awayScore: 3, weather: "sun", seat: "1루 응원석 3열 12번", image: `/ticket-samples/photo-${PHOTOS[i]}.jpg`,
      },
    });
    await send("Page.navigate", { url: `${BASE}/tickets` });
    await wait(2500);
    await run(`document.querySelector("li button").click()`);
    await wait(4000);
    const url = await run(compose(team));
    fs.writeFileSync(`${OUT}/${team}.webp`, Buffer.from(url.split(",")[1], "base64"));
    console.log(team);
  }
  ws.close();
} finally {
  await prisma.user.deleteMany({ where: { id: ID } });
  await prisma.$disconnect();
  chrome?.kill();
}
