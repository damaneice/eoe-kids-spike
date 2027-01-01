package com.damaneice.localreminders

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.edit
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Locale

data class SavedReminder(val at: String, val text: String)

/** Sets reminders with Android's own alarms. They're kept in a file so a restart can set them again. */
class Reminders(private val context: Context) {
  private val saved = context.getSharedPreferences("local_reminders", Context.MODE_PRIVATE)
  private val alarms = context.getSystemService(AlarmManager::class.java)

  fun replaceAll(reminders: List<SavedReminder>) {
    // Read them all first, so a bad one can't leave only some of them set.
    reminders.forEach { timeOf(it) }
    val before = load().size
    for (id in 0 until before) cancelAlarms(id)
    NotificationManagerCompat.from(context).cancelAll()

    val json = JSONArray(reminders.map { JSONObject().put("at", it.at).put("text", it.text) })
    saved.edit(commit = true) { putString(REMINDERS, json.toString()) }
    setAlarms()
  }

  /**
   * Not to the minute, which would need a special permission. Each reminder has two alarms, and the
   * first to come cancels the other. One is at most 10 minutes late, but waits while the phone is in
   * a deep sleep. The other works then too, but Android can make it up to an hour late.
   */
  fun setAlarms() {
    val now = System.currentTimeMillis()
    load().forEachIndexed { id, reminder ->
      val at = timeOf(reminder)
      if (at > now) {
        alarms.setWindow(AlarmManager.RTC_WAKEUP, at, TEN_MINUTES, alarm(id, reminder.text))
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, sleepAlarm(id, reminder.text))
      }
    }
  }

  private fun cancelAlarms(id: Int) {
    alarms.cancel(alarm(id, ""))
    alarms.cancel(sleepAlarm(id, ""))
  }

  @SuppressLint("MissingPermission")
  fun show(id: Int, text: String) {
    cancelAlarms(id)
    val manager = NotificationManagerCompat.from(context)
    if (!manager.areNotificationsEnabled()) return
    makeChannel()
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val notification = NotificationCompat.Builder(context, CHANNEL)
      .setSmallIcon(R.drawable.local_reminder)
      .setContentText(text)
      .setStyle(NotificationCompat.BigTextStyle().bigText(text))
      .setAutoCancel(true)
      .setContentIntent(open?.let { PendingIntent.getActivity(context, 0, it, FLAGS) })
      .build()
    manager.notify(id, notification)
  }

  private fun makeChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val channel =
      NotificationChannel(CHANNEL, "Reminders", NotificationManager.IMPORTANCE_DEFAULT)
    context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
  }

  private fun alarm(id: Int, text: String) = pending(id, id, text)

  private fun sleepAlarm(id: Int, text: String) = pending(SLEEP_CODES + id, id, text)

  private fun pending(code: Int, id: Int, text: String): PendingIntent {
    val intent = Intent(context, ReminderReceiver::class.java).putExtra(ID, id).putExtra(TEXT, text)
    return PendingIntent.getBroadcast(context, code, intent, FLAGS)
  }

  private fun load(): List<SavedReminder> {
    val json = JSONArray(saved.getString(REMINDERS, "[]"))
    return List(json.length()) { i ->
      json.getJSONObject(i).let { SavedReminder(it.getString("at"), it.getString("text")) }
    }
  }

  /** Read by the clock the phone is on now, so it's right after a move to a new time zone. */
  private fun timeOf(reminder: SavedReminder): Long =
    requireNotNull(SimpleDateFormat("yyyy-MM-dd'T'HH:mm", Locale.US).parse(reminder.at)).time

  companion object {
    const val ID = "id"
    const val TEXT = "text"
    const val NOTIFICATIONS = Manifest.permission.POST_NOTIFICATIONS
    private const val TEN_MINUTES = 10 * 60 * 1000L
    /** Far above any reminder's number, so the two kinds of alarm never share a code. */
    private const val SLEEP_CODES = 10_000
    private const val REMINDERS = "reminders"
    private const val CHANNEL = "reminders"
    private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
  }
}
