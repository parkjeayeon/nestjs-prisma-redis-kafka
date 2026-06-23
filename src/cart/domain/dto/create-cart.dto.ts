import { cart } from '../../../common/db/generated/prisma/client';
import { CartEntity } from '../entity/cart.entity';

export class CreateCartDto {
  customerId: number;
  productId: number;
  unitPrice: number;
  qty: number;
  createdAt: Date;
  updatedAt: Date;

  static to(dto: CreateCartDto) {
    return {
      customer_id: dto.customerId,
      product_id: dto.productId,
      unit_price: dto.unitPrice,
      qty: dto.qty,
      created_at: new Date(dto.createdAt),
      updated_at: new Date(dto.updatedAt),
    };
  }
}

export class CreateResultCartDto {
  // id/타임스탬프는 Prisma 경로에만 존재하고 Redis 장바구니에는 없으므로 optional.
  id?: number;
  customerId: number;
  productId: number;
  unitPrice: number;
  qty: number;
  createdAt?: Date;
  updatedAt?: Date | null;

  // Prisma 엔티티를 DTO로 변환
  static of(dto: cart): CreateResultCartDto {
    return {
      id: dto.id,
      customerId: dto.customer_id,
      productId: dto.product_id!,
      unitPrice: dto.unit_price,
      qty: dto.qty,
      createdAt: dto.created_at!,
      updatedAt: dto.updated_at,
    };
  }

  // Redis 엔티티를 DTO로 변환 (id/타임스탬프는 Redis에 없으므로 생략)
  static ofEntity(entity: CartEntity): CreateResultCartDto {
    return {
      customerId: entity.customer_id,
      productId: entity.product_id,
      unitPrice: entity.unit_price,
      qty: entity.qty,
    };
  }
}
