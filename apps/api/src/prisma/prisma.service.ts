import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  private readonly client: PrismaClient | null;

  constructor(config: ConfigService) {
    const connectionString = config.get<string>('DATABASE_URL');
    this.client = connectionString
      ? new PrismaClient({
          adapter: new PrismaPg(
            { connectionString, max: 10, idleTimeoutMillis: 30_000 },
            { schema: 'app' },
          ),
        })
      : null;
  }

  get db(): PrismaClient {
    if (!this.client) {
      throw new Error(
        'DATABASE_URL no está configurada en apps/api/.env.local',
      );
    }
    return this.client;
  }

  isConfigured() {
    return this.client !== null;
  }

  async health(): Promise<'up' | 'unconfigured' | 'down'> {
    if (!this.client) return 'unconfigured';
    try {
      await this.client.$queryRaw`SELECT 1`;
      return 'up';
    } catch {
      return 'down';
    }
  }

  async onModuleDestroy() {
    await this.client?.$disconnect();
  }
}
