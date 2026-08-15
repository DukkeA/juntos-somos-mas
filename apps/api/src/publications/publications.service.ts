import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  AbuseReportInput,
  CommunityNoteInput,
  CommunitySignalInput,
  CreatePublicationInput,
  MapPublicationFilters,
  PublicationFilters,
  UpdatePublicationInput,
} from '@juntos/shared';
import { randomUUID } from 'node:crypto';
import type { AuthUser } from '../auth/auth-user';
import type { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { resolveGoogleMapsLink } from './google-maps-link';

const DAY_MS = 24 * 60 * 60 * 1000;

type PublicationRecord = Prisma.PublicationGetPayload<{
  include: {
    author: { select: { publicAlias: true } };
    caseReport: true;
    aidPost: true;
    resourcePlace: true;
    contact: { select: { publicationId: true } };
    media: true;
    signals: true;
  };
}>;

function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

@Injectable()
export class PublicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async resolveLocationLink(url: string) {
    try {
      return await resolveGoogleMapsLink(url);
    } catch (error) {
      const message =
        error instanceof Error && error.name === 'TimeoutError'
          ? 'Google Maps tardó demasiado en responder'
          : error instanceof Error
            ? error.message
            : 'No pudimos revisar el enlace de Google Maps';
      throw new BadRequestException(message);
    }
  }

  async list(filters: PublicationFilters, authenticated = false) {
    const db = this.prisma.db;
    const cutoff = new Date(Date.now() - DAY_MS);
    const where: Record<string, unknown> = {
      deletedAt: null,
      moderationState: { not: 'HIDDEN' },
      lifecycle: filters.lifecycle ?? 'ACTIVE',
    };
    if (filters.kind) where.kind = filters.kind;
    if (filters.departmentCode) where.departmentCode = filters.departmentCode;
    if (filters.municipalityCode)
      where.municipalityCode = filters.municipalityCode;
    if (filters.q)
      where.searchText = {
        contains: normalizeSearch(filters.q),
        mode: 'insensitive',
      };
    if (filters.subjectType || filters.caseType) {
      where.caseReport = {
        is: {
          ...(filters.subjectType ? { subjectType: filters.subjectType } : {}),
          ...(filters.caseType ? { caseType: filters.caseType } : {}),
        },
      };
    }
    if (filters.aidDirection || filters.aidCategory) {
      where.aidPost = {
        is: {
          ...(filters.aidDirection ? { direction: filters.aidDirection } : {}),
          ...(filters.aidCategory ? { category: filters.aidCategory } : {}),
        },
      };
    }
    if (filters.resourceType)
      where.resourcePlace = { is: { resourceType: filters.resourceType } };
    if (!filters.lifecycle) {
      where.AND = [
        {
          OR: [
            { kind: { not: 'AID' } },
            { expiresAt: null },
            { expiresAt: { gt: new Date() } },
          ],
        },
      ];
    }

    const [records, total] = await db.$transaction([
      db.publication.findMany({
        where,
        include: this.include(cutoff),
        orderBy: { lastActivityAt: 'desc' },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      db.publication.count({ where }),
    ]);

    return {
      items: await Promise.all(
        records.map((record) => this.serialize(record, authenticated)),
      ),
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.ceil(total / filters.pageSize),
    };
  }

  async findOne(id: string, authenticated = false) {
    const record = await this.prisma.db.publication.findFirst({
      where: {
        id,
        deletedAt: null,
        lifecycle: { not: 'ARCHIVED' },
        moderationState: { not: 'HIDDEN' },
      },
      include: this.include(new Date(Date.now() - DAY_MS)),
    });
    if (!record)
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'La publicación no existe.',
      });
    return this.serialize(record, authenticated);
  }

  async map(filters: MapPublicationFilters) {
    const cutoff = new Date(Date.now() - DAY_MS);
    const where: Prisma.PublicationWhereInput = {
      deletedAt: null,
      moderationState: 'VISIBLE',
      lifecycle: 'ACTIVE',
      locationVisibility: 'PUBLIC',
      latitude: {
        not: null,
        gte: filters.minLatitude,
        lte: filters.maxLatitude,
      },
      longitude: {
        not: null,
        gte: filters.minLongitude,
        lte: filters.maxLongitude,
      },
      ...(filters.kind ? { kind: filters.kind } : {}),
      ...(filters.departmentCode
        ? { departmentCode: filters.departmentCode }
        : {}),
      ...(filters.municipalityCode
        ? { municipalityCode: filters.municipalityCode }
        : {}),
      ...(filters.subjectType || filters.caseType
        ? {
            caseReport: {
              is: {
                ...(filters.subjectType
                  ? { subjectType: filters.subjectType }
                  : {}),
                ...(filters.caseType ? { caseType: filters.caseType } : {}),
              },
            },
          }
        : {}),
      ...(filters.aidDirection || filters.aidCategory
        ? {
            aidPost: {
              is: {
                ...(filters.aidDirection
                  ? { direction: filters.aidDirection }
                  : {}),
                ...(filters.aidCategory
                  ? { category: filters.aidCategory }
                  : {}),
              },
            },
          }
        : {}),
      ...(filters.resourceType
        ? { resourcePlace: { is: { resourceType: filters.resourceType } } }
        : {}),
      AND: [
        {
          OR: [
            { kind: { not: 'AID' } },
            { expiresAt: null },
            { expiresAt: { gt: new Date() } },
          ],
        },
        {
          OR: [{ kind: 'RESOURCE' }, { locationPrecision: { not: 'EXACT' } }],
        },
      ],
    };
    const records = await this.prisma.db.publication.findMany({
      where,
      select: {
        id: true,
        kind: true,
        title: true,
        municipalityName: true,
        departmentName: true,
        latitude: true,
        longitude: true,
        locationPrecision: true,
        updatedAt: true,
        caseReport: {
          select: { subjectType: true, caseType: true },
        },
        aidPost: {
          select: { direction: true, category: true },
        },
        resourcePlace: {
          select: { resourceType: true },
        },
        signals: {
          where: { updatedAt: { gte: cutoff } },
          select: { value: true },
        },
        media: {
          orderBy: { position: 'asc' },
          take: 1,
        },
      },
      orderBy: { lastActivityAt: 'desc' },
      take: 300,
    });

    return Promise.all(
      records.map(async (record) => {
        const current =
          record.kind === 'CASE'
            ? 0
            : record.signals.filter((signal) => signal.value === 'CURRENT')
                .length;
        const outdated =
          record.kind === 'CASE'
            ? 0
            : record.signals.filter((signal) => signal.value === 'OUTDATED')
                .length;
        const cover = record.media[0];
        return {
          id: record.id,
          kind: record.kind,
          title: record.title,
          municipalityName: record.municipalityName,
          departmentName: record.departmentName,
          latitude: Number(record.latitude),
          longitude: Number(record.longitude),
          locationPrecision: record.locationPrecision,
          updatedAt: record.updatedAt.toISOString(),
          possibleOutdated: outdated >= 3 && outdated > current,
          signalCounts: { current, outdated },
          coverImage: cover
            ? {
                url: (await this.storage.signedUrl(cover.storagePath)) ?? '',
                altText: cover.altText,
                isSensitive: cover.isSensitive,
              }
            : null,
          case: record.caseReport,
          aid: record.aidPost,
          resource: record.resourcePlace,
        };
      }),
    );
  }

  async create(input: CreatePublicationInput, user: AuthUser) {
    const locationVisibility =
      input.kind === 'RESOURCE'
        ? 'PUBLIC'
        : input.kind === 'CASE' && input.case.caseType === 'FOUND'
          ? 'AUTHENTICATED'
          : input.location.visibility;
    const subtypeText =
      input.kind === 'CASE'
        ? [
            input.case.displayName,
            input.case.description,
            input.case.species,
            input.case.breed,
            input.case.color,
          ]
        : input.kind === 'AID'
          ? [input.aid.direction, input.aid.category, input.aid.availability]
          : [
              input.resource.resourceType,
              input.resource.openingHours,
              input.resource.requirements,
            ];
    const searchText = normalizeSearch(
      [
        input.title,
        input.summary,
        input.location.departmentName,
        input.location.municipalityName,
        input.location.neighborhood,
        ...subtypeText,
      ]
        .filter(Boolean)
        .join(' '),
    );

    const record = await this.prisma.db.publication.create({
      data: {
        authorId: user.id,
        kind: input.kind,
        title: input.title,
        summary: input.summary,
        searchText,
        departmentCode: input.location.departmentCode,
        departmentName: input.location.departmentName,
        municipalityCode: input.location.municipalityCode,
        municipalityName: input.location.municipalityName,
        neighborhood: input.location.neighborhood || null,
        address: input.location.address || null,
        directions: input.location.directions || null,
        googleMapsUrl: input.location.googleMapsUrl || null,
        locationVisibility,
        latitude: input.location.latitude,
        longitude: input.location.longitude,
        locationSource: input.location.source,
        locationPrecision: input.location.precision,
        expiresAt: input.kind === 'AID' ? new Date(input.aid.expiresAt) : null,
        contact: {
          create: {
            name: input.contactName,
            phone: input.contactPhone,
            allowsWhatsapp: input.contactAllowsWhatsapp,
            consent: input.contactConsent,
          },
        },
        ...(input.kind === 'CASE'
          ? {
              caseReport: {
                create: {
                  ...input.case,
                  occurredAt: new Date(input.case.occurredAt),
                  distinguishingFeatures:
                    input.case.distinguishingFeatures || null,
                  clothing: input.case.clothing || null,
                  species: input.case.species || null,
                  breed: input.case.breed || null,
                  color: input.case.color || null,
                },
              },
            }
          : {}),
        ...(input.kind === 'AID'
          ? {
              aidPost: {
                create: {
                  direction: input.aid.direction,
                  category: input.aid.category,
                  availability: input.aid.availability,
                },
              },
            }
          : {}),
        ...(input.kind === 'RESOURCE'
          ? {
              resourcePlace: {
                create: {
                  ...input.resource,
                  requirements: input.resource.requirements || null,
                  sourceUrl: input.resource.sourceUrl || null,
                },
              },
            }
          : {}),
      },
      include: this.include(new Date(Date.now() - DAY_MS)),
    });
    return this.serialize(record, true);
  }

  async update(id: string, input: UpdatePublicationInput, user: AuthUser) {
    const existing = await this.assertOwner(id, user);
    const location = input.location;
    const data: Record<string, unknown> = {
      ...(input.title ? { title: input.title } : {}),
      ...(input.summary ? { summary: input.summary } : {}),
      ...(location?.departmentCode
        ? { departmentCode: location.departmentCode }
        : {}),
      ...(location?.departmentName
        ? { departmentName: location.departmentName }
        : {}),
      ...(location?.municipalityCode
        ? { municipalityCode: location.municipalityCode }
        : {}),
      ...(location?.municipalityName
        ? { municipalityName: location.municipalityName }
        : {}),
      ...(location?.neighborhood !== undefined
        ? { neighborhood: location.neighborhood || null }
        : {}),
      ...(location?.address !== undefined
        ? { address: location.address || null }
        : {}),
      ...(location?.directions !== undefined
        ? { directions: location.directions || null }
        : {}),
      ...(location?.googleMapsUrl !== undefined
        ? { googleMapsUrl: location.googleMapsUrl || null }
        : {}),
      ...(location?.latitude !== undefined
        ? { latitude: location.latitude }
        : {}),
      ...(location?.longitude !== undefined
        ? { longitude: location.longitude }
        : {}),
      ...(location?.source !== undefined
        ? { locationSource: location.source }
        : {}),
      ...(location?.precision !== undefined
        ? { locationPrecision: location.precision }
        : {}),
      lastActivityAt: new Date(),
      searchText: normalizeSearch(
        [
          input.title ?? existing.title,
          input.summary ?? existing.summary,
          location?.departmentName ?? existing.departmentName,
          location?.municipalityName ?? existing.municipalityName,
          location?.neighborhood ?? existing.neighborhood,
        ]
          .filter(Boolean)
          .join(' '),
      ),
    };
    if (
      input.contactName ||
      input.contactPhone ||
      input.contactAllowsWhatsapp !== undefined
    ) {
      data.contact = {
        update: {
          ...(input.contactName ? { name: input.contactName } : {}),
          ...(input.contactPhone ? { phone: input.contactPhone } : {}),
          ...(input.contactAllowsWhatsapp !== undefined
            ? { allowsWhatsapp: input.contactAllowsWhatsapp }
            : {}),
        },
      };
    }
    const record = await this.prisma.db.publication.update({
      where: { id },
      data,
      include: this.include(new Date(Date.now() - DAY_MS)),
    });
    return this.serialize(record, true);
  }

  async changeLifecycle(
    id: string,
    lifecycle: 'RESOLVED' | 'ARCHIVED',
    user: AuthUser,
  ) {
    await this.assertOwner(id, user);
    return this.prisma.db.publication.update({
      where: { id },
      data: { lifecycle, lastActivityAt: new Date() },
      select: { id: true, lifecycle: true, updatedAt: true },
    });
  }

  async remove(id: string, user: AuthUser) {
    const publication = await this.assertOwner(id, user, true);
    await this.prisma.db.publication.update({
      where: { id },
      data: { lifecycle: 'ARCHIVED', deletedAt: new Date() },
    });
    await this.storage.remove(
      publication.media.map((media) => media.storagePath),
    );
    return { id, deleted: true };
  }

  async myPublications(user: AuthUser) {
    const records = await this.prisma.db.publication.findMany({
      where: { authorId: user.id, deletedAt: null },
      include: this.include(new Date(Date.now() - DAY_MS)),
      orderBy: { updatedAt: 'desc' },
    });
    return Promise.all(records.map((record) => this.serialize(record, true)));
  }

  async contact(id: string, user: AuthUser) {
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const dayAgo = new Date(Date.now() - DAY_MS);
    const [hourCount, dayCount] = await this.prisma.db.$transaction([
      this.prisma.db.contactAccessLog.count({
        where: { viewerId: user.id, createdAt: { gte: hourAgo } },
      }),
      this.prisma.db.contactAccessLog.count({
        where: { viewerId: user.id, createdAt: { gte: dayAgo } },
      }),
    ]);
    if (hourCount >= 20 || dayCount >= 100) {
      throw new HttpException(
        {
          code: 'CONTACT_LIMIT',
          message:
            'Alcanzaste el límite de consultas de contacto. Intenta más tarde.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    const publication = await this.prisma.db.publication.findFirst({
      where: {
        id,
        lifecycle: 'ACTIVE',
        deletedAt: null,
        moderationState: { not: 'HIDDEN' },
      },
      include: { contact: true },
    });
    if (!publication?.contact) {
      throw new NotFoundException({
        code: 'CONTACT_NOT_FOUND',
        message: 'No hay contacto disponible.',
      });
    }
    await this.prisma.db.contactAccessLog.create({
      data: { publicationId: id, viewerId: user.id },
    });
    return {
      name: publication.contact.name,
      phone: publication.contact.phone,
      allowsWhatsapp: publication.contact.allowsWhatsapp,
      protectedLocation:
        publication.locationVisibility === 'AUTHENTICATED'
          ? {
              address: publication.address,
              directions: publication.directions,
              googleMapsUrl: publication.googleMapsUrl,
              latitude: publication.latitude
                ? Number(publication.latitude)
                : null,
              longitude: publication.longitude
                ? Number(publication.longitude)
                : null,
              locationSource: publication.locationSource,
              locationPrecision: publication.locationPrecision,
            }
          : null,
    };
  }

  async setSignal(id: string, input: CommunitySignalInput, user: AuthUser) {
    await this.assertSignalEligible(id);
    await this.prisma.db.communitySignal.upsert({
      where: { publicationId_userId: { publicationId: id, userId: user.id } },
      create: { publicationId: id, userId: user.id, value: input.value },
      update: { value: input.value },
    });
    await this.prisma.db.publication.update({
      where: { id },
      data: { lastActivityAt: new Date() },
    });
    return this.signalSummary(id);
  }

  async removeSignal(id: string, user: AuthUser) {
    await this.prisma.db.communitySignal.deleteMany({
      where: { publicationId: id, userId: user.id },
    });
    return this.signalSummary(id);
  }

  async notes(id: string) {
    await this.ensureVisible(id);
    return this.prisma.db.communityNote.findMany({
      where: { publicationId: id, deletedAt: null },
      select: {
        id: true,
        body: true,
        createdAt: true,
        author: { select: { publicAlias: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async createNote(id: string, input: CommunityNoteInput, user: AuthUser) {
    await this.ensureVisible(id);
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const dayAgo = new Date(Date.now() - DAY_MS);
    const [recent, daily] = await this.prisma.db.$transaction([
      this.prisma.db.communityNote.count({
        where: {
          publicationId: id,
          authorId: user.id,
          createdAt: { gte: tenMinutesAgo },
          deletedAt: null,
        },
      }),
      this.prisma.db.communityNote.count({
        where: {
          authorId: user.id,
          createdAt: { gte: dayAgo },
          deletedAt: null,
        },
      }),
    ]);
    if (recent > 0 || daily >= 20) {
      throw new HttpException(
        { code: 'NOTE_LIMIT', message: 'Espera antes de publicar otra nota.' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    const note = await this.prisma.db.communityNote.create({
      data: { publicationId: id, authorId: user.id, body: input.body },
      select: {
        id: true,
        body: true,
        createdAt: true,
        author: { select: { publicAlias: true } },
      },
    });
    await this.prisma.db.publication.update({
      where: { id },
      data: { lastActivityAt: new Date() },
    });
    return note;
  }

  async removeNote(id: string, noteId: string, user: AuthUser) {
    const note = await this.prisma.db.communityNote.findUnique({
      where: { id: noteId },
    });
    if (!note || note.publicationId !== id)
      throw new NotFoundException('La nota no existe.');
    if (note.authorId !== user.id && user.role === 'MEMBER')
      throw new ForbiddenException('No puedes borrar esta nota.');
    await this.prisma.db.communityNote.update({
      where: { id: noteId },
      data: { deletedAt: new Date() },
    });
    return { id: noteId, deleted: true };
  }

  async report(id: string, input: AbuseReportInput, user: AuthUser) {
    await this.ensureVisible(id);
    await this.prisma.db.abuseReport.upsert({
      where: {
        publicationId_reporterId: { publicationId: id, reporterId: user.id },
      },
      create: {
        publicationId: id,
        reporterId: user.id,
        reason: input.reason,
        details: input.details || null,
      },
      update: {
        reason: input.reason,
        details: input.details || null,
        resolvedAt: null,
        createdAt: new Date(),
      },
    });
    const count = await this.prisma.db.abuseReport.count({
      where: {
        publicationId: id,
        resolvedAt: null,
        createdAt: { gte: new Date(Date.now() - DAY_MS) },
      },
    });
    if (count >= 3) {
      await this.prisma.db.publication.update({
        where: { id },
        data: { moderationState: 'UNDER_REVIEW' },
      });
    }
    return { received: true, underReview: count >= 3 };
  }

  async uploadMedia(
    id: string,
    file: Express.Multer.File,
    altText: string,
    isSensitive: boolean,
    user: AuthUser,
  ) {
    const publication = await this.assertOwner(id, user, true);
    const max = publication.kind === 'CASE' ? 3 : 1;
    if (publication.media.length >= max)
      throw new BadRequestException(
        `Esta publicación admite máximo ${max} imagen(es).`,
      );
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
    const extension =
      file.mimetype === 'image/png'
        ? 'png'
        : file.mimetype === 'image/jpeg'
          ? 'jpg'
          : 'webp';
    const path = `${id}/${randomUUID()}.${extension}`;
    await this.storage.upload(path, file);
    return this.prisma.db.mediaAsset.create({
      data: {
        publicationId: id,
        storagePath: path,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        altText:
          altText.trim().slice(0, 240) || `Imagen de ${publication.title}`,
        isSensitive,
        position: publication.media.length,
      },
    });
  }

  async removeMedia(id: string, mediaId: string, user: AuthUser) {
    await this.assertOwner(id, user);
    const media = await this.prisma.db.mediaAsset.findUnique({
      where: { id: mediaId },
    });
    if (!media || media.publicationId !== id)
      throw new NotFoundException('La imagen no existe.');
    await this.storage.remove([media.storagePath]);
    await this.prisma.db.mediaAsset.delete({ where: { id: mediaId } });
    return { id: mediaId, deleted: true };
  }

  async moderationQueue() {
    return this.prisma.db.publication.findMany({
      where: { moderationState: 'UNDER_REVIEW', deletedAt: null },
      include: { reports: { where: { resolvedAt: null } }, author: true },
      orderBy: { updatedAt: 'asc' },
    });
  }

  async moderate(
    id: string,
    action: 'HIDE' | 'RESTORE' | 'MARK_DUPLICATE' | 'ARCHIVE',
    reason: string,
    actor: AuthUser,
    canonicalPublicationId?: string,
  ) {
    const publication = await this.prisma.db.publication.findUnique({
      where: { id },
    });
    if (!publication) throw new NotFoundException('La publicación no existe.');
    const newState = action === 'HIDE' ? 'HIDDEN' : 'VISIBLE';
    await this.prisma.db.$transaction([
      this.prisma.db.publication.update({
        where: { id },
        data: {
          moderationState: newState,
          ...(action === 'ARCHIVE' ? { lifecycle: 'ARCHIVED' } : {}),
          ...(action === 'MARK_DUPLICATE' ? { canonicalPublicationId } : {}),
        },
      }),
      this.prisma.db.moderationAction.create({
        data: {
          publicationId: id,
          actorId: actor.id,
          action,
          reason: reason.slice(0, 500),
          previousState: publication.moderationState,
          newState,
        },
      }),
      this.prisma.db.abuseReport.updateMany({
        where: { publicationId: id },
        data: { resolvedAt: new Date() },
      }),
    ]);
    return { id, moderationState: newState };
  }

  async moderationHistory(id: string) {
    return this.prisma.db.moderationAction.findMany({
      where: { publicationId: id },
      include: { actor: { select: { publicAlias: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  private include(cutoff: Date) {
    return {
      author: { select: { publicAlias: true } },
      caseReport: true,
      aidPost: true,
      resourcePlace: true,
      contact: { select: { publicationId: true } },
      media: { orderBy: { position: 'asc' as const } },
      signals: { where: { updatedAt: { gte: cutoff } } },
    };
  }

  private async serialize(record: PublicationRecord, authenticated: boolean) {
    const supportsCommunitySignals = record.kind !== 'CASE';
    const current = supportsCommunitySignals
      ? record.signals.filter((signal) => signal.value === 'CURRENT').length
      : 0;
    const outdated = supportsCommunitySignals
      ? record.signals.filter((signal) => signal.value === 'OUTDATED').length
      : 0;
    const canSeeExactLocation =
      authenticated || record.locationVisibility === 'PUBLIC';
    const media = await Promise.all(
      record.media.map(async (asset) => ({
        id: asset.id,
        url: (await this.storage.signedUrl(asset.storagePath)) ?? '',
        altText: asset.altText,
        isSensitive: asset.isSensitive,
        position: asset.position,
      })),
    );
    return {
      id: record.id,
      kind: record.kind,
      lifecycle: record.lifecycle,
      moderationState: record.moderationState,
      title: record.title,
      summary: record.summary,
      departmentCode: record.departmentCode,
      departmentName: record.departmentName,
      municipalityCode: record.municipalityCode,
      municipalityName: record.municipalityName,
      neighborhood: record.neighborhood,
      address: canSeeExactLocation ? record.address : null,
      directions: canSeeExactLocation ? record.directions : null,
      googleMapsUrl: canSeeExactLocation ? record.googleMapsUrl : null,
      locationVisibility: record.locationVisibility,
      latitude:
        canSeeExactLocation && record.latitude ? Number(record.latitude) : null,
      longitude:
        canSeeExactLocation && record.longitude
          ? Number(record.longitude)
          : null,
      locationSource: canSeeExactLocation ? record.locationSource : null,
      locationPrecision: canSeeExactLocation ? record.locationPrecision : null,
      authorAlias: record.author.publicAlias,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
      lastActivityAt: record.lastActivityAt.toISOString(),
      possibleOutdated: outdated >= 3 && outdated > current,
      signalCounts: { current, outdated },
      coverImage: media[0]
        ? {
            url: media[0].url,
            altText: media[0].altText,
            isSensitive: media[0].isSensitive,
          }
        : null,
      hasProtectedContact: Boolean(record.contact),
      media,
      case: record.caseReport
        ? {
            ...record.caseReport,
            occurredAt: record.caseReport.occurredAt.toISOString(),
          }
        : null,
      aid: record.aidPost
        ? { ...record.aidPost, expiresAt: record.expiresAt?.toISOString() }
        : null,
      resource: record.resourcePlace
        ? {
            ...record.resourcePlace,
            lastConfirmedAt: record.resourcePlace.lastConfirmedAt.toISOString(),
          }
        : null,
    };
  }

  private async assertOwner(id: string, user: AuthUser, includeMedia = false) {
    const publication = await this.prisma.db.publication.findFirst({
      where: { id, deletedAt: null },
      include: { media: includeMedia },
    });
    if (!publication) throw new NotFoundException('La publicación no existe.');
    if (publication.authorId !== user.id && user.role === 'MEMBER') {
      throw new ForbiddenException('No puedes modificar esta publicación.');
    }
    return publication;
  }

  private async ensureVisible(id: string) {
    const count = await this.prisma.db.publication.count({
      where: { id, deletedAt: null, moderationState: { not: 'HIDDEN' } },
    });
    if (!count) throw new NotFoundException('La publicación no existe.');
  }

  private async assertSignalEligible(id: string) {
    const publication = await this.prisma.db.publication.findFirst({
      where: { id, deletedAt: null, moderationState: { not: 'HIDDEN' } },
      select: { kind: true },
    });
    if (!publication) throw new NotFoundException('La publicación no existe.');
    if (publication.kind === 'CASE') {
      throw new BadRequestException({
        code: 'SIGNAL_NOT_ALLOWED',
        message:
          'Las señales de vigencia solo están disponibles para ayudas y lugares. El autor o el equipo de moderación pueden cerrar este caso.',
      });
    }
  }

  private async signalSummary(id: string) {
    const signals = await this.prisma.db.communitySignal.groupBy({
      by: ['value'],
      where: {
        publicationId: id,
        updatedAt: { gte: new Date(Date.now() - DAY_MS) },
      },
      _count: true,
    });
    const current =
      signals.find((value) => value.value === 'CURRENT')?._count ?? 0;
    const outdated =
      signals.find((value) => value.value === 'OUTDATED')?._count ?? 0;
    return {
      current,
      outdated,
      possibleOutdated: outdated >= 3 && outdated > current,
    };
  }
}
