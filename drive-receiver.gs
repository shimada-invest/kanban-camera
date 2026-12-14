// 看板カメラ：施工写真をGoogleドライブの指定フォルダへ受け取る窓口
// 設置：script.google.com で新規プロジェクト → このコードを貼る → 下の2つを設定 →
//       デプロイ → ウェブアプリ（実行：自分／アクセス：全員）→ 発行されたURLを看板カメラに設定
const FOLDER_ID = 'ここにフォルダID';      // 例：ドライブのフォルダURLの末尾の英数字
const PASSCODE  = 'ここに合言葉';          // 看板カメラの設定に入れる合言葉と同じもの

function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.key !== PASSCODE) return out({ ok: false, error: 'auth' });
    const folder = DriveApp.getFolderById(FOLDER_ID);
    if (p.action === 'ping') return out({ ok: true, folder: folder.getName() });
    const name = String(p.name || '').replace(/[\\\/:*?"<>|]/g, '_').slice(0, 200);
    if (!name || !p.data) return out({ ok: false, error: 'bad' });
    if (folder.getFilesByName(name).hasNext()) return out({ ok: true, dup: true }); // 二重送信を防ぐ
    const blob = Utilities.newBlob(Utilities.base64Decode(p.data), p.mime || 'image/jpeg', name);
    return out({ ok: true, id: folder.createFile(blob).getId() });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
function doGet() { return out({ ok: true, service: 'kanban-camera' }); }
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
