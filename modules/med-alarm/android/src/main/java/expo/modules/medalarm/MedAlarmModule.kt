package expo.modules.medalarm

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import org.json.JSONObject

class AlarmSpec : Record {
  @Field var id: String = ""
  @Field var title: String = ""
  @Field var body: String = ""
  @Field var hour: Int = 0
  @Field var minute: Int = 0
  @Field var weekday: Int? = null
  @Field var fireAtMs: Double? = null
  @Field var color: String? = null
}

class MedAlarmModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private fun openSettings(action: String) {
    context.startActivity(
      Intent(action, Uri.parse("package:" + context.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    )
  }

  override fun definition() = ModuleDefinition {
    Name("MedAlarm")

    AsyncFunction("getPermissions") {
      val nm = context.getSystemService(NotificationManager::class.java)
      mapOf(
        "exactAlarm" to AlarmScheduler.canExact(context),
        "fullScreenIntent" to (Build.VERSION.SDK_INT < 34 || nm.canUseFullScreenIntent())
      )
    }
    AsyncFunction("requestAuthorization") { AlarmScheduler.canExact(context) }
    AsyncFunction("openExactAlarmSettings") {
      if (Build.VERSION.SDK_INT >= 31) openSettings(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM)
      Unit
    }
    AsyncFunction("openFullScreenIntentSettings") {
      if (Build.VERSION.SDK_INT >= 34) openSettings(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT)
      Unit
    }
    AsyncFunction("scheduleAlarm") { spec: AlarmSpec ->
      val json = JSONObject()
        .put("id", spec.id).put("title", spec.title).put("body", spec.body)
        .put("hour", spec.hour).put("minute", spec.minute)
      spec.weekday?.let { json.put("weekday", it) }
      spec.fireAtMs?.let { json.put("fireAtMs", it.toLong()) }
      spec.color?.let { json.put("color", it) }
      if (AlarmScheduler.schedule(context, json)) spec.id else null
    }
    AsyncFunction("cancelAlarm") { id: String -> AlarmScheduler.cancel(context, id) }
    AsyncFunction("cancelAllAlarms") {
      AlarmScheduler.cancelAll(context)
      context.stopService(Intent(context, AlarmService::class.java))
    }
  }
}
