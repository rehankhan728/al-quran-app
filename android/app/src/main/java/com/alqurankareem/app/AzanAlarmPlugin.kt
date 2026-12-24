package com.alqurankareem.app

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "AzanAlarm")
class AzanAlarmPlugin : Plugin() {

    private fun areNotificationsGranted(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    @PluginMethod
    fun canScheduleExactAlarms(call: PluginCall) {
        val ret = JSObject()
        ret.put("granted", AzanAlarmScheduler.canScheduleExactAlarms(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun getAlarmStatus(call: PluginCall) {
        val ret = JSObject()
        ret.put("canScheduleExactAlarms", AzanAlarmScheduler.canScheduleExactAlarms(context))
        ret.put("notificationsGranted", areNotificationsGranted())
        ret.put("isRinging", AzanForegroundService.isRinging)
        ret.put("ringingPrayer", AzanForegroundService.currentPrayerKey)
        call.resolve(ret)
    }

    @PluginMethod
    fun requestExactAlarmPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (!AzanAlarmScheduler.canScheduleExactAlarms(context)) {
                try {
                    val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                        data = Uri.parse("package:${context.packageName}")
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(intent)
                } catch (_: Exception) {
                    val fallback = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                        data = Uri.parse("package:${context.packageName}")
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(fallback)
                }
            }
        }
        val ret = JSObject()
        ret.put("granted", AzanAlarmScheduler.canScheduleExactAlarms(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun requestNotificationPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !areNotificationsGranted()) {
            activity?.let {
                ActivityCompat.requestPermissions(
                    it,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    7101
                )
            }
        }
        val ret = JSObject()
        ret.put("granted", areNotificationsGranted())
        call.resolve(ret)
    }

    @PluginMethod
    fun schedulePrayerAlarms(call: PluginCall) {
        val arr = call.getArray("alarms")
        if (arr == null) {
            call.reject("Missing alarms array")
            return
        }

        val items = mutableListOf<ScheduledAzanItem>()
        for (i in 0 until arr.length()) {
            val obj = arr.getJSONObject(i)
            val key = obj.optString("key", "fajr")
            val name = obj.optString("name", key)
            val hour = obj.optInt("hour", 5)
            val minute = obj.optInt("minute", 0)
            val triggerAtMs = obj.optLong("triggerAtMs", 0L)
            val enabled = obj.optBoolean("enabled", false)
            val tradition = obj.optString("tradition", "sunni")
            val azanUrl = obj.optString("azanUrl", AzanAlarmScheduler.DEFAULT_SUNNI_AZAN)
            val fallbackUrl = obj.optString("fallbackUrl", azanUrl)

            items.add(
                ScheduledAzanItem(
                    key = key,
                    name = name,
                    hour = hour,
                    minute = minute,
                    triggerAtMs = triggerAtMs,
                    enabled = enabled,
                    tradition = tradition,
                    azanUrl = azanUrl,
                    fallbackUrl = fallbackUrl,
                    requestCode = AzanAlarmScheduler.requestCodeFor(key)
                )
            )
        }

        AzanAlarmScheduler.saveAndScheduleAlarms(context, items)

        val ret = JSObject()
        ret.put("scheduled", items.count { it.enabled })
        ret.put("canScheduleExactAlarms", AzanAlarmScheduler.canScheduleExactAlarms(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun scheduleTestAlarm(call: PluginCall) {
        val delaySeconds = call.getInt("delaySeconds", 120) ?: 120
        val prayerKey = call.getString("prayerKey", "maghrib") ?: "maghrib"
        val prayerName = call.getString("prayerName", "Test Azan") ?: "Test Azan"
        val tradition = call.getString("tradition", "sunni") ?: "sunni"
        val azanUrl = call.getString("azanUrl", AzanAlarmScheduler.DEFAULT_SUNNI_AZAN)
            ?: AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
        val fallbackUrl = call.getString("fallbackUrl", azanUrl) ?: azanUrl

        AzanAlarmScheduler.scheduleTestAlarm(
            context = context,
            delaySeconds = delaySeconds,
            prayerKey = prayerKey,
            prayerName = prayerName,
            tradition = tradition,
            azanUrl = azanUrl,
            fallbackUrl = fallbackUrl
        )

        val ret = JSObject()
        ret.put("scheduled", true)
        ret.put("delaySeconds", delaySeconds)
        ret.put("canScheduleExactAlarms", AzanAlarmScheduler.canScheduleExactAlarms(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun cancelAllAlarms(call: PluginCall) {
        AzanAlarmScheduler.cancelAllAlarms(context)
        call.resolve()
    }

    @PluginMethod
    fun stopAzan(call: PluginCall) {
        val stopIntent = Intent(context, AzanForegroundService::class.java).apply {
            action = AzanForegroundService.ACTION_STOP
        }
        context.startService(stopIntent)
        call.resolve()
    }
}
