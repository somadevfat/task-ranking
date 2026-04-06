# 【要件定義書】タスク管理・ランクアップシステム 

## 1. プロジェクト概要
日常のタスク完了をトリガーに、ランダムな報酬（LP増減、追加タスク、休憩）を付与し、シーズンごとのランク昇降格（LoLのラダーシステムに準拠）を行う自己管理アプリケーション。

## 2. 技術スタック
Cloudflareのエッジ環境を最大限に活かしつつ、開発速度と型安全性を極限まで高めるモダンスタックを採用。

* **フルスタックフレームワーク:** `vinext` (Next.js on Cloudflare Workers)
* **データベース:** Cloudflare D1
* **ORM:** Drizzle ORM
* **パッケージマネージャー:** `bun` (実行、インストール共に `bun` / `bunx` に統一)
* **ユニットテスト・ロジックテスト:** `bun test`
* **E2Eテスト・UIテスト:** Playwright
* **コード品質管理:** ESLint, Prettier, Husky

## 3. アーキテクチャ設計
**Clean Architecture × Feature-based** を採用し、「単一責任の原則（SRP）」と「関心の分離（SoC）」を徹底する。

### ディレクトリ構成と責務
```text
.
├── app/                      # UI層: Next.jsルーティング、UIコンポーネントのみ
│   └── (routes)              # 各ページ。UIはロジックを持たずUseCaseを呼び出すだけ
├── src/
│   ├── core/                 # 共通基盤: Drizzleスキーマ設定、共通型、汎用エラークラス
│   └── features/             # ドメイン層・インフラ層: 機能ごとのカプセル化
│       ├── tasks/            # タスク管理機能
│       ├── gacha/            # LP変動・報酬ガチャ機能
│       └── ranking/          # ランク・シーズン管理機能
└── (各feature内の構造)
    ├── domain/               # エンティティ、純粋なビジネスロジック (依存ゼロ)
    ├── usecases/             # アプリケーションロジック (インフラ層をDIして呼び出す)
    └── infrastructure/       # 外部通信、DB操作 (Drizzleを使ったD1へのアクセス)
```

## 4. 開発フローと厳格な制約

### ① `any` 型の完全禁止
* **制約:** プロジェクト全体で `any` の使用を例外なく禁止する。
* **担保:** `tsconfig.json` の `strict: true` および `noImplicitAny: true` に加え、ESLintの `@typescript-eslint/no-explicit-any` を `error` レベルで設定。

### ② Huskyによるコミット前の自動検問
Gitフック（Husky）を導入し、以下の条件を満たさないコードはコミットを弾く。
1.  **Pre-commit:** Lintエラー（`any` の混入含む）がないこと。import構文の順序が正しくソートされていること。
2.  **Commit-msg:** コミットメッセージが Conventional Commits（`feat:`, `fix:`, `chore:` など）のルールに準拠していること。

## 5. 品質保証とテスト戦略 (QA)
「テスタブルな設計」をアーキテクチャの根幹に据え、**カバレッジ100%**を目指す。

### ① ロジックテスト (`bun test`)
* `src/features/*/usecases` および `domain` のロジックをテスト対象とする。
* D1（データベース）への依存はインターフェースを用いてモック化し、インフラに接続せずともロジック単体で超高速にテストが完結する状態を維持する。

### ② UI・E2Eテスト (Playwright)
* **Mock Serverの活用:** Playwrightのネットワークインターセプト機能、またはMSW (Mock Service Worker) を使用し、DBが存在しない環境でもUIのテストを可能にする。
* **モックデータの例:** テスト時には以下のようなダミーデータを注入し、UIの挙動とエッジケースを検証する。
    * *Task A:* 「バナナと鶏胸肉の買い出しに行く（難易度: 低）」
    * *Task B:* 「コーヒーを淹れて25分間の集中作業（難易度: 中）」
    * *Task C:* 「『たった一人の熱狂』を1章読み進める（難易度: 高）」
    * *Task D:* 「ビオフェルミンの在庫補充と記録（難易度: 低）」

## 6. データベース設計 (Cloudflare D1 / Drizzle)

* **`users` テーブル:**
    ユーザーID、現在のLP（`current_lp`）、ランク帯（`rank_tier`）。
* **`tasks` テーブル:**
    タスク名、ステータス（完了・未完了）、作成日時。
* **`lp_logs` テーブル:**
    LP増減履歴（タスク完了ガチャの結果等）。`season_id` を持たせ、シーズンごとの戦績リセットとアーカイブに対応。

---
**[開発フェーズ1のネクストアクション]**
1.  `bun create` による vinext の土台作成。
2.  `bunx drizzle-kit` によるスキーマ定義とローカルD1 tribalの立ち上げ。
3.  Husky と ESLint (`any` 禁止設定、import sort設定) の導入。
