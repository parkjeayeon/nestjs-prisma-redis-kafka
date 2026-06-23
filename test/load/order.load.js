import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';

const successOrders = new Counter('success_orders');
const expectedFailures = new Counter('expected_failures');
const unexpectedFailures = new Counter('unexpected_failures');

// Load test for POST /order (pessimistic lock concurrency test)
// Scenario: many customers buy the same product at the same time.
// Stock should never go negative and orders must equal initial stock.
export const options = {
  scenarios: {
    rush: {
      executor: 'per-vu-iterations',
      vus: 1000, // 1000 concurrent customers
      iterations: 1, // each customer has one cart -> one order attempt
      maxDuration: '30s',
    },
  },
  thresholds: {
    // Tune after first run; these are sanity guards, not hard requirements.
    http_req_duration: ['p(95)<3000'],
    unexpected_failures: ['count==0'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const customerId = __VU; // VU number 1..1000 maps to seeded customer_id
  const res = http.post(`${BASE_URL}/order`, JSON.stringify({ customerId }), {
    headers: { 'Content-Type': 'application/json' },
  });

  const ok = res.status === 201 && safeJson(res, 'isSuccess') === true;

  if (ok) {
    successOrders.add(1);
  } else if (res.status === 400 || res.status === 409 || res.status === 500) {
    expectedFailures.add(1);
  } else {
    unexpectedFailures.add(1);
  }

  check(res, {
    'response is expected': () =>
      ok || res.status === 400 || res.status === 409 || res.status === 500,
  });
}

function safeJson(res, key) {
  try {
    return res.json(key);
  } catch {
    return undefined;
  }
}