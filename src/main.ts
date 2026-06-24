import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ credentials: true, origin: true });
  app.useBodyParser('json', { limit: '50mb' });
  app.useBodyParser('text', { limit: '50mb', extended: true });
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'commerce-server',
        brokers: configService
          .getOrThrow<string>('KAFKA_BROKER')
          .split(',')
          .map((broker) => broker.trim())
          .filter(Boolean),
      },
      consumer: {
        groupId: 'commerce-group',
      },
    },
  });
  await app.startAllMicroservices();
  await app.listen(PORT);
}
void bootstrap().then(() => {
  console.log(`Swagger UI:   http://localhost:${PORT}/api-docs`);
  console.log(`OpenAPI JSON: http://localhost:${PORT}/api-docs/openapi.json`);
  console.log(`OpenAPI YAML: http://localhost:${PORT}/api-docs/openapi.yaml`);
});
