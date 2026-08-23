# Oksskolten Companion

[Oksskolten](https://github.com/babarot/oksskolten) 用のオフライン読書コンパニオンPWA。

Oksskolten本体は開いた記事を受動的にキャッシュするだけで、「Wi-Fi接続時に未読記事をまとめて先読みし、外出先でオフライン閲覧する」機能は持っていない。このアプリは本体のREST APIを叩くだけの独立したクライアントとして、その体験を提供する。

## 仕組み

- Oksskolten本体のPasskey/JWT認証をそのまま利用してログイン
- Wi-Fi接続時に未読記事を一括取得し、Dexie.js (IndexedDB) にMarkdown本文ごと保存
- オフライン中に既読にした記事はローカルキューに積み、オンライン復帰時に自動で一括同期
- サーバーに一切接続できない状態でも、ダウンロード済みの記事は閲覧できる

## 開発

```bash
npm install
npm run dev
```

Oksskolten本体側で `COMPANION_ORIGINS` にこのアプリのオリジンを設定しておく必要がある（CORS許可）。詳細は本体の `docs/spec/40_auth.md` を参照。

```bash
# Oksskolten本体側
COMPANION_ORIGINS=http://localhost:5174 npm run dev
```

起動後、ログイン画面でOksskolten本体のURL・メールアドレス・パスワードを入力する。

## ビルド

```bash
npm run build
```

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フロントエンド | React 19 + Vite + TypeScript |
| ローカルDB | Dexie.js (IndexedDB) |
| PWA | vite-plugin-pwa (Workbox) |
| ルーティング | react-router-dom |

## 未対応・今後の課題

- PWAアイコン（`public/pwa-*.png`）はプレースホルダーのまま。実アイコンに差し替えが必要
- 記事本文中の画像はオフラインキャッシュ対象外（画像URLへの参照のみ保存）
- 容量上限に応じた自動GC（古い記事の削除）は未実装
- ブックマーク/いいねの操作自体はCompanion側からはできない（本体側での操作を表示するのみ）
