# Deploying to ConoHa VPS

Oksskolten本体（fork）とOksskolten Companionを、自宅サーバーからConoHa VPS（Ubuntu 24.04 LTS）に移行してデプロイする手順。両方ともDocker Composeで動かし、Cloudflare Tunnel経由で公開する（VPS側のポート開放は不要）。

## 構成の全体像

```
Cloudflare Tunnel（1トンネル、複数Public Hostname）
  ├─ oksskolten.example.com     → 本体コンテナ (server)
  └─ read.example.com           → Companionコンテナ (companion)

ConoHa VPS (Ubuntu 24.04 LTS)
  ├─ ~/apps/oksskolten/             (本体fork, compose.yaml + compose.prod.yaml)
  │    ├─ server (Fastify API + SPA, port 3000)
  │    ├─ meilisearch / rss-bridge / flaresolverr
  │    └─ cloudflared             ← 本体compose.prod.yamlに同梱
  ├─ ~/apps/oksskolten-companion/   (Companion, compose.yaml)
  │    └─ companion (Nginx静的配信, port 80)
  └─ ~/apps/tunnel-overlay/        (このリポジトリの外、gitで追跡しない差分ファイル置き場)
       └─ compose.tunnel.yaml
```

Cloudflare Tunnelは1つのトンネルで複数のホスト名を複数の内部サービスにルーティングできる。本体側の`cloudflared`サイドカーが動いていれば、Cloudflare Zero TrustダッシュボードでPublic Hostnameを追加登録するだけでCompanionも同じトンネル経由で公開できる。

**本体forkのソースツリーは一切変更しない。** `compose.prod.yaml`をローカルで直接編集すると、今後`git pull`でupstream（本家）の変更を取り込む際にコンフリクトする恐れがある。代わりに、リポジトリの外に置く小さな追加のcompose overrideファイル（`compose.tunnel.yaml`）を`-f`で重ね掛けする。これは本体・Companionどちらのリポジトリにもコミットしない、VPSごとのローカル設定として扱う。

## 前提

- ConoHa VPSアカウント、サーバー作成済み（Ubuntu 24.04 LTS、**メモリ4GB以上推奨** — server + meilisearch + rss-bridge + flaresolverr（Chromiumベースで重い）+ cloudflared + companion の6コンテナを同時に動かすため、2GBでは不足しがち）
- Cloudflareアカウント、対象ドメインがCloudflareで管理されている
- 本体fork（`Tabby-vrc/oksskolten`）とCompanionリポジトリの両方がGitHub上にpush済み
- SSH公開鍵をConoHaのコントロールパネルから登録済み

## 1. VPS初期設定

```bash
ssh root@<VPSのIPアドレス>

# パッケージ更新
apt update && apt upgrade -y

# 作業用ユーザー作成（rootで直接運用しない）
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
chmod 700 /home/deploy/.ssh
chmod 600 /home/deploy/.ssh/authorized_keys
```

一度ログアウトし、`deploy`ユーザーで入り直す（`su -`後の`newgrp`はSSHセッション内限定の変更で紛らわしいため、以降の手順もこの入り直したセッションで行う）:

```bash
exit
ssh deploy@<VPSのIPアドレス>
```

## 2. Dockerのインストール

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

グループ変更を反映させるため、一度ログアウトして再SSHする:

```bash
exit
ssh deploy@<VPSのIPアドレス>

# 確認（sudoなしで実行できればOK）
docker version
docker compose version
```

## 3. リポジトリをclone

```bash
mkdir -p ~/apps && cd ~/apps

git clone https://github.com/Tabby-vrc/oksskolten.git
git clone https://github.com/<あなたのアカウント>/oksskolten-companion.git
```

## 4. 共通の外部Dockerネットワークとoverlayディレクトリを作成

本体とCompanionは別々の`docker compose`プロジェクトだが、同じCloudflare Tunnelコンテナから両方に到達できるよう、共通ネットワークを作る。

```bash
docker network create tunnel-shared
mkdir -p ~/apps/tunnel-overlay
```

`~/apps/tunnel-overlay/compose.tunnel.yaml`を作成する（このファイルはどちらのgitリポジトリにも属さない、VPS固有の設定）:

```yaml
# ~/apps/tunnel-overlay/compose.tunnel.yaml
services:
  cloudflared:
    container_name: oksskolten-cloudflared
    networks:
      - tunnel-shared

networks:
  tunnel-shared:
    external: true
```

Companion用にもう1つ用意する:

```yaml
# ~/apps/tunnel-overlay/compose.companion-tunnel.yaml
services:
  companion:
    container_name: oksskolten-companion
    networks:
      - tunnel-shared

networks:
  tunnel-shared:
    external: true
```

`container_name`を明示しているのは、Docker Composeのデフォルトコンテナ名（`<プロジェクト名>-<サービス名>-<連番>`）がclone先のディレクトリ名に依存して変わりうるため。固定しておけば、後述のCloudflare Public Hostname設定がclone先ディレクトリ名の違いに影響されない。

## 5. 本体（oksskolten）のセットアップ

```bash
cd ~/apps/oksskolten
cp .env.example .env
```

`.env`を編集する（既存の自宅サーバー運用からのデータ移行は行わず、VPS側でまっさらにセットアップする前提）。**この時点ではまだ`TUNNEL_TOKEN`は分からないので空欄のままでよい**（手順7でCloudflare Tunnelを作成してから値を入れる）:

```bash
# .env
MEILI_MASTER_KEY=<openssl rand -hex 32 で生成>
TUNNEL_TOKEN=
DATA_DIR=/home/deploy/apps/oksskolten/data
COMPANION_ORIGINS=https://read.example.com
```

