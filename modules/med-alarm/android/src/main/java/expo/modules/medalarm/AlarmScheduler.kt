package expo.modules.medalarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import org.json.JSONObject
import java.util.Calendar

/** Saves alarms (so they survive reboot) and registers them with AlarmManager. */
object AlarmScheduler {
  private fun store(c: Context) = c.getSharedPreferences("med_alarms", Context.MODE_PRIVATE)

  fun canExact(c: Context): Boolean =
    Build.VERSION.SDK_INT < 31 || (c.getSystemService(Context.ALARM_SERVICE) as AlarmManager).canScheduleExactAlarms()

  fun get(c: Context, id: String): JSONObject? = store(c).getString(id, null)?.let { JSONObject(it) }

  private fun pending(c: Context, id: String): PendingIntent = PendingIntent.getBroadcast(
    c, 0,
    Intent(c, AlarmReceiver::class.java).setData(Uri.parse("medalarm://" + Uri.encode(id))).putExtra("id", id),
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
  )

  private fun nextTime(a: JSONObject): Long {
    if (a.has("fireAtMs")) return a.getLong("fireAtMs")
    val t = Calendar.getInstance().apply {
      set(Calendar.HOUR_OF_DAY, a.getInt("hour"))
      set(Calendar.MINUTE, a.getInt("minute"))
      set(Calendar.SECOND, 0)
      set(Calendar.MILLISECOND, 0)
    }
    val weekday = a.optInt("weekday", 0)
    while (t.timeInMillis <= System.currentTimeMillis() || (weekday != 0 && t.get(Calendar.DAY_OF_WEEK) != weekday)) {
      t.add(Calendar.DAY_OF_YEAR, 1)
    }
    return t.timeInMillis
  }

  fun schedule(c: Context, a: JSONObject): Boolean {
    if (!canExact(c)) return false
    val id = a.getString("id")
    val show = c.packageManager.getLaunchIntentForPackage(c.packageName)?.let {
      PendingIntent.getActivity(c, 0, it, PendingIntent.FLAG_IMMUTABLE)
    }
    val manager = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    manager.setAlarmClock(AlarmManager.AlarmClockInfo(nextTime(a), show), pending(c, id))
    store(c).edit().putString(id, a.toString()).apply()
    return true
  }

  fun cancel(c: Context, id: String) {
    for (key in listOf(id, "$id#snooze")) {
      (c.getSystemService(Context.ALARM_SERVICE) as AlarmManager).cancel(pending(c, key))
      store(c).edit().remove(key).apply()
    }
  }

  fun cancelAll(c: Context) = store(c).all.keys.toList().forEach { cancel(c, it) }

  fun rescheduleAll(c: Context) {
    for (id in store(c).all.keys.toList()) {
      val a = get(c, id) ?: continue
      // A one-time alarm missed while the phone was off is dropped.
      if (a.has("fireAtMs") && a.getLong("fireAtMs") <= System.currentTimeMillis()) cancel(c, id)
      else schedule(c, a)
    }
  }
}
