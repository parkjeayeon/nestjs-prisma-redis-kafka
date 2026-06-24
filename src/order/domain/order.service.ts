import { Inject, Injectable } from '@nestjs/common';
import { CreateRequestOrderDto } from '../presentation/dto/create-order.dto';
import { CreateOrderDto, CreateResultOrderDto } from './dto/create-order.dto';
import { CartRepository } from '../../cart/infra/cart.repository';
import { PrismaService } from '../../common/db/prisma.service';
import { ProductRepository } from '../../product/infra/product.repository';
import { isNumber } from '@nestjs/common/utils/shared.utils';
import { CreateOrderDetailDto } from './dto/create-order.detail.dto';
import { OrderRepository } from '../infra/order.repository';
import { OrderDetailRepository } from '../infra/order.detail.repository';
import { CartRedisRepository } from '../../cart/infra/cart.redis.repository';
import { KafkaCartDto } from '../presentation/dto/kafka-cart.dto';
import { ClientKafka } from '@nestjs/microservices';

@Injectable()
export class OrderService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
    private readonly orderRepository: OrderRepository,
    private readonly orderDetailRepository: OrderDetailRepository,
    private readonly prisma: PrismaService,
    private readonly cartRedisRepository: CartRedisRepository,
    @Inject('order-kafka') private readonly kafkaProducer: ClientKafka,
  ) {}

  async create(
    createRequestOrderDto: CreateRequestOrderDto,
  ): Promise<CreateResultOrderDto> {
    const { customerId } = createRequestOrderDto;

    const cartInfo =
      await this.cartRedisRepository.getCartsByCustomerId(customerId);
    if (!cartInfo || cartInfo.length === 0) {
      throw new Error('장바구니 정보가 없습니다.');
    }

    const result: boolean = await this.prisma.$transaction(async (tx) => {
      // Prisma
      // this.cartRepository.deleteCart(customerId, tx);
      const productIds = cartInfo
        .map((item) => item.product_id)
        .filter((p) => isNumber(p));

      const products = await this.productRepository.getProductByIdWithLock(
        productIds,
        tx,
      );

      let totalPrice = 0;
      const orderDetails: CreateOrderDetailDto[] = [];
      for (const cart of cartInfo) {
        const product = products.find((p) => p.id === cart.product_id);
        if (!product) {
          throw new Error(`상품 ID ${cart.product_id}를 찾을 수 없습니다.`);
        }

        if (product.qty < cart.qty) {
          throw new Error(`상품 ${product.id}의 재고가 부족합니다.`);
        }

        totalPrice += cart.unit_price * cart.qty;

        orderDetails.push({
          order_no: '',
          product_id: product.id,
          unit_price: cart.unit_price,
          qty: cart.qty,
          created_at: new Date(),
          updated_at: null,
        });
      }

      // 주문생성
      // 실제로는 Date.now()가 아니라 겹치지않는 고유값으로 해야함.
      const orderNo = `Order-${Date.now()}`;
      const createOrderDto = new CreateOrderDto();

      createOrderDto.customerId = customerId;
      createOrderDto.orderNo = orderNo;
      createOrderDto.totalPrice = totalPrice;
      createOrderDto.status = '주문완료';
      createOrderDto.createdAt = new Date();
      createOrderDto.updatedAt = new Date();

      await this.orderRepository.createOrder(createOrderDto, tx);

      for (const detail of orderDetails) {
        const detailWithOrderNo = { ...detail, order_no: orderNo };
        await this.orderDetailRepository.createOrderDetail(
          detailWithOrderNo,
          tx,
        );

        await this.productRepository.updateProductByIds(
          detailWithOrderNo.product_id,
          detailWithOrderNo.qty,
          tx,
        );
      }

      return true;
    });

    // Redis
    // if (result) {
    //   this.cartRedisRepository.deleteCarts(customerId);
    // }

    if (result) {
      // Kafka produce 실행!
      const kafkaCartDto: KafkaCartDto = { customerId };
      this.kafkaProducer.emit('cart.delete', kafkaCartDto);
    }

    return new CreateResultOrderDto({
      id: customerId,
      isSuccess: result,
    });
  }

  async findOne(id: number) {
    return await this.orderRepository.getOrderById(id);
  }
}
