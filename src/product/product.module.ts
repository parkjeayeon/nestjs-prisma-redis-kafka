import { Module } from '@nestjs/common';
import { ProductService } from './domain/product.service';
import { ProductController } from './presantation/product.controller';
import { ProductRepository } from './infra/product.repository';

@Module({
  controllers: [ProductController],
  providers: [ProductService, ProductRepository],
})
export class ProductModule {}
