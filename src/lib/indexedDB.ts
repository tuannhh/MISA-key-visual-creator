import localforage from 'localforage';

export interface SavedImage {
  id: string;
  url: string;
  createdAt: number;
  type: 'image' | 'template';
  aspectRatio: string;
  theme: string;
}

const store = localforage.createInstance({
  name: 'misa-kv-creator',
  storeName: 'library'
});

export async function saveImage(image: Omit<SavedImage, 'id' | 'createdAt'>) {
  const id = crypto.randomUUID();
  const newImage: SavedImage = {
    ...image,
    id,
    createdAt: Date.now(),
  };
  
  const images = await getImages();
  images.unshift(newImage);
  
  // Keep only the latest 50 images to save space
  if (images.length > 50) {
    images.length = 50;
  }
  
  await store.setItem('images', images);
  return newImage;
}

export async function getImages(): Promise<SavedImage[]> {
  const images = await store.getItem<SavedImage[]>('images');
  return images || [];
}

export async function deleteImage(id: string) {
  const images = await getImages();
  const filtered = images.filter(img => img.id !== id);
  await store.setItem('images', filtered);
}

const settingsStore = localforage.createInstance({
  name: 'misa-kv-creator',
  storeName: 'settings'
});

export async function saveSettings(settings: any) {
  await settingsStore.setItem('lastSession', settings);
}

export async function getSettings(): Promise<any> {
  return await settingsStore.getItem('lastSession');
}
