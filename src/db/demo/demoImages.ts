// Public Vercel Blob URLs for the demo photos, uploaded with
// `pnpm demo:upload-images`. Shared by several demo opportunities, so
// deleteBlobImage never removes anything under /demo-images/.
export const demoImageUrls = {
  'animal-shelter':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/animal-shelter.jpg',
  'blood-drive':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/blood-drive.jpg',
  'community-garden':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/community-garden.jpg',
  'donation-sorting':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/donation-sorting.jpg',
  'house-build':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/house-build.jpg',
  'meal-service':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/meal-service.jpg',
  'outdoor-cleanup':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/outdoor-cleanup.jpg',
  'senior-support':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/senior-support.jpg',
  'skills-consulting':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/skills-consulting.jpg',
  'virtual-session':
    'https://kya6q8tdw88butn2.public.blob.vercel-storage.com/demo-images/virtual-session.jpg',
} as const;

export type DemoImage = keyof typeof demoImageUrls;
