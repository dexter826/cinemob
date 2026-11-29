# Changelog

Tất cả thay đổi đáng chú ý của CineMOB được ghi nhận trong file này.

Format dựa trên [Keep a Changelog](https://keepachangelog.com/), version tuân theo [Semantic Versioning](https://semver.org/).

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
