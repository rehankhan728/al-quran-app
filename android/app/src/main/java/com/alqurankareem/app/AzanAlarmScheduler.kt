package com.alqurankareem.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.PowerManager
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

data class ScheduledAzanItem(
    val key: String,
    val name: String,
    val hour: Int,
    val minute: Int,
    val triggerAtMs: Long,
    val enabled: Boolean,
    val tradition: String,
    val azanUrl: String,
    val fallbackUrl: String,
    val requestCode: Int,
    val assetFile: String = ""
)

object AzanAlarmScheduler {
    private const val TAG = "AzanAlarmScheduler"
    private const val PREFS_NAME = "azan_exact_alarms_prefs"
    private const val KEY_ALARMS_JSON = "saved_alarms_json"

    const val EXTRA_KEY = "extra_prayer_key"
    const val EXTRA_NAME = "extra_prayer_name"
    const val EXTRA_TRADITION = "extra_tradition"
    const val EXTRA_AZAN_URL = "extra_azan_url"
    const val EXTRA_FALLBACK_URL = "extra_fallback_url"
    const val EXTRA_IS_DAILY = "extra_is_daily"
    const val EXTRA_HOUR = "extra_hour"
    const val EXTRA_MINUTE = "extra_minute"
    const val EXTRA_REQ_CODE = "extra_request_code"
    const val EXTRA_ASSET_FILE = "extra_asset_file"

    const val REQ_TEST_ALARM = 9001
    const val REQ_SNOOZE_ALARM = 9002

    const val DEFAULT_SUNNI_AZAN =
        "https://archive.org/download/adhan.notifications/Nasser_al_Qatami_Adhan.mp3"
    const val DEFAULT_FAJR_AZAN =
        "https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3"
    const val DEFAULT_SHIA_AZAN =
        "https://archive.org/download/azan_shia/Azan/azan_moazenzadeh.mp3"
    const val DEFAULT_SHIA_FALLBACK =
        "https://praytimes.org/audio/adhan/Shia/Kazem-Zadeh.mp3"

    private val PRAYER_CODES = mapOf(
        "fajr" to 1001,
        "dhuhr" to 1002,
        "asr" to 1003,
        "maghrib" to 1004,
        "isha" to 1005
    )

    fun requestCodeFor(key: String): Int {
        return PRAYER_CODES[key.lowercase()] ?: (2000 + (key.hashCode() and 0x0FFF))
    }

