import { z } from "zod";

export const publicationKinds = ["CASE", "AID", "RESOURCE"] as const;
export const publicationLifecycle = ["ACTIVE", "RESOLVED", "ARCHIVED"] as const;
export const moderationStates = ["VISIBLE", "UNDER_REVIEW", "HIDDEN"] as const;
export const subjectTypes = ["PERSON", "PET"] as const;
export const caseTypes = ["MISSING", "FOUND"] as const;
export const aidDirections = ["OFFER", "REQUEST"] as const;
export const aidCategories = [
  "WATER",
  "FOOD",
  "TRANSPORT",
  "SHELTER",
  "MEDICAL",
  "SUPPLIES",
  "VOLUNTEERING",
  "ANIMAL_RESCUE",
  "OTHER",
] as const;
export const resourceTypes = [
  "COLLECTION_CENTER",
  "SHELTER",
  "COMMUNITY_KITCHEN",
  "MEDICAL_POINT",
  "VETERINARY_POINT",
  "SUPPLY_DISTRIBUTION",
  "OTHER",
] as const;
export const locationVisibilities = ["PUBLIC", "AUTHENTICATED"] as const;
export const locationSources = [
  "GOOGLE_LINK",
  "MANUAL_PIN",
  "MUNICIPALITY_CENTROID",
] as const;
export const locationPrecisions = [
  "EXACT",
  "APPROXIMATE",
  "MUNICIPALITY",
] as const;
export const communitySignals = ["CURRENT", "OUTDATED"] as const;
export const reportReasons = [
  "SPAM",
  "FRAUD",
  "PRIVACY",
  "HARASSMENT",
  "DUPLICATE",
  "OTHER",
] as const;
export const announcementStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const publicationKindSchema = z.enum(publicationKinds);
export const publicationLifecycleSchema = z.enum(publicationLifecycle);
export const moderationStateSchema = z.enum(moderationStates);
export const subjectTypeSchema = z.enum(subjectTypes);
export const caseTypeSchema = z.enum(caseTypes);
export const aidDirectionSchema = z.enum(aidDirections);
export const aidCategorySchema = z.enum(aidCategories);
export const resourceTypeSchema = z.enum(resourceTypes);
export const locationVisibilitySchema = z.enum(locationVisibilities);
export const locationSourceSchema = z.enum(locationSources);
export const locationPrecisionSchema = z.enum(locationPrecisions);
export const communitySignalSchema = z.enum(communitySignals);
export const reportReasonSchema = z.enum(reportReasons);
export const announcementStatusSchema = z.enum(announcementStatuses);

const optionalShortText = z
  .string()
  .trim()
  .max(160)
  .optional()
  .or(z.literal(""));
const optionalLongText = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .or(z.literal(""));

export const requiredGoogleMapsUrlSchema = z
  .url("Ingresa un enlace válido")
  .refine((value) => {
    const host = new URL(value).hostname.toLowerCase();
    return (
      host === "maps.google.com" ||
      host === "maps.app.goo.gl" ||
      host === "goo.gl" ||
      host === "www.google.com" ||
      host.endsWith(".google.com")
    );
  }, "El enlace debe ser de Google Maps");

export const googleMapsUrlSchema = requiredGoogleMapsUrlSchema
  .optional()
  .or(z.literal(""));

export const resolveGoogleMapsLinkSchema = z.object({
  url: requiredGoogleMapsUrlSchema,
});

const locationInputFields = {
  departmentCode: z.string().trim().min(1, "Selecciona un departamento").max(4),
  departmentName: z.string().trim().min(2).max(80),
  municipalityCode: z.string().trim().min(1, "Selecciona un municipio").max(8),
  municipalityName: z.string().trim().min(2).max(100),
  neighborhood: optionalShortText,
  address: optionalShortText,
  directions: z.string().trim().max(400).optional().or(z.literal("")),
  googleMapsUrl: googleMapsUrlSchema,
  visibility: locationVisibilitySchema.default("PUBLIC"),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  source: locationSourceSchema.optional(),
  precision: locationPrecisionSchema.optional(),
};

