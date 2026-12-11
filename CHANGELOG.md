# Changelog

Tất cả thay đổi đáng chú ý của CineMOB được ghi nhận trong file này.

Format dựa trên [Keep a Changelog](https://keepachangelog.com/), version tuân theo [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- CI kiểm tra `package.json` và `package-lock.json` đồng bộ version.
- Trang Tài khoản & bảo mật hiển thị thêm build SHA ngắn cạnh version.
- Checklist release trong `docs/release.md`.

### Changed

- Feature/fix PR chỉ thêm mục vào `[Unreleased]`; release PR mới bump version, đổi `[Unreleased]` thành version + ngày rồi tag sau khi deploy.

### Fixed

- Tab trình duyệt của trang Thư viện hiện đúng `Thư viện | CineMOB`, trước đó bị gán nhãn `Không tìm thấy trang yêu cầu` vì `getRouteTitle` không có nhánh cho `/`.

### Removed

- Modal thêm/sửa phim bỏ hộp xác nhận "Bỏ các thay đổi chưa lưu?" và bản nháp tự lưu: đóng modal là đóng ngay, nút "Lưu thay đổi" ở chế độ sửa luôn bấm được.

## [1.0.2] - 2026-12-06

### Fixed

- iOS Safari không còn tự zoom khi focus ô nhập liệu: chữ trong form control dùng token `text-control` tối thiểu `max(1rem, 1em)`, bỏ override `@media (pointer: coarse)` toàn cục.
- Ô tìm kiếm, email và URL có keyboard hint phù hợp (`autoCapitalize`, `autoCorrect`, `spellCheck`, `enterKeyHint`), giảm lỗi gõ trên mobile.
- Dialog tạo album không tự mở keyboard trên thiết bị cảm ứng; desktop vẫn focus sẵn ô tên album.
- Nội dung không còn bị navbar sticky hoặc bottom nav che khi focus/anchor nhờ `scroll-padding`; app shell dùng `min-h-dvh` thay cho `100vh`.

## [1.0.1] - 2026-11-29

### Security

- Security headers cho toàn bộ response của Firebase Hosting: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, CSP `frame-ancestors 'none'` chặn clickjacking.

### Fixed

- Tab hiển thị tiêu đề theo route ("Chi tiết phim | CineMOB"…), trang 404 có title riêng, "Tài khoản & bảo mật" khớp COPY.md — trước đó mọi tab đều tên chung một tiêu đề.
- 3 handler Enter (tạo album, gợi ý tìm kiếm) bỏ qua phím Enter khi IME đang composition qua `isImeComposing()` dùng chung.
- Combobox gợi ý tìm kiếm điều hướng được bằng bàn phím (↑/↓ đổi option, Enter chọn, Escape đóng, `aria-activedescendant`), khối tìm kiếm bọc trong `<search>` landmark.
- Ảnh poster: fallback placeholder hoạt động lại khi ảnh lỗi dù có `srcset`; `sizes` theo đúng số cột grid (5 cột ở search/series/cover picker, 6 cột ở thư viện); preconnect `image.tmdb.org`; poster trang chi tiết (LCP) được `fetchPriority="high"`.

## [1.0.0] - 2026-11-29

### Added

- Build identity: `__APP_VERSION__`, `__BUILD_COMMIT__`, `__BUILD_TIME__` inject lúc build qua `define` của Vite; trang Cài đặt hiển thị "Phiên bản x.y.z" cho end user, console in dòng nhận diện đầy đủ cho support.
- PWA update prompt: bản mới không còn tự áp dụng; toast kèm nút "Tải lại" xuất hiện khi service worker sẵn sàng bản mới, áp dụng theo nhịp người dùng.
- `schemaVersion` cho `member_profiles`: document thiếu version được coi là version 1 và được stamp tự động lúc khởi động app, sẵn sàng cho migration data model.
- Bước CI xác nhận bundle build chứa nhận diện build đúng version và commit trước khi merge.
