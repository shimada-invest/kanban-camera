# このプロジェクトについて（Claude向けメモ）

施工写真に看板を合成するウェブサービス。`index.html` 1ファイルのみ（HTML/CSS/JS 同梱、ビルド不要、サーバーなし）。

## 構成（index.html 内）
- `drawBoard(ctx,W,H,o)`：看板描画。プレビューと書き出しで同じ関数を使う（見たまま保存される）。
- カメラ：`getUserMedia` の映像を canvas に毎フレーム描画（`requestAnimationFrame`）。`shoot()` が押した瞬間のフレームを確定。
- 保存：IndexedDB（DB名 `kanban-cam`、ストア `shots`）。`finish()` が「看板付(kind:with)」「看板なし(kind:plain)」の2件を保存。
- 設定：localStorage（`kc-settings`, `kc-presets`）。
- 出力：Web Share API（写真アプリへ）、JSZip（ZIP。`看板付き/` と `看板なし/` フォルダ）。
- 標準カメラ代替：`getUserMedia` が使えない場合は `<input capture>` で撮った写真に看板を付ける。

## 看板の寸法（元の見本写真から採寸。変える場合は要相談）
- 幅 = 画像幅の34%、縦横比 4:3、画像の右下に余白なし
- 色：緑 #025C39、文字・罫線は白。内側に余白1.5%・罫線0.5%の枠
- 上段2行（工事件名／工事場所）：高さ各 幅の10.4%、ラベル列は幅の25%
- 中央：工種（太字、最大 幅の10.5%、はみ出す場合は縮小・最大3行）。右下に撮影日（YYYY/MM/DD）
- フォント：M PLUS Rounded 1c（丸ゴシック）

## 守ること
- 撮影後に看板内容を編集する機能は付けない（改ざん防止の方針）。
- 写真・顧客名などの実データはリポジトリに入れない。
- iOS Safari では video を非表示にするとフレームが止まる。video は表示状態のまま canvas の下に置く。
- 変更後は、スマホ実機（iPhone Safari / Android Chrome）で撮影・保存・共有を確認する。

## Googleドライブ連携
- 撮影ごとに `uploadPending()` が、IndexedDB内の `drive:"queued"` の写真を Apps Script の受け口（`drive-receiver.gs`）へ POST（本文は JSON を `text/plain` で送る。CORS事前確認を避けるため）。
- 受け口は合言葉（`PASSCODE`）で認証し、同名ファイルは重複作成しない（再送しても二重にならない）。
- 状態：`""`（未送信）/`queued`/`done`/`error`。失敗時は画面の「☁ 送信できず」で再送。`online` イベントでも自動再送。
- 連携先URLは `DEFAULT_DRIVE_URL`、合言葉は各端末の localStorage（リポジトリに書かない）。
