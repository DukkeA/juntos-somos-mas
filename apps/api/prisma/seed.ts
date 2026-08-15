import { PrismaPg } from '@prisma/adapter-pg';
import { createClient } from '@supabase/supabase-js';
import { deflateSync } from 'node:zlib';
import { PrismaClient } from '../src/generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!connectionString) throw new Error('DATABASE_URL no está configurada.');
if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    'SUPABASE_URL y SUPABASE_SECRET_KEY son necesarias para sembrar imágenes.',
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(
    { connectionString, max: 2, idleTimeoutMillis: 10_000 },
    { schema: 'app' },
  ),
});
const storage = createClient(supabaseUrl, supabaseSecretKey, {
  auth: { persistSession: false },
}).storage.from('publication-media');

const profiles = {
  coordinator: 'd1000000-0000-4000-8000-000000000001',
  volunteer: 'd1000000-0000-4000-8000-000000000002',
  neighbor: 'd1000000-0000-4000-8000-000000000003',
  verifier: 'd1000000-0000-4000-8000-000000000004',
} as const;

const publicationIds = {
  missingPerson: 'd2000000-0000-4000-8000-000000000001',
  foundPerson: 'd2000000-0000-4000-8000-000000000002',
  missingPet: 'd2000000-0000-4000-8000-000000000003',
  foundPet: 'd2000000-0000-4000-8000-000000000004',
  transport: 'd2000000-0000-4000-8000-000000000005',
  medical: 'd2000000-0000-4000-8000-000000000006',
  food: 'd2000000-0000-4000-8000-000000000007',
  shelter: 'd2000000-0000-4000-8000-000000000008',
  collection: 'd2000000-0000-4000-8000-000000000009',
  kitchen: 'd2000000-0000-4000-8000-000000000010',
  veterinary: 'd2000000-0000-4000-8000-000000000011',
} as const;

const announcementIds = [
  'd3000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000002',
  'd3000000-0000-4000-8000-000000000003',
] as const;

const occurredAt = new Date('2026-08-10T15:30:00-05:00');
const activeFrom = new Date('2026-08-13T06:00:00-05:00');
const activeUntil = new Date('2026-09-01T00:00:00-05:00');
const aidExpiresAt = new Date('2026-08-24T20:00:00-05:00');

const demoNotice =
  'Contenido de demostración; no corresponde a una emergencia real.';

const bitmapFont: Record<string, string[]> = {
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
};

function pngChunk(type: string, data: Buffer) {
  const typeBuffer = Buffer.from(type);
  const body = Buffer.concat([typeBuffer, data]);
  const output = Buffer.alloc(body.length + 8);
  output.writeUInt32BE(data.length, 0);
  body.copy(output, 4);
  output.writeUInt32BE(crc32(body), body.length + 4);
  return output;
}

