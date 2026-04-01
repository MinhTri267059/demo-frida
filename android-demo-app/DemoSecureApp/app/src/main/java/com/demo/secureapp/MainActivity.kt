package com.demo.secureapp

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.demo.secureapp.security.EnvironmentChecks
import com.demo.secureapp.security.LicenseManager

class MainActivity : AppCompatActivity() {

    private val handler = Handler(Looper.getMainLooper())
    private val checkDelayMs = 600L
    private val exitDelayMs = 600L

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 48, 48, 48)
        }

        val titleTv = TextView(this).apply {
            textSize = 24f
            text = "📱 SecureVault Pro"
            setPadding(0, 0, 0, 32)
        }

        val descTv = TextView(this).apply {
            textSize = 16f
            text = "Your secure document storage\n\nAccount: Free Tier\nStorage: 100MB / 100MB (Full)"
            setPadding(0, 0, 0, 32)
        }

        val premiumBtn = Button(this).apply {
            text = "🔒 Access Premium Features"
            setOnClickListener {
                // This will trigger security checks and premium validation
                handler.postDelayed({
                    checkPremiumAccess(descTv)
                }, 100)
            }
        }

        val testBtn = Button(this).apply {
            text = "🧪 Test Actions (CASE 2)"
            setOnClickListener {
                startActivity(Intent(this@MainActivity, TestActionsActivity::class.java))
            }
        }

        container.addView(titleTv)
        container.addView(descTv)
        container.addView(premiumBtn)
        container.addView(testBtn)
        setContentView(container)

        // Auto-check on launch (delayed for Frida hook installation)
        handler.postDelayed({
            performSecurityChecks(descTv)
        }, checkDelayMs)
    }

    private fun performSecurityChecks(tv: TextView) {
        val rooted = EnvironmentChecks.isRooted()
        val emulator = EnvironmentChecks.isEmulator()
        val debugger = EnvironmentChecks.isDebuggerAttached()

        val failures = mutableListOf<String>()
        if (rooted) failures.add("⚠️ Rooted device detected")
        //if (emulator) failures.add("⚠️ Emulator environment detected")
        if (debugger) failures.add("⚠️ Debugger attached")

        if (failures.isNotEmpty()) {
            showSecurityAlert("Security Warning", failures.joinToString("\n\n") + "\n\nThis app cannot run in an insecure environment.")
            return
        }

        tv.text = "Your secure document storage\n\nAccount: Free Tier\nStorage: 100MB / 100MB (Full)\n\n✅ Security checks passed"
    }

    private fun checkPremiumAccess(tv: TextView) {
        // First, run security checks
        val rooted = EnvironmentChecks.isRooted()
        val emulator = EnvironmentChecks.isEmulator()
        val debugger = EnvironmentChecks.isDebuggerAttached()

        if (rooted || emulator || debugger) {

            val issues = mutableListOf<String>()
            if (rooted) issues.add("rooted device")
            if (emulator) issues.add("emulator")
            if (debugger) issues.add("debugger")
            showSecurityAlert(
                "Access Denied",
                "Premium features cannot be accessed on ${issues.joinToString(", ")}.\n\nPlease use a secure device."
            )
            return
        }

        // Check premium license
        val userLicenseKey = "FREE-USER-2024"  // Simulated free user
        val isPremium = LicenseManager.isLicenseValid(userLicenseKey)

        if (!isPremium) {
            showPremiumRequiredAlert()
        } else {
            tv.text = "Your secure document storage\n\nAccount: Premium ⭐\nStorage: Unlimited\n\n✅ Premium features unlocked!"
            AlertDialog.Builder(this)
                .setTitle("✅ Premium Access")
                .setMessage("Welcome to Premium!\n\n• Unlimited storage\n• Advanced encryption\n• Priority support")
                .setPositiveButton("OK", null)
                .show()
        }
    }

    private fun showSecurityAlert(title: String, message: String) {
        AlertDialog.Builder(this)
            .setTitle(title)
            .setMessage(message)
            .setCancelable(false)
            .setPositiveButton("Exit App") { _, _ ->
                handler.postDelayed({
                    finishAffinity()
                    kotlin.system.exitProcess(0)
                }, exitDelayMs)
            }
            .show()
    }

    private fun showPremiumRequiredAlert() {
        AlertDialog.Builder(this)
            .setTitle("🔒 Premium Required")
            .setMessage("This feature requires a Premium subscription.\n\nYour account: Free Tier\n\nUpgrade to Premium to unlock:\n• Unlimited storage\n• Advanced encryption\n• Cloud sync\n• Priority support")
            .setCancelable(false)
            .setPositiveButton("Exit App") { _, _ ->
                handler.postDelayed({
                    finishAffinity()
                    kotlin.system.exitProcess(0)
                }, exitDelayMs)
            }
            .setNegativeButton("Maybe Later", null)
            .show()
    }
}
