# Dữ liệu test migrate Communication Settings - run {{RUN}}

**Tạo lúc (giờ DB QC):** {{STARTED}} · **Trạng thái:** đã tạo dữ liệu nguồn, CHƯA migrate.
**Sinh bởi:** `plans/JS-8976_JS-9077_Migration_TestData.jmx` (mode=seed). Đối chiếu sau migrate: chạy lại jmx với `-Jmode=verify`.

**Môi trường:** dữ liệu cũ tạo trên **QC main** (email: API cũ `mix/fe/api/v1/email-setting/toggle` = trang https://seeker.vl24hv2.qc.sieuviet-team.com/cai-dat-thong-bao.html; push và unsubscribe cũ không có giao diện web nên insert DB đúng định dạng row thật). Xem kết quả trên **giao diện mới mr-815** https://mr-815-seeker.vl24hv2.qc.sieuviet-team.com/cai-dat-thong-bao.html và **API mới** `GET https://api.vl24hv2.qc.sieuviet-team.com/communication-settings/notification-settings`.
**Đăng nhập:** SĐT + OTP SMS `1111` (tài khoản + token: `accounts.json` cùng thư mục). User chưa verify email.

**Mốc id = start_id:** `mix.email_setting` **{{B_EMAIL}}** · `notification.notification_settings` **{{B_PUSH}}** · `mail.email_unsubscribe` **{{B_UNSUB}}** · `communication_settings.user_notification_settings` {{B_TARGET}}.
**Row đang chờ migrate trên DB sau mốc** (lúc tạo xong): email {{PEND_EMAIL}} · push {{PEND_PUSH}} · unsubscribe {{PEND_UNSUB}} (kỳ vọng {{EXP_EMAIL}} / {{EXP_PUSH}} / {{EXP_UNSUB}} + số row object_id lỗi; lệch nhiều hơn nghĩa là có row của người khác sau mốc).

## Lệnh chạy trên Rancher

Rancher → cluster **staging** → namespace **`vl24hv2-qc`** → Workloads → Pods → lọc tên → **⋮ → Execute Shell** → chọn container (góc dưới trái). Thư mục `/app`.
Trước khi chạy thật: secret JWT của 3 service phải trùng `JWT_SECRET_KEY` của communication-settings (lỗi JWT thì DB không đổi).

| Thứ tự | Service | Pod | Container | Dry-run (không ghi DB) | Chạy thật | Kỳ vọng |
|---|---|---|---|---|---|---|
| 1 | service-notification (push) | `service-notification-…` (pod chính, không chọn `-cron`, `-queue`) | `nestjs-backend` | `node communication_migrate.js --dry-run --start-id {{B_PUSH}} --limit 0` | `node communication_migrate.js --start-id {{B_PUSH}} --limit 0` | {{EXP_PUSH}} row của {{EXP_PUSH_USERS}} user |
| 2 | service-mix (email) | `service-mix-queue-…` (pod `service-mix` chính không có shell) | `php-backend-queue` | `php public/cli.php migrate_email_setting_to_notification dryRun {{B_EMAIL}} 0` | `php public/cli.php migrate_email_setting_to_notification run {{B_EMAIL}} 0` | {{EXP_EMAIL}} row |
| 3 | service-mail (unsubscribe) | `service-mail-…` | container PHP có shell | `php public/cli.php migrate_email_unsubscribe_to_notification dryRun {{B_UNSUB}} 0` | `php public/cli.php migrate_email_unsubscribe_to_notification run {{B_UNSUB}} 0` | {{EXP_UNSUB}} row hợp lệ (+ mã viết thường tùy Q4; object_id lỗi không tạo dữ liệu) |
| 4 | service-seeker (Job Alert) | `service-seeker-…` (QA chưa vào xem tên pod) | container PHP có shell | `php public/cli.php seeker_job_alert_migrate migrate --dry-run` | `php public/cli.php seeker_job_alert_migrate migrate` | web {{JA_WEB}} row, app {{JA_APP_SEL}} row (người khác đang chờ lúc tạo: web {{JA_OTHERS_WEB}}, app {{JA_OTHERS_APP}}) |

- Tham số `[start_id] [limit]`: limit 0 = chạy hết, không truyền = chỉ 200 row. Script chỉ xử lý id > start_id.
- Chạy push trước, email sau (case thứ tự ngược JS-8976 F07), unsubscribe, cuối cùng Job Alert (service-seeker).
- Lệnh Job Alert **không có start_id**: xử lý mọi row `is_migrated = 0` trên QC (lúc tạo dữ liệu, của người khác: web {{JA_OTHERS_WEB}}, app {{JA_OTHERS_APP}}). Cần service-notification có API `check-bulk` cho FB034/FB035 và `JWT_SECRET_KEY` của service-seeker trùng service-notification. **Không chạy `seeker_job_alert_migrate rollback` trên QC**: lệnh xóa toàn bộ bảng `seeker_job_alert` dùng chung. Script unsubscribe không đánh dấu row đã chạy: luôn truyền start_id.
- Kiểm tra file có trong container: `ls app/tasks | grep -i Migrate` (PHP), `ls communication_migrate.js` (node).

## Tài khoản và kỳ vọng sau migrate

Dấu `*` = row không đủ điều kiện migrate (không được đánh dấu, không tạo dữ liệu).

| User | user_id | SĐT | Mục đích | Dữ liệu nguồn | Kỳ vọng OFF trên bản mới | Flow |
|---|---|---|---|---|---|---|
{{TABLE}}

## SQL

```sql
-- A. Nguồn email (id {{EMAIL_MIN}}-{{EMAIL_MAX}}): subscribe_status 2 = tắt; trước migrate is_communication_migrated NULL, sau migrate = 1 với row tắt
SELECT id, user_id, email_group_id, subscribe_status, is_communication_migrated, update_ts
FROM mix.email_setting WHERE id BETWEEN {{EMAIL_MIN}} AND {{EMAIL_MAX}} ORDER BY id;

-- B. Nguồn push (id {{PUSH_MIN}}-{{PUSH_MAX}}): sau migrate row đủ điều kiện = 1, row có dấu * = NULL; updated_at không đổi
SELECT id, user_id, template_code, channel, is_enabled, user_type, deleted_at, is_communication_migrated, updated_at
FROM notification.notification_settings WHERE id BETWEEN {{PUSH_MIN}} AND {{PUSH_MAX}} ORDER BY id;

-- C. Nguồn unsubscribe (id {{UNSUB_MIN}}-{{UNSUB_MAX}})
SELECT id, object_id, object_type, mail_template_code, status FROM mail.email_unsubscribe WHERE id BETWEEN {{UNSUB_MIN}} AND {{UNSUB_MAX}} ORDER BY id;

-- D. Số row script sẽ chọn (so với log dry-run)
SELECT 'email' src, COUNT(*) FROM mix.email_setting WHERE subscribe_status = 2 AND is_communication_migrated IS NULL AND id > {{B_EMAIL}}
UNION ALL SELECT 'push', COUNT(*) FROM notification.notification_settings WHERE is_enabled = 0 AND user_type = 1 AND channel = 0 AND deleted_at IS NULL
  AND is_communication_migrated IS NULL AND id > {{B_PUSH}} AND template_code NOT IN ('FB034','FB035')
UNION ALL SELECT 'unsubscribe (seeker, status 1)', COUNT(*) FROM mail.email_unsubscribe WHERE status = 1 AND object_type = 'seeker' AND id > {{B_UNSUB}};

-- E. Bảng mới: trước migrate chỉ có row bật sẵn (id {{PRE_IDS}}); sau migrate so với cột "Kỳ vọng OFF"
SELECT user_id,
       GROUP_CONCAT(CONCAT(notification_id, IF(channel_id = 1, '/Email', '/Push'), IF(is_disabled = 1, '', '(ON)')) ORDER BY notification_id, channel_id) AS types,
       GROUP_CONCAT(DISTINCT created_source) AS sources, COUNT(*) AS n_rows
FROM communication_settings.user_notification_settings
WHERE user_id IN ({{USER_IN}}) GROUP BY user_id ORDER BY user_id;

-- F. Row migration của user KHÔNG thuộc run này (kỳ vọng 0)
SELECT id, user_id, notification_id, created_source, created_at FROM communication_settings.user_notification_settings
WHERE created_source = 'migration' AND created_at >= '{{STARTED}}' AND user_id NOT IN ({{USER_IN}});

-- G. object_id lỗi không tạo row (kỳ vọng 0)
SELECT * FROM communication_settings.user_notification_settings WHERE user_id IN ({{ORPHAN_IDS}});
```

## Job Alert (migrate service-seeker, JS-8780 / Plan migrate phần A)

Kỳ vọng tổng: {{JA_ACTIVE}} alert active, {{JA_DELETED}} alert soft-delete (status 99). Tần suất: web 1, 2 -> 2 ngày; 3, 4 -> 7 ngày; app -> 2 ngày. Email = allow_alert (web), 0 (app). App = 0 (web); app = 1 nếu push Job Alert (FB034/FB035) đang bật. Trùng (q lower + trim, tỉnh) giữa 2 nguồn: bản mới hơn thắng. Tối đa 10 alert active / seeker.
Xem trên giao diện mới: mr-815 → Cài đặt thông báo → mục "Thông báo việc làm đã lưu" (đăng nhập SĐT + OTP 1111).

| User | user_id | SĐT | Mục đích | Dữ liệu cũ | Kỳ vọng sau migrate (tần suất/Email/App) | Flow |
|---|---|---|---|---|---|---|
{{JA_TABLE}}

```sql
-- H. Nguồn Job Alert: web (id {{JA_WEB_MIN}}-{{JA_WEB_MAX}}) và app (id {{JA_APP_MIN}}-{{JA_APP_MAX}}); trước migrate is_migrated = 0
SELECT id, seeker_id, query, allow_alert, frequency, created_at, is_migrated FROM seeker.job_saved_search WHERE id BETWEEN {{JA_WEB_MIN}} AND {{JA_WEB_MAX}} ORDER BY seeker_id, created_at;
SELECT id, seeker_id, keyword, search_context, status, created_source, created_at, is_migrated FROM seeker.job_alert_search_logs WHERE id BETWEEN {{JA_APP_MIN}} AND {{JA_APP_MAX}} ORDER BY seeker_id, created_at;

-- I. Số row lệnh Job Alert sẽ chọn (toàn QC, không có start_id): kỳ vọng web {{JA_PEND_WEB}}, app {{JA_PEND_APP}}
SELECT 'web' src, COUNT(*) FROM seeker.job_saved_search WHERE is_migrated = 0
UNION ALL SELECT 'app', COUNT(*) FROM seeker.job_alert_search_logs WHERE is_migrated = 0 AND status = 'ACTIVE' AND created_source = 'app';

-- J. Sau migrate: alert của từng seeker
SELECT seeker_id, id, search_context, frequency, is_email_enable, is_app_enable, migrated_from, migrated_id, created_source, status
FROM seeker.seeker_job_alert WHERE seeker_id IN ({{JA_SEEKER_IN}}) ORDER BY seeker_id, status, id;
```

Thư mục run: `{{RUN_DIR}}`