function crc32(data: Buffer) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeDemoImage(_label: string, accent: string) {
  const width = 1200;
  const height = 675;
  const channels = 3;
  const rowLength = width * channels + 1;
  const pixels = Buffer.alloc(rowLength * height);
  const accentRgb = [1, 3, 5].map((offset) =>
    Number.parseInt(accent.slice(offset, offset + 2), 16),
  );
  const background = [247, 244, 236];

  const setPixel = (x: number, y: number, color: number[]) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const index = y * rowLength + 1 + x * channels;
    pixels[index] = color[0];
    pixels[index + 1] = color[1];
    pixels[index + 2] = color[2];
  };
  const fillRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: number[],
  ) => {
    for (let py = y; py < y + h; py += 1) {
      for (let px = x; px < x + w; px += 1) setPixel(px, py, color);
    }
  };

  for (let y = 0; y < height; y += 1) {
    pixels[y * rowLength] = 0;
    fillRect(0, y, width, 1, background);
  }
  fillRect(0, 0, width, 92, accentRgb);
  fillRect(
    825,
    92,
    375,
    height - 92,
    accentRgb.map((value) => Math.min(255, value + 78)),
  );
  fillRect(92, 525, 210, 18, accentRgb);

  const scale = 28;
  const gap = 20;
  const wordWidth = 4 * 5 * scale + 3 * gap;
  let cursorX = Math.floor((825 - wordWidth) / 2);
  const cursorY = 230;
  for (const character of 'DEMO') {
    const glyph = bitmapFont[character];
    glyph.forEach((row, rowIndex) => {
      [...row].forEach((cell, columnIndex) => {
        if (cell === '1') {
          fillRect(
            cursorX + columnIndex * scale,
            cursorY + rowIndex * scale,
            scale - 4,
            scale - 4,
            accentRgb,
          );
        }
      });
    });
    cursorX += 5 * scale + gap;
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(pixels, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

async function uploadDemoImage(path: string, label: string, accent: string) {
  const image = makeDemoImage(label, accent);
  const { error } = await storage.upload(path, image, {
    contentType: 'image/png',
    cacheControl: '3600',
    upsert: true,
  });
  if (error) throw new Error(`No fue posible subir ${path}: ${error.message}`);
  return image.byteLength;
}

const basePublication = {
  lifecycle: 'ACTIVE' as const,
  moderationState: 'VISIBLE' as const,
  locationVisibility: 'PUBLIC' as const,
  departmentCode: '50',
  departmentName: 'Meta',
  municipalityCode: '50001',
  municipalityName: 'Villavicencio',
  address: 'Ubicación simulada — no acudir',
  directions: demoNotice,
  googleMapsUrl: null,
  expiresAt: null,
  deletedAt: null,
};

const demoLocations = {
  [publicationIds.missingPerson]: {
    latitude: 4.1472,
    longitude: -73.6371,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'APPROXIMATE' as const,
  },
  [publicationIds.foundPerson]: {
    latitude: 4.1424,
    longitude: -73.6266,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'EXACT' as const,
    locationVisibility: 'AUTHENTICATED' as const,
  },
  [publicationIds.missingPet]: {
    latitude: 4.1591,
    longitude: -73.6298,
    locationSource: 'GOOGLE_LINK' as const,
    locationPrecision: 'APPROXIMATE' as const,
  },
  [publicationIds.foundPet]: {
    latitude: 4.1545,
    longitude: -73.642,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'EXACT' as const,
    locationVisibility: 'AUTHENTICATED' as const,
  },
  [publicationIds.transport]: {
    latitude: 4.1348,
    longitude: -73.6327,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'APPROXIMATE' as const,
  },
  [publicationIds.medical]: {
    latitude: 4.1518,
    longitude: -73.6209,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'APPROXIMATE' as const,
  },
  [publicationIds.food]: {
    latitude: 4.1384,
    longitude: -73.6158,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'APPROXIMATE' as const,
  },
  [publicationIds.shelter]: {
    latitude: 4.1269,
    longitude: -73.6474,
    locationSource: 'GOOGLE_LINK' as const,
    locationPrecision: 'EXACT' as const,
  },
  [publicationIds.collection]: {
    latitude: 4.1616,
    longitude: -73.6192,
    locationSource: 'GOOGLE_LINK' as const,
    locationPrecision: 'EXACT' as const,
  },
  [publicationIds.kitchen]: {
    latitude: 4.1443,
    longitude: -73.6501,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'EXACT' as const,
  },
  [publicationIds.veterinary]: {
    latitude: 4.169,
    longitude: -73.6354,
    locationSource: 'MANUAL_PIN' as const,
    locationPrecision: 'EXACT' as const,
  },
} as const;

const contact = {
  name: 'Contacto de prueba',
  phone: '300 000 0000',
  allowsWhatsapp: true,
  consent: true,
};

const publications = [
  {
    id: publicationIds.missingPerson,
    authorId: profiles.coordinator,
    kind: 'CASE' as const,
    title: '[PRUEBA] Buscamos a Laura M.',
    summary: `${demoNotice} Última ubicación simulada en el sector La Esperanza.`,
    neighborhood: 'La Esperanza',
    lastActivityAt: new Date('2026-08-14T09:45:00-05:00'),
    image: {
      label: 'Persona desaparecida',
      accent: '#c74c3f',
      sensitive: true,
    },
    detail: {
      subjectType: 'PERSON' as const,
      caseType: 'MISSING' as const,
      displayName: 'Laura M. (perfil ficticio)',
      approximateAge: 34,
      description: `${demoNotice} Cabello oscuro, estatura media y gafas de marco negro.`,
      distinguishingFeatures:
        'Lunar pequeño en la mejilla izquierda (dato ficticio).',
      clothing: 'Chaqueta azul y pantalón oscuro (dato ficticio).',
      species: null,
      breed: null,
      color: null,
      occurredAt,
      publicationConsent: true,
    },
  },
  {
    id: publicationIds.foundPerson,
    authorId: profiles.volunteer,
    kind: 'CASE' as const,
    title: '[PRUEBA] Persona ubicada busca a su familia',
    summary: `${demoNotice} Se encuentra acompañada en un punto comunitario simulado.`,
    neighborhood: 'El Centro',
    lastActivityAt: new Date('2026-08-14T09:10:00-05:00'),
    image: { label: 'Persona encontrada', accent: '#326b65', sensitive: false },
    detail: {
      subjectType: 'PERSON' as const,
      caseType: 'FOUND' as const,
      displayName: 'Carlos R. (perfil ficticio)',
      approximateAge: 68,
      description: `${demoNotice} Persona adulta localizada y acompañada por voluntariado.`,
      distinguishingFeatures: 'Usa bastón de madera (dato ficticio).',
      clothing: 'Camisa clara y sombrero (dato ficticio).',
      species: null,
      breed: null,
      color: null,
      occurredAt,
      publicationConsent: true,
    },
  },
  {
    id: publicationIds.missingPet,
    authorId: profiles.neighbor,
    kind: 'CASE' as const,
    title: '[PRUEBA] Buscamos a Luna, perrita criolla',
    summary: `${demoNotice} Se separó de su familia en una ubicación simulada.`,
    neighborhood: 'San Jorge',
    lastActivityAt: new Date('2026-08-14T08:50:00-05:00'),
    image: {
      label: 'Mascota desaparecida',
      accent: '#d27a31',
      sensitive: false,
    },
    detail: {
      subjectType: 'PET' as const,
      caseType: 'MISSING' as const,
      displayName: 'Luna (mascota ficticia)',
      approximateAge: 4,
      description: `${demoNotice} Perrita mediana, tranquila y con collar morado.`,
      distinguishingFeatures: 'Punta de la cola blanca (dato ficticio).',
      clothing: null,
      species: 'Perro',
      breed: 'Criolla',
      color: 'Café y blanco',
      occurredAt,
      publicationConsent: true,
    },
  },
  {
    id: publicationIds.foundPet,
    authorId: profiles.verifier,
    kind: 'CASE' as const,
    title: '[PRUEBA] Gato encontrado con pechera verde',
    summary: `${demoNotice} Está resguardado temporalmente en un hogar de paso simulado.`,
    neighborhood: 'La Grama',
    lastActivityAt: new Date('2026-08-14T08:25:00-05:00'),
    image: { label: 'Mascota encontrada', accent: '#7f5ba7', sensitive: false },
    detail: {
      subjectType: 'PET' as const,
      caseType: 'FOUND' as const,
      displayName: 'Gato sin identificar (ficticio)',
      approximateAge: 2,
      description: `${demoNotice} Gato joven, dócil y sin placa de identificación.`,
      distinguishingFeatures: 'Mancha blanca en el pecho (dato ficticio).',
      clothing: null,
      species: 'Gato',
      breed: 'Criollo',
      color: 'Gris y blanco',
      occurredAt,
      publicationConsent: true,
    },
  },
  {
    id: publicationIds.transport,
    authorId: profiles.volunteer,
    kind: 'AID' as const,
    title: '[PRUEBA] Transporte solidario para familias',
    summary: `${demoNotice} Vehículo simulado con cupo para cuatro personas y equipaje liviano.`,
    neighborhood: 'Barzal',
    lastActivityAt: new Date('2026-08-14T07:55:00-05:00'),
    image: {
      label: 'Transporte solidario',
      accent: '#326b65',
      sensitive: false,
    },
    detail: {
      direction: 'OFFER' as const,
      category: 'TRANSPORT' as const,
      availability: 'Ejemplo: todos los días, de 8:00 a. m. a 5:00 p. m.',
    },
  },
  {
    id: publicationIds.medical,
    authorId: profiles.neighbor,
    kind: 'AID' as const,
    title: '[PRUEBA] Se solicitan insumos de primeros auxilios',
    summary: `${demoNotice} Solicitud simulada de gasas, guantes y solución salina.`,
    neighborhood: 'Siete de Agosto',
    lastActivityAt: new Date('2026-08-14T07:30:00-05:00'),
    image: { label: 'Ayuda médica', accent: '#c74c3f', sensitive: false },
    detail: {
      direction: 'REQUEST' as const,
      category: 'MEDICAL' as const,
      availability: 'Ejemplo: recepción hasta las 6:00 p. m.',
    },
    moderationState: 'UNDER_REVIEW' as const,
  },
  {
    id: publicationIds.food,
    authorId: profiles.coordinator,
    kind: 'AID' as const,
    title: '[PRUEBA] Entrega de raciones preparadas',
    summary: `${demoNotice} Oferta simulada de almuerzos para personas y equipos de respuesta.`,
    neighborhood: 'El Emporio',
    lastActivityAt: new Date('2026-08-14T07:05:00-05:00'),
    image: {
      label: 'Alimentos preparados',
      accent: '#d27a31',
      sensitive: false,
    },
    detail: {
      direction: 'OFFER' as const,
      category: 'FOOD' as const,
      availability: 'Ejemplo: 120 raciones entre 12:00 m. y 2:00 p. m.',
    },
  },
  {
    id: publicationIds.shelter,
    authorId: profiles.verifier,
    kind: 'RESOURCE' as const,
    title: '[PRUEBA] Albergue comunitario temporal',
    summary: `${demoNotice} Lugar simulado con zona familiar, baños y punto de hidratación.`,
    neighborhood: 'La Alborada',
    lastActivityAt: new Date('2026-08-14T06:40:00-05:00'),
    image: { label: 'Albergue temporal', accent: '#326b65', sensitive: false },
    detail: {
      resourceType: 'SHELTER' as const,
      openingHours: 'Ejemplo: atención las 24 horas.',
      requirements: 'Registro básico del grupo familiar; información simulada.',
      sourceType: 'COMMUNITY' as const,
      sourceUrl: null,
      lastConfirmedAt: new Date('2026-08-14T06:30:00-05:00'),
    },
  },
  {
    id: publicationIds.collection,
    authorId: profiles.coordinator,
    kind: 'RESOURCE' as const,
    title: '[PRUEBA] Centro de acopio barrial',
    summary: `${demoNotice} Recibe agua sellada, alimentos no perecederos y elementos de aseo.`,
    neighborhood: 'Popular',
    lastActivityAt: new Date('2026-08-14T06:15:00-05:00'),
    image: { label: 'Centro de acopio', accent: '#7f5ba7', sensitive: false },
    detail: {
      resourceType: 'COLLECTION_CENTER' as const,
      openingHours: 'Ejemplo: 7:00 a. m. a 7:00 p. m.',
      requirements:
        'Donaciones cerradas, vigentes y rotuladas; información simulada.',
      sourceType: 'COMMUNITY' as const,
      sourceUrl: null,
      lastConfirmedAt: new Date('2026-08-14T06:00:00-05:00'),
    },
  },
  {
    id: publicationIds.kitchen,
    authorId: profiles.volunteer,
    kind: 'RESOURCE' as const,
    title: '[PRUEBA] Cocina comunitaria del sector',
    summary: `${demoNotice} Punto simulado de preparación y entrega de alimentos calientes.`,
    neighborhood: 'Doce de Octubre',
    lastActivityAt: new Date('2026-08-14T05:50:00-05:00'),
    image: { label: 'Cocina comunitaria', accent: '#d27a31', sensitive: false },
    detail: {
      resourceType: 'COMMUNITY_KITCHEN' as const,
      openingHours: 'Ejemplo: desayunos 7:00 a. m. y almuerzos 12:30 p. m.',
      requirements:
        'Llevar recipiente limpio si es posible; información simulada.',
      sourceType: 'COMMUNITY' as const,
      sourceUrl: null,
      lastConfirmedAt: new Date('2026-08-14T05:40:00-05:00'),
    },
  },
  {
    id: publicationIds.veterinary,
    authorId: profiles.neighbor,
    kind: 'RESOURCE' as const,
    title: '[PRUEBA] Punto veterinario para animales afectados',
    summary: `${demoNotice} Valoración básica simulada y orientación para hogares de paso.`,
    neighborhood: 'San Benito',
    lastActivityAt: new Date('2026-08-14T05:20:00-05:00'),
    image: {
      label: 'Atención veterinaria',
      accent: '#7f5ba7',
      sensitive: false,
    },
    detail: {
      resourceType: 'VETERINARY_POINT' as const,
      openingHours: 'Ejemplo: 9:00 a. m. a 4:00 p. m.',
      requirements: 'Animales con correa o guacal; información simulada.',
      sourceType: 'COMMUNITY' as const,
      sourceUrl: null,
      lastConfirmedAt: new Date('2026-08-14T05:10:00-05:00'),
    },
  },
] as const;

async function seedProfiles() {
  const demoProfiles = [
    [profiles.coordinator, 'Coordinación demo'],
    [profiles.volunteer, 'Voluntariado demo'],
    [profiles.neighbor, 'Comunidad demo'],
    [profiles.verifier, 'Verificación demo'],
  ] as const;
  await Promise.all(
    demoProfiles.map(([id, publicAlias]) =>
      prisma.profile.upsert({
        where: { id },
        create: { id, publicAlias },
        update: { publicAlias },
      }),
    ),
  );
}

async function seedPublication(publication: (typeof publications)[number]) {
  const image = publication.image;
  const data = {
    ...basePublication,
    ...demoLocations[publication.id],
    id: publication.id,
    authorId: publication.authorId,
    kind: publication.kind,
    title: publication.title,
    summary: publication.summary,
    neighborhood: publication.neighborhood,
    lastActivityAt: publication.lastActivityAt,
    moderationState:
      'moderationState' in publication
        ? publication.moderationState
        : basePublication.moderationState,
    searchText: [
      publication.title,
      publication.summary,
      publication.neighborhood,
      JSON.stringify(publication.detail),
    ]
      .filter((value): value is string => typeof value === 'string')
      .join(' ')
      .toLowerCase(),
    expiresAt: publication.kind === 'AID' ? aidExpiresAt : null,
  };

  await prisma.publication.upsert({
    where: { id: publication.id },
    create: data,
    update: data,
  });

  await prisma.publicationContact.upsert({
    where: { publicationId: publication.id },
    create: { publicationId: publication.id, ...contact },
    update: contact,
  });

  if (publication.kind === 'CASE') {
    await prisma.caseReport.upsert({
      where: { publicationId: publication.id },
      create: { publicationId: publication.id, ...publication.detail },
      update: publication.detail,
    });
  } else if (publication.kind === 'AID') {
    await prisma.aidPost.upsert({
      where: { publicationId: publication.id },
      create: { publicationId: publication.id, ...publication.detail },
      update: publication.detail,
    });
  } else {
    await prisma.resourcePlace.upsert({
      where: { publicationId: publication.id },
      create: { publicationId: publication.id, ...publication.detail },
      update: publication.detail,
    });
  }

  const storagePath = `seed/publications/${publication.id}/cover.png`;
  const sizeBytes = await uploadDemoImage(
    storagePath,
    image.label,
    image.accent,
  );
  await prisma.mediaAsset.upsert({
    where: { storagePath },
    create: {
      id: publication.id.replace('d200', 'd400'),
      publicationId: publication.id,
      storagePath,
      mimeType: 'image/png',
      sizeBytes,
      altText: `Ilustración de prueba: ${image.label.toLowerCase()}`,
      isSensitive: image.sensitive,
      position: 0,
    },
    update: {
      publicationId: publication.id,
      mimeType: 'image/png',
      sizeBytes,
      altText: `Ilustración de prueba: ${image.label.toLowerCase()}`,
      isSensitive: image.sensitive,
      position: 0,
    },
  });
}

async function seedAnnouncements(authorId: string) {
  const announcements = [
    {
      id: announcementIds[0],
      title: '[PRUEBA] Consulta los lugares de ayuda cercanos',
      body: `${demoNotice} Usa los filtros para explorar albergues, centros de acopio y puntos de atención.`,
      label: 'Lugares de ayuda',
      accent: '#326b65',
      position: 0,
      linkUrl: 'https://www.google.com/maps',
      linkLabel: 'Abrir mapa',
    },
    {
      id: announcementIds[1],
      title: '[PRUEBA] Mantén actualizada cada publicación',
      body: `${demoNotice} Las señales de la comunidad ayudan a priorizar información vigente.`,
      label: 'Información vigente',
      accent: '#d27a31',
      position: 1,
      linkUrl: null,
      linkLabel: null,
    },
    {
      id: announcementIds[2],
      title: '[PRUEBA] Protege los datos personales',
      body: `${demoNotice} Evita publicar documentos, diagnósticos o ubicaciones privadas sin autorización.`,
      label: 'Privacidad primero',
      accent: '#7f5ba7',
      position: 2,
      linkUrl: null,
      linkLabel: null,
    },
  ] as const;

  for (const announcement of announcements) {
    const storagePath = `seed/announcements/${announcement.id}/cover.png`;
    await uploadDemoImage(storagePath, announcement.label, announcement.accent);
    const data = {
      authorId,
      title: announcement.title,
      body: announcement.body,
      linkUrl: announcement.linkUrl,
      linkLabel: announcement.linkLabel,
      storagePath,
      imageAltText: `Ilustración de prueba: ${announcement.label.toLowerCase()}`,
      isSensitive: false,
      status: 'PUBLISHED' as const,
      position: announcement.position,
      startsAt: activeFrom,
      endsAt: activeUntil,
    };
    await prisma.announcement.upsert({
      where: { id: announcement.id },
      create: { id: announcement.id, ...data },
      update: data,
    });
  }
}

async function seedCommunityActivity() {
  await prisma.communitySignal.upsert({
    where: {
      publicationId_userId: {
        publicationId: publicationIds.shelter,
        userId: profiles.coordinator,
      },
    },
    create: {
      id: 'd5000000-0000-4000-8000-000000000001',
      publicationId: publicationIds.shelter,
      userId: profiles.coordinator,
      value: 'CURRENT',
    },
    update: { value: 'CURRENT' },
  });

  await prisma.communityNote.upsert({
    where: { id: 'd6000000-0000-4000-8000-000000000001' },
    create: {
      id: 'd6000000-0000-4000-8000-000000000001',
      publicationId: publicationIds.collection,
      authorId: profiles.verifier,
      body: 'Nota de prueba: información revisada durante el ejercicio de demostración.',
    },
    update: {
      body: 'Nota de prueba: información revisada durante el ejercicio de demostración.',
      deletedAt: null,
    },
  });

  const reports = [
    profiles.coordinator,
    profiles.volunteer,
    profiles.verifier,
  ] as const;
  for (const [index, reporterId] of reports.entries()) {
    await prisma.abuseReport.upsert({
      where: {
        publicationId_reporterId: {
          publicationId: publicationIds.medical,
          reporterId,
        },
      },
      create: {
        id: `d7000000-0000-4000-8000-00000000000${index + 1}`,
        publicationId: publicationIds.medical,
        reporterId,
        reason: index === 0 ? 'OTHER' : 'DUPLICATE',
        details:
          'Reporte generado únicamente para probar la cola de moderación.',
      },
      update: {
        resolvedAt: null,
        details:
          'Reporte generado únicamente para probar la cola de moderación.',
      },
    });
  }
}

async function main() {
  const admin = await prisma.profile.findFirst({
    where: { role: 'ADMIN' },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });
  if (!admin) {
    throw new Error(
      'Inicia sesión una vez con la cuenta administradora antes de ejecutar el seed.',
    );
  }

  await seedProfiles();
  for (const publication of publications) await seedPublication(publication);
  await seedAnnouncements(admin.id);
  await seedCommunityActivity();

  console.log(
    `Seed listo: ${publications.length} publicaciones, ${announcementIds.length} anuncios y actividad comunitaria de prueba.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
