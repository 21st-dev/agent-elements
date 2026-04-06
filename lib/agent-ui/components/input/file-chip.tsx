import { FileAttachment } from "./file-attachment";
import type { FileAttachmentProps } from "./file-attachment";

export type FileChipProps = FileAttachmentProps;

export function FileChip(props: FileChipProps) {
  return <FileAttachment {...props} />;
}
