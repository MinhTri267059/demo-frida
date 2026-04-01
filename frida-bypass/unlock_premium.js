'use strict';

/**
 * CASE 1 - Premium Feature Bypass Demo
 * 
 * This script bypasses security checks and unlocks premium features
 * in the SecureVault Pro demo app.
 * 
 * Usage:
 *   frida -U -f com.demo.secureapp -l frida-bypass/unlock_premium.js --no-pause
 * 
 * Or attach to running app:
 *   frida -U -n com.demo.secureapp -l frida-bypass/unlock_premium.js
 */

console.log('[*] Premium Unlock Script Loading...');

setTimeout(() => {
  Java.perform(() => {
    console.log('[*] Java bridge ready, installing hooks...\n');

    // ========================================
    // 1) Bypass Security Checks
    // ========================================
    
    try {
      const EnvironmentChecks = Java.use('com.demo.secureapp.security.EnvironmentChecks');
      
      // Bypass root detection
      EnvironmentChecks.isRooted.implementation = function() {
        console.log('[+] isRooted() called -> returning false (bypassed)');
        return false;
      };
      
      // Bypass emulator detection
      EnvironmentChecks.isEmulator.implementation = function() {
        console.log('[+] isEmulator() called -> returning false (bypassed)');
        return false;
      };
      
      // Bypass debugger detection
      EnvironmentChecks.isDebuggerAttached.implementation = function() {
        console.log('[+] isDebuggerAttached() called -> returning false (bypassed)');
        return false;
      };
      
      console.log('[✓] Security checks bypassed\n');
    } catch (e) {
      console.log('[!] Error hooking EnvironmentChecks:', e);
    }

    // ========================================
    // 2) Bypass Premium License Validation
    // ========================================
    
    try {
      const LicenseManager = Java.use('com.demo.secureapp.security.LicenseManager');

      const isLicenseValidOriginal = LicenseManager.isLicenseValid;
      LicenseManager.isLicenseValid.implementation = function (key) {
        let originalResult = false;
        try {
          originalResult = isLicenseValidOriginal.call(this, key);
        } catch (_) {
        }
        console.log(`[+] isLicenseValid("${key}") called`);
        console.log(`    Original result: ${originalResult}`);
        console.log('    Returning: true (PREMIUM UNLOCKED!) ⭐');
        return true;
      };
      
      console.log('[✓] Premium license validation bypassed\n');
    } catch (e) {
      console.log('[!] Error hooking LicenseManager:', e);
    }

    // ========================================
    // 2b) Suppress "Premium Required" dialog
    // ========================================

    try {
      const MainActivity = Java.use('com.demo.secureapp.MainActivity');
      if (MainActivity.showPremiumRequiredAlert) {
        MainActivity.showPremiumRequiredAlert.implementation = function () {
          console.log('[+] showPremiumRequiredAlert() called -> suppressed');
          return;
        };
        console.log('[✓] Premium-required dialog suppressed\n');
      }
    } catch (e) {
      console.log('[!] Error hooking MainActivity.showPremiumRequiredAlert:', e);
    }

    // ========================================
    // 3) Optional: Hook AlertDialog to prevent exit
    // ========================================
    
    try {
      const AlertDialogBuilder = Java.use('androidx.appcompat.app.AlertDialog$Builder');
      
      const originalShow = AlertDialogBuilder.show;
      AlertDialogBuilder.show.implementation = function() {
        const dialog = originalShow.call(this);
        console.log('[*] AlertDialog.show() intercepted');
        return dialog;
      };
      
      console.log('[✓] AlertDialog hooks installed\n');
    } catch (e) {
      console.log('[!] Error hooking AlertDialog:', e);
    }

    console.log('═══════════════════════════════════════════════════');
    console.log('🎉 Premium Unlock Script Ready!');
    console.log('═══════════════════════════════════════════════════');
    console.log('');
    console.log('Now you can:');
    console.log('  1. Open the app');
    console.log('  2. Tap "🔒 Access Premium Features"');
    console.log('  3. Enjoy unlimited premium access! ⭐');
    console.log('');
    console.log('All security checks and license validation are bypassed.');
    console.log('═══════════════════════════════════════════════════\n');
  });
}, 1000);
