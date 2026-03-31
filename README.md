# FIRE side

本機 Vite 靜態站與工具腳本（R2 下載、Pages 鏡射等）。

**GitHub 倉庫：** [https://github.com/LINFAN07/fire-side](https://github.com/LINFAN07/fire-side)（分支 `main` 已與本機同步）

## 本機開發

```bash
npm install
npm run dev
```

建置 producción 輸出目錄為 `dist/`。

## GitHub → Cloudflare Pages（聯動步驟）

1. 開 [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 若尚未連過 GitHub：選 **GitHub** → 授權 **Cloudflare** 存取你的 GitHub 帳號（建議只授權 `LINFAN07/fire-side` 或所需 repo）。
3. 選取 **Repository**：`LINFAN07/fire-side`，**Production branch**：`main`。
4. **Configure build**（建議值如下）：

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