`COMPANION_ORIGINS`は[docs/spec/40_auth.md](https://github.com/Tabby-vrc/oksskolten/blob/main/docs/spec/40_auth.md)のCORS設定。CompanionのPublic Hostnameに合わせて設定する。

**起動は手順7でTUNNEL_TOKENを設定した後に行う**（`TUNNEL_TOKEN`が空のまま起動すると`cloudflared`コンテナが再起動ループに陥る）。ここでは`.env`の準備のみ。

## 6. Companionのセットアップ

```bash
cd ~/apps/oksskolten-companion
```

Companion側は追加の環境変数設定は不要（ビルド時に静的ファイルを生成するだけで、サーバーURLはブラウザ側のログイン画面で入力する）。こちらも起動は手順7の後に行う。

## 7. Cloudflare Tunnelの設定と起動

Cloudflare Zero Trustダッシュボード（[one.dash.cloudflare.com](https://one.dash.cloudflare.com/)）で:

1. **Networks → Tunnels → Create a tunnel**
2. 接続方法の選択画面で **Cloudflared** を選ぶ（WARP Connectorなど他の方式ではトークンベースの`TUNNEL_TOKEN`が発行されないので注意）
3. 名前を付ける（例: `oksskolten-vps`）
4. 発行された`TUNNEL_TOKEN`をコピーし、本体の`.env`の`TUNNEL_TOKEN=`に貼り付ける

```bash
cd ~/apps/oksskolten
vi .env  # TUNNEL_TOKEN=<コピーした値> に更新
```

5. 同じダッシュボード画面で**Public Hostname**タブを開き、2つのホスト名を追加:

| Public hostname | Service type | URL |
|---|---|---|
| `oksskolten.example.com` | HTTP | `oksskolten-server:3000` |
| `read.example.com` | HTTP | `oksskolten-companion:80` |

（サービス名は手順4で`container_name`として固定した名前。同じ`tunnel-shared`ネットワークに参加しているコンテナ同士はコンテナ名で名前解決できる）

6. **DNS**タブで、両方のホスト名が自動的にCNAMEレコードとして登録されていることを確認

続けて、ネットワークとトークンが揃った状態で両方を起動する:

```bash
# 本体（必ず compose.yaml + compose.prod.yaml + tunnel overlay の3枚重ねで起動する）
cd ~/apps/oksskolten
docker compose -f compose.yaml -f compose.prod.yaml -f ~/apps/tunnel-overlay/compose.tunnel.yaml up --build -d
docker compose -f compose.yaml -f compose.prod.yaml -f ~/apps/tunnel-overlay/compose.tunnel.yaml logs -f server

# Companion
cd ~/apps/oksskolten-companion
docker compose -f compose.yaml -f ~/apps/tunnel-overlay/compose.companion-tunnel.yaml up --build -d
docker compose -f compose.yaml -f ~/apps/tunnel-overlay/compose.companion-tunnel.yaml logs -f
```

`compose.prod.yaml`を忘れて`compose.yaml`単体（開発用設定）で起動すると、`ports: "3000:3000"`のようにホストポートがそのまま公開されてしまう。必ず上記のコマンドをセットで使うこと。

`docker compose ps`で`cloudflared`が`Restarting`を繰り返している場合は、`TUNNEL_TOKEN`が正しく`.env`に設定されているか確認する。

## 8. 動作確認

VPS内から:

```bash
curl -s http://localhost:3000/api/health   # 本体
```

外部から（ローカルPC等から）:

```bash
curl -s https://oksskolten.example.com/api/health
curl -s -o /dev/null -w "%{http_code}\n" https://read.example.com/
```

ブラウザで`https://oksskolten.example.com`にアクセスし、初回セットアップ画面からアカウントを作成する。続けて`https://read.example.com`を開き、サーバーURLに`https://oksskolten.example.com`を入力してログインする。

## 9. 更新の反映

本体:

```bash
cd ~/apps/oksskolten
git pull
docker compose -f compose.yaml -f compose.prod.yaml -f ~/apps/tunnel-overlay/compose.tunnel.yaml up --build -d
```

Companion:

```bash
cd ~/apps/oksskolten-companion
git pull
docker compose -f compose.yaml -f ~/apps/tunnel-overlay/compose.companion-tunnel.yaml up --build -d
```

`~/apps/tunnel-overlay/`はgit管理外のVPS固有ファイルなので、`git pull`の影響を受けず、upstream追従時のコンフリクトも発生しない。

## トラブルシューティング

- **CompanionからログインしてもCORSエラーになる**: 本体の`.env`の`COMPANION_ORIGINS`にCompanionの公開URLが正しく入っているか確認し、本体を再起動する（環境変数はコンテナ起動時に読まれるため）
- **`cloudflared`が再起動ループする**: `TUNNEL_TOKEN`が空、または貼り付けミスの可能性が高い。`.env`を確認して再起動する
- **`network tunnel-shared not found`エラー**: 手順4の`docker network create tunnel-shared`を先に実行する。VPSを作り直した場合や誤ってネットワークを削除した場合も同様に再作成すればよい
- **CloudflareのPublic Hostnameでサービスに到達できない**: `docker network inspect tunnel-shared`で、`oksskolten-server`・`oksskolten-companion`・`oksskolten-cloudflared`の3つのコンテナが実際に接続されているか確認する
- **メモリ不足でコンテナが落ちる**: `free -h`で空きメモリを確認する。特にFlareSolverr（Chromium）がメモリを食う。スワップ領域の追加（`fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile`）も検討する
