import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_EXTENSIONS: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
};

function getStorageRoot(): string {
  const configured = process.env.UPLOAD_STORAGE_DIR?.trim();
  return configured
    ? path.resolve(configured)
    : path.join(process.cwd(), "storage", "uploads");
}

function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export interface StoredFileMeta {
  originalName: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * Validates and persists an uploaded PDF/image safely outside `public/`.
 * Filenames are randomized UUIDs to prevent collisions and path traversal.
 */
export async function saveAnswerSheetFile(
  file: File,
  folder: string
): Promise<StoredFileMeta> {
  const mimeType = file.type;
  const extension = ALLOWED_EXTENSIONS[mimeType];
  if (!extension) {
    throw new Error(
      `Unsupported file type for "${file.name}". Upload PDF, PNG, JPG, or WEBP files only.`
    );
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `"${file.name}" must be between 1 byte and 15 MB.`
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buffer, mimeType)) {
    throw new Error(
      `"${file.name}" content does not match its declared ${mimeType} format.`
    );
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, "");
  const storageRoot = getStorageRoot();
  const targetDir = path.resolve(storageRoot, safeFolder);

  if (!targetDir.startsWith(storageRoot)) {
    throw new Error("Invalid upload path.");
  }

  await mkdir(targetDir, { recursive: true });
  const fileName = `${randomUUID()}${extension}`;
  const fullPath = path.resolve(targetDir, fileName);

  await writeFile(fullPath, buffer);

  return {
    originalName: path.basename(file.name).slice(0, 240),
    storageKey: path.relative(storageRoot, fullPath).replace(/\\/g, "/"),
    mimeType,
    sizeBytes: buffer.length,
  };
}

/**
 * Reads a stored file strictly inside the configured storage root.
 */
export async function readStoredAnswerSheet(storageKey: string): Promise<Buffer> {
  const storageRoot = getStorageRoot();
  const resolved = path.resolve(storageRoot, storageKey);
  if (!resolved.startsWith(storageRoot)) {
    throw new Error("Access denied: invalid file path.");
  }
  return readFile(resolved);
}

/**
 * Safely deletes a stored file when rolling back or removing a submission.
 */
export async function deleteStoredAnswerSheet(storageKey: string): Promise<void> {
  const storageRoot = getStorageRoot();
  const resolved = path.resolve(storageRoot, storageKey);
  if (!resolved.startsWith(storageRoot)) return;
  try {
    await unlink(resolved);
  } catch {
    // Ignore missing files during cleanup
  }
}
