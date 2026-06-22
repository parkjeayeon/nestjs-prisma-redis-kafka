import { Injectable } from '@nestjs/common';
import { ProductRepository } from '../infra/product.repository';
// import { CreateProductDto } from '../presantation/dto/create-product.dto';
// import { UpdateProductDto } from '../presantation/dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {
  }
  // create(createProductDto: CreateProductDto) {
  //   return 'This action adds a new product';
  // }
  //
  // findAll() {
  //   return `This action returns all product`;
  // }

  findOne(id: number) {
    return this.productRepository.getProductById(id);
  }

  // update(id: number, updateProductDto: UpdateProductDto) {
  //   return `This action updates a #${id} product`;
  // }
  //
  // remove(id: number) {
  //   return `This action removes a #${id} product`;
  // }
}
