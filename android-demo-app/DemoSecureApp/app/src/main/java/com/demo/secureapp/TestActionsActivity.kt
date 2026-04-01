package com.demo.secureapp

import android.annotation.SuppressLint
import android.content.ContentResolver
import android.net.Uri
import android.os.Bundle
import android.os.StrictMode
import android.provider.ContactsContract
import android.telephony.SmsManager
import android.telephony.TelephonyManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import java.net.URL

class TestActionsActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Allow a simple network demo on main thread (demo-only).
        StrictMode.setThreadPolicy(
            StrictMode.ThreadPolicy.Builder()
                .permitNetwork()
                .build()
        )

        val logView = TextView(this).apply {
            textSize = 14f
            setPadding(32, 32, 32, 32)
            text = "Test Actions (for CASE 2)\n\nUse buttons to trigger suspicious APIs.\n"
        }

        val inputField = EditText(this).apply {
            hint = "Nhập text để test (sẽ được hook)"
            setPadding(16, 16, 16, 16)
        }

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(32, 32, 32, 32)
        }

        fun addButton(title: String, onClick: () -> Unit) {
            val b = Button(this).apply {
                text = title
                setOnClickListener {
                    try {
                        onClick()
                    } catch (t: Throwable) {
                        showError(t)
                    }
                }
            }
            container.addView(b)
        }

        fun appendLog(line: String) {
            logView.append("\n$line")
        }

        addButton("Open network connection (URL.openConnection)") {
            val url = URL("https://example.com/")
            url.openConnection().getInputStream().use {
                // read a tiny amount
                val buf = ByteArray(64)
                it.read(buf)
            }
            appendLog("Network: opened https://example.com/")
        }

        addButton("Execute command (Runtime.exec)") {
            val p = Runtime.getRuntime().exec(arrayOf("sh", "-c", "id"))
            p.inputStream.use { it.readBytes() }
            p.waitFor()
            appendLog("Exec: ran 'id'")
        }

        addButton("Read device id (TelephonyManager.getDeviceId/getImei)") {
            val tm = getSystemService(TELEPHONY_SERVICE) as TelephonyManager
            @SuppressLint("MissingPermission", "HardwareIds")
            val value = try {
                tm.deviceId
            } catch (_: Throwable) {
                try {
                    tm.imei
                } catch (t: Throwable) {
                    "<error: ${t.javaClass.simpleName}>"
                }
            }
            appendLog("DeviceId: $value")
        }

        addButton("Query contacts (ContentResolver.query)") {
            val cr: ContentResolver = contentResolver
            val uri: Uri = ContactsContract.Contacts.CONTENT_URI
            cr.query(uri, null, null, null, null)?.use {
                appendLog("Contacts: query executed, count=${it.count}")
            } ?: appendLog("Contacts: query returned null")
        }

        addButton("Send SMS (SmsManager.sendTextMessage)") {
            // Demo destination number. On emulator it might not actually deliver.
            val dest = "5554"
            val text = "DEMO SMS"
            SmsManager.getDefault().sendTextMessage(dest, null, text, null, null)
            appendLog("SMS: sendTextMessage(dest=$dest)")
        }

        addButton("Log input field text") {
            val txt = inputField.text.toString()
            appendLog("Input field text: \"$txt\"")
        }

        addButton("Clear log") {
            logView.text = "Test Actions (for CASE 2)\n\nUse buttons to trigger suspicious APIs.\n"
        }

        val root = ScrollView(this)
        root.addView(LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(inputField)
            addView(container)
            addView(logView)
        })

        setContentView(root)
    }

    private fun showError(t: Throwable) {
        AlertDialog.Builder(this)
            .setTitle("Error")
            .setMessage(t.toString())
            .setPositiveButton("OK", null)
            .show()
    }
}
