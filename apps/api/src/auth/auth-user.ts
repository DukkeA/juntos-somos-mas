import type { ProfileRole } from '../generated/prisma/enums';

export interface AuthUser {
  id: string;
  email?: string;
  publicAlias: string;
  role: ProfileRole;
}

export interface AuthenticatedRequest {
  user?: AuthUser;
  headers: Record<string, string | string[] | undefined>;
}
