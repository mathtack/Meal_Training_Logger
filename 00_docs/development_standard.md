# 開発標準

Issue は要求・承認・進捗と再開点、Git は成果物と変更履歴の正本。現行機能は [機能索引](function_catalog.md)、本番操作は [本番運用](product_operations.md)、品質の基準は [テスト方針](../docs/testing.md#quality-gate) を参照する。

## Repository / documentation rules

- Gitをversion historyの正本とする。
- GitHub Issuesを開発計画、Backlog、進捗、STOP GATE、task固有handoffの正本とする。
- Repository docsは現在実装されている恒久仕様、設計、test方針、現在有効な環境・安全制約だけを持つ。
- `old/`, `backup/`, `.bak`, version-suffixed copyを履歴保存目的で作らない。
- 1ファイル1責務を基本とし、同じ現行情報を複数ファイルへ複製しない。
- 長い変更経緯やcheckpointを通常参照するdocsへ蓄積しない。
- 未実装要求や未確定設計を現行仕様としてdocsへ先取りしない。
- `node_modules`など生成依存物をcommitしない。
- `.env.local`, credentials, tokens, keys, user dataをcommitしない。

## Issue execution standard

### Issue sizing

以下に該当するIssueは、着手前にParent / Childへ分割することを原則とする。

- 独立した複数成果物・工程がある
- 複数のSTOP GATEまたはユーザー判断点が必要
- DB / UI / migrationなど複数責務を含む
- 1回の実行で安全に完結しない
- 長期間または複数sessionにまたがる可能性が高い
- 並列実行や高リスク操作を含む

既存Backlogを一括再構成しない。着手候補になった時点で規模を判定し、大規模ならJust-in-timeでParent / Child化する。

### Parent / Epic Issue

Parentは全体工程と再開点のSSOTとする。詳細な作業ログをChildから複製しない。

最低限、以下を維持する。

- Goal / Scope
- Child Issue一覧と完了状況
- 依存関係 / 実行順
- Current checkpoint
- Next action
- Blockers / Decisions
- 全体Done条件

起票済みの実行 Child は GitHub のサブ Issue に追加し、実行順と依存関係を Parent の計画に記載する。

前回のchat、Codex session、作業PCを知らなくても、Repository + Parent Issue + 次Child Issueだけで安全に再開できる状態を維持する。

### Child / Execution Issue

Childは単なる機能分類ではなく、完了時にRepositoryを安全な状態で停止できる実行単位とする。

原則として以下を持つ。

- Parent
- Objective
- Preconditions
- Scope / Scope外
- Deliverables
- Verification
- Done
- STOP GATE

1回の依頼では指定されたExecution Issueだけを実行する。
Child完了後、ユーザーの明示指示なしに次Childへ自動で進まない。

### 主担当・レビュー・引き継ぎ

- 実行 Issue に主担当 Agent を1名記録する。開始・再開時は実行指示、主担当、最新 checkpoint、作業ブランチと未commit差分の有無を照合する。担当が未確定・競合している場合は着手前に確認する。
- 担当を交代するときは、作業ブランチ・commit、未commit差分の有無と所在、検証結果、残件、再開条件を実行 Issue に記録する。後任は実際の Git 状態と照合してから再開する。
- レビュー依頼時は対象差分、受入条件、検証結果を Issue に示す。独立レビューが必要な場合は主担当以外が担当し、再現条件や仕様との不一致を Issue に記録する。レビュー担当の追加は主担当の変更と別に扱う。
- 並行作業は別の作業ツリーと承認されたブランチを使用する。共有設定やファイルへの書き込みは担当と順序を先に合意し、Agent 固有の設定・資格情報を他の担当と共有する必要がある場合は承認された経路を使う。
- 承認は対象 Issue の Scope・STOP GATE と [本番運用](product_operations.md) に従う。既存の動作・公開契約を変える場合は、差分と受入条件を明確にして変更の判断を受ける。

#### Cloud での独立レビュー

Codex Cloud と Gemini（Antigravity Remote Agents）で Git 差分を独立レビューする場合は、GitHub Issue または PR で依頼と結果を共有する。実行 Issue に Reviewer、使う経路、レビューを必要とする時点を記録する。主担当は対象ブランチの修正と検証を担当し、Reviewer は別の作業環境で対象を読み取って判定を返す。

1. **依頼**。主担当はリポジトリ、Issue／PR、base と head の完全な SHA、対象範囲、受入条件、検証結果を一つの依頼にまとめ、そのコメントのリンクを渡す。依頼前にリモートの head が指定 SHA と一致することを確認する。独立した初回レビューには、先行レビューの所見や想定指摘を入力に含めない。
2. **起動と回答**。GitHub 経由での半自動中継では、利用者が依頼コメントのリンクを指定して Reviewer の Cloud タスクを起動する。初回の独立レビューでは、指定された依頼コメントと、そこから参照する差分・仕様・検証結果だけを入力に使う。Reviewer は差分の base と head を照合し、投稿前にリモートの head が依頼と一致することを確認する。対象 head の完全な SHA、判定、指摘箇所と根拠を依頼に紐づく結果として GitHub に記録する。利用者は結果コメントのリンクで主担当に回収開始を合図する。依頼と結果の本文は GitHub 上のリンクで参照する。
3. **回収と再レビュー**。主担当は依頼、結果およびリモートの head を照合し、検証結果と指摘への対応を実行 Issue に残す。レビュー対象を修正した場合は、新しい SHA と差分で再依頼する。主担当が照合と対応記録を済ませ、採用する head の判定が実行 Issue で定めたレビュー条件を満たした時点で、独立レビューの Done 項目を完了とする。Issue 全体の完了・Close・統合判断は、他の Done 条件、[Child completion / handoff](#child-completion--handoff)、承認および STOP GATE に従う。
4. **停止と再開**。対象 SHA の不一致があれば、依頼前は送信を、Reviewer の照合時は判定の投稿を、主担当の回収時は結果の採用を止める。権限や利用枠が不足する場合や結果を回収できない場合も、その工程で停止する。停止理由・最後に確認した SHA・再開条件を実行 Issue に記録し、完了条件が未達なら [Abnormal stop](#abnormal-stop) に従う。

Cloud 間の担当交代と独立レビューは [#88 の統合受入](https://github.com/mathtack/Meal_Training_Logger/issues/88#issuecomment-7411367439)、GitHub 経由の半自動中継は [#123 の実測](https://github.com/mathtack/Meal_Training_Logger/issues/123#issuecomment-7430111067) を参照する。自動起動・回収の残件は [#90](https://github.com/mathtack/Meal_Training_Logger/issues/90) に記録されている。

#### Grok Build CLI での独立レビュー

公開可能な Git 差分の独立 Reviewer に Grok Build CLI を指定できる。実行 Issue には Reviewer、利用者が起動して回答を中継する経路、レビュー時点を記録する。依頼の作成、再レビュー、停止と再開は [Cloud での独立レビュー](#cloud-での独立レビュー) の手順に従う。

1. 利用者は既存アカウントで Grok Build CLI を起動し、GitHub の依頼コメントのリンクを渡す。初回レビューの入力は依頼コメントと、そこから参照する公開可能な差分・仕様・検証結果に限る。
2. Grok は依頼 ID、完全な base/head SHA、判定、指摘箇所と根拠を返す。利用者は回答を主担当に渡す。
3. 主担当は依頼と回答の base/head SHA を照合し、記録前にリモートの head を確認する。一致した結果を、Grok の回答を主担当が中継したことが分かる形で、依頼に紐づけて GitHub に記録する。

利用者が回答を中継する経路は [#126 の実測](https://github.com/mathtack/Meal_Training_Logger/issues/126#issuecomment-8111486377) を参照する。

### Child completion / handoff

予定どおりChildを完了した場合は、原則として以下の順で処理する。

```text
Scope / Done確認
  -> Verification
  -> 必要な恒久docs更新
  -> commit / push
  -> Child IssueへCompletion / Handoff
  -> ParentのProgress / Current checkpoint / Next action / Blockers更新
  -> Child Issue Close
  -> STOP
```

Completion / Handoffには最低限以下を残す。

- 実施内容
- 変更ファイル
- commit / branch
- build / test / circular / lint等の検証結果
- 未実施事項
- 残課題 / リスク
- 恒久docs更新有無
- 次工程へ進める状態か

### Abnormal stop

障害、未解決事項、Scope矛盾、前提不足などで予定完了せず停止する場合:

- Child IssueはCloseしない
- Childへ停止理由、現在地、未実施事項、再開条件を残す
- ParentのCurrent checkpoint / Blockersも更新する
- 次Childへ進まない

## Git safety / branch strategy

- default branchは `master`。`master` を直接編集しない。
- destructive operation (`reset --hard`, force push, history rewrite等) は明示指示なしに行わない。
- push / PR / mergeはIssueまたはユーザー指示の範囲だけで行う。
- working treeがdirty、fast-forward不可、base branchが曖昧な場合は変更開始前に停止する。
- 完了済みIssueの不要branchは、子Issueの成果が親branchに、親Issueの成果が `master` に完全に取り込まれている場合に整理できる。
- 整理前に `git fetch --prune origin` で最新化し、統合先にないcommitが対象branchに残っていないことを確認する。working treeをcleanにし、対象branch以外をcheckoutする。
- 整理は `git branch -d` または取り込みを確認済みのremote branchに対する通常の削除を用いる。条件を満たすremote branchの整理はpush制限の例外とする。取り込みを確認できないbranchは保留する。

### Parent / Epicがある場合

- Parent Issue単位のbranchを統合branchとする。
- sequentialなChild Issueは原則Parent branch上で実行し、Childごとにbranchを増やさない。
- Child完了は1つ以上のcohesive commitとIssue checkpointで表現する。
- Parent完了後にのみ、ユーザー指示に従ってdefault branchへ統合する。

命名例:

```text
codex/issue-47-cloud-ssot
```

### Standalone Issue

Parentを持たない単独Issueは `codex/issue-<number>-<slug>` を使用する。
baseは通常 `master` だが、ユーザーが明示したintegration branchがある場合はそのbranchをbaseとする。

### Child branch exceptions

以下の場合のみChild専用branchを使用してよい。

- 並列作業
- 高リスク / experimental / PoC
- 独立レビューが必要
- 個別にrevert / 採否判断したい

Child branchはParent branchをbaseとし、完了時はParent branchへ統合する。

## Change discipline

基本単位:

```text
inspect references
  -> make a small change
  -> verify
  -> inspect diff
  -> commit
```

無関係なrefactorを機能変更へ混ぜない。
仕様・実装・testsが食い違う場合は推測で統一せず、どれが現行SSOTかを確認する。
Scope外の変更が必要になった場合は理由・影響・推奨次アクションをIssueへ報告して停止する。

### 仕様に影響する変更

仕様や公開契約に影響する変更では、合意した仕様と受入条件を実装・テストの前に確定する。

- **事前の合意**: 変更対象の仕様（該当する機能別 `spec.md` や設計・DB・テスト文書。入口は [機能索引](function_catalog.md)）と受入条件を、実装・テストに先立って Issue 上で合意する。未承認の構想・未確定設計・将来計画は従来どおり Issue に置き、恒久 docs へ先取りしない。
- **作業ブランチでの先行用意と整合**: 作業ブランチでは、合意済みの仕様差分を実装・テストに先立って用意し、その仕様差分と受入条件に合わせて実装・検証を進める。作業単位の完了・統合時点で、採用される現行仕様と実装・検証が整合していることを確認して確定し、未実装・未検証のまま恒久 docs へ統合しない。
- **不一致の差し戻し**: 現行の公開契約・仕様と実装・テストに不一致がある場合は、根拠と影響範囲を添えて Issue 上の判断に戻し、合意なく仕様や公開契約を上書きしない。
- **既存手順との関係**: 内部修正・リファクタリング・文書のみの変更のうち、仕様や公開契約に影響しないものは、上記の基本単位と [Documentation update rule](#documentation-update-rule) に従う。仕様や公開契約に影響する変更では、先行用意した仕様差分が実装・検証結果と一致していることを、`Child completion / handoff` の恒久 docs 確認で確かめる。

## Documentation update rule

恒久docsを更新するかは次で判断する。

```text
IssueをCloseした後も、現行systemを理解・安全に変更するため必要か？

YES -> README / AGENTS / docs/*.md等の適切なSSOT
NO  -> GitHub Issue / Git history
```

開発の進捗・次工程・Backlog・checkpoint は GitHub Issue に記録する。

## Hard-coding / external source policy

- 変更可能な業務ルール、master data、環境依存値、運用で差し替える設定値をsource codeに散在させない。
- 外部化が必要な値は責務に応じてconfig / data source / databaseなど明示的なSSOTに置く。
- 実装上不変の定数まで機械的に外部化しない。
- 同じrule / masterをcodeと外部sourceの双方に重複保持しない。

## Verification

### 作業環境の再現

- 作業開始時に対象リポジトリ、ブランチ、起点 commit、Git・Node.js・npm のバージョンを確認する。ローカル検証では依存パッケージの要件と、Vercel の設定に合わせた Node.js 24.x を基準にする。ASTRAEA はリモート開発ホストの一つ。Codex CLI は設定診断や Skill の補助に利用できる。
- 対象ツリーが clean であることを確認し、`git fetch origin`、対象ブランチへの切替と `git pull --ff-only` で最新の起点と照合する。新規ブランチは Issue で確定した起点から作成する。
- `npm ci` で lockfile の依存を導入する。実行時に必要な値の名前は [環境設定例](../.env.example) に従い、ローカルの実値は `.env.local` に置く。検証のために本番資格情報やユーザーデータを引き継ぐ必要がある場合は、対象と権限を [本番運用](product_operations.md) で確認する。
- ローカル・リモートとも同じコマンド、時刻条件、baseline で検証する。作業開始時に既知の状態を照合し、差がある場合は環境、バージョン、実行コマンドと実測値を Issue に記録する。

### 変更後の品質ゲート

意味のある source 変更では、[テスト方針の品質ゲート](../docs/testing.md#quality-gate) を実行する。

Documentation-only changeではapplication behaviorの再検証は必須としないが、path / link / Issue reference / SSOT / YAML syntaxの整合を確認する。

## 作業フォルダと保全

- 生成したログ、検証出力、レビュー下書きなどの一時成果物はリポジトリ直下の `70_workspace/Issue-<番号>/` に置く。ルートの [Git 除外設定](../.gitignore) がこの領域を除外する（旧 `workspace/` 配下に残る既存成果物の除外も整理完了まで維持する）。commit 前にステージ済みファイルを確認し、対象を強制追加しない。
- 恒久仕様・ソース・継続して使うテストや合成 fixture は、対象の責務に従い Git 管理する。共有に必要な一時成果物の所在、保持理由、再開・整理条件は Issue に記録し、作業フォルダを履歴の正本にしない。
- 他の Issue・担当が参照中の成果物は保全する。既存成果物の移動・削除、Git 管理外の正本配置・同期や証跡の処分は、その操作の範囲と保全条件が確認できる実行単位で扱う。

## Skill

再利用可能な Agent 手順の配置と責務は [skills/README.md](../skills/README.md) に従う。仕様・運用条件は担当文書を参照する。
