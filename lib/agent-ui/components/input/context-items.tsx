import { ImageThumbInput } from "./image-thumb-input";
import { FileChip } from "./file-chip";

export type AttachedImage = {
  id: string;
  filename: string;
  url: string;
  size?: number;
};

export type AttachedFile = {
  id: string;
  filename: string;
  size?: number;
};

export type ContextItemsProps = {
  images: AttachedImage[];
  files: AttachedFile[];
  previewStyle: "thumbnail" | "chip" | "hidden";
  onRemoveImage?: (id: string) => void;
  onRemoveFile?: (id: string) => void;
};

export function ContextItems({
  images,
  files,
  previewStyle,
  onRemoveImage,
  onRemoveFile,
}: ContextItemsProps) {
  if (previewStyle === "hidden") return null;
  if (images.length === 0 && files.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-[6px] px-an-context-padding pt-an-context-padding pb-0.5">
      {images.map((img) =>
        previewStyle === "thumbnail" ? (
          <ImageThumbInput
            key={img.id}
            id={img.id}
            filename={img.filename}
            url={img.url}
            onRemove={onRemoveImage ? () => onRemoveImage(img.id) : undefined}
          />
        ) : (
          <FileChip
            key={img.id}
            id={img.id}
            filename={img.filename}
            size={img.size}
            isImage
            url={img.url}
            onRemove={onRemoveImage ? () => onRemoveImage(img.id) : undefined}
          />
        ),
      )}
      {files.map((file) => (
        <FileChip
          key={file.id}
          id={file.id}
          filename={file.filename}
          size={file.size}
          onRemove={onRemoveFile ? () => onRemoveFile(file.id) : undefined}
        />
      ))}
    </div>
  );
}
