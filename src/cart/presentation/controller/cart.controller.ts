import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { CartService } from '../../domain/cart.service';
import { CreateCartDto } from '../dto/create-cart.dto';
import {
  Ctx,
  EventPattern,
  KafkaContext,
  Payload,
} from '@nestjs/microservices';
import { KafkaCartDto } from '../../../order/presentation/dto/kafka-cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  create(@Body() createCartDto: CreateCartDto) {
    return this.cartService.create(createCartDto);
  }

  @EventPattern('cart.delete')
  async orderCollect(
    @Payload() data: KafkaCartDto,
    @Ctx() context: KafkaContext,
  ) {
    console.log('cart.delete', data);
    await this.cartService.cartForOrder(data);
  }

  // Redis
  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.cartService.findOne(id);
  // }
}
