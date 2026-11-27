import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { Injectable } from '@nestjs/common';

export interface SavedMedia {
  url: string;
  type: string;
}

@Injectable()
export class MediaService {
  private readonly uploadDir = join(process.cwd(), 'uploads');

  constructor() {
    mkdirSync(this.uploadDir, { recursive: true });
  }

  saveFiles(files: Express.Multer.File[]): SavedMedia[] {
    return files.map((file) => {
      const filename = `${randomUUID()}${extname(file.originalname)}`;
      writeFileSync(join(this.uploadDir, filename), file.buffer);
      return { url: `/uploads/${filename}`, type: this.resolveType(file.mimetype) };
    });
  }

  private resolveType(mimetype: string): string {
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype.startsWith('video/')) return 'video';
    return 'document';
  }
}
