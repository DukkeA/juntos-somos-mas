'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import {
  aidCategories,
  colombiaDepartments,
  createPublicationSchema,
  resourceTypes,
  type CreatePublicationInput,
} from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { labelFor } from '@/lib/labels';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FilterSelect } from '@/components/filter-select';
import { ImageAttachmentPicker, type ImageAttachment } from '@/components/image-attachment-picker';
import { DateTimePicker } from '@/components/date-time-picker';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Spinner } from '@/components/ui/spinner';
import { LocationMapPicker, type PublicationLocationPoint } from '@/components/location-map-picker';

type Kind = 'CASE' | 'AID' | 'RESOURCE';
const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();

export function PublicationForm() {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>('CASE');
  const [subjectType, setSubjectType] = useState('PERSON');
  const [caseType, setCaseType] = useState('MISSING');
  const [aidDirection, setAidDirection] = useState('OFFER');
  const [aidCategory, setAidCategory] = useState('WATER');
  const [resourceType, setResourceType] = useState('COLLECTION_CENTER');
  const [departmentCode, setDepartmentCode] = useState('11');
  const [occurredAt, setOccurredAt] = useState<Date>();
  const [expiresAt, setExpiresAt] = useState<Date>();
  const [whatsapp, setWhatsapp] = useState(true);
  const [consent, setConsent] = useState(false);
  const [publicationConsent, setPublicationConsent] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [locationPoint, setLocationPoint] = useState<PublicationLocationPoint | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const maxImages = kind === 'CASE' ? 3 : 1;
  const mutation = useMutation({
    mutationFn: async (payload: CreatePublicationInput) => {
      const publication = await apiFetch<{ id: string }>('/publications', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      for (const image of images) {
        try {
          const body = new FormData();
          body.append('file', image.file);
          body.append('altText', image.altText);
          body.append('isSensitive', String(image.isSensitive));
          await apiFetch(`/publications/${publication.id}/media`, { method: 'POST', body });
        } catch (error) {
          return {
            id: publication.id,
            imageError: error instanceof Error ? error.message : 'No pudimos subir una imagen.',
          };
        }
      }
      return { id: publication.id, imageError: null };
    },
    onSuccess: (data) => {
      if (data.imageError) {
        setCreatedId(data.id);
        setErrors([
          `La publicación quedó creada, pero una imagen no se pudo subir: ${data.imageError}`,
        ]);
        return;
      }
      router.push(`/publicaciones/${data.id}`);
    },
    onError: (error: Error) => {
      setErrors([error.message]);
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
    },
  });
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors([]);
    const form = new FormData(event.currentTarget);
    const department = colombiaDepartments.find((item) => item.code === departmentCode)!;
    const municipalityName = text(form, 'municipalityName');
    const location = {
      departmentCode,
      departmentName: department.name,
      municipalityCode: `${departmentCode}-${municipalityName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 50)}`,
      municipalityName,
      neighborhood: text(form, 'neighborhood'),
      address: text(form, 'address'),
      directions: text(form, 'directions'),
      googleMapsUrl: text(form, 'googleMapsUrl'),
      visibility:
        kind === 'RESOURCE' ||
        (kind === 'CASE' && caseType === 'MISSING') ||
        (kind === 'AID' && locationPoint?.precision !== 'EXACT')
          ? 'PUBLIC'
          : 'AUTHENTICATED',
      ...(locationPoint ?? {}),
    } as const;
    const base = {
      kind,
      title: text(form, 'title'),
      summary: text(form, 'summary'),
      location,
      contactName: text(form, 'contactName'),
      contactPhone: text(form, 'contactPhone'),
      contactAllowsWhatsapp: whatsapp,
      contactConsent: consent,
    };
    const payload =
      kind === 'CASE'
        ? {
            ...base,
            kind,
            case: {
              subjectType,
              caseType,
              displayName: text(form, 'displayName'),
              approximateAge: text(form, 'approximateAge')
                ? Number(text(form, 'approximateAge'))
                : undefined,
              description: text(form, 'description'),
              distinguishingFeatures: text(form, 'distinguishingFeatures'),
              clothing: text(form, 'clothing'),
              species: text(form, 'species'),
              breed: text(form, 'breed'),
              color: text(form, 'color'),
              occurredAt: occurredAt?.toISOString() ?? '',
              publicationConsent,
            },
          }
        : kind === 'AID'
          ? {
              ...base,
              kind,
              aid: {
                direction: aidDirection,
                category: aidCategory,
                availability: text(form, 'availability'),
                expiresAt: expiresAt?.toISOString() ?? '',
              },
            }
          : {
              ...base,
              kind,
              resource: {
                resourceType,
                openingHours: text(form, 'openingHours'),
                requirements: text(form, 'requirements'),
                sourceType: 'COMMUNITY' as const,
                sourceUrl: text(form, 'sourceUrl'),
              },
            };
    const parsed = createPublicationSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors([...new Set(parsed.error.issues.map((issue) => issue.message))].slice(0, 6));
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }
    mutation.mutate(parsed.data);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      <FieldSet>
        <FieldLegend>1. ¿Qué quieres publicar?</FieldLegend>
        <ToggleGroup
          value={[kind]}
          onValueChange={(values) => values[0] && setKind(values[0] as Kind)}
          variant="outline"
          spacing={3}
          aria-label="Tipo de publicación"
          className="grid w-full grid-cols-1 sm:grid-cols-3"
        >
          {(
            [
              ['CASE', 'Persona o mascota'],
              ['AID', 'Ayuda'],
              ['RESOURCE', 'Lugar de apoyo'],
            ] as const
          ).map(([value, label]) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="h-11 w-full data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>2. Información principal</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="title">Título</FieldLabel>
            <Input
              id="title"
              name="title"
              required
              minLength={5}
              maxLength={120}
              placeholder={
                kind === 'CASE'
                  ? 'Ej. Buscamos a María Fernanda'
                  : kind === 'AID'
                    ? 'Ej. Ofrezco transporte hacia Pereira'
                    : 'Ej. Centro de acopio abierto'
              }
            />
            <FieldDescription>Describe lo esencial sin escribir datos sensibles.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="summary">Resumen para los resultados</FieldLabel>
            <Textarea
              id="summary"
              name="summary"
              required
              minLength={10}
              maxLength={1000}
              rows={5}
              placeholder="Incluye información clara que ayude a tomar acción."
            />
            <FieldDescription>
              Este texto aparece en las tarjetas y ayuda a decidir si abrir la publicación.
            </FieldDescription>
          </Field>
          {kind === 'CASE' && (
            <CaseFields
              subjectType={subjectType}
              setSubjectType={setSubjectType}
              caseType={caseType}
              setCaseType={setCaseType}
              occurredAt={occurredAt}
              setOccurredAt={setOccurredAt}
              consent={publicationConsent}
              setConsent={setPublicationConsent}
            />
          )}
          {kind === 'AID' && (
            <AidFields
              direction={aidDirection}
              setDirection={setAidDirection}
              category={aidCategory}
              setCategory={setAidCategory}
              expiresAt={expiresAt}
              setExpiresAt={setExpiresAt}
            />
          )}
          {kind === 'RESOURCE' && (
            <ResourceFields resourceType={resourceType} setResourceType={setResourceType} />
          )}
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>3. Imágenes</FieldLegend>
        <FieldDescription>
          Una imagen ayuda a reconocer personas, mascotas y lugares. Marca como sensible cualquier
          contenido que deba aparecer difuminado.
        </FieldDescription>
        <ImageAttachmentPicker value={images} onChange={setImages} maxFiles={maxImages} />
      </FieldSet>
      <FieldSet>
        <FieldLegend>4. Ubicación</FieldLegend>
        <FieldDescription>
          La ubicación exacta de una persona o mascota encontrada y de una ayuda se protege hasta
          que alguien inicia sesión.
        </FieldDescription>
        <FieldGroup className="mb-6 grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="department">Departamento</FieldLabel>
            <FilterSelect
              id="department"
              value={departmentCode}
              onChange={setDepartmentCode}
              label="Selecciona"
              options={colombiaDepartments.map((item) => ({ value: item.code, label: item.name }))}
            />
          </Field>
          <TextField name="municipalityName" label="Municipio o ciudad" required />
          <TextField name="neighborhood" label="Barrio o sector" />
          <TextField name="address" label="Dirección" />
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="directions">Indicaciones de llegada</FieldLabel>
            <Textarea id="directions" name="directions" rows={3} maxLength={400} />
          </Field>
        </FieldGroup>
        <LocationMapPicker
          value={locationPoint}
          onChange={setLocationPoint}
          privacyMessage={
            kind === 'CASE' && caseType === 'FOUND'
              ? 'El punto de una persona o mascota encontrada solo se muestra a usuarios identificados.'
              : kind === 'RESOURCE'
                ? 'En lugares de apoyo, un punto exacto facilita la llegada y puede aparecer en el mapa público.'
                : locationPoint?.precision === 'EXACT'
                  ? 'Los puntos exactos no aparecen en el mapa público general.'
                  : 'Usa una ubicación aproximada cuando publicar el punto exacto pueda poner a alguien en riesgo.'
          }
        />
      </FieldSet>
      <FieldSet>
        <FieldLegend>5. Contacto</FieldLegend>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <TextField name="contactName" label="Nombre de contacto" required />
          <TextField name="contactPhone" label="Teléfono" required type="tel" />
          <Field orientation="horizontal" className="sm:col-span-2">
            <Checkbox
              id="contact-whatsapp"
              checked={whatsapp}
              onCheckedChange={(checked) => setWhatsapp(checked === true)}
            />
            <FieldLabel htmlFor="contact-whatsapp">Este número recibe WhatsApp</FieldLabel>
          </Field>
          <Field orientation="horizontal" className="sm:col-span-2">
            <Checkbox
              id="contact-consent"
              checked={consent}
              onCheckedChange={(checked) => setConsent(checked === true)}
            />
            <FieldLabel htmlFor="contact-consent">
              Autorizo mostrar este contacto solo a usuarios que hayan iniciado sesión.
            </FieldLabel>
          </Field>
        </FieldGroup>
      </FieldSet>
      <Alert>
        <AlertTriangle className="text-amber-700" />
        <AlertTitle>Antes de publicar</AlertTitle>
        <AlertDescription>
          No incluyas números de documento, historias clínicas, información bancaria ni imágenes que
          pongan a alguien en riesgo.
        </AlertDescription>
      </Alert>
      {errors.length > 0 && (
        <FieldError ref={errorSummaryRef} tabIndex={-1} role="alert">
          <p className="mb-2 font-semibold">Revisa la información antes de continuar:</p>
          <ul className="list-disc pl-5">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </FieldError>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" size="lg" disabled={mutation.isPending || Boolean(createdId)}>
          {mutation.isPending && <Spinner data-icon="inline-start" />}
          Publicar información
        </Button>
        <Button variant="ghost" render={<Link href="/buscar" />}>
          Cancelar
        </Button>
        {createdId && (
          <Button variant="outline" render={<Link href={`/publicaciones/${createdId}`} />}>
            Ver publicación creada
          </Button>
        )}
      </div>
    </form>
  );
}

function TextField({
  name,
  label,
  required,
  type = 'text',
}: {
  name: string;
  label: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} name={name} required={required} type={type} />
    </Field>
  );
}
function CaseFields({
  subjectType,
  setSubjectType,
  caseType,
  setCaseType,
  occurredAt,
  setOccurredAt,
  consent,
  setConsent,
}: {
  subjectType: string;
  setSubjectType: (v: string) => void;
  caseType: string;
  setCaseType: (v: string) => void;
  occurredAt?: Date;
  setOccurredAt: (value: Date | undefined) => void;
  consent: boolean;
  setConsent: (v: boolean) => void;
}) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel>Se trata de</FieldLabel>
          <ToggleGroup
            value={[subjectType]}
            onValueChange={(values) => values[0] && setSubjectType(values[0])}
            variant="outline"
            spacing={2}
            aria-label="Tipo de sujeto"
            className="grid w-full grid-cols-2"
          >
            <ToggleGroupItem value="PERSON" className="h-11 w-full">
              Una persona
            </ToggleGroupItem>
            <ToggleGroupItem value="PET" className="h-11 w-full">
              Una mascota
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>
        <Field>
          <FieldLabel>Situación</FieldLabel>
          <ToggleGroup
            value={[caseType]}
            onValueChange={(values) => values[0] && setCaseType(values[0])}
            variant="outline"
            spacing={2}
            aria-label="Situación del caso"
            className="grid w-full grid-cols-2"
          >
            <ToggleGroupItem value="MISSING" className="h-11 w-full">
              Desaparecida
            </ToggleGroupItem>
            <ToggleGroupItem value="FOUND" className="h-11 w-full">
              Encontrada
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>
        <TextField
          name="displayName"
          label={subjectType === 'PERSON' ? 'Nombre' : 'Nombre de la mascota'}
          required
        />
        <TextField name="approximateAge" label="Edad aproximada" type="number" />
      </div>
      <Field>
        <FieldLabel htmlFor="description">Descripción detallada</FieldLabel>
        <Textarea id="description" name="description" required minLength={10} rows={4} />
        <FieldDescription>
          Agrega rasgos, contexto y detalles que ayuden a reconocer a la persona o mascota.
        </FieldDescription>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="distinguishingFeatures" label="Señas particulares" />
        {subjectType === 'PERSON' ? (
          <TextField name="clothing" label="Vestimenta" />
        ) : (
          <>
            <TextField name="species" label="Especie" required />
            <TextField name="breed" label="Raza" />
            <TextField name="color" label="Color" />
          </>
        )}
      </div>
      <Field>
        <FieldLabel htmlFor="occurred-at">
          {caseType === 'MISSING' ? 'Fecha y hora de desaparición' : 'Fecha y hora del hallazgo'}
        </FieldLabel>
        <DateTimePicker id="occurred-at" value={occurredAt} onChange={setOccurredAt} required />
      </Field>
      <Field orientation="horizontal">
        <Checkbox
          id="publication-consent"
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
        />
        <FieldLabel htmlFor="publication-consent">
          Confirmo que tengo autorización o una razón legítima para publicar esta información.
        </FieldLabel>
      </Field>
    </>
  );
}
function AidFields({
  direction,
  setDirection,
  category,
  setCategory,
  expiresAt,
  setExpiresAt,
}: {
  direction: string;
  setDirection: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  expiresAt?: Date;
  setExpiresAt: (value: Date | undefined) => void;
}) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel>Acción</FieldLabel>
          <ToggleGroup
            value={[direction]}
            onValueChange={(values) => values[0] && setDirection(values[0])}
            variant="outline"
            spacing={2}
            aria-label="Dirección de la ayuda"
            className="grid w-full grid-cols-2"
          >
            <ToggleGroupItem value="OFFER" className="h-11 w-full">
              Ofrezco
            </ToggleGroupItem>
            <ToggleGroupItem value="REQUEST" className="h-11 w-full">
              Solicito
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>
        <Field>
          <FieldLabel htmlFor="aid-category">Categoría</FieldLabel>
          <FilterSelect
            id="aid-category"
            value={category}
            onChange={setCategory}
            label="Selecciona"
            options={aidCategories.map((value) => ({ value, label: labelFor(value) }))}
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="availability">Disponibilidad y condiciones</FieldLabel>
        <Textarea id="availability" name="availability" required minLength={3} rows={4} />
      </Field>
      <Field>
        <FieldLabel htmlFor="expires-at">Disponible hasta</FieldLabel>
        <DateTimePicker id="expires-at" value={expiresAt} onChange={setExpiresAt} required />
      </Field>
    </>
  );
}
function ResourceFields({
  resourceType,
  setResourceType,
}: {
  resourceType: string;
  setResourceType: (v: string) => void;
}) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="resource-type">Tipo de lugar</FieldLabel>
        <FilterSelect
          id="resource-type"
          value={resourceType}
          onChange={setResourceType}
          label="Selecciona"
          options={resourceTypes.map((value) => ({ value, label: labelFor(value) }))}
        />
      </Field>
      <TextField name="openingHours" label="Horario de atención" required />
      <TextField name="requirements" label="Requisitos o condiciones" />
      <TextField name="sourceUrl" label="Fuente oficial (opcional)" type="url" />
    </>
  );
}
