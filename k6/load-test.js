import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const apiLatency = new Trend('api_latency', true);

// Point this at your EC2 public IP or domain
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '30s', target: 10 },   // ramp-up
    { duration: '1m',  target: 50 },   // ramp to sustained load
    { duration: '2m',  target: 50 },   // sustained load (steady-state metrics)
    { duration: '30s', target: 100 },  // spike test
    { duration: '30s', target: 0 },    // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<800'],   // 95% of requests under 800ms
    errors: ['rate<0.05'],              // <5% error rate
  },
};

export default function () {
  const endpoints = [
    () => http.get(`${BASE_URL}/health`),
    () => http.get(`${BASE_URL}/api/items`),
    () => http.post(`${BASE_URL}/api/items`, JSON.stringify({ name: `item-${__VU}-${__ITER}` }), {
      headers: { 'Content-Type': 'application/json' },
    }),
    () => http.get(`${BASE_URL}/api/slow?ms=300`), // simulates a heavier endpoint
  ];

  const res = endpoints[Math.floor(Math.random() * endpoints.length)]();

  const ok = check(res, {
    'status is 2xx': (r) => r.status >= 200 && r.status < 300,
  });

  errorRate.add(!ok);
  apiLatency.add(res.timings.duration);

  sleep(1);
}
