'use strict';

// Safe demo: observe when the user clicks an "Exit" button in an AlertDialog.
// This script only logs; it does NOT change behavior.

function safeString(x) {
  try { return String(x); } catch (e) { return '<unprintable>'; }
}

Java.perform(function () {
  console.log('[*] log_exit_click.js loaded');

  // Extra visibility: confirm dialogs are actually shown.
  try {
    var XDialog = Java.use('androidx.appcompat.app.AlertDialog');
    XDialog.show.overload().implementation = function () {
      console.log('[UI] androidx AlertDialog.show() 1');
      return XDialog.show.overload().call(this);
    };
  } catch (e) {
    // ignore
  }

  try {
    var PDialog = Java.use('android.app.AlertDialog');
    PDialog.show.overload().implementation = function () {
      console.log('[UI] platform AlertDialog.show() 2');

      // return undefined
      return PDialog.show.overload().call(this);
    };
  } catch (e) {
    // ignore
  }

  try {
    var Builder = Java.use('androidx.appcompat.app.AlertDialog$Builder');
    var OnClickListener = Java.use('android.content.DialogInterface$OnClickListener');

    function wrapListenerIfExit(label, listener) {
      if (listener === null) return null;
      var isExit = (label || '').toLowerCase().indexOf('exit') !== -1;
      if (!isExit) return null;

      console.log('[UI] Positive button configured: "' + label + '" (wrapping listener)');

      // Unique class name per script load to avoid collisions on repeated spawns.
      var uniqueName = 'com.demo.secureapp.frida.WrappedExitClickListener_' + Date.now();

      var Wrapped = Java.registerClass({
        name: uniqueName,
        implements: [OnClickListener],
        fields: {
          inner: 'android.content.DialogInterface$OnClickListener'
        },
        methods: {
          $init: [
            {
              returnType: 'void',
              argumentTypes: ['android.content.DialogInterface$OnClickListener'],
              implementation: function (inner) {
                this.inner.value = inner;
              }
            }
          ],
          onClick: [
            {
              returnType: 'void',
              argumentTypes: ['android.content.DialogInterface', 'int'],
              implementation: function (dialog, which) {
                console.log('[UI] Exit clicked (which=' + which + ')');
                
                return this.inner.value.onClick(dialog, which);
              }
            }
          ]
        }
      });

      return Wrapped.$new(listener);
    }

    // setPositiveButton(CharSequence, OnClickListener)
    var ovText = Builder.setPositiveButton.overload(
      'java.lang.CharSequence',
      'android.content.DialogInterface$OnClickListener'
    );
    ovText.implementation = function (text, listener) {
      var label = safeString(text);
      console.log('[UI] setPositiveButton(CharSequence): "' + label + '" listener=' + (listener !== null));
      var wrapped = wrapListenerIfExit(label, listener);
      return ovText.call(this, text, wrapped || listener);
    };

    // setPositiveButton(int, OnClickListener)
    var ovRes = Builder.setPositiveButton.overload(
      'int',
      'android.content.DialogInterface$OnClickListener'
    );
    ovRes.implementation = function (resId, listener) {
      var label = '<resId:' + resId + '>';
      console.log('[UI] setPositiveButton(int): ' + label + ' listener=' + (listener !== null));
      var wrapped = wrapListenerIfExit(label, listener);
      return ovRes.call(this, resId, wrapped || listener);
    };

    console.log('[*] Hooked androidx.appcompat.app.AlertDialog$Builder.setPositiveButton(...)');
  } catch (e) {
    console.log('[!] Failed to hook AlertDialog builder: ' + e);
    console.log('[!] If your app uses platform AlertDialog, you may need to hook android.app.AlertDialog$Builder instead.');

    try {
      var PBuilder = Java.use('android.app.AlertDialog$Builder');
      var POnClickListener = Java.use('android.content.DialogInterface$OnClickListener');

      function wrapPlatform(label, listener) {
        if (listener === null) return null;
        var isExit = (label || '').toLowerCase().indexOf('exit') !== -1;
        if (!isExit) return null;

        console.log('[UI] Positive button configured: "' + label + '" (platform builder)');
        var uniqueName = 'com.demo.secureapp.frida.WrappedExitClickListenerP_' + Date.now();

        var Wrapped2 = Java.registerClass({
          name: uniqueName,
          implements: [POnClickListener],
          fields: {
            inner: 'android.content.DialogInterface$OnClickListener'
          },
          methods: {
            $init: [
              {
                returnType: 'void',
                argumentTypes: ['android.content.DialogInterface$OnClickListener'],
                implementation: function (inner) {
                  this.inner.value = inner;
                }
              }
            ],
            onClick: [
              {
                returnType: 'void',
                argumentTypes: ['android.content.DialogInterface', 'int'],
                implementation: function (dialog, which) {
                  console.log('[UI] Exit clicked (which=' + which + ')');
                  return this.inner.value.onClick(dialog, which);
                }
              }
            ]
          }
        });

        return Wrapped2.$new(listener);
      }

      var povText = PBuilder.setPositiveButton.overload(
        'java.lang.CharSequence',
        'android.content.DialogInterface$OnClickListener'
      );
      povText.implementation = function (text, listener) {
        var label = safeString(text);
        console.log('[UI] platform setPositiveButton(CharSequence): "' + label + '" listener=' + (listener !== null));
        var wrapped = wrapPlatform(label, listener);
        return povText.call(this, text, wrapped || listener);
      };

      var povRes = PBuilder.setPositiveButton.overload(
        'int',
        'android.content.DialogInterface$OnClickListener'
      );
      povRes.implementation = function (resId, listener) {
        var label = '<resId:' + resId + '>';
        console.log('[UI] platform setPositiveButton(int): ' + label + ' listener=' + (listener !== null));
        var wrapped = wrapPlatform(label, listener);
        return povRes.call(this, resId, wrapped || listener);
      };

      console.log('[*] Hooked android.app.AlertDialog$Builder.setPositiveButton(...)');
    } catch (e2) {
      console.log('[!] Failed to hook platform AlertDialog builder too: ' + e2);
    }
  }
});
