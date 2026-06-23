import { Module } from '@nestjs/common';
import { CartService } from './domain/cart.service';
import { CartController } from './presentation/controller/cart.controller';
import { CartRepository } from './infra/cart.repository';
import { CartRedisRepository } from './infra/cart.redis.repository';

@Module({
  controllers: [CartController],
  providers: [CartService, CartRepository, CartRedisRepository],
})
export class CartModule {}
