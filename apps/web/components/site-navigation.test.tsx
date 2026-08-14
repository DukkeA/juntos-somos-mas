import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteNavigation } from '@/components/site-navigation';
import { apiFetch } from '@/lib/api';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockedApiFetch = vi.mocked(apiFetch);

function renderNavigation(signedIn = true) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <SiteNavigation signedIn={signedIn} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SiteNavigation', () => {
  it.each(['ADMIN', 'MODERATOR'] as const)('shows the panel link to a %s', async (role) => {
    mockedApiFetch.mockResolvedValue({ role });

    renderNavigation();

    expect(await screen.findByRole('button', { name: 'Panel' })).toHaveAttribute(
      'href',
      '/moderacion',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));
    expect(await screen.findByRole('link', { name: 'Panel de moderación' })).toHaveAttribute(
      'href',
      '/moderacion',
    );
  });

  it('keeps the panel entry hidden from regular members', async () => {
    mockedApiFetch.mockResolvedValue({ role: 'MEMBER' });

    renderNavigation();

    await waitFor(() => expect(mockedApiFetch).toHaveBeenCalledWith('/auth/me'));
    expect(screen.queryByRole('button', { name: 'Panel' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Panel de moderación' })).not.toBeInTheDocument();
  });

  it('does not request a role for signed-out visitors', () => {
    renderNavigation(false);

    expect(mockedApiFetch).not.toHaveBeenCalled();
  });
});