function validateCoordinatePair(
  location: {
    latitude?: number | null;
    longitude?: number | null;
    source?: (typeof locationSources)[number] | null;
    precision?: (typeof locationPrecisions)[number] | null;
  },
  context: z.RefinementCtx,
) {
  const values = [
    location.latitude,
    location.longitude,
    location.source,
    location.precision,
  ];
  const supplied = values.filter((value) => value !== undefined).length;
  const allNull = values.every((value) => value === null);
  const hasNull = values.some((value) => value === null);
  const validCompletePair = supplied === values.length && (allNull || !hasNull);
  if (supplied !== 0 && !validCompletePair) {
    context.addIssue({
      code: "custom",
      message: "Confirma el punto, su origen y su precisión",
      path: ["latitude"],
    });
  }
}

const locationInputObject = z.object(locationInputFields);

export const locationInputSchema = locationInputObject.superRefine(
  validateCoordinatePair,
);

const partialLocationInputSchema = locationInputObject
  .partial()
  .extend({
    latitude: locationInputFields.latitude.nullable(),
    longitude: locationInputFields.longitude.nullable(),
    source: locationInputFields.source.nullable(),
    precision: locationInputFields.precision.nullable(),
  })
  .superRefine(validateCoordinatePair);

const basePublicationInputSchema = z.object({
  title: z.string().trim().min(5, "Escribe un título más descriptivo").max(120),
  summary: z
    .string()
    .trim()
    .min(10, "Agrega un poco más de contexto")
    .max(1000),
  location: locationInputSchema,
  contactName: z.string().trim().min(2).max(100),
  contactPhone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s()-]{6,19}$/, "Ingresa un teléfono válido"),
  contactAllowsWhatsapp: z.boolean().default(true),
  contactConsent: z.literal(true, {
    error: "Debes autorizar el uso de los datos de contacto",
  }),
});

export const createCasePublicationSchema = basePublicationInputSchema.extend({
  kind: z.literal("CASE"),
  case: z.object({
    subjectType: subjectTypeSchema,
    caseType: caseTypeSchema,
    displayName: z.string().trim().min(2).max(120),
    approximateAge: z.number().int().min(0).max(120).optional(),
    description: z.string().trim().min(10).max(1500),
    distinguishingFeatures: optionalLongText,
    clothing: optionalLongText,
    species: optionalShortText,
    breed: optionalShortText,
    color: optionalShortText,
    occurredAt: z.iso.datetime(),
    publicationConsent: z.literal(true, {
      error: "Confirma que puedes publicar esta información",
    }),
  }),
});

export const createAidPublicationSchema = basePublicationInputSchema.extend({
  kind: z.literal("AID"),
  aid: z.object({
    direction: aidDirectionSchema,
    category: aidCategorySchema,
    availability: z.string().trim().min(3).max(500),
    expiresAt: z.iso.datetime(),
  }),
});

export const createResourcePublicationSchema =
  basePublicationInputSchema.extend({
    kind: z.literal("RESOURCE"),
    resource: z.object({
      resourceType: resourceTypeSchema,
      openingHours: z.string().trim().min(3).max(500),
      requirements: optionalLongText,
      sourceType: z.enum(["COMMUNITY", "OFFICIAL"]).default("COMMUNITY"),
      sourceUrl: z.url().optional().or(z.literal("")),
    }),
  });

export const createPublicationSchema = z.discriminatedUnion("kind", [
  createCasePublicationSchema,
  createAidPublicationSchema,
  createResourcePublicationSchema,
]);

export const updatePublicationSchema = z.object({
  title: z.string().trim().min(5).max(120).optional(),
  summary: z.string().trim().min(10).max(1000).optional(),
  location: partialLocationInputSchema.optional(),
  contactName: z.string().trim().min(2).max(100).optional(),
  contactPhone: z.string().trim().max(24).optional(),
  contactAllowsWhatsapp: z.boolean().optional(),
});

