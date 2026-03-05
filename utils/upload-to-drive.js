/**
 * upload-to-drive.js — PPTX ファイルを Google Drive にアップロード
 *
 * Google スライドとして変換アップロードし、同名ファイルがあれば上書き更新する。
 *
 * ★ DEFAULT_FOLDER_ID を自社の Google Drive フォルダ ID に変更してください。
 */

const fs = require("fs");
const path = require("path");
const { google } = require("googleapis");
const { getAuthClient } = require("./auth-drive");

// ★ アップロード先フォルダ ID（Google Drive のフォルダURLの末尾部分）
const DEFAULT_FOLDER_ID = "1adbZhpoXGnAhIVmg8eSo0BkHmlnOdc6x";

/**
 * PPTX ファイルを Google Drive にアップロードする。
 * @param {string} filePath - ローカルの PPTX ファイルパス
 * @param {object} [opts={}] - オプション
 * @param {string} [opts.name] - Drive 上のファイル名（省略時はローカルファイル名）
 * @param {string} [opts.folderId] - アップロード先フォルダ ID
 * @param {boolean} [opts.convertToSlides=true] - Google スライドに変換するか
 * @returns {Promise<{id: string, url: string, name: string}>}
 */
async function uploadToDrive(filePath, opts = {}) {
  const auth = await getAuthClient();
  const drive = google.drive({ version: "v3", auth });

  const fileName = opts.name || path.basename(filePath, ".pptx");
  const folderId = opts.folderId || DEFAULT_FOLDER_ID;
  const convertToSlides = opts.convertToSlides !== false;

  const mimeType = convertToSlides
    ? "application/vnd.google-apps.presentation"
    : "application/vnd.openxmlformats-officedocument.presentationml.presentation";

  const existingFile = await findFileByName(drive, fileName, folderId);

  let result;
  if (existingFile) {
    result = await drive.files.update({
      fileId: existingFile.id,
      media: {
        mimeType:
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        body: fs.createReadStream(filePath),
      },
    });
    console.log(`🔄 既存ファイルを上書き更新しました: ${fileName}`);
  } else {
    const fileMetadata = {
      name: fileName,
      parents:
        folderId !== "YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE" ? [folderId] : [],
      mimeType: convertToSlides ? mimeType : undefined,
    };

    result = await drive.files.create({
      requestBody: fileMetadata,
      media: {
        mimeType:
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        body: fs.createReadStream(filePath),
      },
      fields: "id, name, webViewLink",
    });
    console.log(`📤 新規アップロード完了: ${fileName}`);
  }

  const fileId = result.data.id;
  const fileUrl =
    result.data.webViewLink ||
    `https://docs.google.com/presentation/d/${fileId}/edit`;

  console.log(`🔗 URL: ${fileUrl}`);

  return {
    id: fileId,
    url: fileUrl,
    name: fileName,
  };
}

async function findFileByName(drive, name, folderId) {
  const query = [`name = '${name}'`, "trashed = false"];
  if (folderId && folderId !== "YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE") {
    query.push(`'${folderId}' in parents`);
  }

  const res = await drive.files.list({
    q: query.join(" and "),
    fields: "files(id, name)",
    pageSize: 1,
  });

  return res.data.files && res.data.files.length > 0 ? res.data.files[0] : null;
}

if (require.main === module) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error("使い方: node utils/upload-to-drive.js <path-to-pptx>");
    process.exit(1);
  }
  if (!fs.existsSync(filePath)) {
    console.error(`ファイルが見つかりません: ${filePath}`);
    process.exit(1);
  }
  uploadToDrive(filePath)
    .then((res) => console.log("✅ 完了:", JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error("❌ アップロードエラー:", err.message);
      process.exit(1);
    });
}

module.exports = { uploadToDrive };
