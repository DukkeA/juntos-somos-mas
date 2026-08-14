'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { ImageIcon, Paperclip, X } from 'lucide-react';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export type ImageAttachment = {
  id: string;
  file: File;
  previewUrl: string;
  altText: string;
  isSensitive: boolean;
};

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxBytes = 5 * 1024 * 1024;

export function ImageAttachmentPicker({
  value,
  onChange,
  maxFiles,
}: {
  value: ImageAttachment[];
  onChange: (value: ImageAttachment[]) => void;
  maxFiles: number;
}) {
  const inputId = useId();
  const previewUrls = useRef(new Set<string>());
  const [error, setError] = useState('');

  useEffect(
    () => () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  useEffect(() => {
    if (value.length <= maxFiles) return;
    const removed = value.slice(maxFiles);
    removed.forEach((item) => {
      URL.revokeObjectURL(item.previewUrl);
      previewUrls.current.delete(item.previewUrl);
    });
    onChange(value.slice(0, maxFiles));
  }, [maxFiles, onChange, value]);

  useEffect(() => {
    const active = new Set(value.map((item) => item.previewUrl));
    previewUrls.current.forEach((url) => {
      if (active.has(url)) return;
      URL.revokeObjectURL(url);
      previewUrls.current.delete(url);
    });
  }, [value]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    setError('');
    const slots = maxFiles - value.length;
    const selected = Array.from(files).slice(0, slots);
    const invalid = selected.find(
      (file) => !allowedTypes.includes(file.type) || file.size > maxBytes,
    );
    if (invalid) {
      setError('Cada imagen debe ser JPEG, PNG o WebP y pesar máximo 5 MB.');
      return;
    }
    const attachments = selected.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return {
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        previewUrl,
        altText: '',
        isSensitive: false,
      };
    });
    onChange([...value, ...attachments]);
    if (files.length > slots) setError(`Puedes adjuntar máximo ${maxFiles} imagen(es).`);
  };

  const update = (id: string, patch: Partial<ImageAttachment>) =>
    onChange(value.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const remove = (id: string) => {
    const item = value.find((attachment) => attachment.id === id);
    if (item) {
      URL.revokeObjectURL(item.previewUrl);
      previewUrls.current.delete(item.previewUrl);
    }
    onChange(value.filter((attachment) => attachment.id !== id));
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        id={inputId}
        type="file"
        accept={allowedTypes.join(',')}
        multiple={maxFiles > 1}
        className="sr-only"
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="outline"
        disabled={value.length >= maxFiles}
        render={<label htmlFor={inputId} />}
      >
        <Paperclip data-icon="inline-start" /> Adjuntar {maxFiles > 1 ? 'imágenes' : 'imagen'}
      </Button>
      <p className="text-xs text-muted-foreground">
        JPEG, PNG o WebP. Máximo 5 MB por imagen y {maxFiles} en esta publicación.
      </p>
      {error && <FieldError>{error}</FieldError>}
      {value.length > 0 && (
        <AttachmentGroup className="flex-col overflow-visible">
          {value.map((item, index) => {
            const sensitiveId = `${inputId}-${item.id}-sensitive`;
            return (
              <Attachment key={item.id} className="w-full flex-nowrap" state="idle">
                <AttachmentMedia variant="image" className="size-16">
                  <Image src={item.previewUrl} alt="" fill unoptimized className="object-cover" />
                </AttachmentMedia>
                <AttachmentContent className="flex flex-col gap-2 py-2">
                  <div>
                    <AttachmentTitle>{item.file.name}</AttachmentTitle>
                    <AttachmentDescription>
                      Imagen {index + 1} · {(item.file.size / 1024 / 1024).toFixed(1)} MB
                    </AttachmentDescription>
                  </div>
                  <Field className="gap-1.5">
                    <FieldLabel htmlFor={`${inputId}-${item.id}-alt`} className="sr-only">
                      Descripción de {item.file.name}
                    </FieldLabel>
                    <Input
                      id={`${inputId}-${item.id}-alt`}
                      value={item.altText}
                      onChange={(event) => update(item.id, { altText: event.target.value })}
                      maxLength={240}
                      placeholder="Describe la imagen para accesibilidad"
                      className="h-8"
                    />
                  </Field>
                  <Field orientation="horizontal" className="gap-2 text-xs">
                    <Checkbox
                      id={sensitiveId}
                      checked={item.isSensitive}
                      onCheckedChange={(checked) =>
                        update(item.id, { isSensitive: checked === true })
                      }
                    />
                    <FieldLabel htmlFor={sensitiveId} className="text-xs">
                      Difuminar por contenido sensible
                    </FieldLabel>
                  </Field>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    type="button"
                    aria-label={`Quitar ${item.file.name}`}
                    onClick={() => remove(item.id)}
                  >
                    <X />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            );
          })}
        </AttachmentGroup>
      )}
      {value.length === 0 && (
        <Attachment state="idle" className="w-full text-muted-foreground">
          <AttachmentMedia>
            <ImageIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Sin imágenes adjuntas</AttachmentTitle>
            <AttachmentDescription>Puedes continuar sin añadir una imagen.</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      )}
    </div>
  );
}
