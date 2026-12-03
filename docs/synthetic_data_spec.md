# Customer & Address Synthetic Data Specification (GDPR)

| Field Name | Data Type | Format / Constraints | GDPR Anonymization Rule |
| :--- | :--- | :--- | :--- |
| `customer_id` | String | `cust_syn_0001` to `cust_syn_1000` | Mã định danh giả lập tuần tự |
| `first_name` | String | Chuỗi UTF-8 (1–50 ký tự) | Sinh ngẫu nhiên qua Python Faker (không dùng tên người thật) |
| `last_name` | String | Chuỗi UTF-8 (1–50 ký tự) | Sinh ngẫu nhiên qua Python Faker (không dùng tên người thật) |
| `email` | String | Email duy nhất chuẩn RFC 5322 | Chỉ sử dụng tên miền giả lập `@testmail.io` hoặc `@example.com` |
| `phone` | String | Định dạng quốc tế E.164 (`+84...`, `+1...`, `+95...`) | Chuỗi số thuê bao ngẫu nhiên không có thật |
| `address_1` | String | Số nhà và tên đường | Địa chỉ đường phố giả lập |
| `postal_code` | String | 5–10 ký tự chữ/số | Mã bưu chính giả khớp với vùng quốc gia |
| `country_code` | String | Chuẩn ISO 3166-1 alpha-2 (`vn`, `us`, `mm`) | Giới hạn trong 3 thị trường mục tiêu của Storefront |