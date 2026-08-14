import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteNavigation } from '@/components/site-navigation';
import { apiFetch } from '@/lib/api';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockedApiFetch = vi.mocked(apiFetch);
const googleUser = {
  name: 'Andrea Prueba',
  email: 'andrea@example.test',
  avatarUrl: 'https://example.test/google-avatar.jpg',
};

function renderNavigation(signedIn = true) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <SiteNavigation signedIn={signedIn} user={signedIn ? googleUser : undefined} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SiteNavigation', () => {
  it.each(['ADMIN', 'MODERATOR'] as const)(
    'shows administration inside the %s account menu',
    async (role) => {
      mockedApiFetch.mockResolvedValue({ role, publicAlias: 'Andrea P.' });

      renderNavigation();

      const accountButton = screen.getByRole('button', { name: 'Abrir menú de Andrea Prueba' });
      expect(accountButton).toHaveTextContent('AP');
      expect(screen.queryByText('Administrar')).not.toBeInTheDocument();

      await waitFor(() => expect(mockedApiFetch).toHaveBeenCalledWith('/auth/me'));
      fireEvent.click(accountButton);

      expect(await screen.findByRole('menuitem', { name: 'Mis publicaciones' })).toHaveAttribute(
        'href',
        '/mis-publicaciones',
      );
      expect(screen.getByRole('menuitem', { name: 'Administrar' })).toHaveAttribute(
        'href',
        '/moderacion',
      );
      expect(screen.getByRole('menuitem', { name: 'Cerrar sesión' })).toHaveAttribute(
        'type',
        'submit',
      );
    },
  );

  it('keeps administration hidden from regular members', async () => {
    mockedApiFetch.mockResolvedValue({ role: 'MEMBER', publicAlias: 'Andrea P.' });

    renderNavigation();

    await waitFor(() => expect(mockedApiFetch).toHaveBeenCalledWith('/auth/me'));
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de Andrea Prueba' }));

    expect(await screen.findByRole('menuitem', { name: 'Mis publicaciones' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Administrar' })).not.toBeInTheDocument();
  });

  it('keeps account actions out of the navigation sheet', async () => {
    mockedApiFetch.mockResolvedValue({ role: 'ADMIN', publicAlias: 'Andrea P.' });

    renderNavigation();

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));

    expect(
      await screen.findByRole('searchbox', {
        name: 'Buscar personas, mascotas, ayudas o lugares',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Mis publicaciones')).not.toBeInTheDocument();
    expect(screen.queryByText('Administrar')).not.toBeInTheDocument();
  });

  it('does not request a role or show an avatar for signed-out visitors', () => {
    renderNavigation(false);

    expect(mockedApiFetch).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /abrir menú de/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ingresar' })).toHaveAttribute('href', '/ingresar');
  });
});
