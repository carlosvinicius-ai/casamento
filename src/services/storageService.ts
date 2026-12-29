import { getSupabaseClient } from '../lib/supabase';

const BUCKET = 'wedding-media';
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function uploadWeddingMedia(
  file: File,
  folder: 'gifts' | 'accommodations',
): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Formato inválido. Envie apenas JPG, PNG ou WebP.');
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new Error('A imagem excede o limite de 5 MB.');
  }

  const supabase = getSupabaseClient();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
}
