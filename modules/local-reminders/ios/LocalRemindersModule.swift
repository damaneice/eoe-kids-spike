import ExpoModulesCore
import UserNotifications

struct LocalReminder: Record {
  @Field var at: String = ""
  @Field var text: String = ""
}

final class BadReminderTimeException: GenericException<String> {
  override var reason: String {
    "\(param) isn't a time."
  }
}

public final class LocalRemindersModule: Module {
  private var center: UNUserNotificationCenter { .current() }

  public func definition() -> ModuleDefinition {
    Name("LocalReminders")

    AsyncFunction("permission") { () async -> String in
      await self.permission()
    }

    AsyncFunction("askPermission") { () async throws -> String in
      _ = try await self.center.requestAuthorization(options: [.alert, .sound])
      return await self.permission()
    }

    AsyncFunction("replaceAll") { (reminders: [LocalReminder]) async throws in
      // Read them all first, so a bad one can't leave only some of them set.
      let requests = try reminders.map(self.request)
      self.center.removeAllPendingNotificationRequests()
      self.center.removeAllDeliveredNotifications()
      for request in requests {
        try await self.center.add(request)
      }
    }
  }

  private func permission() async -> String {
    switch await center.notificationSettings().authorizationStatus {
    case .notDetermined: return "not-asked"
    case .denied: return "denied"
    default: return "granted"
    }
  }

  private func request(for reminder: LocalReminder) throws -> UNNotificationRequest {
    let parts = reminder.at.split(whereSeparator: { "-T:".contains($0) }).compactMap { Int($0) }
    guard parts.count == 5 else { throw BadReminderTimeException(reminder.at) }

    let content = UNMutableNotificationContent()
    content.body = reminder.text
    content.sound = .default

    // No time zone, so it goes off by whatever clock the phone is on that day.
    let when = DateComponents(
      year: parts[0], month: parts[1], day: parts[2], hour: parts[3], minute: parts[4])
    return UNNotificationRequest(
      identifier: UUID().uuidString,
      content: content,
      trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false))
  }
}
