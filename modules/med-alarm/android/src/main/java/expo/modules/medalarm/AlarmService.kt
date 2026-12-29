package expo.modules.medalarm

import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.*
import androidx.core.app.NotificationCompat
import org.json.JSONObject

/** Plays the alarm sound and vibration until dismissed, snoozed, or 5 minutes pass. */
class AlarmService : Service() {
  companion object {
    const val DISMISS = "medalarm.DISMISS"
    const val SNOOZE = "medalarm.SNOOZE"
    var onStopped: (() -> Unit)? = null
  }

  private var player: MediaPlayer? = null
  private var current: JSONObject? = null
  private val handler = Handler(Looper.getMainLooper())
  private val timeout = Runnable { stopSelf() }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      DISMISS -> stopSelf()
      SNOOZE -> {
        current?.let {
          val id = it.getString("id").removeSuffix("#snooze")
          val again = JSONObject(it.toString()).put("id", "$id#snooze")
            .put("fireAtMs", System.currentTimeMillis() + 10 * 60_000L)
          AlarmScheduler.schedule(this, again)
        }
        stopSelf()
      }
      else -> {
        val raw = intent?.getStringExtra("alarm")
        if (raw == null) stopSelf() else ring(JSONObject(raw))
      }
    }
    return START_NOT_STICKY
  }

  private fun action(name: String): PendingIntent = PendingIntent.getService(
    this, name.hashCode(), Intent(this, AlarmService::class.java).setAction(name), PendingIntent.FLAG_IMMUTABLE
  )

  private fun ring(alarm: JSONObject) {
    current = alarm
    val channel = "med_alarm_ring"
    if (Build.VERSION.SDK_INT >= 26) {
      val ch = NotificationChannel(channel, "Ringing alarms", NotificationManager.IMPORTANCE_HIGH)
      ch.setSound(null, null) // the service plays the sound itself
      getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
    }
    val screen = PendingIntent.getActivity(
      this, 1,
      Intent(this, AlarmActivity::class.java).putExtra("alarm", alarm.toString())
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    val notification = NotificationCompat.Builder(this, channel)
      .setSmallIcon(applicationInfo.icon)
      .setContentTitle(alarm.optString("title", "MedNotes Alarm"))
      .setContentText(alarm.optString("body"))
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
      .setOngoing(true)
      .setContentIntent(screen)
      .setFullScreenIntent(screen, true)
      .addAction(0, "Snooze 10m", action(SNOOZE))
      .addAction(0, "Dismiss", action(DISMISS))
      .build()
    if (Build.VERSION.SDK_INT >= 34) {
      startForeground(7001, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SYSTEM_EXEMPTED)
    } else {
      startForeground(7001, notification)
    }
    startNoise()
    handler.removeCallbacks(timeout)
    handler.postDelayed(timeout, 5 * 60_000L)
  }

  @Suppress("DEPRECATION")
  private fun vibrator() = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator

  @Suppress("DEPRECATION")
  private fun startNoise() {
    player?.release()
    val audio = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
    player = try {
      MediaPlayer().apply {
        setAudioAttributes(audio)
        setDataSource(
          this@AlarmService,
          RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
        )
        setWakeMode(this@AlarmService, PowerManager.PARTIAL_WAKE_LOCK)
        isLooping = true
        prepare()
        start()
      }
    } catch (e: Exception) { null }
    val pattern = longArrayOf(0, 600, 500)
    if (Build.VERSION.SDK_INT >= 26) vibrator().vibrate(VibrationEffect.createWaveform(pattern, 0), audio)
    else vibrator().vibrate(pattern, 0)
  }

  override fun onDestroy() {
    handler.removeCallbacks(timeout)
    player?.release()
    player = null
    vibrator().cancel()
    onStopped?.invoke()
    super.onDestroy()
  }
}
