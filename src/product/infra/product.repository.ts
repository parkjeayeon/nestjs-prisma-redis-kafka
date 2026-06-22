import { PrismaService } from '../../common/db/prisma.service';
import { Injectable } from '@nestjs/common';
import { product, Prisma } from '../../common/db/generated/prisma/client';

@Injectable()
export class ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getProductById(id: number): Promise<product | null> {
    return this.prisma.product.findUnique({
      where: { id },
    });
  }

  async getProductByIds(
    productIds: number[],
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<product[]> {
    return tx.product.findMany({
      where: { id: { in: productIds } },
    });
  }

  async getProductByIdWithLock(
    productIds: number[],
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<product[]> {
    return tx.$queryRaw<product[]>`
      SELECT *
      FROM product
      WHERE id IN (${Prisma.join(productIds)}) FROM product;
    `;
  }

  async updateProductByIds(
    productId: number,
    qty: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    await tx.product.update({
      where: { id: productId },
      data: {
        qty: {
          decrement: qty,
        },
      },
    });
  }
}
