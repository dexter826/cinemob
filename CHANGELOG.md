# Changelog

Tất cả thay đổi đáng chú ý của CineMOB được ghi nhận trong file này.

Format dựa trên [Keep a Changelog](https://keepachangelog.com/), version tuân theo [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-11-29

### Added

- Build identity: `__APP_VERSION__`, `__BUILD_COMMIT__`, `__BUILD_TIME__` inject lúc build qua `define` của Vite; trang Cài đặt hiển thị "Phiên bản x.y.z" cho end user, console in dòng nhận diện đầy đủ cho support.
- PWA update prompt: bản mới không còn tự áp dụng; toast kèm nút "Tải lại" xuất hiện khi service worker sẵn sàng bản mới, áp dụng theo nhịp người dùng.
- `schemaVersion` cho `member_profiles`: document thiếu version được coi là version 1 và được stamp tự động lúc khởi động app, sẵn sàng cho migration data model.
- Bước CI xác nhận bundle build chứa nhận diện build đúng version và commit trước khi merge.
