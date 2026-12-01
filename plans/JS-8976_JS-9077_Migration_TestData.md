# JS-8976 / JS-9077 / JS-8780 - Tạo dữ liệu test migrate Communication Settings + Job Alert (QC)

Kịch bản `plans/JS-8976_JS-9077_Migration_TestData.jmx` tạo đầy đủ dữ liệu cũ cho mọi case migrate của 4 script trên Rancher (service-notification, service-mix, service-mail: checklist JS-8976 + JS-9077; service-seeker Job Alert: JS-8780) và đối chiếu sau khi chạy migrate. 36 user: u00-u25 Communication Settings, j00-j09 Job Alert.

## Chạy

```powershell
# Tạo dữ liệu (mặc định mode=seed): 26 user + dữ liệu cũ, ~30 giây
.\apache-jmeter-5.6.3\bin\jmeter.bat -n -t plans\JS-8976_JS-9077_Migration_TestData.jmx -l runs\js8976_testdata\seed.jtl -j runs\js8976_testdata\seed.log

# Sau khi chạy 3 script migrate trên Rancher: đối chiếu run mới nhất (hoặc -Jrun=<runId>)
.\apache-jmeter-5.6.3\bin\jmeter.bat -n -t plans\JS-8976_JS-9077_Migration_TestData.jmx -Jmode=verify -l runs\js8976_testdata\verify.jtl -j runs\js8976_testdata\verify.log
```

Kết quả nằm ở `runs/js8976_testdata/<runId>/` (gitignore):
- `test_data.md`: mốc id, **lệnh Rancher theo từng service** (start_id điền sẵn), bảng user + SĐT + kỳ vọng, SQL kiểm tra.
- `manifest.json`: id các row đã tạo + kỳ vọng (dùng cho mode verify). `accounts.json`: tài khoản, mật khẩu, token.
- `verify_report.md`: kết quả mode verify (PASS / FAIL từng user + cờ đánh dấu email / push + row object_id lỗi + row migration của user ngoài run). Trước migrate, 6 PASS là đúng (các case kỳ vọng "không có row").
- `runs/js8976_testdata/latest.txt`: runId mới nhất.

## Các bước trong kịch bản (mode=seed)

| Bước | Việc | Nguồn dữ liệu cũ |
|---|---|---|
| S1 | Đọc `js8976_testdata/scenarios.json`, guest token, ghi mốc id (max id) 4 bảng | - |
| S2 | Đăng ký seeker (`/seeker/fe/register` bằng guest token) + accept consent | QC main |
| S3 | Bật/tắt email nhóm 1-3 | API cũ `mix/fe/api/v1/email-setting/toggle` (trang `/cai-dat-thong-bao.html` QC main) |
| S4 | Bật sẵn loại thông báo ở service mới (case migrate ghi đè) | API mới `communication-settings/notification-settings` |
| S5 | Insert push `notification.notification_settings` + unsubscribe `mail.email_unsubscribe`; Job Alert cũ `seeker.job_saved_search` (web), `seeker.job_alert_search_logs` + `job_alert_search_filters` (app), FB034/FB035 tắt | DB (app cũ / link hủy email / dữ liệu trước release không tạo được từ web) |
| S6 | Ghi manifest, accounts, test_data.md; so số row chờ migrate với kỳ vọng | - |

## Cấu hình

| Property | Mặc định | Ý nghĩa |
|---|---|---|
| `mode` | `seed` | `seed` tạo dữ liệu, `verify` đối chiếu |
| `run` | nội dung `latest.txt` | runId cần verify |
| `apiHost` | `api.vl24hv2.qc.sieuviet-team.com` | Chỉ dùng QC |
| `guestToken` | env `QC_GUEST_TOKEN` / file `qc-guest-token.local` | Guest JWT cho API register |
| `dbEnvFile` | `qc-db.local` (repo) → `D:/_checklist_tc_jira_N_ReleaseNote/.env` | File chứa `QC_DB_HOST`, `QC_DB_PORT`, `QC_DB_USER`, `QC_DB_PASSWORD`. Hoặc truyền `-JdbHost/-JdbUser/-JdbPass` |
| `dbDriverJar` | tự tìm `mariadb-java-client*.jar` (apache-jmeter/lib, `~/.m2`, DBeaver) | Không cần copy driver vào JMeter |
| `tdDir` | `<thư mục jmx>/js8976_testdata` | Thư mục chứa `scenarios.json` và `note_template.md` |

Script Groovy nằm trong file `.jmx` (repo chặn file `.groovy` riêng; không dùng `${...}` trong script vì JMeter sẽ thay biến). Thêm / sửa case: chỉ sửa `js8976_testdata/scenarios.json` (email = `[group, status]` theo thứ tự gọi, `push` / `unsub` = row insert, `preEnable` = loại bật sẵn ở API mới, `expectOff` = loại phải OFF sau migrate). Mode verify tự đọc kỳ vọng từ manifest.

Lệnh Job Alert (`seeker_job_alert_migrate migrate`) không có start_id: xử lý mọi row `is_migrated = 0` trên QC; `test_data.md` ghi số row của người khác đang chờ lúc tạo. Không chạy `rollback` trên QC (xóa toàn bộ `seeker_job_alert`).

Lưu ý: kịch bản ghi dữ liệu vào DB QC dùng chung (chỉ cho user test mới tạo). Mỗi lần chạy seed tạo bộ user mới với mốc id mới; dữ liệu các lần trước không bị sửa.
