# Biên bản review

- **Phạm vi review:** Commit `ef35f1c` (`feat: filter rooms by capacity`) đối chiếu với `docs/feature-request.md`
- **Ngày review:** 30/12/2026
- **Prompt dùng chung cho 2 lượt:** (chép nguyên văn prompt review bạn đã dùng)

| # | Phát hiện | Lượt thấy | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|---|
| 1 | Hiển thị đồng thời lỗi nhập liệu và dòng `"Không có phòng họp nào."` khi chuyển từ số lớn (`50`) sang input lỗi (`50a`, `-5`) (`src/RoomsView.jsx`) | Cả hai (A & B) | Trung bình (A) / Cao (B) | Đọc code `RoomsView.jsx` | đã xác nhận | **Sửa:** Không render nhánh empty-state khi `capacityError` đang hiện. |
| 2 | Dữ liệu phòng và `bookedSlots` bị cũ (stale) khi ô Số người đang lỗi rồi đổi Ngày (`src/RoomsView.jsx`) | Cả hai (A & B) | Trung bình (A) / Cao (B) | Đọc code `useEffect` return sớm trong `RoomsView.jsx` | đã xác nhận | **Sửa:** Khi input lỗi, vẫn gọi API theo `date` mới (bỏ qua `minCapacity` lỗi) hoặc ẩn danh sách cũ. |
| 3 | Nguy cơ crash trắng màn hình nếu API trả HTTP 200 nhưng body không phải mảng JSON (`setRooms(null)` → lỗi `rooms.length`, không có ErrorBoundary) (`src/RoomsView.jsx`, `src/main.jsx`) | Chỉ Lượt B | Cao | Đọc code `response.json().catch(() => null)` và `rooms.length === 0` | đã xác nhận | **Sửa:** Kiểm tra `Array.isArray(data)` trước khi gọi `setRooms(data)`. |
| 4 | Hiển thị mâu thuẫn khi fetch lỗi mạng/server (`error` hiện cùng empty-state hoặc danh sách phòng cũ không khớp bộ lọc) (`src/RoomsView.jsx`) | Chỉ Lượt B | Trung bình | Đọc code nhánh render `error` và `rooms` | đã xác nhận | **Sửa:** Tách rõ trạng thái hiển thị `error` với empty-state và danh sách cũ. |
| 5 | Gọi API liên tục theo từng ký tự gõ, thiếu `AbortController`/debounce gây nhấp nháy giao diện (`src/RoomsView.jsx`) | Cả hai (A & B) | Trung bình | Đọc code `useEffect` gọi `fetch` trực tiếp và `setLoading(true)` | đã xác nhận | **Sửa:** Thêm `AbortController` và debounce ngắn (200–300ms) cho `minCapacityInput`, chỉ full loading lần đầu. |
| 6 | Mất chỉ báo focus bàn phím (`.capacity-input` đặt `outline: none` thiếu `:focus-within`) và thiếu `aria-describedby` (`src/styles.css`, `src/RoomsView.jsx`) | Cả hai (A & B) | Thấp | Đọc code `styles.css` và `RoomsView.jsx` | đã xác nhận | **Sửa:** Thêm `.capacity-filter:focus-within` và liên kết `aria-describedby` với `<p role="alert">`. |
| 7 | Thiếu test biên bằng (`capacity === minCapacity`: 6, 10, 20), thiếu test nhánh không có `date`, số quá lớn và test UI cho `RoomsView` (`tests/room-filter.test.js`) | Lượt A thấy thiếu test UI; Lượt B thấy cả thiếu test biên `>=` & nhánh không `date` | Thấp (A) / Trung bình (B) | Đối chiếu `tests/room-filter.test.js` với seed `server/db.js` | đã xác nhận | **Sửa:** Bổ sung test biên `minCapacity=6, 10, 20` và test không kèm `date`. |
| 8 | Nhập `0` bị báo lỗi; số nguyên quá lớn (`> Number.MAX_SAFE_INTEGER`) báo thông điệp chưa sát nguyên nhân (`src/roomFilter.js`) | Cả hai (A & B) | Thấp | Đọc code `roomFilter.js` | tùy bối cảnh | **Giữ nguyên / cải thiện nhẹ:** Chặn `0` là hợp lý nghiệp vụ; có thể chỉnh thông báo riêng cho số vượt giới hạn. |
| 9 | Backend `url.searchParams.get('minCapacity')` bỏ qua tham số trùng lặp (`?minCapacity=8&minCapacity=abc` vẫn trả 200) (`server/index.js`) | Chỉ Lượt B | Thấp | Đọc code `server/index.js` | tùy bối cảnh | **Không bắt buộc sửa:** Ít gặp trên UI chuẩn, có thể kiểm `getAll('minCapacity')` nếu muốn chặt chẽ. |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.
