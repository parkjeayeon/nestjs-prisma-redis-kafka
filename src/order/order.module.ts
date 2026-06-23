import { Module } from '@nestjs/common';
import { OrderService } from './domain/order.service';
import { OrderController } from './presentation/controller/order.controller';
import { OrderRepository } from './infra/order.repository';
import { OrderDetailRepository } from './infra/order.detail.repository';
import { CartRepository } from '../cart/infra/cart.repository';
import { ProductRepository } from '../product/infra/product.repository';
import { CartRedisRepository } from '../cart/infra/cart.redis.repository';

@Module({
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
