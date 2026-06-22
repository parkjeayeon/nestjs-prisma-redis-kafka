import { PrismaService } from '../../common/db/prisma.service';
import { Injectable } from '@nestjs/common';
import { order, Prisma } from '../../common/db/generated/prisma/client';
import { CreateOrderDto } from '../domain/dto/create-order.dto';

@Injectable()
export class OrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getOrderById(id: number): Promise<order | null> {
    return this.prisma.order.findUnique({
      where: { id },
    });
  }

  async createOrder(
    createCartDto: CreateOrderDto,
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<boolean> {
    const orderData = CreateOrderDto.to(createCartDto);
    await tx.order.create({ data: orderData });
    return true;
  }
}
