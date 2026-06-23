/**
 * 장바구니 도메인 엔티티 (Redis 전용)
 *
 * [왜 직접 정의하나]
 * Prisma를 쓸 때는 스키마로부터 타입이 자동 생성되어 엔티티를 따로 만들 필요가 없었다.
 * 하지만 Redis로 옮기면 ORM이 만들어주는 타입이 없으므로,
 * "DB에서 읽어온 한 줄"에 해당하는 구조를 우리가 직접 정의해 줘야 한다.
 *
 * Redis에는 모든 값이 문자열로 저장되지만, 이 엔티티는 그 문자열을
 * 숫자 등 도메인이 다루기 좋은 형태로 복원한 뒤의 모양을 나타낸다.
 * (필드명을 snake_case로 둔 것은 기존 DB 컬럼/응답 형태와 맞추기 위함)
 */
export class CartEntity {
  customer_id: number; // 어떤 고객의 장바구니인지
  product_id: number; // 어떤 상품을 담았는지
  unit_price: number; // 담을 당시의 단가
  qty: number; // 담은 수량
}
