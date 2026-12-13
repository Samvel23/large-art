// Single source of truth for inquiry attachments: the form validates with these before upload
// and /api/inquiries enforces the same rules, so the two cannot drift apart.
export const ATTACHMENT_EXTENSIONS = [".csv", ".pdf", ".rar", ".zip"] as const;
export const MAX_ATTACHMENT_FILES = 5;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENTS_TOTAL_BYTES = 25 * 1024 * 1024;

export type TAttachmentError = "count" | "type" | "size" | "total";

interface IAttachmentLike {
  name: string;
  size: number;
}

export const getFileExtension = (fileName: string): string => {
  const dot = fileName.lastIndexOf(".");
  return dot <= 0 ? "" : fileName.slice(dot).toLowerCase();
};

// An empty <input type="file"> still submits one nameless, zero-byte File.
export const isRealAttachment = (file: IAttachmentLike): boolean =>
  file.name.length > 0 && file.size > 0;

export const validateAttachments = (files: IAttachmentLike[]): TAttachmentError | null => {
  if (files.length > MAX_ATTACHMENT_FILES) {
    return "count";
  }
  if (
    files.some(
      (file) =>
        !(ATTACHMENT_EXTENSIONS as readonly string[]).includes(getFileExtension(file.name)),
    )
  ) {
    return "type";
  }
  if (files.some((file) => file.size === 0 || file.size > MAX_ATTACHMENT_BYTES)) {
    return "size";
  }
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_ATTACHMENTS_TOTAL_BYTES) {
    return "total";
  }
  return null;
};
