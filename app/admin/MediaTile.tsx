import { cloudFit } from "@/lib/media";

export default function MediaTile({
  url,
  alt,
  video = false,
}: {
  url: string;
  alt: string;
  video?: boolean;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F3EADC]">
      <img
        src={cloudFit(url, 96, 128)}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-xl"
      />
      <img
        src={cloudFit(url, 480, 640)}
        alt={alt}
        loading="lazy"
        className="relative h-full w-full object-contain"
      />
      {video && (
        <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#EB8517] text-white shadow-sm">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      )}
    </div>
  );
}