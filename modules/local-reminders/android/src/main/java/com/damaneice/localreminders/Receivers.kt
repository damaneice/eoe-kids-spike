package com.damaneice.localreminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Shows a reminder when its time comes. */
class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val text = intent.getStringExtra(Reminders.TEXT) ?: return
    Reminders(context).show(intent.getIntExtra(Reminders.ID, 0), text)
  }
}

/** Sets the reminders again after a restart, an update or a clock change. */
class ResetReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    Reminders(context).setAlarms()
  }
}
