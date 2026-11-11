import { Platform } from 'react-native';

const IMGBB_ENDPOINT = 'https://api.imgbb.com/1/upload';
const MAX_UPLOAD_EDGE = 1400;

async function resizeForWebUpload(image: Blob): Promise<Blob> {
  if (typeof createImageBitmap !== 'function') return image;

  const bitmap = await createImageBitmap(image);
  try {
    const scale = Math.min(1, MAX_UPLOAD_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && image.type === 'image/jpeg') return image;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return image;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob((resized) => resolve(resized ?? image), 'image/jpeg', 0.78);
    });
  } finally {
    bitmap.close();
  }
}

export async function uploadImageToImgbb(uri: string): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) throw new Error('Thiếu EXPO_PUBLIC_IMGBB_API_KEY trong file .env.');

  const formData = new FormData();
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    if (!response.ok) throw new Error('Không thể đọc ảnh đã chọn. Hãy thử chọn ảnh khác.');
    formData.append('image', await resizeForWebUpload(await response.blob()), 'product-image.jpg');
  } else {
    formData.append('image', {
      uri,
      name: 'product-image.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);
  }

  const upload = await fetch(`${IMGBB_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    body: formData,
  });
  const result = (await upload.json()) as {
    success?: boolean;
    data?: { display_url?: string; url?: string };
    error?: { message?: string };
  };

  if (!upload.ok || !result.success) {
    throw new Error(result.error?.message ?? 'Không tải được ảnh lên imgbb.');
  }
  const imageUrl = result.data?.display_url ?? result.data?.url;
  if (!imageUrl) throw new Error('imgbb không trả về URL ảnh.');
  return imageUrl;
}
