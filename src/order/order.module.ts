import { Module } from '@nestjs/common';
import { OrderService } from './domain/order.service';
import { OrderController } from './presentation/controller/order.controller';
import { OrderRepository } from './infra/order.repository';
import { OrderDetailRepository } from './infra/order.detail.repository';
import { CartRepository } from '../cart/infra/cart.repository';
import { ProductRepository } from '../product/infra/product.repository';
import { CartRedisRepository } from '../cart/infra/cart.redis.repository';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { Partitioners } from 'kafkajs';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'order-kafka',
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
            producer: {
              allowAutoTopicCreation: true,
              createPartitioner: Partitioners.LegacyPartitioner,
              retry: { retries: 3, initialRetryTime: 1000, multiplier: 1.5 },
            },
          },
        }),
      },
    ]),
  ],
  controllers: [OrderController],
  providers: [
    OrderService,
    OrderRepository,
    OrderDetailRepository,
    CartRepository,
    CartRedisRepository,
    ProductRepository,
  ],
})
export class OrderModule {}
