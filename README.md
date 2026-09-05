# ryone.dev

Astro と React で構築した個人サイトです。
Node.js と pnpm のバージョンは `mise.toml` で管理します。
Node.js は Current 系を使用します。
TypeScript は `astro check` が対応する 6 系を使用します。

## 開発環境のセットアップ

[mise の公式手順](https://mise.jdx.dev/getting-started.html)に従って mise をインストールし、シェルで有効にしてください。
zsh の場合は、次の行を `~/.zshrc` に追加してターミナルを開き直します。

```sh
eval "$(mise activate zsh)"
```

リポジトリのルートで次のコマンドを実行します。

```sh
mise trust
mise install
pnpm install --frozen-lockfile
pnpm dev
```

開発サーバーは <http://localhost:4321> で起動します。
VS Code の推奨拡張は `.vscode/extensions.json` に定義しています。

以前 Dev Container を使っていた場合は、VS Code の「Dev Containers: Reopen Folder Locally」でローカルに開き直してからセットアップしてください。
依存パッケージはホスト側の `node_modules` にインストールされます。

## 開発コマンド

すべてリポジトリのルートで実行します。

| コマンド | 内容 |
| --- | --- |
| `pnpm install --frozen-lockfile` | ロックファイルに従って依存パッケージをインストール |
| `pnpm dev` | 開発サーバーを起動 |
| `pnpm check` | Astro と TypeScript の型を検査 |
| `pnpm build` | 本番用サイトを `dist/` に出力 |
| `pnpm preview` | ビルド済みサイトをローカルで確認 |
| `pnpm astro --help` | Astro CLI のヘルプを表示 |

シェルで mise を有効にしていない環境では、`mise exec -- pnpm build` のように実行できます。

## ディレクトリ構成

```text
public/          静的ファイル
src/pages/       ページ
src/components/  React コンポーネント
src/ui/          スタイル
mise.toml        Node.js と pnpm のバージョン
```
