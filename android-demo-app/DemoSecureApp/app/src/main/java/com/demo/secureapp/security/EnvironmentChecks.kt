package com.demo.secureapp.security

import android.os.Build
import android.os.Debug
import java.io.File

object EnvironmentChecks {

    fun isRooted(): Boolean {
        val rootIndicators = arrayOf(
            "/system/bin/su",
            "/system/xbin/su",
            "/sbin/su",
            "/system/app/Superuser.apk",
            "/system/app/Magisk.apk"
        )

        return rootIndicators.any { path -> File(path).exists() }
    }

    fun isEmulator(): Boolean {
        val fp = Build.FINGERPRINT ?: ""
        val model = Build.MODEL ?: ""
        val brand = Build.BRAND ?: ""
        val device = Build.DEVICE ?: ""
        val product = Build.PRODUCT ?: ""
        val manufacturer = Build.MANUFACTURER ?: ""

        val suspect = listOf(fp, model, brand, device, product, manufacturer).joinToString("|").lowercase()

        return (
            fp.startsWith("generic") ||
                fp.lowercase().contains("vbox") ||
                fp.lowercase().contains("test-keys") ||
                model.lowercase().contains("emulator") ||
                model.lowercase().contains("android sdk built for") ||
                manufacturer.lowercase().contains("genymotion") ||
                brand.startsWith("generic") && device.startsWith("generic") ||
                product.lowercase().contains("sdk") ||
                suspect.contains("goldfish") ||
                suspect.contains("ranchu")
            )
    }

    fun isDebuggerAttached(): Boolean {
        return Debug.isDebuggerConnected() || Debug.waitingForDebugger()
    }
}
