// Build-time switch (Docker build arg SITE_NOINDEX) that keeps a deployment out of search engines.
// Off by default: only the exact value 'true' enables it.
export function isNoindex(): boolean {
  return process.env.SITE_NOINDEX === 'true';
}
