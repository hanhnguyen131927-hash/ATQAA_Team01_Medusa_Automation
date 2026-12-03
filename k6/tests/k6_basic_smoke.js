import http from 'k6/http';
import { check, sleep } from 'k6';

// Lấy key từ biến môi trường CLI (-e PUBLISHABLE_KEY=...) hoặc điền trực tiếp key của nhóm
const PUBLISHABLE_KEY = __ENV.PUBLISHABLE_KEY || 'pk_c6c27bfcd5b891a5cc2f4aec1e85a48a414a1368f4acec3ff7ee4b60dbd1910a';

// 1. CẤU HÌNH: 5 Virtual Users chạy trong 20 giây
export const options = {
  vus: 5,
  duration: '20s',
  thresholds: {
    http_req_duration: ['p(95)<800'], // 95% request phải phản hồi dưới 800ms
    http_req_failed: ['rate<0.02'],    // Tỷ lệ lỗi HTTP phải dưới 2%
  },
};

// 2. HÀM THỰC THI CHÍNH
export default function () {
  const params = {
    headers: {
      'x-publishable-api-key': PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
    },
  };

  const res = http.get('https://atqaa-medusa-store.onrender.com/store/products', params);

  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(1);
}