import { PrismaService } from '../../common/db/prisma.service';
import { Injectable } from '@nestjs/common';
import {
  orders_detail as orderDetail,
  Prisma,
} from '../../common/db/generated/prisma/client';
import { CreateOrderDetailDto } from '../domain/dto/create-order.detail.dto';

@Injectable()
export class OrderDetailRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getOrderDetailById(id: number): Promise<orderDetail | null> {
    return this.prisma.orders_detail.findUnique({
      where: { id },
    });
  }

  async createOrderDetail(
    createOrderDetailDto: CreateOrderDetailDto,
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<boolean> {
    const orderDetailData = CreateOrderDetailDto.to(createOrderDetailDto);
    await tx.orders_detail.create({
      data: orderDetailData,
    });
    return true;
  }
}
