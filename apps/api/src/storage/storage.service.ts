import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class StorageService {
  private readonly client: SupabaseClient | null;
  private readonly bucket = 'publication-media';

  constructor(config: ConfigService) {
    const url = config.get<string>('SUPABASE_URL');
    const key = config.get<string>('SUPABASE_SECRET_KEY');
    this.client =
      url && key
        ? createClient(url, key, { auth: { persistSession: false } })
        : null;
  }

  isConfigured() {
    return this.client !== null;
  }

  async upload(path: string, file: Express.Multer.File) {
    if (!this.client)
      throw new ServiceUnavailableException('Storage no está configurado.');
    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(path, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });
    if (error) {
      throw new ServiceUnavailableException(
        `No fue posible guardar la imagen: ${error.message}`,
      );
    }
  }

  async remove(paths: string[]) {
    if (!this.client || paths.length === 0) return;
    await this.client.storage.from(this.bucket).remove(paths);
  }

  async signedUrl(path: string): Promise<string | null> {
    if (!this.client) return null;
    const { data, error } = await this.client.storage
      .from(this.bucket)
      .createSignedUrl(path, 3600);
    return error ? null : data.signedUrl;
  }
}
