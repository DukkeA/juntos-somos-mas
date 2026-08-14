import { AuthController } from './auth.controller';
import type { AuthenticatedRequest } from './auth-user';

describe('AuthController', () => {
  it('returns the identity and role resolved by the auth guard', () => {
    const controller = new AuthController();
    const request = {
      headers: {},
      user: {
        id: '72fece20-d4ea-4891-915b-6ad784db7704',
        email: 'admin@example.test',
        publicAlias: 'Admin D.',
        role: 'ADMIN',
      },
    } satisfies AuthenticatedRequest;

    expect(controller.me(request)).toEqual(request.user);
  });
});
