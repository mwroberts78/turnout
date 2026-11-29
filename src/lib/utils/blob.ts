import { del } from '@vercel/blob';

const BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com';

// Demo photos are shared by several seeded opportunities, so replacing one
// opportunity's image must not delete the file the others still use.
const SHARED_PREFIX = '/demo-images/';

export async function deleteBlobImage(url: string | null) {
  if (!url) return;
  try {
    const { hostname, pathname } = new URL(url);
    if (!hostname.endsWith(BLOB_HOST_SUFFIX)) return;
    if (pathname.startsWith(SHARED_PREFIX)) return;
    await del(url);
  } catch (error) {
    console.error('Failed to delete blob', url, error);
  }
}
