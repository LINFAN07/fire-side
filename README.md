# FIRE side

本機 Vite 靜態站與工具腳本（R2 下載、Pages 鏡射等）。

## 本機開發

```bash
npm install
npm run dev
```

建置 producción 輸出目錄為 `dist/`。

## GitHub → Cloudflare Pages

1. 將此 repo 推到 GitHub（見下方指令）。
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
