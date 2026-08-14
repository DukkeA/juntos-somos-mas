import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from './auth/public.decorator';
import { PrismaService } from './prisma/prisma.service';

@ApiTags('health')
@Controller('health')
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async health() {
    const database = await this.prisma.health();
    return {
      status: database === 'up' ? 'ok' : 'degraded',
      service: 'juntos-somos-mas-api',
      database,
      timestamp: new Date().toISOString(),
    };
  }
}
