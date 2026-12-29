package expo.modules.medalarm

import android.animation.Keyframe
import android.animation.ObjectAnimator
import android.animation.PropertyValuesHolder
import android.animation.ValueAnimator
import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.LinearInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextClock
import android.widget.TextView
import org.json.JSONObject

/** The full-screen alarm page. Native, so it opens even when the app is closed. */
class AlarmActivity : Activity() {
  private var buzz: ObjectAnimator? = null

  @Suppress("DEPRECATION")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    if (Build.VERSION.SDK_INT >= 27) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    } else {
      window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
    }
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    AlarmService.onStopped = { finish() }
    render(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    render(intent)
  }

  private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

  private fun wide(top: Int = 0) = LinearLayout.LayoutParams(
    LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
  ).apply { topMargin = dp(top) }

  private fun label(value: String, size: Float, color: Int = Color.WHITE, face: Typeface = Typeface.DEFAULT_BOLD) =
    TextView(this).apply {
      text = value
      textSize = size
      typeface = face
      setTextColor(color)
      gravity = Gravity.CENTER
    }

  private fun button(value: String, textColor: Int, fill: Int, edge: Int, action: String) =
    label(value, 16f, textColor).apply {
      setPadding(dp(16), dp(18), dp(16), dp(18))
      background = GradientDrawable().apply {
        cornerRadius = dp(18).toFloat()
        setColor(fill)
        setStroke(dp(1), edge)
      }
      isClickable = true
      isFocusable = true
      setOnClickListener {
        startService(Intent(this@AlarmActivity, AlarmService::class.java).setAction(action))
        finish()
      }
    }

  // Shake and swell, pause, repeat: the same timing as the in-app alarm screen.
  private fun startBuzz(icon: View) {
    fun track(property: String, vararg frames: Pair<Int, Float>) = PropertyValuesHolder.ofKeyframe(
      property, *frames.map { Keyframe.ofFloat(it.first / 1260f, it.second) }.toTypedArray()
    )
    val rotation = track("rotation", 0 to 0f, 80 to 16f, 160 to 16f, 240 to -16f, 320 to 16f, 400 to -16f, 480 to 0f, 1260 to 0f)
    val scaleX = track("scaleX", 0 to 1f, 160 to 1.08f, 400 to 1.08f, 560 to 1f, 1260 to 1f)
    val scaleY = track("scaleY", 0 to 1f, 160 to 1.08f, 400 to 1.08f, 560 to 1f, 1260 to 1f)
    buzz?.cancel()
    buzz = ObjectAnimator.ofPropertyValuesHolder(icon, rotation, scaleX, scaleY).apply {
      duration = 1260
      interpolator = LinearInterpolator()
      repeatCount = ValueAnimator.INFINITE
      start()
    }
  }

  private fun render(intent: Intent) {
    val alarm = JSONObject(intent.getStringExtra("alarm") ?: "{}")
    var bg = try { Color.parseColor(alarm.optString("color")) } catch (e: Exception) { Color.parseColor("#7C3AED") }
    // White text must stay readable, so a very light theme colour is swapped for near black.
    if (Color.red(bg) * 0.299 + Color.green(bg) * 0.587 + Color.blue(bg) * 0.114 > 180) bg = Color.parseColor("#141414")

    val icon = ImageView(this).apply { setImageResource(R.drawable.med_alarm_icon) }

    val page = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
      setPadding(dp(28), dp(48), dp(28), dp(48))

      addView(icon, LinearLayout.LayoutParams(dp(76), dp(76)))
      addView(label(alarm.optString("title", "MedNotes Alarm").uppercase(), 13f, Color.argb(190, 255, 255, 255)).apply {
        letterSpacing = 0.12f
      }, wide(18))

      addView(View(context), LinearLayout.LayoutParams(1, 0, 1f))
      addView(TextClock(context).apply {
        format12Hour = "HH:mm"
        format24Hour = "HH:mm"
        textSize = 64f
        typeface = Typeface.DEFAULT_BOLD
        setTextColor(Color.WHITE)
        gravity = Gravity.CENTER
      }, wide())
      addView(TextClock(context).apply {
        format12Hour = "EEEE d MMM"
        format24Hour = "EEEE d MMM"
        textSize = 16f
        typeface = Typeface.MONOSPACE
        setTextColor(Color.argb(210, 255, 255, 255))
        gravity = Gravity.CENTER
      }, wide(4))
      addView(label(alarm.optString("body").ifEmpty { "Time for your scheduled study session!" }, 17f).apply {
        maxLines = 5
        ellipsize = TextUtils.TruncateAt.END
      }, wide(24))
      addView(View(context), LinearLayout.LayoutParams(1, 0, 1f))

      addView(button("Snooze 10 min", Color.WHITE, Color.argb(51, 255, 255, 255), Color.argb(90, 255, 255, 255), AlarmService.SNOOZE), wide())
      addView(button("Dismiss", bg, Color.WHITE, Color.WHITE, AlarmService.DISMISS), wide(12))
    }

    setContentView(FrameLayout(this).apply {
      setBackgroundColor(bg)
      fitsSystemWindows = true // keeps clear of the status and navigation bars
      addView(page, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
    })
    startBuzz(icon)
  }

  override fun onDestroy() {
    buzz?.cancel()
    if (isFinishing) AlarmService.onStopped = null
    super.onDestroy()
  }
}
