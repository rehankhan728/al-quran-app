package com.alqurankareem.app

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {

    private var promptedExactAlarmThisLaunch = false

    override fun onCreate(savedInstanceState: Bundle?) {
        // Register our native Kotlin AlarmManager plugin before BridgeActivity initializes
        registerPlugin(AzanAlarmPlugin::class.java)
        super.onCreate(savedInstanceState)

        requestNotificationPermissionIfNeeded()
        checkAndPromptExactAlarmPermission()
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                ActivityCompat.requestPermissions(
                    this,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    7101
                )
            }
        }
    }

    private fun checkAndPromptExactAlarmPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !promptedExactAlarmThisLaunch) {
            if (!AzanAlarmScheduler.canScheduleExactAlarms(this)) {
                promptedExactAlarmThisLaunch = true
                try {
                    val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                        data = Uri.parse("package:$packageName")
                    }
                    startActivity(intent)
                } catch (_: Exception) {
                    // Fallback if manufacturer hides the exact alarm screen
                }
            }
        }
    }
}
