import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/db/prisma.service';
import { cart, Prisma } from '../../common/db/generated/prisma/client';
import { CreateCartDto } from '../domain/dto/create-cart.dto';

@Injectable()
export class CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getCartById(id: number): Promise<cart | null> {
    return this.prisma.cart.findUnique({
      where: { id },
    });
  }

  async createCart(createCartDto: CreateCartDto): Promise<cart> {
    const cartData = CreateCartDto.to(createCartDto);
    return this.prisma.cart.create({ data: cartData });
  }

  async getCartByCustomerIds(
    id: number,
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<cart[]> {
    return tx.cart.findMany({
      where: { customer_id: id },
    });
  }

  async deleteCart(
    customerId: number,
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<boolean> {
    const result = await tx.cart.deleteMany({
      where: { customer_id: customerId },
    });
    return result.count > 0;
  }
}
