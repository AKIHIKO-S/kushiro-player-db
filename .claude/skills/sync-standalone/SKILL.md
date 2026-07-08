---
name: sync-standalone
description: src/App.jsの変更をplayer-db-standalone.htmlへ反映し、2ファイルの論理コードが完全一致することを機械的に検証する。src/App.jsを1行でも編集したら必ず実行。「同期して」「standaloneに反映して」でも使う。
---

# sync-standalone — v2 二重実装の同期とパリティ検証

`src/App.js`(正本)と `player-db-standalone.html`(配布物)は**同じアプリの二重実装**であり、
論理コードは1文字残らず一致していなければならない。片方だけの編集は最頻出の事故。

## 2ファイルの正当な差分(これ以外の差分はすべてバグ)

| src/App.js | player-db-standalone.html |
|---|---|
| `import { useState, useCallback, useMemo, useEffect, useRef } from "react";`(1行目) | `const { useState, useCallback, useMemo, useEffect, useRef } = React;` |
| `export default function App(){` | `function App(){` |
| (なし) | 末尾に `const root = ReactDOM.createRoot(document.getElementById('root'));` と `root.render(React.createElement(App));` |
| (なし) | HTML シェル(`<head>` の unpkg CDN 3行・`<script type="text/babel">` ラッパ) |

## 手順

1. **src/App.js の変更点を列挙する**: `git diff src/App.js`
2. **各ハンクを standalone の `<script type="text/babel">` 内の同じ箇所へ適用する。**
   - 1行が数百〜1300文字を超える詰め込みスタイルのまま、**改行・空白を足さずに**同一文字列で反映する。
   - 上の表にある構造行はそのまま維持する(import 行を standalone へ持ち込まない)。
3. **パリティ検証(下のコマンドをそのまま実行)**:

```bash
SP=$(mktemp -d)
# standalone の script 内側だけ抽出し、既知の構造行(表の3種)を除去
sed -n '/<script type="text\/babel">/,/<\/script>/{//!p}' player-db-standalone.html \
 | grep -vE '^const \{ useState, useCallback, useMemo, useEffect, useRef \} = React;$|^const root = ReactDOM\.createRoot|^root\.render\(React\.createElement\(App\)\);$' > $SP/standalone.js
# 抽出が細りすぎていたら抽出自体の失敗(マーカー変更など)。同期を進めず調査する
[ "$(wc -l < $SP/standalone.js)" -ge 100 ] || { echo "FATAL: 抽出結果が異常に短い"; exit 1; }
# src/App.js 側を standalone 形式に正規化
grep -vE '^import \{ useState, useCallback, useMemo, useEffect, useRef \} from "react";$' src/App.js \
 | sed 's/^export default function App(){$/function App(){/' > $SP/app.js
diff -B $SP/standalone.js $SP/app.js && echo "パリティOK: 論理コードは完全一致"
```

4. **合格条件**: `diff` の出力が空(「パリティOK」が表示される)。
5. 差分が残った場合は**機械的に上書きせず**、どちらが意図した状態か判断する。
   判断できない差分(どちらが正か分からない・スキーマや連携部に触れる)が出たら、
   強制同期せずユーザーに差分を見せて確認する。

## 補足の突合(コード変更の品質ゲート、CLAUDE.md 参照)

```bash
# 使用アイコンがすべて定義済みか(過去に I.X / I.Usr 未定義でクラッシュした)
for f in src/App.js player-db-standalone.html; do
  comm -23 <(grep -o 'I\.[A-Z][A-Za-z]*' "$f" | sort -u | sed 's/I\.//') \
           <(grep -o '[A-Z][A-Za-z]*:p=>' "$f" | sed 's/:p=>//' | sort -u) | sed "s/^/$f 未定義: /"
done
# ストレージ契約が生きているか(0 になったら壊した)
grep -c kushiro_player_db src/App.js player-db-standalone.html
```

## 禁止事項

- `player-db.jsx` を同期対象にしない(旧 v1・凍結。参照のみ)。
- パリティを通すために src/App.js 側を standalone に合わせて書き換えない(正本は src/App.js)。
- 同期後は必ず `smoke-test` スキルを実行してからコミットする。
