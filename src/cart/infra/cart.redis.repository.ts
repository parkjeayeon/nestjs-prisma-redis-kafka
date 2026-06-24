import { Injectable } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { CartEntity } from '../domain/entity/cart.entity';

/**
 * 장바구니 Redis 리포지토리
 *
 * [왜 Redis인가]
 * 장바구니는 "관계/정합성"보다 "빠른 읽기·쓰기"가 중요한 데이터다.
 * 주문 같은 도메인은 RDBMS(Prisma)에 그대로 두고, 부하가 자주 몰리는
 * 장바구니만 Redis로 분리해 DB 부하를 분산시킨다.
 *
 * [저장 자료구조 = Redis Hash]
 * - 키(Key)        : commerceCart:{customerId}        → 고객 1명당 키 1개
 * - 필드(Field)    : commerceProductWith:{productId}  → 한 키 안에 담은 상품들
 * - 값(Value)      : "{unitPrice}:{qty}"               → 단가와 수량을 구분자(:)로 합쳐 저장
 * 한 고객이 여러 상품을 담아도 키는 하나로 유지되고, 상품은 Hash의 필드로 쌓인다.
 */
@Injectable()
export class CartRedisRepository {
  // @InjectRedis()로 RedisModule(@nestjs-modules/ioredis)이 만든 ioredis 클라이언트를 주입받는다.
  // Prisma처럼 별도 ORM 없이 redis 명령어를 직접 호출하는 구조다.
  constructor(@InjectRedis() private readonly redis: Redis) {}

  /**
   * 특정 고객의 장바구니 전체 조회
   *
   * [흐름]
   * Redis에 string으로 저장된 형태를 꺼내서, 마치 DB에서 읽어온 것처럼
   * CartEntity 배열로 "역변환(파싱)"해서 돌려준다.
   */
  async getCartsByCustomerId(customerId: number): Promise<CartEntity[]> {
    // 저장할 때와 동일한 규칙으로 키를 만들어야 같은 데이터를 찾을 수 있다.
    const cartKey = `commerceCart:${customerId}`;

    // hgetall: 해당 키(Hash)에 들어있는 모든 필드-값 쌍을 한 번에 가져온다.
    // 결과 형태 → { "commerceProductWith:1": "1000:2", "commerceProductWith:2": "500:1" }
    const carts = await this.redis.hgetall(cartKey);

    // 필드(productKey)들을 순회하며 각각을 CartEntity로 변환한다.
    return (
      Object.keys(carts)
        .map((productKey) => {
          // 값(value)은 "단가:수량" 형태이므로 구분자 ':'로 분리한다.
          const [unitPrice, qty] = carts[productKey].split(':');

          // 유효성 검사: 필드명이 없거나 기대한 구분자(':')가 없으면 깨진 데이터로 보고 제외한다.
          // 필드명은 `commerceProductWith:{id}` 형식이므로 ':'를 기준으로 뒤쪽에서 productId를 뽑아낼 수 있다.
          // (이 검사를 통과해야 아래 split(':')[1] 파싱이 안전하게 동작한다)
          if (!productKey || !productKey.includes(':')) {
            return null;
          }

          // Redis의 raw 데이터를 도메인 엔티티(CartEntity) 모양으로 재구성한다.
          // Redis는 모든 값을 문자열로 다루므로 Number()로 숫자 타입을 복원한다.
          return {
            customer_id: customerId,
            product_id: Number(productKey.split(':')[1]), // 필드명에서 productId만 추출
            unit_price: Number(unitPrice),
            qty: Number(qty),
          };
        })
        // 위에서 null로 표시한(=깨졌거나 형식이 안 맞는) 항목을 최종적으로 걸러낸다.
        .filter((cart) => cart !== null)
    );
  }

  /**
   * 특정 고객의 장바구니 전체 삭제 (예: 주문 완료 후 비우기)
   */
  async deleteCarts(customerId: number): Promise<void> {
    const cartKey = `commerceCart:${customerId}`;

    // hkeys: 해당 Hash 안의 모든 필드명(상품 키) 목록만 가져온다.
    const productKeys = await this.redis.hkeys(cartKey);
    console.log(productKeys);
    // hdel은 인자로 받은 필드들을 지운다. 필드가 하나도 없으면 호출 자체가 의미 없고,
    // 빈 배열을 펼쳐 넘기면 에러가 날 수 있으므로 길이를 먼저 확인한다.
    if (productKeys.length > 0) {
      // 스프레드(...)로 모든 상품 필드를 한 번의 hdel 호출로 일괄 삭제한다.
      await this.redis.hdel(cartKey, ...productKeys);
    }
  }

  /**
   * 특정 고객(id=customerId)의 장바구니 전체 조회
   * hgetall로 한 고객 Hash의 모든 상품(필드)을 가져와 CartEntity[]로 역변환한다.
   */
  async getCartById(id: string): Promise<CartEntity[]> {
    const cartKey = `commerceCart:${id}`;
    const carts = await this.redis.hgetall(cartKey);

    return (
      Object.keys(carts)
        // 필드명은 `commerceProductWith:{productId}` 형식. 구분자 없으면 깨진 데이터로 보고 제외.
        .filter((productKey) => productKey.includes(':'))
        .map((productKey) => {
          // 값은 "단가:수량" 형태이므로 분리 후 숫자로 복원한다.
          const [unitPrice, qty] = carts[productKey].split(':');
          return {
            customer_id: Number(id),
            product_id: Number(productKey.split(':')[1]),
            unit_price: Number(unitPrice),
            qty: Number(qty),
          };
        })
    );
  }

  /**
   * 특정 고객의 특정 상품 한 건 조회 (순수 데이터 접근)
   * 없으면 null. "단가:수량" 문자열을 CartEntity로 역변환한다.
   * (누적 여부 판단 등 도메인 규칙은 service가 담당)
   */
  async getItem(
    customerId: number,
    productId: number,
  ): Promise<CartEntity | null> {
    const cartKey = `commerceCart:${customerId}`;
    const productKey = `commerceProductWith:${productId}`;

    const value = await this.redis.hget(cartKey, productKey);

    if (!value) {
      return null;
    }

    const [unitPrice, qty] = value.split(':');
    return {
      customer_id: customerId,
      product_id: productId,
      unit_price: Number(unitPrice),
      qty: Number(qty),
    };
  }

  /**
   * 특정 고객의 특정 상품 한 건 저장 + 장바구니 TTL 갱신 (순수 데이터 접근)
   * 최종 단가/수량은 호출자(service)가 도메인 규칙으로 계산해서 넘긴다.
   */
  async saveItem(
    customerId: number,
    productId: number,
    unitPrice: number,
    qty: number,
    ttlSeconds: number = 3600,
  ): Promise<void> {
    const cartKey = `commerceCart:${customerId}`;
    const productKey = `commerceProductWith:${productId}`;

    await this.redis.hset(cartKey, productKey, `${unitPrice}:${qty}`);
    await this.redis.expire(cartKey, ttlSeconds);
  }
}