    private fun getPrefsContext(context: Context): Context {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            context.createDeviceProtectedStorageContext()
        } else {
            context
        }
    }

    fun canScheduleExactAlarms(context: Context): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            return am.canScheduleExactAlarms()
        }
        return true
    }

    fun isIgnoringBatteryOptimizations(context: Context): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
            return pm.isIgnoringBatteryOptimizations(context.packageName)
        }
        return true
    }

    fun computeNextOccurrenceMs(hour: Int, minute: Int, fromMs: Long = System.currentTimeMillis()): Long {
        val cal = Calendar.getInstance().apply {
            timeInMillis = fromMs
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            // If this time already passed (or is within the next 1 second), schedule tomorrow
            if (timeInMillis <= fromMs + 1000L) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }
        return cal.timeInMillis
    }

    private fun buildAlarmPendingIntent(
        context: Context,
        key: String,
        name: String,
        tradition: String,
        azanUrl: String,
        fallbackUrl: String,
        isDaily: Boolean,
        hour: Int,
        minute: Int,
        requestCode: Int,
        assetFile: String = ""
    ): PendingIntent {
        val intent = Intent(context, AzanAlarmReceiver::class.java).apply {
            action = "com.alqurankareem.app.ACTION_FIRE_AZAN_$requestCode"
            putExtra(EXTRA_KEY, key)
            putExtra(EXTRA_NAME, name)
            putExtra(EXTRA_TRADITION, tradition)
            putExtra(EXTRA_AZAN_URL, azanUrl)
            putExtra(EXTRA_FALLBACK_URL, fallbackUrl)
            putExtra(EXTRA_IS_DAILY, isDaily)
            putExtra(EXTRA_HOUR, hour)
            putExtra(EXTRA_MINUTE, minute)
            putExtra(EXTRA_REQ_CODE, requestCode)
            putExtra(EXTRA_ASSET_FILE, assetFile)
        }
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        return PendingIntent.getBroadcast(context, requestCode, intent, flags)
    }

    fun scheduleExact(
        context: Context,
        key: String,
        name: String,
        triggerAtMs: Long,
        tradition: String,
        azanUrl: String,
        fallbackUrl: String,
        isDaily: Boolean,
        hour: Int,
        minute: Int,
        requestCode: Int,
        assetFile: String = ""
    ) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pendingIntent = buildAlarmPendingIntent(
            context = context,
            key = key,
            name = name,
            tradition = tradition,
            azanUrl = azanUrl,
            fallbackUrl = fallbackUrl,
            isDaily = isDaily,
            hour = hour,
            minute = minute,
            requestCode = requestCode,
            assetFile = assetFile
        )

        val showIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val showPendingIntent = PendingIntent.getActivity(
            context,
            requestCode + 10000,
            showIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                if (canScheduleExactAlarms(context)) {
                    try {
                        // setAlarmClock is exempt from Doze & OEM standby killers on Infinix XOS / MIUI / OneUI
                        val clockInfo = AlarmManager.AlarmClockInfo(triggerAtMs, showPendingIntent)
                        alarmManager.setAlarmClock(clockInfo, pendingIntent)
                        Log.i(TAG, "Scheduled ALARM_CLOCK exact alarm ($name) at $triggerAtMs")
                    } catch (ace: Exception) {
                        alarmManager.setExactAndAllowWhileIdle(
                            AlarmManager.RTC_WAKEUP,
                            triggerAtMs,
                            pendingIntent
                        )
                        Log.i(TAG, "Scheduled setExactAndAllowWhileIdle ($name) at $triggerAtMs")
                    }
                } else {
                    alarmManager.setAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        triggerAtMs,
                        pendingIntent
                    )
                    Log.w(TAG, "Exact alarm permission missing; used setAndAllowWhileIdle for $name")
                }
            } else {
                alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent)
            }
        } catch (se: SecurityException) {
            Log.e(TAG, "SecurityException scheduling exact alarm for $name", se)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMs,
                    pendingIntent
                )
            }
        }
    }

    fun cancelAlarmByCode(context: Context, requestCode: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, AzanAlarmReceiver::class.java).apply {
            action = "com.alqurankareem.app.ACTION_FIRE_AZAN_$requestCode"
        }
        val flags = PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        val existing = PendingIntent.getBroadcast(context, requestCode, intent, flags)
        if (existing != null) {
            alarmManager.cancel(existing)
            existing.cancel()
        }
    }

    fun cancelAllAlarms(context: Context) {
        val saved = loadAlarmsFromPrefs(context)
        for (item in saved) {
            cancelAlarmByCode(context, item.requestCode)
        }
        for (code in PRAYER_CODES.values) {
            cancelAlarmByCode(context, code)
        }
        cancelAlarmByCode(context, REQ_TEST_ALARM)
        cancelAlarmByCode(context, REQ_SNOOZE_ALARM)
    }

    fun saveAndScheduleAlarms(context: Context, items: List<ScheduledAzanItem>) {
        // Cancel existing prayer alarms before replacing
        val previous = loadAlarmsFromPrefs(context)
        for (old in previous) {
            cancelAlarmByCode(context, old.requestCode)
        }
        for (code in PRAYER_CODES.values) {
            cancelAlarmByCode(context, code)
        }

        val now = System.currentTimeMillis()
        val arr = JSONArray()
        for (item in items) {
            val effectiveTrigger = if (item.triggerAtMs > now + 1000L) {
                item.triggerAtMs
            } else {
                computeNextOccurrenceMs(item.hour, item.minute, now)
            }

            val obj = JSONObject().apply {
                put("key", item.key)
                put("name", item.name)
                put("hour", item.hour)
                put("minute", item.minute)
                put("triggerAtMs", effectiveTrigger)
                put("enabled", item.enabled)
                put("tradition", item.tradition)
                put("azanUrl", item.azanUrl)
                put("fallbackUrl", item.fallbackUrl)
                put("requestCode", item.requestCode)
                put("assetFile", item.assetFile)
            }
            arr.put(obj)

            if (item.enabled) {
                scheduleExact(
                    context = context,
                    key = item.key,
                    name = item.name,
                    triggerAtMs = effectiveTrigger,
                    tradition = item.tradition,
                    azanUrl = item.azanUrl,
                    fallbackUrl = item.fallbackUrl,
                    isDaily = true,
                    hour = item.hour,
                    minute = item.minute,
                    requestCode = item.requestCode,
                    assetFile = item.assetFile
                )
            }
        }

        val prefs = getPrefsContext(context).getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putString(KEY_ALARMS_JSON, arr.toString()).apply()
    }

    fun scheduleNextDayOccurrence(
        context: Context,
        key: String,
        name: String,
        hour: Int,
        minute: Int,
        tradition: String,
        azanUrl: String,
        fallbackUrl: String,
        requestCode: Int,
        assetFile: String = ""
    ) {
        val nextMs = computeNextOccurrenceMs(hour, minute, System.currentTimeMillis() + 60_000L)
        scheduleExact(
            context = context,
            key = key,
            name = name,
            triggerAtMs = nextMs,
            tradition = tradition,
            azanUrl = azanUrl,
            fallbackUrl = fallbackUrl,
            isDaily = true,
            hour = hour,
            minute = minute,
            requestCode = requestCode,
            assetFile = assetFile
        )

        // Persist updated trigger time so BootReceiver always has the latest schedule
        val current = loadAlarmsFromPrefs(context).toMutableList()
        val idx = current.indexOfFirst { it.requestCode == requestCode }
        if (idx >= 0) {
            current[idx] = current[idx].copy(triggerAtMs = nextMs)
            persistAlarmsList(context, current)
        }
    }

    fun scheduleSnooze(
        context: Context,
        prayerKey: String,
        prayerName: String,
        tradition: String,
        azanUrl: String,
        fallbackUrl: String,
        snoozeMinutes: Int = 5,
        assetFile: String = ""
    ) {
        val triggerAtMs = System.currentTimeMillis() + snoozeMinutes * 60_000L
        scheduleExact(
            context = context,
            key = prayerKey,
            name = "$prayerName (Snooze)",
            triggerAtMs = triggerAtMs,
            tradition = tradition,
            azanUrl = azanUrl,
            fallbackUrl = fallbackUrl,
            isDaily = false,
            hour = -1,
            minute = -1,
            requestCode = REQ_SNOOZE_ALARM,
            assetFile = assetFile
        )
    }

    fun scheduleTestAlarm(
        context: Context,
        delaySeconds: Int,
        prayerKey: String,
        prayerName: String,
        tradition: String,
        azanUrl: String,
        fallbackUrl: String,
        assetFile: String = ""
    ) {
        val safeDelayMs = (delaySeconds.coerceAtLeast(5)) * 1000L
        val triggerAtMs = System.currentTimeMillis() + safeDelayMs
        cancelAlarmByCode(context, REQ_TEST_ALARM)
        scheduleExact(
            context = context,
            key = prayerKey,
            name = prayerName,
            triggerAtMs = triggerAtMs,
            tradition = tradition,
            azanUrl = azanUrl,
            fallbackUrl = fallbackUrl,
            isDaily = false,
            hour = -1,
            minute = -1,
            requestCode = REQ_TEST_ALARM,
            assetFile = assetFile
        )
    }

    fun rescheduleAllFromPrefs(context: Context) {
        val saved = loadAlarmsFromPrefs(context)
        if (saved.isEmpty()) return
        val now = System.currentTimeMillis()
        val updated = mutableListOf<ScheduledAzanItem>()
        for (item in saved) {
            val nextTrigger = if (item.triggerAtMs > now + 1000L) {
                item.triggerAtMs
            } else {
                computeNextOccurrenceMs(item.hour, item.minute, now)
            }
            val refreshed = item.copy(triggerAtMs = nextTrigger)
            updated.add(refreshed)
            if (refreshed.enabled) {
                scheduleExact(
                    context = context,
                    key = refreshed.key,
                    name = refreshed.name,
                    triggerAtMs = nextTrigger,
                    tradition = refreshed.tradition,
                    azanUrl = refreshed.azanUrl,
                    fallbackUrl = refreshed.fallbackUrl,
                    isDaily = true,
                    hour = refreshed.hour,
                    minute = refreshed.minute,
                    requestCode = refreshed.requestCode,
                    assetFile = refreshed.assetFile
                )
            }
        }
        persistAlarmsList(context, updated)
    }

    private fun persistAlarmsList(context: Context, list: List<ScheduledAzanItem>) {
        val arr = JSONArray()
        for (item in list) {
            val obj = JSONObject().apply {
                put("key", item.key)
                put("name", item.name)
                put("hour", item.hour)
                put("minute", item.minute)
                put("triggerAtMs", item.triggerAtMs)
                put("enabled", item.enabled)
                put("tradition", item.tradition)
                put("azanUrl", item.azanUrl)
                put("fallbackUrl", item.fallbackUrl)
                put("requestCode", item.requestCode)
                put("assetFile", item.assetFile)
            }
            arr.put(obj)
        }
        val prefs = getPrefsContext(context).getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putString(KEY_ALARMS_JSON, arr.toString()).apply()
    }

    fun loadAlarmsFromPrefs(context: Context): List<ScheduledAzanItem> {
        val prefs = getPrefsContext(context).getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_ALARMS_JSON, null) ?: return emptyList()
        return try {
            val arr = JSONArray(raw)
            val result = mutableListOf<ScheduledAzanItem>()
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                result.add(
                    ScheduledAzanItem(
                        key = o.optString("key", "fajr"),
                        name = o.optString("name", "Namaz"),
                        hour = o.optInt("hour", 5),
                        minute = o.optInt("minute", 0),
                        triggerAtMs = o.optLong("triggerAtMs", 0L),
                        enabled = o.optBoolean("enabled", false),
                        tradition = o.optString("tradition", "sunni"),
                        azanUrl = o.optString("azanUrl", DEFAULT_SUNNI_AZAN),
                        fallbackUrl = o.optString("fallbackUrl", DEFAULT_SUNNI_AZAN),
                        requestCode = o.optInt("requestCode", requestCodeFor(o.optString("key", "fajr"))),
                        assetFile = o.optString("assetFile", "")
                    )
                )
            }
            result
        } catch (e: Exception) {
            Log.e(TAG, "Failed to parse saved alarms JSON", e)
            emptyList()
        }
    }
}
