import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

jest.mock('../src/prisma/prisma.service', () => ({
  PrismaService: class PrismaService {
    health = () => Promise.resolve('unconfigured');
    isConfigured = () => false;
  },
}));

describe('health endpoint (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  it('reports a degraded service when DATABASE_URL is absent', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);
    expect(response.body).toMatchObject({
      status: 'degraded',
      service: 'juntos-somos-mas-api',
      database: 'unconfigured',
    });
  });

  afterAll(async () => app.close());
});
