package com.alqurankareem.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.util.Log
import androidx.core.app.NotificationCompat

class AzanForegroundService : Service() {

    companion object {
        private const val TAG = "AzanForegroundService"
        const val CHANNEL_ID = "azan_alarm_channel_v1"
        const val NOTIFICATION_ID = 4401

        const val ACTION_START = "com.alqurankareem.app.AZAN_ACTION_START"
        const val ACTION_STOP = "com.alqurankareem.app.AZAN_ACTION_STOP"
        const val ACTION_SNOOZE = "com.alqurankareem.app.AZAN_ACTION_SNOOZE"

        @Volatile
        var isRinging: Boolean = false
            private set

        @Volatile
        var currentPrayerKey: String? = null
            private set

        @Volatile
        var currentPrayerName: String? = null
            private set
    }

    private var mediaPlayer: MediaPlayer? = null
    private var wakeLock: PowerManager.WakeLock? = null

    private var activePrayerKey: String = "fajr"
    private var activePrayerName: String = "Namaz"
    private var activeTradition: String = "sunni"
    private var activeAzanUrl: String = AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
    private var activeFallbackUrl: String = AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
    private var activeAssetFile: String = ""

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action ?: ACTION_START

        when (action) {
            ACTION_STOP -> {
                stopAlarmAndService()
                return START_NOT_STICKY
            }
            ACTION_SNOOZE -> {
                AzanAlarmScheduler.scheduleSnooze(
                    context = this,
                    prayerKey = activePrayerKey,
                    prayerName = activePrayerName.replace(" (Snooze)", ""),
                    tradition = activeTradition,
                    azanUrl = activeAzanUrl,
                    fallbackUrl = activeFallbackUrl,
                    snoozeMinutes = 5,
                    assetFile = activeAssetFile
                )
                stopAlarmAndService()
                return START_NOT_STICKY
            }
            else -> {
                activePrayerKey = intent?.getStringExtra(AzanAlarmScheduler.EXTRA_KEY) ?: "fajr"
                activePrayerName = intent?.getStringExtra(AzanAlarmScheduler.EXTRA_NAME) ?: "Namaz"
                activeTradition = intent?.getStringExtra(AzanAlarmScheduler.EXTRA_TRADITION) ?: "sunni"
                activeAzanUrl = intent?.getStringExtra(AzanAlarmScheduler.EXTRA_AZAN_URL)
                    ?: AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
                activeFallbackUrl = intent?.getStringExtra(AzanAlarmScheduler.EXTRA_FALLBACK_URL)
                    ?: AzanAlarmScheduler.DEFAULT_SUNNI_AZAN
                activeAssetFile = intent?.getStringExtra(AzanAlarmScheduler.EXTRA_ASSET_FILE) ?: ""

                isRinging = true
                currentPrayerKey = activePrayerKey
                currentPrayerName = activePrayerName

                acquireWakeLock()
                createNotificationChannel()
                val notification = buildAlarmNotification()

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startForeground(
                        NOTIFICATION_ID,
                        notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                    )
                } else {
                    startForeground(NOTIFICATION_ID, notification)
                }

                launchLockScreenPopup()
                playAzanAudio(attempt = 0)
            }
        }

        return START_NOT_STICKY
    }

    private fun acquireWakeLock() {
        releaseWakeLock()
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = pm.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "AlQuranKareem:AzanPlaybackWakeLock"
        ).apply {
            acquire(4 * 60_000L) // Safety auto-release after 4 minutes
        }
    }

    private fun releaseWakeLock() {
        try {
            wakeLock?.let {
                if (it.isHeld) it.release()
            }
        } catch (_: Exception) {
        }
        wakeLock = null
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Azan Alarm",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Exact prayer time Azan alarm notifications with Stop & Snooze"
                setSound(null, null) // MediaPlayer plays full Azan on ALARM audio stream
                enableVibration(true)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                setBypassDnd(true)
            }
            manager.createNotificationChannel(channel)
        }
    }

    private fun buildAlarmNotification(): Notification {
        val fullScreenIntent = Intent(this, AzanAlarmActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_SINGLE_TOP or
                Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(AzanAlarmScheduler.EXTRA_KEY, activePrayerKey)
            putExtra(AzanAlarmScheduler.EXTRA_NAME, activePrayerName)
            putExtra(AzanAlarmScheduler.EXTRA_TRADITION, activeTradition)
        }
        val piFlags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        val fullScreenPendingIntent = PendingIntent.getActivity(this, 5001, fullScreenIntent, piFlags)

        val stopIntent = Intent(this, AzanForegroundService::class.java).apply {
            action = ACTION_STOP
        }
        val stopPendingIntent = PendingIntent.getService(this, 5002, stopIntent, piFlags)

        val snoozeIntent = Intent(this, AzanForegroundService::class.java).apply {
            action = ACTION_SNOOZE
        }
        val snoozePendingIntent = PendingIntent.getService(this, 5003, snoozeIntent, piFlags)

        val subtitle = if (activeTradition == "shia") "Ahl-e-Tashayyu Azan" else "Sunni Azan"

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("$activePrayerName ka waqt ho gaya")
            .setContentText("$subtitle — Band karne ke liye Stop dabayein")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(fullScreenPendingIntent)
            .setFullScreenIntent(fullScreenPendingIntent, true)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Stop", stopPendingIntent)
            .addAction(android.R.drawable.ic_popup_reminder, "Snooze 5 min", snoozePendingIntent)
            .build()
    }

    private fun launchLockScreenPopup() {
        try {
            val popupIntent = Intent(this, AzanAlarmActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_SINGLE_TOP or
                    Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra(AzanAlarmScheduler.EXTRA_KEY, activePrayerKey)
                putExtra(AzanAlarmScheduler.EXTRA_NAME, activePrayerName)
                putExtra(AzanAlarmScheduler.EXTRA_TRADITION, activeTradition)
            }
            startActivity(popupIntent)
        } catch (e: Exception) {
            Log.w(TAG, "Unable to launch lock-screen popup directly", e)
        }
    }

    private fun playAzanAudio(attempt: Int) {
        releasePlayer()

        // Attempt 0: play the selected Moazan's bundled MP3 directly offline from APK assets
        if (attempt == 0 && activeAssetFile.isNotBlank()) {
            try {
                val player = MediaPlayer()
                player.setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                )
                player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK)
                val afd = assets.openFd("public/audio/$activeAssetFile")
                player.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                afd.close()
                player.isLooping = false
                player.setOnPreparedListener { mp -> mp.start() }
                player.setOnCompletionListener { stopAlarmAndService() }
                player.setOnErrorListener { _, _, _ ->
                    playAzanAudio(1)
                    true
                }
                player.prepareAsync()
                mediaPlayer = player
                return
            } catch (e: Exception) {
                Log.w(TAG, "Bundled asset $activeAssetFile failed, falling back", e)
            }
        }

        val sourceUrl: String? = when (attempt) {
            0, 1 -> activeAzanUrl
            2 -> if (activeFallbackUrl != activeAzanUrl) activeFallbackUrl else null
            else -> null
        }

        try {
            val player = MediaPlayer()
            player.setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            )
            player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK)

            if (sourceUrl != null) {
                player.setDataSource(sourceUrl)
                player.isLooping = false
                player.setOnPreparedListener { mp ->
                    mp.start()
                }
                player.setOnCompletionListener {
                    stopAlarmAndService()
                }
                player.setOnErrorListener { _, _, _ ->
                    playAzanAudio(attempt + 1)
                    true
                }
                player.prepareAsync()
                mediaPlayer = player
            } else {
                // Offline fallback: play system default alarm ringtone so user never misses prayer silently
                val alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                    ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                player.setDataSource(this, alarmUri)
                player.isLooping = true
                player.setOnPreparedListener { mp -> mp.start() }
                player.prepareAsync()
                mediaPlayer = player
            }
        } catch (e: Exception) {
            Log.e(TAG, "Audio playback failed on attempt $attempt", e)
            if (attempt < 3) {
                playAzanAudio(attempt + 1)
            }
        }
    }

    private fun releasePlayer() {
        try {
            mediaPlayer?.let {
                if (it.isPlaying) it.stop()
                it.reset()
                it.release()
            }
        } catch (_: Exception) {
        }
        mediaPlayer = null
    }

    private fun stopAlarmAndService() {
        isRinging = false
        currentPrayerKey = null
        currentPrayerName = null
        releasePlayer()
        releaseWakeLock()
        sendBroadcast(Intent(AzanAlarmActivity.ACTION_CLOSE_POPUP).setPackage(packageName))
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
        stopSelf()
    }

    override fun onDestroy() {
        isRinging = false
        currentPrayerKey = null
        currentPrayerName = null
        releasePlayer()
        releaseWakeLock()
        super.onDestroy()
    }
}
