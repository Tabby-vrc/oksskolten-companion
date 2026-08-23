# Oksskolten Companion — アイコン生成プロンプト（nano banana 2用）

## 必要なファイル

配置先: `public/`

| ファイル名 | サイズ | 用途 |
|---|---|---|
| `pwa-192x192.png` | 192x192 | PWAアイコン（小） |
| `pwa-512x512.png` | 512x512 | PWAアイコン（大） |
| `maskable-icon-512x512.png` | 512x512 | Android等のマスク対応アイコン |

## デザイン方針（ブリーフより）

- コンセプト: 「読む」を「山に登る」になぞらえる（Oksskoltenはノルウェー北部の山）
- 配色: 深いネイビー/ブラック地（#0a0b0d 〜 #14161c）+ 氷河ブルー（#7fa8c9、アクセント）+ アンバー（#d98f52、ダウンロード/オフライン状態）
- トーン: ミニマル、幾何学的、山の稜線シルエット。派手すぎない、Nordic/北欧デザイン的な落ち着き

---

## ⚠️ 再生成メモ（1回目の結果を踏まえた修正）

1回目の生成では、指示した「正方形いっぱいに背景色を敷く」が守られず、**円形アイコンとして生成され、円の外側が白背景のまま**残ってしまった（`pwa-192x192.jpg`）。nano banana 2は「app icon」という言葉から円形アイコン表現を連想しやすいようなので、以下のプロンプトでは「正方形のキャンバス端から端まで背景色で塗りつぶす」ことを繰り返し強調し、円形処理を明示的に禁止する文言を追加している。

`maskable-icon-512x512.jpg`は背景の塗りつぶし自体はできていたが、山のモチーフが大きすぎた（画面幅の約85%）。マスク時に山の裾野が切れる可能性があるため、モチーフをキャンバス中央40%以内に収める指示をさらに強めている。

## プロンプト A: 通常アイコン（pwa-192x192.png / pwa-512x512.png 用）

```
A minimalist flat app icon for a reading app called "Oksskolten Companion",
inspired by Nordic mountain silhouettes.

CRITICAL LAYOUT REQUIREMENT: The image is a perfect square (1:1 aspect ratio).
The background color must fill the ENTIRE square canvas edge-to-edge, corner
to corner, with no rounding, no circular shape, no vignette, and no white or
transparent area anywhere. Do NOT render this as a circular icon, app-icon
"badge", or rounded-square badge sitting on a white page — the square canvas
itself IS the icon, fully opaque, flat color from edge to edge.

Background: deep navy-black flat color (#0a0b0d), subtle vertical gradient
to #14161c is acceptable, but no texture, no vignette, no visible edge or
border of any shape — just a flat-filled square.

Foreground: a single minimalist mountain peak silhouette (jagged ridge line,
one main triangular peak with one smaller secondary peak beside it), centered
in the square with padding on all sides (mountain silhouette occupies roughly
the center 60% of the frame, background visible on all four sides). Rendered
in a warm amber/orange gradient (#e8a86a to #d98f52), suggesting sunrise glow
on the summit. Calm, geometric, modern vector-logo style — not photorealistic.

Optionally: a thin glacier-blue (#7fa8c9) horizontal line beneath the peak,
suggesting a horizon.

Style: flat vector illustration, clean geometric shapes, no drop shadows,
no text, no visible border or outline around the square, no circular crop,
no card/badge framing, high contrast, recognizable at 48px.
Mood: quiet, minimal, premium, Scandinavian design sensibility.
```

## プロンプト B: マスカブルアイコン（maskable-icon-512x512.png 用）

Maskableアイコンは、円形・角丸などにクロップされても中央のモチーフが欠けないよう、**外周を安全マージンとして完全に単色背景で埋め、モチーフを中央に小さく収める**必要があります。

```
CRITICAL LAYOUT REQUIREMENT: The image is a perfect square (1:1 aspect ratio),
filled edge-to-edge with a flat deep navy-black background (#0a0b0d), no
circular shape, no vignette, no white space anywhere — the square canvas
itself is fully opaque background color from corner to corner.

Foreground: a small, minimalist mountain peak silhouette (one main triangular
peak with one smaller secondary peak), rendered in amber/orange gradient
(#e8a86a to #d98f52). The mountain silhouette must be SMALL and fit entirely
within an imaginary circle centered on the canvas with a diameter equal to
40% of the canvas width — this means roughly 70-80% of the canvas (all four
edges and corners) must remain empty flat navy-black background with no part
of the mountain touching it. This extra-large margin exists because the OS
will crop this icon into a circle or rounded square, and anything outside
the safe zone gets cut off.

Style: flat vector illustration, no text, no border, no drop shadow, no
circular crop applied to the image itself (the crop is simulated by the OS
later, not by you).
```

---

## 生成後の作業

1. 生成された画像を `public/pwa-192x192.png` / `public/pwa-512x512.png` / `public/maskable-icon-512x512.png` に保存
2. サイズが指定通り（192x192 / 512x512）か確認（違う場合はリサイズが必要）
3. `public/favicon.svg` も同じモチーフでシンプルなSVG版を用意すると統一感が出る（任意）
