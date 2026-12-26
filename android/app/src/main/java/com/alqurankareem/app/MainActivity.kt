package com.alqurankareem.app

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.OnBackPressedCallback
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {

    private var promptedExactAlarmThisLaunch = false
    private var promptedBatteryThisLaunch = false
    private var waitingForNotifResult = false

    override fun onCreate(savedInstanceState: Bundle?) {
        // Register our native Kotlin AlarmManager plugin before BridgeActivity initializes
        registerPlugin(AzanAlarmPlugin::class.java)
        super.onCreate(savedInstanceState)

        setupBackNavigation()
        requestPermissionsSequentially()
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val webView = bridge?.webView
                if (webView == null) {
                    finish()
                    return
                }
                webView.evaluateJavascript(
                    "(function(){ return (window.__aqkHandleAndroidBack ? window.__aqkHandleAndroidBack() : 'exit'); })();"
                ) { result ->
                    val cleaned = result?.trim()?.removeSurrounding("\"") ?: "exit"
                    if (cleaned == "exit") {
                        finish()
                    }
                }
            }
        })
    }

    override fun onResume() {
        super.onResume()
        if (waitingForNotifResult) return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            AzanAlarmScheduler.canScheduleExactAlarms(this)
        ) {
            promptBatteryOptimizationIfNeeded()
        }
    }

    private fun requestPermissionsSequentially() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                waitingForNotifResult = true
                ActivityCompat.requestPermissions(
                    this,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    7101
                )
                return
            }
        }
        promptExactAlarmIfNeeded()
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 7101) {
            waitingForNotifResult = false
            promptExactAlarmIfNeeded()
        }
    }

    private fun promptExactAlarmIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !promptedExactAlarmThisLaunch) {
            if (!AzanAlarmScheduler.canScheduleExactAlarms(this)) {
                promptedExactAlarmThisLaunch = true
                try {
                    val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                        data = Uri.parse("package:$packageName")
                    }
                    startActivity(intent)
                    return
                } catch (_: Exception) {
                    try {
                        startActivity(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM))
                        return
                    } catch (_: Exception) {
                        // Continue to battery prompt if OEM hides exact alarm screen
                    }
                }
            }
        }
        promptBatteryOptimizationIfNeeded()
    }

    private fun promptBatteryOptimizationIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !promptedBatteryThisLaunch) {
            if (!AzanAlarmScheduler.isIgnoringBatteryOptimizations(this)) {
                promptedBatteryThisLaunch = true
                try {
                    val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                        data = Uri.parse("package:$packageName")
                    }
                    startActivity(intent)
                } catch (_: Exception) {
                    // Fallback if OEM disables direct dialog
                }
            }
        }
    }
}
