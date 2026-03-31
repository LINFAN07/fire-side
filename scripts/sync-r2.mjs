import "dotenv/config";

/**
 * 將 Cloudflare R2 bucket（可選 key 前綴）內物件下載到專案目錄。
 *
 * 必要環境變數：
 *   R2_ACCOUNT_ID      — Cloudflare 帳戶 ID
 *   R2_ACCESS_KEY_ID   — R2 API Token 的 Access Key
 *   R2_SECRET_ACCESS_KEY — R2 API Token 的 Secret
 *   R2_BUCKET          — Bucket 名稱
 *
 * 選用：
 *   R2_PREFIX          — 只下載此前綴下的物件（預設 ""）
 *   R2_DOWNLOAD_DIR    — 本機輸出目錄（預設專案內 ./cloudflare-downloads）
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from "@aws-sdk/client-s3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const accountId = process.env.R2_ACCOUNT_ID?.trim();
const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
const bucket = process.env.R2_BUCKET?.trim();
const prefix = (process.env.R2_PREFIX ?? "").trim();
const downloadDir = path.resolve(
  projectRoot,
  (process.env.R2_DOWNLOAD_DIR ?? "./cloudflare-downloads").trim() || "./cloudflare-downloads",
);

function requireEnv(name, value) {
  if (!value) {
    console.error(`缺少環境變數: ${name}`);
    process.exit(1);
  }
}

requireEnv("R2_ACCOUNT_ID", accountId);
requireEnv("R2_ACCESS_KEY_ID", accessKeyId);
requireEnv("R2_SECRET_ACCESS_KEY", secretAccessKey);
requireEnv("R2_BUCKET", bucket);

const client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
});

async function listAllKeys() {
  const keys = [];
  let ContinuationToken;
  do {
    const out = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix || undefined,
        ContinuationToken,
      }),
    );
    for (const obj of out.Contents ?? []) {
      if (obj.Key && !obj.Key.endsWith("/")) keys.push(obj.Key);
    }
    ContinuationToken = out.IsTruncated ? out.NextContinuationToken : undefined;
  } while (ContinuationToken);
  return keys;
}

async function downloadObject(key) {
  const out = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: key }),
  );
  const rel = key;
  const dest = path.join(downloadDir, rel);
  await mkdir(path.dirname(dest), { recursive: true });
  const body = out.Body;
  if (!body) throw new Error(`空物件本體: ${key}`);
  const buf = Buffer.from(await body.transformToByteArray());
  await writeFile(dest, buf);
}

async function main() {
  console.log(`Bucket: ${bucket}`);
  console.log(`前綴: ${prefix || "(全部)"}`);
  console.log(`輸出: ${downloadDir}`);
  const keys = await listAllKeys();
  if (keys.length === 0) {
    console.log("沒有可下載的物件。");
    return;
  }
  console.log(`共 ${keys.length} 個檔案，開始下載…`);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    process.stdout.write(`\r[${i + 1}/${keys.length}] ${key}`);
    await downloadObject(key);
  }
  console.log("\n完成。");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
