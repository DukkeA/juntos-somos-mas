import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { JWTPayload } from 'jose';
import type { ProfileRole } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedRequest, AuthUser } from './auth-user';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly jwksUrl?: string;
  private readonly issuer?: string;
  private readonly adminEmails: Set<string>;
  private jwks: unknown;

  constructor(
    private readonly reflector: Reflector,
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.jwksUrl = config.get<string>('SUPABASE_JWKS_URL');
    this.issuer = config.get<string>('SUPABASE_JWT_ISSUER');
    this.adminEmails = new Set(
      (config.get<string>('ADMIN_EMAILS') ?? '')
        .split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const value = Array.isArray(authorization)
      ? authorization[0]
      : authorization;
    const token = value?.startsWith('Bearer ') ? value.slice(7) : undefined;

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException({
        code: 'AUTH_REQUIRED',
        message: 'Inicia sesión para continuar.',
      });
    }

    try {
      const payload = await this.verify(token);
      request.user = await this.resolveUser(payload);
      return true;
    } catch {
      if (isPublic) return true;
      throw new UnauthorizedException({
        code: 'INVALID_TOKEN',
        message: 'Tu sesión venció. Inicia sesión de nuevo.',
      });
    }
  }

  private async verify(token: string): Promise<JWTPayload> {
    if (!this.jwksUrl || !this.issuer)
      throw new Error('Supabase Auth no está configurado');
    const { createRemoteJWKSet, jwtVerify } = await import('jose');
    this.jwks ??= createRemoteJWKSet(new URL(this.jwksUrl));
    const { payload } = await jwtVerify(
      token,
      this.jwks as Parameters<typeof jwtVerify>[1],
      { issuer: this.issuer, audience: 'authenticated' },
    );
    if (!payload.sub) throw new Error('JWT sin subject');
    return payload;
  }

  private async resolveUser(payload: JWTPayload): Promise<AuthUser> {
    const id = payload.sub!;
    const email = typeof payload.email === 'string' ? payload.email : undefined;
    const metadata = (payload.user_metadata ?? {}) as Record<string, unknown>;
    const metadataName =
      typeof metadata.full_name === 'string'
        ? metadata.full_name
        : typeof metadata.name === 'string'
          ? metadata.name
          : undefined;
    const rawName = metadataName ?? email?.split('@')[0] ?? 'Persona';
    const words = rawName.trim().split(/\s+/).filter(Boolean);
    const publicAlias =
      words.length > 1
        ? `${words[0]} ${words.at(-1)?.[0]}.`
        : words[0] || 'Persona';
    const desiredRole: ProfileRole =
      email && this.adminEmails.has(email.toLowerCase()) ? 'ADMIN' : 'MEMBER';
    const profile = await this.prisma.db.profile.upsert({
      where: { id },
      create: { id, publicAlias, role: desiredRole },
      update: desiredRole === 'ADMIN' ? { role: 'ADMIN' } : {},
    });
    return { id, email, publicAlias: profile.publicAlias, role: profile.role };
  }
}
