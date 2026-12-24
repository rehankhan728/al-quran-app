package com.alqurankareem.app

import android.app.KeyguardManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class AzanAlarmActivity : AppCompatActivity() {

    companion object {
        const val ACTION_CLOSE_POPUP = "com.alqurankareem.app.ACTION_CLOSE_ALARM_POPUP"
    }

    private val closeReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            finish()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Show cleanly over lock screen and turn display ON
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
            val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
            km.requestDismissKeyguard(this, null)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                    WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
            )
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        val filter = IntentFilter(ACTION_CLOSE_POPUP)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(closeReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            ContextCompat.registerReceiver(
                this,
                closeReceiver,
                filter,
                ContextCompat.RECEIVER_NOT_EXPORTED
            )
        }

        val prayerName = intent.getStringExtra(AzanAlarmScheduler.EXTRA_NAME) ?: "Namaz"
        val tradition = intent.getStringExtra(AzanAlarmScheduler.EXTRA_TRADITION) ?: "sunni"
        val subtitle = if (tradition == "shia") "Ahl-e-Tashayyu Azan" else "Sunni Azan"

        val gold = Color.parseColor("#D4AF37")
        val darkGreen = Color.parseColor("#062118")
        val cardGreen = Color.parseColor("#0A2F22")
        val cream = Color.parseColor("#F7F4EB")

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(darkGreen)
            setPadding(dp(24), dp(48), dp(24), dp(48))
        }

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(24), dp(36), dp(24), dp(32))
            background = GradientDrawable().apply {
                setColor(cardGreen)
                cornerRadius = dp(24).toFloat()
                setStroke(dp(1), gold)
            }
        }

        val crescent = TextView(this).apply {
            text = "☪"
            setTextColor(gold)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 48f)
            gravity = Gravity.CENTER
        }

        val heading = TextView(this).apply {
            text = "$prayerName ka waqt ho gaya"
            setTextColor(gold)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 26f)
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
            setPadding(0, dp(16), 0, dp(8))
        }

        val subText = TextView(this).apply {
            text = subtitle
            setTextColor(cream)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, dp(28))
        }

        val stopBtn = Button(this).apply {
            text = "STOP AZAN"
            setTextColor(darkGreen)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.DEFAULT_BOLD
            isAllCaps = true
            background = GradientDrawable().apply {
                setColor(gold)
                cornerRadius = dp(16).toFloat()
            }
            setPadding(dp(20), dp(14), dp(20), dp(14))
            setOnClickListener {
                val stopIntent = Intent(this@AzanAlarmActivity, AzanForegroundService::class.java).apply {
                    action = AzanForegroundService.ACTION_STOP
                }
                startService(stopIntent)
                finish()
            }
        }

        val snoozeBtn = Button(this).apply {
            text = "Snooze (5 min)"
            setTextColor(cream)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            typeface = Typeface.DEFAULT_BOLD
            isAllCaps = false
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#144D39"))
                cornerRadius = dp(14).toFloat()
                setStroke(dp(1), Color.parseColor("#55D4AF37"))
            }
            setPadding(dp(20), dp(12), dp(20), dp(12))
            setOnClickListener {
                val snoozeIntent = Intent(this@AzanAlarmActivity, AzanForegroundService::class.java).apply {
                    action = AzanForegroundService.ACTION_SNOOZE
                }
                startService(snoozeIntent)
                finish()
            }
        }

        val fullWidth = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        )
        val snoozeParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            topMargin = dp(14)
        }

        card.addView(crescent)
        card.addView(heading)
        card.addView(subText)
        card.addView(stopBtn, fullWidth)
        card.addView(snoozeBtn, snoozeParams)

        root.addView(
            card,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )

        setContentView(root)
    }

    override fun onDestroy() {
        try {
            unregisterReceiver(closeReceiver)
        } catch (_: Exception) {
        }
        super.onDestroy()
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }
}