export const publicationFiltersSchema = z.object({
  q: z.string().trim().max(120).optional(),
  kind: publicationKindSchema.optional(),
  subjectType: subjectTypeSchema.optional(),
  caseType: caseTypeSchema.optional(),
  aidDirection: aidDirectionSchema.optional(),
  aidCategory: aidCategorySchema.optional(),
  resourceType: resourceTypeSchema.optional(),
  departmentCode: z.string().max(4).optional(),
  municipalityCode: z.string().max(8).optional(),
  lifecycle: publicationLifecycleSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const mapPublicationFiltersSchema = z
  .object({
    minLatitude: z.coerce.number().min(-90).max(90),
    minLongitude: z.coerce.number().min(-180).max(180),
    maxLatitude: z.coerce.number().min(-90).max(90),
    maxLongitude: z.coerce.number().min(-180).max(180),
    kind: publicationKindSchema.optional(),
    subjectType: subjectTypeSchema.optional(),
    caseType: caseTypeSchema.optional(),
    aidDirection: aidDirectionSchema.optional(),
    aidCategory: aidCategorySchema.optional(),
    resourceType: resourceTypeSchema.optional(),
    departmentCode: z.string().max(4).optional(),
    municipalityCode: z.string().max(8).optional(),
  })
  .superRefine((bounds, context) => {
    if (bounds.minLatitude >= bounds.maxLatitude) {
      context.addIssue({
        code: "custom",
        message: "El límite norte debe ser mayor al límite sur",
        path: ["maxLatitude"],
      });
    }
    if (bounds.minLongitude >= bounds.maxLongitude) {
      context.addIssue({
        code: "custom",
        message: "El límite oriental debe ser mayor al límite occidental",
        path: ["maxLongitude"],
      });
    }
  });

export const communityNoteInputSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2)
    .max(500)
    .refine(
      (value) =>
        !/https?:\/\/|www\.|\S+@\S+|(?:\+?57\s?)?\d[\d\s()-]{6,}/i.test(value),
      "No publiques enlaces, correos o teléfonos en las notas",
    ),
});

export const communitySignalInputSchema = z.object({
  value: communitySignalSchema,
});

export const abuseReportInputSchema = z.object({
  reason: reportReasonSchema,
  details: z.string().trim().max(500).optional().or(z.literal("")),
});

const announcementInputFields = {
  title: z.string().trim().min(5, "Escribe un título más descriptivo").max(120),
  body: z.string().trim().min(10, "Agrega un poco más de contexto").max(500),
  linkUrl: z
    .url("Ingresa un enlace válido")
    .max(500)
    .optional()
    .or(z.literal("")),
  linkLabel: z.string().trim().max(60).optional().or(z.literal("")),
  status: announcementStatusSchema.default("DRAFT"),
  position: z.number().int().min(0).max(100).default(0),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime().optional().or(z.literal("")),
};

export const createAnnouncementSchema = z
  .object(announcementInputFields)
  .refine(
    ({ startsAt, endsAt }) => !endsAt || new Date(endsAt) > new Date(startsAt),
    {
      message: "La fecha final debe ser posterior a la inicial",
      path: ["endsAt"],
    },
  );

export const updateAnnouncementSchema = z.object({
  title: announcementInputFields.title.optional(),
  body: announcementInputFields.body.optional(),
  linkUrl: announcementInputFields.linkUrl,
  linkLabel: announcementInputFields.linkLabel,
  status: announcementStatusSchema.optional(),
  position: announcementInputFields.position.optional(),
  startsAt: announcementInputFields.startsAt.optional(),
  endsAt: announcementInputFields.endsAt,
});

export type CreatePublicationInput = z.infer<typeof createPublicationSchema>;
export type UpdatePublicationInput = z.infer<typeof updatePublicationSchema>;
export type PublicationFilters = z.infer<typeof publicationFiltersSchema>;
export type MapPublicationFilters = z.infer<typeof mapPublicationFiltersSchema>;
export type ResolveGoogleMapsLinkInput = z.infer<
  typeof resolveGoogleMapsLinkSchema
>;
export type LocationInput = z.infer<typeof locationInputSchema>;
export type CommunitySignalInput = z.infer<typeof communitySignalInputSchema>;
export type CommunityNoteInput = z.infer<typeof communityNoteInputSchema>;
export type AbuseReportInput = z.infer<typeof abuseReportInputSchema>;
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;

