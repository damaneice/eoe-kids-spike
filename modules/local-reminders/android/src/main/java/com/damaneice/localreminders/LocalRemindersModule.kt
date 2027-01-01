package com.damaneice.localreminders

import android.content.Context
import android.os.Build
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.edit
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class LocalReminder : Record {
  @Field val at: String = ""
  @Field val text: String = ""
}

class LocalRemindersModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()
  private val asked
    get() = context.getSharedPreferences("local_reminders_asked", Context.MODE_PRIVATE)

  override fun definition() = ModuleDefinition {
    Name("LocalReminders")

    AsyncFunction("permission") { permission() }

    AsyncFunction("askPermission") { promise: Promise ->
      val permissions = appContext.permissions
      if (permission() != "not-asked" || permissions == null) {
        promise.resolve(permission())
        return@AsyncFunction
      }
      permissions.askForPermissions({
        asked.edit { putBoolean("asked", true) }
        promise.resolve(permission())
      }, Reminders.NOTIFICATIONS)
    }

    AsyncFunction("replaceAll") { reminders: List<LocalReminder> ->
      Reminders(context).replaceAll(reminders.map { SavedReminder(it.at, it.text) })
    }
  }

  /** Before Android 13 there's no question to ask: it's on unless they turn it off. */
  private fun permission(): String {
    if (NotificationManagerCompat.from(context).areNotificationsEnabled()) return "granted"
    val canAsk = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
    return if (canAsk && !asked.getBoolean("asked", false)) "not-asked" else "denied"
  }
}
