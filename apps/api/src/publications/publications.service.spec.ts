import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import type { StorageService } from '../storage/storage.service';
import { PublicationsService } from './publications.service';

jest.mock('../prisma/prisma.service', () => ({ PrismaService: class {} }));

describe('PublicationsService lifecycle and signals', () => {
  const publicationFindFirst = jest.fn();
  const publicationFindMany = jest.fn();
  const publicationUpdate = jest.fn();
  const signalUpsert = jest.fn();
  const signalGroupBy = jest.fn();
  const prisma = {
    db: {
      publication: {
        findFirst: publicationFindFirst,
        findMany: publicationFindMany,
        update: publicationUpdate,
      },
      communitySignal: { upsert: signalUpsert, groupBy: signalGroupBy },
    },
  } as unknown as PrismaService;
  const storage = {
    signedUrl: jest.fn(),
  } as unknown as StorageService;
  const service = new PublicationsService(prisma, storage);
  const member = {
    id: '72fece20-d4ea-4891-915b-6ad784db7704',
    email: 'member@example.test',
    publicAlias: 'Miembro',
    role: 'MEMBER' as const,
  };

  beforeEach(() => jest.clearAllMocks());

  it('rejects community signals for person and pet cases', async () => {
    publicationFindFirst.mockResolvedValue({ kind: 'CASE' });

    try {
      await service.setSignal(
        'd2000000-0000-4000-8000-000000000001',
        { value: 'CURRENT' },
        member,
      );
      throw new Error('Expected the signal to be rejected.');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(BadRequestException);
      const response = (error as BadRequestException).getResponse();
      expect(response).toMatchObject({ code: 'SIGNAL_NOT_ALLOWED' });
    }
    expect(signalUpsert).not.toHaveBeenCalled();
  });

  it('keeps community signals available for aids and resources', async () => {
    publicationFindFirst.mockResolvedValue({ kind: 'RESOURCE' });
    signalUpsert.mockResolvedValue({});
    publicationUpdate.mockResolvedValue({});
    signalGroupBy.mockResolvedValue([]);

    await expect(
      service.setSignal(
        'd2000000-0000-4000-8000-000000000008',
        { value: 'CURRENT' },
        member,
      ),
    ).resolves.toEqual({ current: 0, outdated: 0, possibleOutdated: false });
    expect(signalUpsert).toHaveBeenCalledTimes(1);
  });

  it('lets the owner resolve a case', async () => {
    publicationFindFirst.mockResolvedValue({ authorId: member.id });
    publicationUpdate.mockResolvedValue({
      id: 'case-id',
      lifecycle: 'RESOLVED',
    });

    await expect(
      service.changeLifecycle('case-id', 'RESOLVED', member),
    ).resolves.toMatchObject({
      lifecycle: 'RESOLVED',
    });
  });

  it('lets moderation resolve a case owned by another person', async () => {
    publicationFindFirst.mockResolvedValue({ authorId: 'another-owner' });
    publicationUpdate.mockResolvedValue({
      id: 'case-id',
      lifecycle: 'RESOLVED',
    });

    await expect(
      service.changeLifecycle('case-id', 'RESOLVED', {
        ...member,
        role: 'MODERATOR',
      }),
    ).resolves.toMatchObject({ lifecycle: 'RESOLVED' });
  });

  it('prevents another member from resolving a case', async () => {
    publicationFindFirst.mockResolvedValue({ authorId: 'another-owner' });

    await expect(
      service.changeLifecycle('case-id', 'RESOLVED', member),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(publicationUpdate).not.toHaveBeenCalled();
  });

  it('queries only public active coordinates inside the requested map area', async () => {
    publicationFindMany.mockResolvedValue([]);

    await expect(
      service.map({
        minLatitude: 3.9,
        minLongitude: -74.3,
        maxLatitude: 4.9,
        maxLongitude: -73.2,
        kind: 'RESOURCE',
      }),
    ).resolves.toEqual([]);

    expect(publicationFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          lifecycle: 'ACTIVE',
          moderationState: 'VISIBLE',
          locationVisibility: 'PUBLIC',
          kind: 'RESOURCE',
          latitude: { not: null, gte: 3.9, lte: 4.9 },
          longitude: { not: null, gte: -74.3, lte: -73.2 },
          AND: expect.arrayContaining([
            {
              OR: [
                { kind: 'RESOURCE' },
                { locationPrecision: { not: 'EXACT' } },
              ],
            },
          ]),
        }),
        take: 300,
      }),
    );
  });

  it('never derives vigency signals for person or pet map points', async () => {
    publicationFindMany.mockResolvedValue([
      {
        id: 'd2000000-0000-4000-8000-000000000001',
        kind: 'CASE',
        title: 'Buscamos a Laura',
        municipalityName: 'Villavicencio',
        departmentName: 'Meta',
        latitude: 4.142,
        longitude: -73.626,
        locationPrecision: 'APPROXIMATE',
        updatedAt: new Date('2026-08-14T12:00:00.000Z'),
        caseReport: { subjectType: 'PERSON', caseType: 'MISSING' },
        aidPost: null,
        resourcePlace: null,
        signals: [{ value: 'OUTDATED' }, { value: 'OUTDATED' }],
        media: [],
      },
    ]);

    await expect(
      service.map({
        minLatitude: 3.9,
        minLongitude: -74.3,
        maxLatitude: 4.9,
        maxLongitude: -73.2,
      }),
    ).resolves.toEqual([
      expect.objectContaining({
        possibleOutdated: false,
        signalCounts: { current: 0, outdated: 0 },
      }),
    ]);
  });
});
