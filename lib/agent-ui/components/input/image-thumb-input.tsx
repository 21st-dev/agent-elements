import { FileAttachment } from "./file-attachment";

export type ImageThumbInputProps = {
  id: string;
  filename: string;
  url: string;
  onRemove?: () => void;
};

export function ImageThumbInput({
  filename,
  url,
  onRemove,
}: ImageThumbInputProps) {
  return (
    <FileAttachment
      id={url}
      filename={filename}
      isImage
      url={url}
      display="image-only"
      onRemove={onRemove}
    />
  );
}
