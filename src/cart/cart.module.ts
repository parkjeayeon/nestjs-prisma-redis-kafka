import { Module } from '@nestjs/common';
import { CartService } from './domain/cart.service';
import { CartController } from './presentation/controller/cart.controller';
import { CartRepository } from './infra/cart.repository';
import { CartRedisRepository } from './infra/cart.redis.repository';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'cart-kafka',
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'commerce-server',
              brokers: config
                .getOrThrow<string>('KAFKA_BROKER')
                .split(',')
                .map((broker) => broker.trim())
                .filter(Boolean),
            },
            consumer: {
              groupId: 'consumer-group',
            },
          },
        }),
      },
    ]),
  ],
  controllers: [CartController],
  providers: [CartService, CartRepository, CartRedisRepository],
})
export class CartModule {}
