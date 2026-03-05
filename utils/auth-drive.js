/**
 * auth-drive.js — Google Drive API の OAuth2 認証フロー
 *
 * 初回: ブラウザで認証画面を開き、トークンをローカルに保存
 * 2回目以降: 保存済みトークンを再利用（自動リフレッシュ）
 *
 * ★ セットアップ手順:
 * 1. Google Cloud Console でプロジェクトを作成
 * 2. Google Drive API を有効化
 * 3. OAuth 2.0 クライアント ID（デスクトップアプリ）を作成
 * 4. credentials.json をこのプロジェクトのルートに配置
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const url = require("url");
const { google } = require("googleapis");

const CREDENTIALS_PATH = path.resolve(__dirname, "..", "credentials.json");
const TOKEN_PATH = path.resolve(__dirname, "..", ".token.json");
const SCOPES = ["https://www.googleapis.com/auth/drive.file"];
const REDIRECT_PORT = 3000;
const REDIRECT_URI = `http://localhost:${REDIRECT_PORT}/oauth2callback`;

async function loadCredentials() {
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    throw new Error(
      `credentials.json が見つかりません。\n` +
        `Google Cloud Console からダウンロードして ${CREDENTIALS_PATH} に配置してください。`,
    );
  }
  const raw = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf-8"));
  const creds = raw.installed || raw.web;
  if (!creds) {
    throw new Error("credentials.json の形式が不正です（installed または web キーが必要）");
  }
  return creds;
}

async function getAuthClient() {
  const creds = await loadCredentials();
  const oauth2Client = new google.auth.OAuth2(
    creds.client_id,
    creds.client_secret,
    REDIRECT_URI,
  );

  if (fs.existsSync(TOKEN_PATH)) {
    const token = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf-8"));
    oauth2Client.setCredentials(token);

    oauth2Client.on("tokens", (newTokens) => {
      const merged = { ...token, ...newTokens };
      fs.writeFileSync(TOKEN_PATH, JSON.stringify(merged, null, 2));
    });

    return oauth2Client;
  }

  const token = await authorizeInteractive(oauth2Client);
  oauth2Client.setCredentials(token);
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2));
  console.log("✅ 認証トークンを保存しました:", TOKEN_PATH);
  return oauth2Client;
}

function authorizeInteractive(oauth2Client) {
  return new Promise((resolve, reject) => {
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: SCOPES,
      prompt: "consent",
    });

    const server = http.createServer(async (req, res) => {
      try {
        const parsedUrl = url.parse(req.url, true);
        if (parsedUrl.pathname !== "/oauth2callback") return;

        const code = parsedUrl.query.code;
        if (!code) {
          res.end("認証コードが取得できませんでした");
          reject(new Error("No auth code"));
          return;
        }

        const { tokens } = await oauth2Client.getToken(code);
        res.end("✅ 認証成功！このタブは閉じて大丈夫です。");
        server.close();
        resolve(tokens);
      } catch (err) {
        res.end("認証エラー: " + err.message);
        server.close();
        reject(err);
      }
    });

    server.listen(REDIRECT_PORT, async () => {
      console.log(`\n🔐 ブラウザで認証してください:\n${authUrl}\n`);
      try {
        const open = (await import("open")).default;
        await open(authUrl);
      } catch {
        console.log("（ブラウザが自動で開かない場合は、上のURLを手動で開いてください）");
      }
    });
  });
}

if (require.main === module) {
  getAuthClient()
    .then(() => {
      console.log("✅ Google Drive 認証の準備ができました");
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ 認証エラー:", err.message);
      process.exit(1);
    });
}

module.exports = { getAuthClient };
