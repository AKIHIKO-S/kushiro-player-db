// 釧路卓球協会 選手マスターDB — スモークテスト
// 使い方:
//   PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers \
//     node .claude/skills/smoke-test/scripts/smoke.mjs [対象HTML] [--out 出力DIR]
// 既定: 対象HTML = player-db-standalone.html, 出力DIR = $TMPDIR/kushiro-smoke
//
// unpkg CDN はこの環境のプロキシポリシーで遮断されている(403)。代わりに
// 許可済みの registry.npmjs.org から npm tarball を取得して React/ReactDOM/Babel
// の UMD ファイルを抽出し、CDN 参照をローカル参照に書き換えたテスト用コピーを
// http-server で配信して検証する。リポジトリ内のファイルは一切変更しない。
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
// グローバル install の playwright を解決(ESM は NODE_PATH を見ないため createRequire を使う)
const { chromium } = createRequire("/opt/node22/lib/node_modules/_.js")("playwright");

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const OUT = outIdx >= 0 ? resolve(args[outIdx + 1]) : join(tmpdir(), "kushiro-smoke");
const HTML = resolve(args.find((a, i) => !a.startsWith("--") && i !== outIdx + 1) || "player-db-standalone.html");
const PORT = 8931;
const CSV_HEADER = "選手名,ふりがな,所属,性別,カテゴリ,出場回数,勝,敗,優勝,準優勝,3位,メモ";
// [standalone.html 内の CDN URL, npm tarball URL, tarball 内パス, ローカル名]
const VENDOR = [
  ["https://unpkg.com/react@18/umd/react.production.min.js",
   "https://registry.npmjs.org/react/-/react-18.3.1.tgz", "package/umd/react.production.min.js", "react.js"],
  ["https://unpkg.com/react-dom@18/umd/react-dom.production.min.js",
   "https://registry.npmjs.org/react-dom/-/react-dom-18.3.1.tgz", "package/umd/react-dom.production.min.js", "react-dom.js"],
  ["https://unpkg.com/@babel/standalone/babel.min.js",
   "https://registry.npmjs.org/@babel/standalone/-/standalone-7.26.4.tgz", "package/babel.min.js", "babel.js"],
];

