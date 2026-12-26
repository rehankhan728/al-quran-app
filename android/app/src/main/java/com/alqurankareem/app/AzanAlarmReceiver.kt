package com.alqurankareem.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import androidx.core.content.ContextCompat

class AzanAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        val wakeLock = powerManager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "AlQuranKareem:AzanAlarmWakeLock"
        )
        wakeLock.acquire(15_000L)

        try {
            val prayerKey = intent.getStringExtra(AzanAlarmScheduler.EXTRA_KEY) ?: "fajr"
            val prayerName = intent.getStringExtra(AzanAlarmScheduler.EXTRA_NAME) ?: "Namaz"
            val tradition = intent.getStringExtra(AzanAlarmScheduler.EXTRA_TRADITION) ?: "sunni"
            val azanUrl = intent.getStringExtra(AzanAlarmScheduler.EXTRA_AZAN_URL)
                ?: AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
            val fallbackUrl = intent.getStringExtra(AzanAlarmScheduler.EXTRA_FALLBACK_URL)
                ?: AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
            val isDaily = intent.getBooleanExtra(AzanAlarmScheduler.EXTRA_IS_DAILY, false)
            val hour = intent.getIntExtra(AzanAlarmScheduler.EXTRA_HOUR, -1)
            val minute = intent.getIntExtra(AzanAlarmScheduler.EXTRA_MINUTE, -1)
            val reqCode = intent.getIntExtra(
                AzanAlarmScheduler.EXTRA_REQ_CODE,
                AzanAlarmScheduler.requestCodeFor(prayerKey)
            )
            val assetFile = intent.getStringExtra(AzanAlarmScheduler.EXTRA_ASSET_FILE) ?: ""

            // Start Foreground Service to play loud offline Azan and show Stop/Snooze popup & notification
            val serviceIntent = Intent(context, AzanForegroundService::class.java).apply {
                action = AzanForegroundService.ACTION_START
                putExtra(AzanAlarmScheduler.EXTRA_KEY, prayerKey)
                putExtra(AzanAlarmScheduler.EXTRA_NAME, prayerName)
                putExtra(AzanAlarmScheduler.EXTRA_TRADITION, tradition)
                putExtra(AzanAlarmScheduler.EXTRA_AZAN_URL, azanUrl)
                putExtra(AzanAlarmScheduler.EXTRA_FALLBACK_URL, fallbackUrl)
                putExtra(AzanAlarmScheduler.EXTRA_ASSET_FILE, assetFile)
            }
            ContextCompat.startForegroundService(context, serviceIntent)

            // Automatically schedule tomorrow's exact occurrence so alarms never stop firing
            if (isDaily && hour >= 0 && minute >= 0) {
                AzanAlarmScheduler.scheduleNextDayOccurrence(
                    context = context,
                    key = prayerKey,
                    name = prayerName,
                    hour = hour,
                    minute = minute,
                    tradition = tradition,
                    azanUrl = azanUrl,
                    fallbackUrl = fallbackUrl,
                    requestCode = reqCode,
                    assetFile = assetFile
                )
            }
        } finally {
            if (wakeLock.isHeld) {
                wakeLock.release()
            }
        }
    }
}
