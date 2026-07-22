import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Serve every route under /api (e.g. GET /api/hello).
  app.setGlobalPrefix('api');

  // Let the Next.js dev server call this API from the browser. Server-side
  // fetches (React Server Components) don't need CORS, but client-side ones do.
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:4200',
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
