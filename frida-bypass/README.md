# CASE 1 - Frida Bypass Scripts

## Scripts Overview

### 1. `observe_checks.js` - Safe Observation (Recommended)
**Purpose:** Observe security checks without modifying app behavior.

**What it does:**
- Logs when security check methods are called
- Shows the original return values
- Does NOT modify app behavior
- Safe for learning and demonstration

**Usage:**
```bash
# Spawn app with observation
frida -U -f com.demo.secureapp -l frida-bypass/observe_checks.js

# Or attach to running app
frida -U -n com.demo.secureapp -l frida-bypass/observe_checks.js
```

If Frida pauses the app after spawning, you will get a Frida prompt. Run:

```text
%resume
```

**Expected Output:**
```
[*] isRooted() called -> returned: true
[*] isEmulator() called -> returned: true
[*] isDebuggerAttached() called -> returned: false
[*] isLicenseValid("FREE-USER-2024") called -> returned: false
```

---

### 2. `unlock_premium.js` - Premium Feature Bypass
**Purpose:** Bypass security checks and unlock premium features.

**What it does:**
- ✅ Bypasses root detection → returns `false`
- ✅ Bypasses emulator detection → returns `false`
- ✅ Bypasses debugger detection → returns `false`
- ✅ Bypasses license validation → returns `true` (unlocks premium)

**Usage:**
```bash
# Spawn app with bypass
frida -U -f com.demo.secureapp -l frida-bypass/unlock_premium.js

# Or attach to running app
frida -U -n com.demo.secureapp -l frida-bypass/unlock_premium.js
```

If Frida pauses the app after spawning, run:

```text
%resume
```

**Demo Flow:**
1. Run the bypass script
2. Open the app (or it will auto-launch)
3. Tap "🔒 Access Premium Features"
4. ✨ Premium features unlocked! No "Premium Required" alert

**Expected Output:**
```
[✓] Security checks bypassed
[✓] Premium license validation bypassed
🎉 Premium Unlock Script Ready!

[+] isRooted() called -> returning false (bypassed)
[+] isEmulator() called -> returning false (bypassed)
[+] isLicenseValid("FREE-USER-2024") called
    Original result: false
    Returning: true (PREMIUM UNLOCKED!) ⭐
```

---

### 3. `log_exit_click.js` - Exit Button Logger
**Purpose:** Log when the "Exit App" button is clicked in alerts.

**Usage:**
```bash
frida -U -n com.demo.secureapp -l frida-bypass/log_exit_click.js
```

---

## App Scenario - SecureVault Pro

**App Description:**
- 📱 SecureVault Pro - Secure document storage app
- Free Tier: 100MB storage (full)
- Premium Tier: Unlimited storage + advanced features

**Security Checks:**
1. Root detection
2. Emulator detection
3. Debugger detection
4. Premium license validation

**User Flow (Without Bypass):**
1. Open app → Security checks run automatically
2. If emulator/root detected → "Security Warning" alert
3. Tap "🔒 Access Premium Features"
4. License check: `FREE-USER-2024` → Invalid
5. Show "Premium Required" alert with "Exit App" button

**User Flow (With Bypass):**
1. Run `unlock_premium.js` script
2. Open app → Security checks bypassed (no alert)
3. Tap "🔒 Access Premium Features"
4. License check bypassed → Premium unlocked! ⭐
5. Show success message: "Welcome to Premium!"

---

## Educational Purpose

These scripts demonstrate:
- **Dynamic instrumentation** with Frida
- **Method hooking** in Android apps
- **Return value manipulation**
- **Security bypass techniques** (for educational purposes only)

⚠️ **Important:** These scripts are for educational and research purposes only. Do not use on apps you don't own or have permission to test.

---

## Troubleshooting

**Script doesn't load:**
- Ensure frida-server is running on device
- Check Frida version matches between client and server
- Use `--no-pause` flag when spawning

**Hooks not working:**
- Verify package name: `com.demo.secureapp`
- Check if app is running: `frida-ps -U | grep demo`
- Try attaching instead of spawning

**Java bridge not available:**
- Use Frida CLI (not Python Frida)
- Wait a moment after app launch before triggering features
- Check script uses `setTimeout` wrapper for Java.perform
