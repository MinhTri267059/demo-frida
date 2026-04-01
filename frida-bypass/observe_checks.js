'use strict';

// Safe demo: observe (log) common security/environment checks in the demo app.
// This script does NOT bypass or modify return values.

function safeToString(x) {
  try { return String(x); } catch (e) { return '<unprintable>'; }
}

Java.perform(function () {
  console.log('[*] observe_checks.js loaded');

  var Env;
  var Lic;

  try {
    Env = Java.use('com.demo.secureapp.security.EnvironmentChecks');
    console.log('[*] Hooking EnvironmentChecks');

    var origIsRooted = Env.isRooted.overload();
    var origIsEmulator = Env.isEmulator.overload();
    var origIsDebuggerAttached = Env.isDebuggerAttached.overload();

    Env.isRooted.implementation = function () {
      var ret;
      try {
        ret = origIsRooted.call(this);
      } catch (err) {
        console.log('[!] isRooted() original threw: ' + err);
        throw err;
      }
      console.log('[CHECK] isRooted() => ' + ret);
      return ret;
    };

    Env.isEmulator.implementation = function () {
      var ret;
      try {
        ret = origIsEmulator.call(this);
      } catch (err) {
        console.log('[!] isEmulator() original threw: ' + err);
        throw err;
      }
      console.log('[CHECK] isEmulator() => ' + ret);
      return ret;
    };

    Env.isDebuggerAttached.implementation = function () {
      var ret;
      try {
        ret = origIsDebuggerAttached.call(this);
      } catch (err) {
        console.log('[!] isDebuggerAttached() original threw: ' + err);
        throw err;
      }
      console.log('[CHECK] isDebuggerAttached() => ' + ret);
      return ret;
    };
  } catch (e) {
    console.log('[!] Failed to hook EnvironmentChecks: ' + e);
  }

  try {
    Lic = Java.use('com.demo.secureapp.security.LicenseManager');
    console.log('[*] Hooking LicenseManager');

    var origIsLicenseValid = Lic.isLicenseValid.overload('java.lang.String');

    // overload: isLicenseValid(java.lang.String)
    Lic.isLicenseValid.overload('java.lang.String').implementation = function (key) {
      var ret;
      try {
        ret = origIsLicenseValid.call(this, key);
      } catch (err) {
        console.log('[!] isLicenseValid(original) threw: ' + err);
        throw err;
      }
      console.log('[CHECK] isLicenseValid("' + safeToString(key) + '") => ' + ret);
      return ret;
    };
  } catch (e) {
    console.log('[!] Failed to hook LicenseManager: ' + e);
  }
});
