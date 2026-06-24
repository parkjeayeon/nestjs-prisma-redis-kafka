import { Injectable } from '@nestjs/common';
import { CreateCartDto } from '../presentation/dto/create-cart.dto';
// import { UpdateCartDto } from '../presentation/dto/update-cart.dto';
import { CartRedisRepository } from '../infra/cart.redis.repository';
import { CreateResultCartDto } from './dto/create-cart.dto';
import { CartEntity } from './entity/cart.entity';
import { CartRepository } from '../infra/cart.repository';
import { KafkaCartDto } from '../../order/presentation/dto/kafka-cart.dto';

@Injectable()
export class CartService {
  // 장바구니 만료 정책: 1시간 동안 갱신 없으면 자동 만료 (도메인 규칙)
  private readonly CART_TTL_SECONDS = 3600;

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
    // 이미 담긴 동일 상품을 조회한다(없으면 null).
    const existing: CartEntity | null = await this.cartRedisRepository.getItem(
      createCartDto.customerId,
      createCartDto.productId,
    );

    // 도메인 규칙: 같은 상품 + 같은 단가면 수량을 누적, 그 외(신규/단가 변경)는 요청 값으로 설정.
    const qty =
      existing && existing.unit_price === createCartDto.unitPrice
        ? existing.qty + createCartDto.qty
        : createCartDto.qty;

    // 계산이 끝난 최종 값만 저장(repository는 순수 저장 + TTL 갱신만 수행).
    await this.cartRedisRepository.saveItem(
      createCartDto.customerId,
      createCartDto.productId,
      createCartDto.unitPrice,
      qty,
      this.CART_TTL_SECONDS,
    );

    return CreateResultCartDto.ofEntity({
      customer_id: createCartDto.customerId,
      product_id: createCartDto.productId,
      unit_price: createCartDto.unitPrice,
      qty,
    });
  }

  // Prisma
  // async findOne(id: number): Promise<CreateResultCartDto> {
  //   const cartInfo: cart = await this.cartRepository.getCartById(id);
  //   return CreateResultCartDto.of(cartInfo);
  // }

  // Redis
  // async findOne(id: string): Promise<CreateResultCartDto[]> {
  //   const cartInfo: CartEntity[] =
  //     await this.cartRedisRepository.getCartById(id);
  //   return cartInfo.map((entity) => CreateResultCartDto.ofEntity(entity));
  // }

  async cartForOrder(kafkaCartDto: KafkaCartDto): Promise<boolean> {
    await this.cartRedisRepository.deleteCarts(kafkaCartDto.customerId);
    return true;
  }
}
