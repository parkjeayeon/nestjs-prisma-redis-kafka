import { Injectable } from '@nestjs/common';
import { CreateCartDto } from '../presentation/dto/create-cart.dto';
// import { UpdateCartDto } from '../presentation/dto/update-cart.dto';
import { CartRedisRepository } from '../infra/cart.redis.repository';
import { cart } from '../../common/db/generated/prisma/client';
import { CreateResultCartDto } from './dto/create-cart.dto';
import { CartEntity } from './entity/cart.entity';
import { CartRepository } from '../infra/cart.repository';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRedisRepository: CartRedisRepository,
    private readonly cartRepository: CartRepository,
  ) {}

  // Prisma
  // async create(createCartDto: CreateCartDto): Promise<CreateResultCartDto> {
  //     const cartInfo: cart = await this.cartRepository.createCart(createCartDto);
  //     return CreateResultCartDto.of(cartInfo);
  // }

  async create(createCartDto: CreateCartDto): Promise<CreateResultCartDto> {
    const cartInfo: CartEntity =
      await this.cartRedisRepository.createCart(createCartDto);
    return CreateResultCartDto.ofEntity(cartInfo);
  }

  // async findOne(id: number): Promise<CreateResultCartDto> {
  //   const cartInfo: cart = await this.cartRepository.getCartById(id);
  //   return CreateResultCartDto.of(cartInfo);
  // }

  async findOne(id: string): Promise<CreateResultCartDto[]> {
    const cartInfo: CartEntity[] =
      await this.cartRedisRepository.getCartById(id);
    return cartInfo.map((entity) => CreateResultCartDto.ofEntity(entity));
  }
}
