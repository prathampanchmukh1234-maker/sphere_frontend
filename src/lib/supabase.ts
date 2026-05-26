import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase() {
  if (!supabaseInstance) {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      // Return null or handle gracefully if not configured
      return null;
    }
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseInstance;
}

export async function uploadPostImage(file: File, userId: string): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your environment variables.');
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}-${crypto.randomUUID()}.${fileExt}`;

  const { error } = await supabase.storage.from('post-images').upload(fileName, file, {
    contentType: file.type || undefined,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from('post-images').getPublicUrl(fileName);

  return data.publicUrl;
}
