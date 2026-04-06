import { FileAttachment } from "../components/input/file-attachment";

export function ImageThumb({ src }: { src: string }) {
  return (
    <FileAttachment
      id={src}
      filename="image"
      isImage
      url={src}
      display="image-only"
    />
  );
}