const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`); };

// ── 1. テスト用コピーの組み立て(vendor取得 + CDN参照の書き換え) ──
mkdirSync(join(OUT, "vendor"), { recursive: true });
for (const [, tgz, inner, file] of VENDOR) {
  const dst = join(OUT, "vendor", file);
  if (!existsSync(dst)) {
    const tgzPath = join(OUT, "vendor", file + ".tgz");
    let r = spawnSync("curl", ["-fsSL", "--retry", "3", "-o", tgzPath, tgz], { stdio: "inherit" });
    if (r.status === 0) r = spawnSync("bash", ["-c", `tar -xzOf '${tgzPath}' '${inner}' > '${dst}'`], { stdio: "inherit" });
    if (r.status !== 0) { console.error(`FATAL: ${tgz} を取得/抽出できません(ネットワーク確認: curl -sS "$HTTPS_PROXY/__agentproxy/status")`); process.exit(1); }
  }
}
const orig = readFileSync(HTML, "utf8");
let html = orig;
for (const [url, , , file] of VENDOR) html = html.replace(url, `./vendor/${file}`);
// CDN 参照がある standalone → 書き換えコピーを OUT から配信。
// CDN 参照がない(CRA の build/index.html 等)→ 元ファイルのディレクトリごと配信。
const isStandalone = html !== orig;
let serveDir, pagePath;
if (isStandalone) { writeFileSync(join(OUT, "test.html"), html); serveDir = OUT; pagePath = "test.html"; }
else { serveDir = resolve(HTML, ".."); pagePath = HTML.split("/").pop(); console.log(`CDN参照なし → ${serveDir} をそのまま配信して検証`); }

// ── 2. ローカル配信(file:// だと localStorage/ダウンロードが不安定) ──
const server = spawn("http-server", [serveDir, "-p", String(PORT), "-s", "-c-1"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 1200));

const consoleErrors = [];
const pageErrors = [];
let browser;
try {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true, locale: "ja-JP", viewport: { width: 1000, height: 800 } });
  const page = await ctx.newPage();
  page.on("console", m => { if (m.type() === "error") consoleErrors.push(m.text()); });
  page.on("pageerror", e => pageErrors.push(String(e)));

  // ── 3. 読み込み(Babelコンパイル完了 = ヘッダ表示を待つ) ──
  await page.goto(`http://127.0.0.1:${PORT}/${pagePath}`);
  await page.getByText("選手マスターDB").first().waitFor({ timeout: 20000 });
  check("読み込み: レンダリング完了・ヘッダ表示", true);

  // ── 4. 新規登録 + ふりがな自動入力 ──
  await page.getByRole("button", { name: "新規登録" }).click();
  await page.getByPlaceholder("苗字 名前").fill("田中 太郎");
  const furi = await page.getByPlaceholder("自動入力").inputValue();
  check("ふりがな自動入力(田中 → たなか)", furi === "たなか", `実際: "${furi}"`);
  await page.getByPlaceholder("クラブ・学校名").fill("卓球クラブA");

  // ── 5. 戦績追加 ──
  await page.getByPlaceholder("会長杯 男子").fill("会長杯 男子シングルス");
  await page.getByRole("button", { name: "追加" }).click();
  await page.getByText("戦績 (1)").waitFor({ timeout: 5000 });
  check("戦績追加(件数表示が (1) になる)", true);

  // ── 6. 保存 ──
  await page.getByRole("button", { name: "登録する" }).click();
  await page.getByText("田中 太郎 登録").waitFor({ timeout: 5000 });
  check("保存(登録トースト表示)", true);
  await page.screenshot({ path: join(OUT, "01-home.png"), fullPage: true });

  // ── 7. 選手一覧タブ(I.Usr 未定義ならここで白画面クラッシュ) ──
  await page.getByRole("button", { name: "選手一覧" }).click();
  await page.getByText("たなか").waitFor({ timeout: 5000 });
  const usrIcon = await page.locator('svg path[d^="M16 21v-2a4"]').count();
  check("選手一覧タブ表示(クラッシュなし・Usrアイコン描画)", usrIcon >= 1, `Usrアイコン数: ${usrIcon}`);
  await page.screenshot({ path: join(OUT, "02-list.png"), fullPage: true });

  // ── 8. 編集モーダル(戦績行の I.X 削除ボタン描画を確認) ──
  await page.getByText("田中 太郎").first().click();
  await page.getByRole("button", { name: "編集" }).click();
  await page.getByText("選手情報 編集").waitFor({ timeout: 5000 });
  const xIcon = await page.locator('svg path[d="M18 6L6 18M6 6l12 12"]').count();
  check("編集モーダル表示 + 戦績削除ボタン(I.X)描画", xIcon >= 1, `Xアイコン数: ${xIcon}`);
  await page.screenshot({ path: join(OUT, "03-edit.png"), fullPage: true });
  await page.getByRole("button", { name: "キャンセル" }).click();

  // ── 9. CSV出力(BOM + ヘッダ行を検証) ──
  await page.getByRole("button", { name: "ホーム" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 10000 }),
    page.getByRole("button", { name: "CSV出力" }).click(),
  ]);
  const csvPath = join(OUT, "export.csv");
  await download.saveAs(csvPath);
  const buf = readFileSync(csvPath);
  const bomOk = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  const headerOk = buf.toString("utf8").replace(/^﻿/, "").split("\n")[0].trim() === CSV_HEADER;
  check("CSV出力: 先頭3バイトがBOM(EF BB BF)", bomOk);
  check("CSV出力: ヘッダ行が規定文字列と完全一致", headerOk);

  // ── 10. localStorage 検証(ストレージ契約) ──
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("kushiro_player_db")));
  check("localStorage: キー kushiro_player_db に保存", !!stored);
  check("localStorage: players が1件・_ts あり", stored?.players?.length === 1 && !!stored?._ts);
  check("localStorage: 重複判定キー (name, team) が保存値と一致", stored?.players?.[0]?.name === "田中 太郎" && stored?.players?.[0]?.team === "卓球クラブA");

  check("コンソールエラー 0 件", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
  check("ページ例外 0 件", pageErrors.length === 0, pageErrors.slice(0, 3).join(" | "));
} catch (e) {
  check("実行完走", false, String(e).split("\n")[0]);
  if (pageErrors.length) console.error("ページ例外:\n" + pageErrors.join("\n"));
  if (consoleErrors.length) console.error("コンソールエラー:\n" + consoleErrors.join("\n"));
} finally {
  await browser?.close();
  server.kill();
}

const failed = results.filter(r => !r.ok);
console.log(`\n結果: ${results.length - failed.length}/${results.length} PASS   スクリーンショット: ${OUT}`);
process.exit(failed.length ? 1 : 0);
