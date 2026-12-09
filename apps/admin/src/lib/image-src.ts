const ALLOWED_IMAGE_HOSTS = [
  "res.cloudinary.com",
  ...(process.env.NEXT_PUBLIC_LOCAL_IMAGE_HOST ? [process.env.NEXT_PUBLIC_LOCAL_IMAGE_HOST] : []),
];

/** The url when it comes from a host we load images from, otherwise the fallback. */
export function getSafeImageSrc(url: string | null | undefined, fallback: string): string {
  if (!url) return fallback;
  try {
    const host = new URL(url).hostname;
    // Any DigitalOcean Spaces bucket, plain or CDN, so dev and live buckets both load.
    return ALLOWED_IMAGE_HOSTS.includes(host) || host.endsWith(".digitaloceanspaces.com")
      ? url
      : fallback;
  } catch {
    return fallback;
  }
}
