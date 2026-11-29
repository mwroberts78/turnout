import { del } from '@vercel/blob';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteBlobImage } from '@/lib/utils/blob';

const store = 'https://abc123.public.blob.vercel-storage.com';

describe('deleteBlobImage', () => {
  afterEach(() => vi.clearAllMocks());

  it('deletes an uploaded opportunity image', async () => {
    await deleteBlobImage(`${store}/opportunity-images/photo-x1y2.jpg`);

    expect(del).toHaveBeenCalledWith(
      `${store}/opportunity-images/photo-x1y2.jpg`,
    );
  });

  it('never deletes the shared demo photos', async () => {
    await deleteBlobImage(`${store}/demo-images/house-build.jpg`);

    expect(del).not.toHaveBeenCalled();
  });

  it('ignores images that are not in Blob storage', async () => {
    await deleteBlobImage('https://picsum.photos/400');
    await deleteBlobImage(null);

    expect(del).not.toHaveBeenCalled();
  });
});
