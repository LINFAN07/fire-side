# FIRE side

本機 Vite 靜態站與工具腳本（R2 下載、Pages 鏡射等）。

## 本機開發

```bash
npm install
npm run dev
```

建置 producción 輸出目錄為 `dist/`。

## 上傳到 GitHub

本機已完成 `git init` 與第一次 commit（分支 `main`）。請擇一：

### 方式 A：網頁建立空 repo 後 push

1. 開 [github.com/new](https://github.com/new)，Repository name 例如 `fire-side`，**不要**勾選 *Add a README*。
2. 在本機專案根目錄執行（將 `你的帳號` 改成你的 GitHub 使用者名稱）：

```powershell
cd "c:\Users\qwert\Downloads\FIRE side"
git remote add origin https://github.com/你的帳號/fire-side.git
git push -u origin main
```

若要求驗證，請使用 **Personal Access Token**（或 GitHub 建議的登入方式）作為密碼。

### 方式 B：GitHub CLI

```powershell
cd "c:\Users\qwert\Downloads\FIRE side"
gh auth login
gh repo create fire-side --public --source=. --remote=origin --push
```

（若 `remote origin` 已存在，請改用 `git remote set-url origin ...` 再 `git push -u origin main`。）

> 建議在本 repo 設定與 GitHub 一致的身分：`git config user.name "你的名字"`、`git config user.email "你的 GitHub 信箱"`。

---

## GitHub → Cloudflare Pages

1. 確認程式已 **push 到 GitHub**。
2. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
3. 授權並選取此 repository 與要部署的分支（例如 `main`）。
4. **Build 設定**建議如下：

   | 設定 | 值 |
   |------|-----|
   | Framework preset | **Vite** |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | `/`（預設） |

5. **Environment variables**：若專案将来需要，在 Pages 專案 **Settings → Environment variables** 新增（勿將 `.env` 內的密鑰 commit 進 Git）。
6. 儲存後會自動建置與部署；之後每次 **push** 到該分支都會重新部署。

若你已有 **未連 Git** 的既有 Pages 專案 *fire*，可在該專案 **Settings** 中改為連線 Git，或新建 Pages 專案連到此 repo，並在 **Custom domains** 將原網域改綁到新專案（依 Cloudflare 畫面操作）。

## 其他指令

- `npm run download:r2` — 自 R2 同步物件（需 `.env`）
- `npm run download:pages` — 自公開 Pages 網址鏡射靜態檔到本機 `fire-pages-site/`（此目錄已列入 `.gitignore`）
