import Image from "next/image";
import { getOptimizedCloudinaryUrl } from "@/lib/utils/cloudinary";

type PostImageGalleryProps = {
  images: string[];
  /** 테두리·둥근 모서리·높이 제한 없이 원본 비율 그대로 폭 가득. 좌석 후기의 사진에 쓴다. */
  plain?: boolean;
};

/**
 * 글 상세의 사진. 잘라내지 않고 원래 비율 그대로 한 줄에 하나씩 크게 보여 준다.
 * 아주 긴 사진(화면 캡처 등)은 화면 높이의 80%까지만 키우고 나머지는 회색 여백으로 둔다.
 */
export default function PostImageGallery({
  images,
  plain = false,
}: PostImageGalleryProps) {
  if (images.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {images.map((image, index) => (
        <div
          key={image}
          className={
            plain
              ? undefined
              : "overflow-hidden rounded-lg border border-line bg-[#f5f5f5]"
          }
        >
          {/* width/height는 비율 힌트일 뿐이고 실제 크기는 CSS로 원본 비율을 따른다. */}
          <Image
            src={getOptimizedCloudinaryUrl(image, { width: 1200 })}
            alt={`게시글 이미지 ${index + 1}`}
            width={1200}
            height={900}
            className={
              plain
                ? "h-auto w-full"
                : "mx-auto h-auto max-h-[80vh] w-full object-contain"
            }
            sizes="(max-width: 768px) 100vw, 720px"
          />
        </div>
      ))}
    </div>
  );
}
