# Thuyết trình: Frida trên Android — CASE 1 & CASE 2

> Mục tiêu: Demo kỹ thuật Frida (dynamic instrumentation) trên Android, bao gồm bypass kiểm tra bảo mật (CASE 1) và monitoring hành vi nghi ngờ (CASE 2).

---

## Slide 1: Tiêu đề

- **Chủ đề:** Frida Dynamic Instrumentation trên Android
- **Case 1:** Bypass kiểm tra bảo mật & unlock premium
- **Case 2:** Malware behavior monitoring (defensive)
- **Thời lượng:** 15–20 phút
- **Người trình bày:** [Tên của bạn]

---

## Slide 2: Frida là gì? (Tóm tắt)

- **Dynamic instrumentation:** Can thiệp vào ứng dụng **khi đang chạy**
- **Inject JavaScript** vào process để:
  - Hook Java/Kotlin methods
  - Thay đổi return value
  - Quan sát tham số và kết quả
- **Hỗ trợ:** Android, iOS, Windows, macOS, Linux
- **Thư viện:** `frida`, `frida-tools` (CLI), `frida-python`

---

## Slide 3: Môi trường demo

- **Android Emulator** (emulator-5554)
- **App:** `com.demo.secureapp` (DemoSecureApp)
- **Frida server** chạy trên emulator
- **Scripts:**
  - `frida-bypass/observe_checks.js` (quan sát)
  - `frida-bypass/unlock_premium.js` (bypass)
  - `malware-monitor/monitor.js` (monitor)
- **CLI:** `frida -D emulator-5554 -f ... -l script.js`

---

## Slide 4: CASE 1 — Mục tiêu

- **App:** SecureVault Pro (lưu trữ tài liệu)
- **Kịch bản:**
  - Free user muốn truy cập premium features
  - App có security checks (root/emulator/debugger)
  - License validation (premium key)
- **Demo:**
  - Observe security checks (không thay đổi)
  - Bypass + unlock premium (thay đổi runtime)

---

## Slide 5: CASE 1 — Kiến trúc app (MainActivity.kt)

```kotlin
private fun checkPremiumAccess(tv: TextView) {
  val rooted = EnvironmentChecks.isRooted()
  val emulator = EnvironmentChecks.isEmulator()
  val debugger = EnvironmentChecks.isDebuggerAttached()

  if (rooted || emulator || debugger) {
    showSecurityAlert(...)
    return
  }

  val isPremium = LicenseManager.isLicenseValid("FREE-USER-2024")
  if (!isPremium) showPremiumRequiredAlert()
  else showPremiumSuccess()
}
```

---

## Slide 6: CASE 1 — Observe script (observe_checks.js)

- **Mục đích:** Log khi các hàm được gọi, không thay đổi hành vi
- **Hook:**
  - `EnvironmentChecks.isRooted()`
  - `EnvironmentChecks.isEmulator()`
  - `EnvironmentChecks.isDebuggerAttached()`
  - `LicenseManager.isLicenseValid()`
- **Chạy:**
  ```bash
  frida -D emulator-5554 -f com.demo.secureapp -l frida-bypass/observe_checks.js
  %resume
  ```

---

## Slide 7: CASE 1 — Observe output (Ví dụ)

```
[*] Hooking EnvironmentChecks
[*] Hooking LicenseManager
[CHECK] isRooted() => false
[CHECK] isEmulator() => true
[CHECK] isDebuggerAttached() => false
[CHECK] isLicenseValid("FREE-USER-2024") => false
```

- **Observations:**
  - Emulator detected → security alert
  - License invalid → premium required dialog

---

## Slide 8: CASE 1 — Bypass script (unlock_premium.js)

- **Mục đích:** Override return values để bypass security + unlock premium
- **Hooks:**
  - `isRooted()` → `false`
  - `isEmulator()` → `false`
  - `isDebuggerAttached()` → `false`
  - `isLicenseValid()` → `true`
  - `showPremiumRequiredAlert()` → suppress (chặn dialog)
- **Chạy:**
  ```bash
  frida -D emulator-5554 -f com.demo.secureapp -l frida-bypass/unlock_premium.js
  %resume
  ```

---

## Slide 9: CASE 1 — Bypass output (Ví dụ)

```
[✓] Security checks bypassed
[✓] Premium license validation bypassed
[+] isRooted() called -> returning false (bypassed)
[+] isEmulator() called -> returning false (bypassed)
[+] isLicenseValid("FREE-USER-2024") called
    Original result: false
    Returning: true (PREMIUM UNLOCKED!) ⭐
```

