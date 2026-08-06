import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    // Mirror the global 'api' prefix configured in main.ts so e2e routes
    // match production (GET /api/hello).
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('/api/hello (GET)', () => {
    return request(app.getHttpServer()).get('/api/hello').expect(200).expect({
      message:
        'The backend is awake, caffeinated, and mildly suspicious of the frontend ☕',
    });
  });

  describe('/api/discount (GET)', () => {
    it('applies a known coupon code', () => {
      return request(app.getHttpServer())
        .get('/api/discount')
        .query({ price: '100', code: 'SAVE10' })
        .expect(200)
        .expect({ original: 100, final: 90, code: 'SAVE10' });
    });

    it('computes each request from its own price', () => {
      return request(app.getHttpServer())
        .get('/api/discount')
        .query({ price: '100', code: 'SAVE10' })
        .expect(200)
        .expect({ original: 100, final: 90, code: 'SAVE10' })
        .then(() =>
          request(app.getHttpServer())
            .get('/api/discount')
            .query({ price: '200', code: 'SAVE10' })
            .expect(200)
            .expect({ original: 200, final: 180, code: 'SAVE10' }),
        );
    });

    it('rejects an unknown coupon code with 400', () => {
      return request(app.getHttpServer())
        .get('/api/discount')
        .query({ price: '100', code: 'BOGUS' })
        .expect(400);
    });

    it('rejects a missing price with 400', () => {
      return request(app.getHttpServer())
        .get('/api/discount')
        .query({ code: 'SAVE10' })
        .expect(400);
    });
  });

  afterEach(async () => {
    await app.close();
  });
});
