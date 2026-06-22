export class CreateOrderDto {
  customerId: number;
  orderNo: string;
  totalPrice: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;

  static to(product: CreateOrderDto) {
    return {
      customer_id: product.customerId,
      order_no: product.orderNo,
      total_price: product.totalPrice,
      status: product.status,
      created_at: new Date(product.createdAt),
      updated_at: new Date(product.updatedAt),
    };
  }
}

export class CreateResultOrderDto {
  id: number;
  isSuccess: boolean;

  constructor(dto: { id: number; isSuccess: boolean }) {
    this.id = dto.id;
    this.isSuccess = dto.isSuccess;
  }
}
