package com.demo.secureapp.security

object LicenseManager {

    fun isLicenseValid(licenseKey: String): Boolean {
        // Toy check for demo purposes.
        // In real apps this would be server-backed and include cryptographic verification.
        return licenseKey == "DEMO-1234"
    }
}
