# ryone.dev

Astro と React で構築した個人サイトです。
Node.js と pnpm のバージョンは `mise.toml` で管理します。
Node.js は Current 系を使用します。
TypeScript は `astro check` が対応する 6 系を使用します。

## サイトのテーマ

「4次元宇宙」をテーマに、既存のプロフィール、好きなもの、Blog・GitHub・X のリンク、Hi Five を引き継いでいます。
深いネイビーを背景に、青白い光とブルーのアクセントで統一しています。

- **Singularity**: GLSL で描くブラックホールと降着円盤。物理シミュレーションではなく、宇宙をイメージした視覚表現です。
- **Tesseract**: 超立方体の16頂点を XW・YW 平面で回転させ、透視投影した32辺を Three.js で描画します。
- **アニメーション**: 文字の立体的な登場、スクロールによる順次表示と視差、流れるタイポグラフィ、カーソルに追従する軌道とボタン、表示切り替え時のワープを組み合わせています。スクロールはブラウザー標準の動作を使います。
- **TIME / Pause**: TIME は宇宙の時間の進む速さを変更し、Pause はページ全体のアニメーションを停止・再開します。Hi Five を押すと36個の星が飛び散り、動作中の宇宙に光の波が広がります。
- **表示への配慮**: モバイルでは縦に配置します。`prefers-reduced-motion` ではアニメーションを停止し、WebGL を利用できない場合は SVG を表示します。画面外・非表示タブでは描画ループを停止します。

描画は `src/graphics/universe-scene.ts`、UI は `src/components/`、配色とレイアウトは `src/ui/styles.css` にあります。
スクロールとポインターの演出は `src/graphics/use-page-motion.ts` で管理し、CSS Animations と Web Animations API を使用しています。
Three.js は動的 import で読み込み、本文と SVG は Astro が静的 HTML として出力します。
フォントは `public/fonts/` から配信し、同梱の OFL ライセンスに従って利用しています。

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

| コマンド                         | 内容                                               |
| -------------------------------- | -------------------------------------------------- |
| `pnpm install --frozen-lockfile` | ロックファイルに従って依存パッケージをインストール |
| `pnpm dev`                       | 開発サーバーを起動                                 |
| `pnpm check`                     | Astro と TypeScript の型を検査                     |
| `pnpm build`                     | 本番用サイトを `dist/` に出力                      |
| `pnpm preview`                   | ビルド済みサイトをローカルで確認                   |
| `pnpm astro --help`              | Astro CLI のヘルプを表示                           |

シェルで mise を有効にしていない環境では、`mise exec -- pnpm build` のように実行できます。

## ディレクトリ構成

```text
public/          静的ファイル
src/pages/       ページ
src/components/  React コンポーネント
src/ui/          スタイル
mise.toml        Node.js と pnpm のバージョン
```
