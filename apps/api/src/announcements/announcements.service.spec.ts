import type { Announcement } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import type { StorageService } from '../storage/storage.service';
import { AnnouncementsService } from './announcements.service';

jest.mock('../prisma/prisma.service', () => ({ PrismaService: class {} }));

const now = new Date('2026-08-14T18:00:00.000Z');
const announcement: Announcement = {
  id: '9b69302a-a373-42a8-9a02-1518b4091606',
  authorId: '72fece20-d4ea-4891-915b-6ad784db7704',
  title: 'Nuevo punto de atención',
  body: 'Información confirmada por el equipo de moderación.',
  linkUrl: null,
  linkLabel: null,
  storagePath: 'announcements/example.webp',
  imageAltText: 'Fachada del punto de atención',
  isSensitive: true,
  status: 'PUBLISHED',
  position: 0,
  startsAt: now,
  endsAt: null,
  createdAt: now,
  updatedAt: now,
};

describe('AnnouncementsService', () => {
  const findMany = jest.fn();
  const create = jest.fn();
  const prisma = {
    db: { announcement: { findMany, create } },
  } as unknown as PrismaService;
  const storage = {
    signedUrl: jest.fn().mockResolvedValue('https://example.test/signed'),
  } as unknown as StorageService;
  const service = new AnnouncementsService(prisma, storage);

  beforeEach(() => jest.clearAllMocks());

  it('only requests currently published announcements', async () => {
    findMany.mockResolvedValue([announcement]);

    const result = await service.listActive();

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'PUBLISHED' }),
        take: 10,
      }),
    );
    expect(result[0]).toMatchObject({
      title: announcement.title,
      image: { isSensitive: true, url: 'https://example.test/signed' },
    });
  });

  it('attributes new announcements to the authenticated moderator', async () => {
    create.mockResolvedValue({ ...announcement, storagePath: null });

    await service.create(
      {
        title: announcement.title,
        body: announcement.body,
        linkUrl: '',
        linkLabel: '',
        status: 'PUBLISHED',
        position: 0,
        startsAt: now.toISOString(),
        endsAt: '',
      },
      {
        id: announcement.authorId,
        role: 'MODERATOR',
        email: 'mod@example.test',
        publicAlias: 'Moderación',
      },
    );

    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        authorId: announcement.authorId,
        status: 'PUBLISHED',
      }),
    });
  });
});
