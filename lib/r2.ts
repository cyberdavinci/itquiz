import "server-only";
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import mime from "mime-types";
import AdmZip from "adm-zip";
import { generateId } from "./ids";

export function getR2Client() {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("R2_ENDPOINT, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY must be set");
  }

  return new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
}

export function getBucketName() {
  return process.env.R2_BUCKET_NAME ?? "itquiz";
}

export function getPublicUrl(key: string) {
  const base = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
  if (!base) throw new Error("R2_PUBLIC_URL is not set");
  return `${base}/${key}`;
}

export async function uploadPreviewZip(zipBuffer: Buffer) {
  const zip = new AdmZip(zipBuffer);
  const entries = zip.getEntries();

  if (entries.length === 0) {
    throw new Error("Empty zip archive");
  }

  if (!entries.some((e) => e.entryName.toLowerCase().endsWith("index.html"))) {
    throw new Error("Archive must contain an index.html file");
  }

  const previewId = generateId("prev");
  const prefix = `previews/${previewId}/`;
  const client = getR2Client();
  const bucket = getBucketName();
  const uploaded: string[] = [];

  const allowedPattern = /\.(html|htm|css|js|jsx|ts|tsx|json|xml|svg|png|jpg|jpeg|gif|webp|ico|bmp|tiff|woff|woff2|ttf|otf|eot|mp4|webm|ogg|mp3|wav|pdf|txt|md|csv)$/i;
  const blockedPattern = /\.\./;

  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const name = entry.entryName;
    if (blockedPattern.test(name)) throw new Error(`Unsafe path in archive: ${name}`);
    if (!allowedPattern.test(name)) {
      console.warn(`Skipping disallowed file in preview archive: ${name}`);
      continue;
    }

    const key = `${prefix}${name}`;
    const contentType = mime.lookup(name) || "application/octet-stream";
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: entry.getData(),
        ContentType: contentType,
      })
    );
    uploaded.push(key);
  }

  return {
    previewId,
    prefix,
    url: getPublicUrl(`${prefix}index.html`),
    files: uploaded,
  };
}

const ALLOWED_UPLOAD_PATTERN =
  /\.(html|htm|css|js|jsx|ts|tsx|json|xml|svg|png|jpg|jpeg|gif|webp|ico|bmp|tiff|woff|woff2|ttf|otf|eot|mp4|webm|ogg|mp3|wav|pdf|txt|md|csv|doc|docx|xls|xlsx|ppt|pptx|zip)$/i;

export function sanitizeFileName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? name;
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 200) || "file";
}

export async function uploadFile(buffer: Buffer, fileName: string) {
  const safeName = sanitizeFileName(fileName);
  if (!ALLOWED_UPLOAD_PATTERN.test(safeName)) {
    throw new Error(`Unsupported file type: ${safeName}`);
  }

  const fileId = generateId("file");
  const key = `uploads/${fileId}/${safeName}`;
  const client = getR2Client();
  const bucket = getBucketName();
  const contentType = mime.lookup(safeName) || "application/octet-stream";

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );

  return {
    key,
    name: safeName,
    contentType,
    url: getPublicUrl(key),
  };
}

export async function deletePreview(prefix: string) {
  const client = getR2Client();
  const bucket = getBucketName();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: prefix }));
}

export async function getSignedPreviewUrl(key: string, expiresIn = 3600) {
  const client = getR2Client();
  const bucket = getBucketName();
  return getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), { expiresIn });
}
