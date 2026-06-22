import { Module } from '@nestjs/common';
import { CartService } from './domain/cart.service';
import { CartController } from './presentation/controller/cart.controller';
import { CartRepository } from './infra/cart.repository';

@Module({
  controllers: [CartController],
  providers: [CartService, CartRepository],
})
export class CartModule {}
