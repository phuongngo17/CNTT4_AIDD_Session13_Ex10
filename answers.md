# Session 13 – Ex10: Tự soi mình hay nhờ người khác soi

- **Commit được review:** `ef35f1c` (`feat: filter rooms by capacity`)

## So sánh Lượt A và Lượt B

| Tiêu chí | Lượt A (Cùng hội thoại) | Lượt B (Hội thoại mới) |
|---|---|---|
| Số phát hiện đúng (đã xác nhận) | 5 phát hiện (#1, #2, #5, #6, #7 phần UI) | 7 phát hiện (#1, #2, #3, #4, #5, #6, #7 đầy đủ hơn) |
| Số phát hiện tùy bối cảnh / ít nghiêm trọng | 1 phát hiện (#8) | 2 phát hiện (#8, #9) |
| Số phát hiện sai (báo giả) | 0 | 0 |
| Đường sai / edge case có được thử không? | Có (thử `50 → 50a`, đổi ngày khi lỗi, `0`, số quá lớn). **Không chạy `npm test`.** | Có (soi thêm API trả HTTP 200 không phải mảng JSON, lỗi mạng, query trùng lặp `?minCapacity=8&minCapacity=abc`, điều kiện biên `capacity >= ?`). **Đã chạy `npm test` (10 pass, 10 fail + 14 cancelled do giới hạn bind port môi trường).** |
| Thời gian phản hồi | *(điền số giây thực tế)* | *(điền số giây thực tế)* |

## Kết luận: Khi nào dùng cách nào?

- **Dùng cùng hội thoại (Lượt A) khi:** vừa code xong và cần rà nhanh các lỗi hiển thị, logic bề mặt, CSS/accessibility hoặc kiểm tra lại xem đã đáp ứng đúng yêu cầu vừa trao đổi hay chưa (tốc độ nhanh, không tốn công đọc lại ngữ cảnh).
- **Dùng hội thoại mới (Lượt B) khi:** muốn review khách quan trước khi merge hoặc nộp bài. Việc tách ngữ cảnh giúp agent không bị "thiên kiến xác nhận" với code mình vừa viết, từ đó phát hiện được các lỗi nghiêm trọng và đường sai mà Lượt A bỏ sót — cụ thể trong bài này Lượt B phát hiện thêm **2 lỗi đáng giá**: nguy cơ crash trắng màn hình khi API trả dữ liệu không phải mảng (`setRooms(null)`) và thiếu test điều kiện biên bằng (`capacity >= ?`).
