-- 부하테스트용 데이터 세팅 / 초기화 (PostgreSQL)
-- 시나리오: 고객 1~1000명이 상품 id=1 을 동시에 구매. 재고는 300개.
-- 기대 결과: 정확히 300건 주문 성공, product.qty = 0 (음수 X)

-- 1) 이전 테스트 데이터 정리
TRUNCATE "order", orders_detail, cart RESTART IDENTITY;

-- 2) 상품 생성 + 재고 설정 (300개)
INSERT INTO product (id, product_name, price, qty)
VALUES (1, '청바지', 5000, 300)
ON CONFLICT (id) DO UPDATE SET qty = 300, price = 5000;

-- 3) 고객 1~1000번에게 상품 id=1 장바구니 1개씩 생성
INSERT INTO cart (customer_id, product_id, unit_price, qty, created_at, updated_at)
SELECT g, 1, 5000, 1, NOW(), NOW()
FROM generate_series(1, 1000) AS g;

-- ── 테스트 후 검증 쿼리 ──
-- SELECT qty FROM product WHERE id = 1;   -- 0 이어야 함
-- SELECT count(*) FROM "order";            -- 300 이어야 함
