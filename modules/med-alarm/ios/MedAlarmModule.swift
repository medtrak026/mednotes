import ExpoModulesCore
import SwiftUI
#if canImport(AlarmKit)
import AlarmKit
#endif

struct AlarmSpec: Record {
  @Field var id: String = ""
  @Field var title: String = ""
  @Field var hour: Int = 0
  @Field var minute: Int = 0
  @Field var weekday: Int? = nil
  @Field var fireAtMs: Double? = nil
}

#if canImport(AlarmKit)
@available(iOS 26.0, *)
struct MedMetadata: AlarmMetadata {}
#endif

public class MedAlarmModule: Module {
  // AlarmKit wants UUIDs, so remember which UUID belongs to each of our ids.
  private let key = "med_alarm_ids"
  private var ids: [String: String] {
    get { UserDefaults.standard.dictionary(forKey: key) as? [String: String] ?? [:] }
    set { UserDefaults.standard.set(newValue, forKey: key) }
  }

  private func cancel(_ id: String) {
    #if canImport(AlarmKit)
    if #available(iOS 26.0, *), let raw = ids[id], let uuid = UUID(uuidString: raw) {
      try? AlarmManager.shared.cancel(id: uuid)
    }
    #endif
    ids[id] = nil
  }

  public func definition() -> ModuleDefinition {
    Name("MedAlarm")

    AsyncFunction("getPermissions") { () -> [String: Bool] in
      var ok = false
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) { ok = AlarmManager.shared.authorizationState == .authorized }
      #endif
      return ["exactAlarm": ok, "fullScreenIntent": ok]
    }

    AsyncFunction("requestAuthorization") { () async throws -> Bool in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        return try await AlarmManager.shared.requestAuthorization() == .authorized
      }
      #endif
      return false
    }

    AsyncFunction("scheduleAlarm") { (spec: AlarmSpec) async throws -> String? in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        guard AlarmManager.shared.authorizationState == .authorized else { return nil }
        let schedule: Alarm.Schedule
        if let ms = spec.fireAtMs {
          schedule = .fixed(Date(timeIntervalSince1970: ms / 1000))
        } else {
          let all: [Locale.Weekday] = [.sunday, .monday, .tuesday, .wednesday, .thursday, .friday, .saturday]
          let days = spec.weekday.map { [all[($0 - 1) % 7]] } ?? all
          schedule = .relative(.init(time: .init(hour: spec.hour, minute: spec.minute), repeats: .weekly(days)))
        }
        let alert = AlarmPresentation.Alert(
          title: LocalizedStringResource(stringLiteral: spec.title),
          stopButton: AlarmButton(text: "Dismiss", textColor: .white, systemImageName: "stop.fill"))
        let attributes = AlarmAttributes<MedMetadata>(
          presentation: AlarmPresentation(alert: alert), tintColor: .teal)
        self.cancel(spec.id)
        let uuid = UUID()
        _ = try await AlarmManager.shared.schedule(
          id: uuid, configuration: .alarm(schedule: schedule, attributes: attributes))
        self.ids[spec.id] = uuid.uuidString
        return spec.id
      }
      #endif
      return nil
    }

    AsyncFunction("cancelAlarm") { (id: String) in self.cancel(id) }
    AsyncFunction("cancelAllAlarms") { for id in Array(self.ids.keys) { self.cancel(id) } }
  }
}
