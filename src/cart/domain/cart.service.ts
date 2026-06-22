import { Injectable } from '@nestjs/common';
import { CreateCartDto } from '../presentation/dto/create-cart.dto';
// import { UpdateCartDto } from '../presentation/dto/update-cart.dto';
import { CartRepository } from '../infra/cart.repository';
import { cart } from '../../common/db/generated/prisma/client';
import { CreateResultCartDto } from './dto/create-cart.dto';

@Injectable()
export class CartService {
  constructor(private readonly cartRepository: CartRepository) {}

  async create(createCartDto: CreateCartDto): Promise<CreateResultCartDto> {
    const cartInfo: cart = await this.cartRepository.createCart(createCartDto);
    return CreateResultCartDto.of(cartInfo);
  }

  // findAll() {
  //   return `This action returns all cart`;
  // }

  findOne(id: number) {
    return this.cartRepository.getCartById(id);
  }

  // update(id: number, updateCartDto: UpdateCartDto) {
  //   return `This action updates a #${id} cart`;
  // }
  //
  // remove(id: number) {
  //   return `This action removes a #${id} cart`;
  // }
}
