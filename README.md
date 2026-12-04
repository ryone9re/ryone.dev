# ryone.dev

Astro と React、Three.js で構築した個人サイトです。
Node.js と pnpm のバージョンは `mise.toml` で管理します。
Node.js は Current 系を使用します。
TypeScript は `astro check` が対応する 6 系を使用します。

## サイトのテーマ：情報の海への Z 軸電脳ダイブ

『攻殻機動隊 THE GHOST IN THE SHELL』（2026）の世界観と「情報の海に落ちていく・ゴーストをダイブさせる」体験に着想を得て、従来の縦スクロールではなく **Z 軸（前後・深度方向）へ潜っていく** 空間インターフェースとして構築しています。

- **4 つの深度レイヤー（000m → 400m：潜るほど核心に近づく構造）**:
  - `DEPTH 000m // SURFACE`（表層・境界）：`DIGITAL digitaler.` のエントリー。`DIVE INTO THE SEA` またはスクロール／スワイプ／`↑↓`・`W/S`・`1–4` キーで情報の海へダイブします。
  - `DEPTH 120m // NET TRACE`（外縁・公開座標）：ネット上の公開接点（GitHub / X / Blog）。
  - `DEPTH 260m // MEMORY SECTORS`（深層・記憶断片）：好きなもの（`Rust` / `Haskell` / `Distributed Systems` / `Dog` / `Lo-Fi` / `Sakanaction` / `Gyudon`）をインタラクティブな記憶断片（Memory Shards）として配置。選択すると 3D 空間のアクセントカラーと同期します。
  - `DEPTH 400m // GHOST CORE`（最深部・電脳核）：リキッドクローム電脳核が漂う最深層。復号された最深部の真実（本音のプロフィール・副業と焼き肉のくだり）、Hi Five、および 000m への急速浮上（`SURFACE TO 000m`）を備えます。
- **3D 電脳空間（WebGL / GLSL）**: `src/graphics/dive-scene.ts` で同心円ダイヤルノード、360° パノラマ電脳データ奔流ドーム、外周ノイズ四角柱、極座標フロア、レーザーデータビーム、深度ランドマークを描画します。
- **攻性防壁 & イースターエッグ**: 400m 以深への強行スクロール・右クリック・DevTools 起動・連打などで攻性防壁（420V 警告＋赤色警戒状態）が発動します。さらにランダム位置の光学迷彩シルエット（下部 `DIVE` クリックで手動発火可）、`2501` 入力による `DEPTH ∞` 演出、DevTools コンソール隠しコマンドを備えています。
- **HUD & 表示への配慮**: 右端の深度計（Depth Altimeter）、左下のリアルタイム電脳ログ、Pause 制御を搭載。`prefers-reduced-motion` では立体ダイブを抑えて静かな切り替えになり、WebGL 非対応環境ではフォールバック背景を表示します。

## 開発環境のセットアップ

```sh
mise trust
mise install
pnpm install --frozen-lockfile
pnpm dev
```

開発サーバーは <http://localhost:4321> で起動します。

## 開発コマンド

| コマンド                         | 内容                                               |
| -------------------------------- | -------------------------------------------------- |
| `pnpm install --frozen-lockfile` | ロックファイルに従って依存パッケージをインストール |
| `pnpm dev`                       | 開発サーバーを起動                                 |
| `pnpm check`                     | Astro と TypeScript の型を検査                     |
| `pnpm build`                     | 本番用サイトを `dist/` に出力                      |
| `pnpm preview`                   | ビルド済みサイトをローカルで確認                   |
