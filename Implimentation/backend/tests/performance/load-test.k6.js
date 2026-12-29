import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';

export const options = {
  stages: [
    { duration: '15s', target: 10 }, // Normal concurrent load
    { duration: '20s', target: 30 }, // Increasing load
    { duration: '15s', target: 50 }, // Stress peak
    { duration: '10s', target: 0 },  // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.02'],
  },
};

export default function () {
  const health = http.get(`${BASE_URL}/api/health`);
  check(health, {
    'health status 200': (r) => r.status === 200,
  });

  const crops = http.get(`${BASE_URL}/api/crops`);
  check(crops, {
    'crops status 200': (r) => r.status === 200,
  });

  sleep(0.5);
}
