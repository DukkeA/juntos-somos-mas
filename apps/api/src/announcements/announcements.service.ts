import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  AnnouncementSummary,
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from '@juntos/shared';
import { randomUUID } from 'node:crypto';
import type { AuthUser } from '../auth/auth-user';
import type { Announcement } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class AnnouncementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async listActive() {
    const now = new Date();
    const records = await this.prisma.db.announcement.findMany({
      where: {
        status: 'PUBLISHED',
        startsAt: { lte: now },
        OR: [{ endsAt: null }, { endsAt: { gt: now } }],
      },
      orderBy: [{ position: 'asc' }, { startsAt: 'desc' }],
      take: 10,
    });
    return Promise.all(records.map((record) => this.serialize(record)));
  }

  async listManaged() {
    const records = await this.prisma.db.announcement.findMany({
      orderBy: [{ status: 'asc' }, { position: 'asc' }, { startsAt: 'desc' }],
    });
    return Promise.all(records.map((record) => this.serialize(record)));
  }

  async create(input: CreateAnnouncementInput, user: AuthUser) {
    const record = await this.prisma.db.announcement.create({
      data: {
        authorId: user.id,
        title: input.title,
        body: input.body,
        linkUrl: input.linkUrl || null,
        linkLabel: input.linkLabel || null,
        status: input.status,
        position: input.position,
        startsAt: new Date(input.startsAt),
        endsAt: input.endsAt ? new Date(input.endsAt) : null,
      },
    });
    return this.serialize(record);
  }

  async update(id: string, input: UpdateAnnouncementInput) {
    const existing = await this.find(id);
    const startsAt = input.startsAt
      ? new Date(input.startsAt)
      : existing.startsAt;
    const endsAt =
      input.endsAt === ''
        ? null
        : input.endsAt
          ? new Date(input.endsAt)
          : existing.endsAt;
    if (endsAt && endsAt <= startsAt) {
      throw new BadRequestException(
        'La fecha final debe ser posterior a la inicial.',
      );
    }
    const record = await this.prisma.db.announcement.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.body !== undefined ? { body: input.body } : {}),
        ...(input.linkUrl !== undefined
          ? { linkUrl: input.linkUrl || null }
          : {}),
        ...(input.linkLabel !== undefined
          ? { linkLabel: input.linkLabel || null }
          : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.position !== undefined ? { position: input.position } : {}),
        ...(input.startsAt !== undefined ? { startsAt } : {}),
        ...(input.endsAt !== undefined ? { endsAt } : {}),
      },
    });
    return this.serialize(record);
  }

  async remove(id: string) {
    const record = await this.find(id);
    if (record.storagePath) await this.storage.remove([record.storagePath]);
    await this.prisma.db.announcement.delete({ where: { id } });
    return { id, deleted: true };
  }

  async uploadImage(
    id: string,
    file: Express.Multer.File,
    altText: string,
    isSensitive: boolean,
  ) {
    const existing = await this.find(id);
    this.validateImage(file);
    const extension =
      file.mimetype === 'image/png'
        ? 'png'
        : file.mimetype === 'image/jpeg'
          ? 'jpg'
          : 'webp';
    const storagePath = `announcements/${id}/${randomUUID()}.${extension}`;
    await this.storage.upload(storagePath, file);
    const record = await this.prisma.db.announcement.update({
      where: { id },
      data: {
        storagePath,
        imageAltText:
          altText.trim().slice(0, 240) || `Imagen de ${existing.title}`,
        isSensitive,
      },
    });
    if (existing.storagePath) await this.storage.remove([existing.storagePath]);
    return this.serialize(record);
  }

  async removeImage(id: string) {
    const existing = await this.find(id);
    if (existing.storagePath) await this.storage.remove([existing.storagePath]);
    const record = await this.prisma.db.announcement.update({
      where: { id },
      data: { storagePath: null, imageAltText: null, isSensitive: false },
    });
    return this.serialize(record);
  }

  private async find(id: string) {
    const record = await this.prisma.db.announcement.findUnique({
      where: { id },
    });
    if (!record) throw new NotFoundException('El anuncio no existe.');
    return record;
  }

  private validateImage(file?: Express.Multer.File) {
    if (!file)
      throw new BadRequestException('Selecciona una imagen para subir.');
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ||
      file.size > 5 * 1024 * 1024
    ) {
      throw new BadRequestException(
        'La imagen debe ser JPEG, PNG o WebP y pesar máximo 5 MB.',
      );
    }
  }

  private async serialize(record: Announcement): Promise<AnnouncementSummary> {
    return {
      id: record.id,
      title: record.title,
      body: record.body,
      linkUrl: record.linkUrl,
      linkLabel: record.linkLabel,
      image: record.storagePath
        ? {
            url: (await this.storage.signedUrl(record.storagePath)) ?? '',
            altText: record.imageAltText ?? `Imagen de ${record.title}`,
            isSensitive: record.isSensitive,
          }
        : null,
      status: record.status,
      position: record.position,
      startsAt: record.startsAt.toISOString(),
      endsAt: record.endsAt?.toISOString() ?? null,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }
}
