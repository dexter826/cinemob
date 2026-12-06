# Quy trình release

Áp dụng cho CineMOB. `package.json` là nguồn duy nhất của version; `package-lock.json` phải khớp và được CI kiểm tra.

## Khi nào bump version

- **Feature/fix PR:** không bump version, chỉ thêm bullet vào `## [Unreleased]` trong `CHANGELOG.md`.
- **Release PR:** gom các thay đổi đã merge, bump version theo SemVer, chuyển `[Unreleased]` thành version + ngày.

## Checklist release

1. Tạo nhánh `release/x.y.z` từ `master`.
2. Chạy toàn bộ kiểm tra chất lượng:

   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   npm run build
   ```

3. Bump version và cập nhật lockfile (thay `patch` bằng `minor` hoặc `major` khi cần):

   ```bash
   npm version patch --no-git-tag-version
   ```

4. Trong `CHANGELOG.md`, đổi `## [Unreleased]` thành `## [x.y.z] - YYYY-MM-DD`, rồi thêm lại mục `## [Unreleased]` trống phía trên cho đợt tiếp theo.
5. Commit `chore(release): bump version to x.y.z`, push và mở PR vào `master`.
6. Chờ CI kiểm tra lại version, định dạng và build sau khi bump; merge bằng merge commit khi CI pass.
7. Chờ `Deploy to Firebase` pass, kiểm tra build identity trên bản live.
8. Tag merge commit và push:

   ```bash
   git checkout master
   git pull --ff-only
   git tag vx.y.z
   git push origin vx.y.z
   ```

## Quy ước

- `package.json` là nguồn version; dùng `npm version` để đồng bộ `package-lock.json`, không sửa lockfile bằng tay.
- Merge feature/fix PR vẫn deploy qua CI hiện có; `[Unreleased]` nghĩa là chưa gom vào mốc release có tag, không nhất thiết là chưa lên production.
- Tag là lightweight tag `vx.y.z` trỏ vào merge commit trên `master`.
- Không tạo GitHub Release; tag + `CHANGELOG.md` là đủ.
- Build identity thật để debug là `version + commit SHA + build time`; version chỉ là nhãn để người dùng và support đối chiếu.
