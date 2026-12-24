/** Metro gives an image or a clip as an object with its hashed URL. */
export function url(asset: unknown): string {
  return typeof asset === 'string' ? asset : (asset as { uri: string }).uri;
}

/** URL of a file of public/, also when the site is built under a subpath. */
export function publicUrl(path: string): string {
  return `${process.env.EXPO_BASE_URL ?? ''}${path}`;
}