- **Kết quả:** Premium unlocked, không hiện dialog.

---

## Slide 10: CASE 1 — Bài học & phòng tránh

- **Bài học:**
  - Client-side checks dễ bị bypass
  - Hook có thể thay đổi hành vi mà không cần sửa APK
- **Phòng tránh thực tế:**
  - Enforce premium/quyền ở **server-side**
  - Detection + step-up auth thay vì “exit app”
  - Obfuscation, attestation, telemetry

---

## Slide 11: CASE 2 — Mục tiêu (Defensive)

- **App:** DemoSecureApp có màn hình Test Actions
- **Kịch án:**
  - Malware hoặc app nghi ngờ thực hiện các hành vi nhạy cảm
  - Cần monitor và phát hiện các hành vi đó
- **Demo:**
  - Monitor script chạy song song với app
  - Trigger các hành vi qua Test Actions
  - Observer logs/alerts

---

## Slide 12: CASE 2 — Test Actions (UI)

Các nút trong màn hình Test Actions:

- **Network Request** → `URL.openConnection()`
- **Runtime Exec** → `Runtime.getRuntime().exec()`
- **Read Contacts** → `ContentResolver.query(Contacts)`
- **Get Device ID** → `TelephonyManager.getDeviceId()`
- **Send SMS** → `SmsManager.sendTextMessage()`

---

## Slide 13: CASE 2 — Monitor script (monitor.js)

- **Hook các API Java nhạy cảm:**
  - `SmsManager.sendTextMessage`
  - `ContentResolver.query` (Contacts)
  - `TelephonyManager.getDeviceId`
  - `java.net.URL.openConnection`
  - `java.lang.Runtime.exec`
- **Gửi event về terminal:** `emit('sms', ...)`, `emit('contacts', ...)`
- **Chạy:** `./malware-monitor/run-monitor-cli.sh`

---

## Slide 14: CASE 2 — Monitor output (Ví dụ)

```
[*] monitor.js loaded (Java ready)
[ALERT] SMS sending detected {api: 'SmsManager.sendTextMessage', ...}
[ALERT] Contacts accessed {api: 'ContentResolver.query', ...}
[ALERT] Device ID accessed {api: 'TelephonyManager.getDeviceId', ...}
[ALERT] Network connection opened {api: 'URL.openConnection', ...}
[ALERT] Runtime command execution {api: 'Runtime.exec', ...}
```

---

## Slide 15: CASE 2 — Bài học & ứng dụng

- **Bài học:**
  - Frida có thể dùng cho **defensive monitoring**
  - Hook ở runtime giúp thấy “sự thật” của hành vi app
- **Ứng dụng thực tế:**
  - Threat hunting / malware analysis
  - QA automation (kiểm tra app có leak data không)
  - Incident response (monitor trên thiết bị nghi ngờ)

---

## Slide 16: Tổng kết 2 case

| Case | Mục tiêu | Kỹ thuật | Kết quả |
|------|----------|-----------|---------|
| **CASE 1** | Bypass security & premium | Override return value, suppress dialogs | Premium unlocked |
| **CASE 2** | Monitor suspicious behaviors | Hook API nhạy cảm, emit events | Detect malicious actions |

- **Cả hai đều dùng Frida CLI** (Java bridge sẵn có)
- **Python Frida** có thể gặp `Java is not defined` → dùng CLI wrapper

---

## Slide 17: Threat model & phòng tránh

- **Khi nào attacker cần frida-server?**
  - Thiết bị root/emulator (lab/pentest)
  - Repack APK + nhúng Frida Gadget (không cần root trên máy nạn nhân)
- **Phòng tránh:**
  - Server-side enforcement (premium/quyền)
  - Detection + step-up auth
  - Obfuscation + attestation + telemetry

---

## Slide 18: Q&A

- Câu hỏi thường gặp:
  - “Frida có bị phát hiện không?” → có thể, nhưng không tuyệt đối
  - “Làm sao chống bypass premium?” → enforce server-side
  - “Có cần root không?” → tùy scenario (emulator/rooted device dễ nhất)

---

## Slide 19: Tài liệu tham khảo

- `frida.md` — Frida là gì, threat model, mitigations
- `how_to_run.md` — Step-by-step từ đầu
- `demo-run-guide.md` — Run guide ngắn gọn
- `frida-bypass/README.md` — Scripts CASE 1
- `CASE2-SOLUTION.md` — Giải pháp CASE 2

---

## Slide 20: Cảm ơn

- Cảm ơn đã lắng nghe!
- Repo demo: `frida-demo-project`
- Liên hệ: [email/social]

---