export interface ApiError {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  requestId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PublicationSummary {
  id: string;
  kind: (typeof publicationKinds)[number];
  lifecycle: (typeof publicationLifecycle)[number];
  moderationState: (typeof moderationStates)[number];
  title: string;
  summary: string;
  departmentCode: string;
  departmentName: string;
  municipalityCode: string;
  municipalityName: string;
  neighborhood?: string | null;
  address?: string | null;
  directions?: string | null;
  googleMapsUrl?: string | null;
  locationVisibility: (typeof locationVisibilities)[number];
  latitude?: number | null;
  longitude?: number | null;
  locationSource?: (typeof locationSources)[number] | null;
  locationPrecision?: (typeof locationPrecisions)[number] | null;
  updatedAt: string;
  lastActivityAt: string;
  possibleOutdated: boolean;
  signalCounts: { current: number; outdated: number };
  coverImage?: {
    url: string;
    altText: string;
    isSensitive: boolean;
  } | null;
  case?: {
    subjectType: (typeof subjectTypes)[number];
    caseType: (typeof caseTypes)[number];
    displayName: string;
    approximateAge?: number | null;
    description: string;
    distinguishingFeatures?: string | null;
    clothing?: string | null;
    species?: string | null;
    breed?: string | null;
    color?: string | null;
    occurredAt: string;
  } | null;
  aid?: {
    direction: (typeof aidDirections)[number];
    category: (typeof aidCategories)[number];
    availability: string;
    expiresAt: string;
  } | null;
  resource?: {
    resourceType: (typeof resourceTypes)[number];
    openingHours: string;
    requirements?: string | null;
    sourceType: "COMMUNITY" | "OFFICIAL";
    sourceUrl?: string | null;
    lastConfirmedAt: string;
  } | null;
}

export interface PublicationDetail extends PublicationSummary {
  authorAlias: string;
  createdAt: string;
  hasProtectedContact: boolean;
  media: Array<{
    id: string;
    url: string;
    altText: string;
    isSensitive: boolean;
    position: number;
  }>;
}

export interface MapPublication {
  id: string;
  kind: (typeof publicationKinds)[number];
  title: string;
  municipalityName: string;
  departmentName: string;
  latitude: number;
  longitude: number;
  locationPrecision: (typeof locationPrecisions)[number];
  updatedAt: string;
  possibleOutdated: boolean;
  signalCounts: { current: number; outdated: number };
  coverImage?: {
    url: string;
    altText: string;
    isSensitive: boolean;
  } | null;
  case?: {
    subjectType: (typeof subjectTypes)[number];
    caseType: (typeof caseTypes)[number];
  } | null;
  aid?: {
    direction: (typeof aidDirections)[number];
    category: (typeof aidCategories)[number];
  } | null;
  resource?: {
    resourceType: (typeof resourceTypes)[number];
  } | null;
}

export interface AnnouncementSummary {
  id: string;
  title: string;
  body: string;
  linkUrl?: string | null;
  linkLabel?: string | null;
  image?: {
    url: string;
    altText: string;
    isSensitive: boolean;
  } | null;
  status: (typeof announcementStatuses)[number];
  position: number;
  startsAt: string;
  endsAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const colombiaDepartments = [
  { code: "05", name: "Antioquia" },
  { code: "08", name: "Atlántico" },
  { code: "11", name: "Bogotá, D.C." },
  { code: "13", name: "Bolívar" },
  { code: "15", name: "Boyacá" },
  { code: "17", name: "Caldas" },
  { code: "18", name: "Caquetá" },
  { code: "19", name: "Cauca" },
  { code: "20", name: "Cesar" },
  { code: "23", name: "Córdoba" },
  { code: "25", name: "Cundinamarca" },
  { code: "27", name: "Chocó" },
  { code: "41", name: "Huila" },
  { code: "44", name: "La Guajira" },
  { code: "47", name: "Magdalena" },
  { code: "50", name: "Meta" },
  { code: "52", name: "Nariño" },
  { code: "54", name: "Norte de Santander" },
  { code: "63", name: "Quindío" },
  { code: "66", name: "Risaralda" },
  { code: "68", name: "Santander" },
  { code: "70", name: "Sucre" },
  { code: "73", name: "Tolima" },
  { code: "76", name: "Valle del Cauca" },
  { code: "81", name: "Arauca" },
  { code: "85", name: "Casanare" },
  { code: "86", name: "Putumayo" },
  {
    code: "88",
    name: "Archipiélago de San Andrés, Providencia y Santa Catalina",
  },
  { code: "91", name: "Amazonas" },
  { code: "94", name: "Guainía" },
  { code: "95", name: "Guaviare" },
  { code: "97", name: "Vaupés" },
  { code: "99", name: "Vichada" },
] as const;

export function buildGoogleMapsSearchUrl(location: LocationInput): string {
  if (location.googleMapsUrl) return location.googleMapsUrl;
  const query = [
    location.address,
    location.neighborhood,
    location.municipalityName,
    location.departmentName,
    "Colombia",
  ]
    .filter(Boolean)
    .join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
