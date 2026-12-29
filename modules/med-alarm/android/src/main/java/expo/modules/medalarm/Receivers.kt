package expo.modules.medalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val id = intent.getStringExtra("id") ?: return
    val alarm = AlarmScheduler.get(context, id) ?: return
    ContextCompat.startForegroundService(
      context, Intent(context, AlarmService::class.java).putExtra("alarm", alarm.toString())
    )
    // One-time alarms are finished; repeating ones are set for their next day.
    if (alarm.has("fireAtMs")) AlarmScheduler.cancel(context, id) else AlarmScheduler.schedule(context, alarm)
  }
}

class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) = AlarmScheduler.rescheduleAll(context)
}
