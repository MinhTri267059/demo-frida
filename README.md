# How to Run (Step-by-step)

Tài liệu này hướng dẫn chạy demo từ đầu (Android emulator/device + Frida + 2 case).

## 0) Yêu cầu

- macOS/Linux/Windows có cài:
  - `adb` (Android Platform Tools)
  - Python 3 (cho CASE 2 nếu dùng script wrapper/monitor)
  - Frida tools:

```bash
python3 -m pip install -U frida frida-tools
```

- Một Android emulator hoặc thiết bị (khuyến nghị **emulator** để demo).
- Nếu bạn muốn chạy `frida-server` trên thiết bị: thường cần môi trường có root (emulator/rooted device).

> Lưu ý: Trong repo này, CASE 2 chạy ổn nhất bằng **Frida CLI** (không dùng Python attach Java bridge).

---

## 1) Xác nhận thiết bị / emulator

### 1.1 Kiểm tra `adb`

```bash
adb devices
```

Bạn sẽ thấy kiểu:

- `emulator-5554`

### 1.2 Mở emulator (nếu chưa chạy)

Mở bằng Android Studio Device Manager hoặc `emulator` tool.

---

## 2) Cài và chạy `frida-server` trên Android

> Nếu bạn đang dùng emulator/rooted device, đây là cách phổ biến nhất.

### 2.1 Kiểm tra ABI để tải đúng frida-server

```bash
adb -s emulator-5554 shell getprop ro.product.cpu.abi
```

Ví dụ:

- `x86_64` (nhiều emulator)
- `arm64-v8a` (một số image/thiết bị)

### 2.2 Kiểm tra version Frida trên máy

```bash
frida --version
```

Tải `frida-server` đúng **version** và đúng **ABI** tương ứng.

### 2.3 Push + chmod + chạy frida-server

Giả sử file bạn tải về tên `frida-server` (đã unzip) và đang ở thư mục hiện tại:

```bash
adb -s emulator-5554 push frida-server /data/local/tmp/frida-server
adb -s emulator-5554 shell chmod 755 /data/local/tmp/frida-server
```

Chạy frida-server (tuỳ môi trường):

- Nếu emulator hỗ trợ `adb root`:

```bash
adb -s emulator-5554 root
adb -s emulator-5554 shell /data/local/tmp/frida-server
```

- Nếu cần `su`:

```bash
adb -s emulator-5554 shell su -c /data/local/tmp/frida-server
```

> Giữ terminal chạy frida-server mở (hoặc chạy background) trong lúc bạn demo.

### 2.4 Verify Frida thấy thiết bị

```bash
frida-ls-devices
frida-ps -D emulator-5554
```

Nếu thấy list process là OK.

---

## 3) Build & install app DemoSecureApp

Mở Android Studio:

- `android-demo-app/DemoSecureApp`

Sau đó Build/Run lên emulator.

Package name:

- `com.demo.secureapp`

Nếu muốn build bằng command line (tùy máy bạn có Gradle wrapper ok không):

```bash
./android-demo-app/DemoSecureApp/gradlew -p android-demo-app/DemoSecureApp clean assembleDebug
adb -s emulator-5554 install -r android-demo-app/DemoSecureApp/app/build/outputs/apk/debug/app-debug.apk
```

---

## 4) CASE 1 — Observe / demo hooks (Frida CLI)

### 4.1 Observe checks (không thay đổi hành vi)

Spawn app với script observe:

```bash
frida -D emulator-5554 -f com.demo.secureapp -l frida-bypass/observe_checks.js
```

Nếu Frida spawn và **pause** app, tại prompt gõ:

```text
%resume
```

Kỳ vọng output có dạng:

- `Hooking EnvironmentChecks`
- `Hooking LicenseManager`
- `[CHECK] isEmulator() => true` (trên emulator thường true)

### 4.2 Unlock premium (demo thay đổi hành vi runtime)

```bash
frida -D emulator-5554 -f com.demo.secureapp -l frida-bypass/unlock_premium.js
```

Nếu pause:

```text
%resume
```

Trên app:

- Bấm `🔒 Access Premium Features`
- Quan sát log `isLicenseValid(...)` và hành vi premium.

> Nếu app/logic thay đổi, script có thể cần hook đúng class/method name. (Xem `frida-bypass/README.md`)

---

## 5) CASE 2 — Malware behavior monitor (defensive)

### 5.1 Start app và mở Test Actions

Mở app bình thường, vào màn hình:

- `🧪 Test Actions (CASE 2)`

### 5.2 Chạy monitor bằng Frida CLI wrapper (khuyến nghị)

Từ root repo `frida-demo-project`:

```bash
./malware-monitor/run-monitor-cli.sh
```

Monitor sẽ:

- tìm PID của `com.demo.secureapp`
- attach Frida
- load `malware-monitor/monitor.js`

Bạn sẽ thấy:

- `monitor.js loaded (Java ready)`
- `hooks installed`

### 5.3 Trigger behaviors để thấy alert/log

Trong màn hình Test Actions, bấm:

- Network Request
- Runtime Exec
- Read Contacts
- Get Device ID
- Send SMS

Kỳ vọng terminal in ra event dạng:

- `exec` (Runtime.exec)
- `network` (URL.openConnection)
- `contacts`, `device_id`, `sms`

---

## 6) Troubleshooting nhanh

### 6.1 Frida không thấy device

- Kiểm tra `frida-server` có chạy không
- Dùng đúng device id:

```bash
frida-ls-devices
```

### 6.2 Attach theo package name không được

Dùng PID:

```bash
frida-ps -D emulator-5554 | grep -i demo
frida -D emulator-5554 -p <pid> -l frida-bypass/observe_checks.js
```

### 6.3 Spawn bị lỗi “need Gadget” / jailed Android

Thiết bị không root có thể không cho spawn/inject theo kiểu frida-server.

Hướng xử lý:

- Dùng rooted emulator/device
- Hoặc embed Frida Gadget vào APK (môi trường controlled)

---

## 7) Đọc thêm

- `frida.md` (giải thích Frida là gì, threat model, mitigations)
- `demo-run-guide.md` (run guide theo format ngắn)
- `frida-bypass/README.md` (các script CASE 1)
