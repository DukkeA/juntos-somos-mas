import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SensitiveImage } from '@/components/sensitive-image';

afterEach(cleanup);

describe('SensitiveImage', () => {
  it('hides sensitive media until the user explicitly reveals it', () => {
    render(
      <SensitiveImage
        src="https://example.test/image.webp"
        alt="Persona con chaqueta azul"
        isSensitive
        className="aspect-video"
      />,
    );

    expect(screen.getByAltText('Contenido sensible oculto')).toHaveClass('blur-2xl');
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar imagen' }));

    expect(screen.getByAltText('Persona con chaqueta azul')).not.toHaveClass('blur-2xl');
    expect(screen.getByRole('button', { name: 'Ocultar' })).toBeInTheDocument();
  });

  it('shows ordinary media without a disclosure control', () => {
    render(
      <SensitiveImage
        src="https://example.test/place.webp"
        alt="Entrada del albergue"
        isSensitive={false}
        className="aspect-video"
      />,
    );

    expect(screen.getByAltText('Entrada del albergue')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
