type CoverPictureProps = {
  src: string;
  avif?: string | null;
  width: number;
  height: number;
  alt: string;
  className?: string;
  pictureClassName?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
};

function httpsUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).protocol === 'https:' ? raw : null;
  } catch {
    return null;
  }
}

/** Cover image served as AVIF where the browser supports it, with the JPEG as fallback. */
export default function CoverPicture({
  src,
  avif,
  width,
  height,
  alt,
  className,
  pictureClassName = 'block',
  loading,
  fetchPriority,
}: CoverPictureProps) {
  const avifSrc = httpsUrl(avif);
  return (
    <picture className={pictureClassName}>
      {avifSrc && <source type="image/avif" srcSet={avifSrc} />}
      <img
        src={src}
        width={width}
        height={height}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
