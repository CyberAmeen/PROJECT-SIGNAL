// PROJECT SIGNAL — Home Screen and Lock Screen widgets.
// DAILY DECRYPT: today's redacted line from a real declassified document (same puzzle as the app; never the answer).
// ON THIS DAY: an encounter or document from the Long Watch and the Vault dated today.
// Both work offline from data bundled at build time (decrypt-widget.json, onthisday.json); the app adds your
// solve state through the shared App Group whenever it is opened.

import WidgetKit
import SwiftUI
#if canImport(ActivityKit)
import ActivityKit
#endif
#if canImport(AppIntents)
import AppIntents
#endif

// MARK: - data
struct DecryptPuzzle: Decodable { let n: Int; let t: String; let l: Int; let agency: String; let date: String }
struct DecryptFile: Decodable { let launch: [Int]; let p: [DecryptPuzzle] }
struct DayItem: Decodable { let id: String; let kind: String; let title: String; let date: String; let year: Int?; let place: String?; let hook: String?; let exact: Bool; let near: String? }
struct DaysFile: Decodable { let days: [String: DayItem] }

enum Store {
    static func bundled<T: Decodable>(_ name: String) -> T? {
        guard let u = Bundle.main.url(forResource: name, withExtension: "json"), let d = try? Data(contentsOf: u) else { return nil }
        return try? JSONDecoder().decode(T.self, from: d)
    }
    static let decrypt: DecryptFile? = bundled("decrypt-widget")
    static let days: DaysFile? = bundled("onthisday")
    static var shared: [String: Any] {
        let group = Bundle.main.object(forInfoDictionaryKey: "PSAppGroup") as? String ?? ""
        guard let d = UserDefaults(suiteName: group)?.data(forKey: "ps.widget"),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return [:] }
        return o
    }
    /// Same day count as the app (agent.js PSClock.day): local calendar date, counted from launch day = #1.
    static func dayNumber(_ date: Date) -> Int {
        guard let L = decrypt?.launch, L.count == 3 else { return 1 }
        var utc = Calendar(identifier: .gregorian); utc.timeZone = TimeZone(identifier: "UTC")!
        let c = Calendar.current.dateComponents([.year, .month, .day], from: date)
        let today = utc.date(from: DateComponents(year: c.year, month: c.month, day: c.day))!
        let launch = utc.date(from: DateComponents(year: L[0], month: L[1] + 1, day: L[2]))!
        return max(1, Int(floor(today.timeIntervalSince(launch) / 86400)) + 1)
    }
}

// MARK: - look
let psCyan = Color(red: 0.47, green: 0.91, blue: 1.0)
let psViolet = Color(red: 0.55, green: 0.42, blue: 1.0)
struct PSBackground: View {
    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(red: 0.03, green: 0.07, blue: 0.16), Color(red: 0.01, green: 0.02, blue: 0.05)], startPoint: .top, endPoint: .bottom)
            RadialGradient(colors: [psViolet.opacity(0.32), .clear], center: .bottomTrailing, startRadius: 4, endRadius: 190)
            RadialGradient(colors: [Color(red: 0.08, green: 0.88, blue: 0.8).opacity(0.18), .clear], center: .topLeading, startRadius: 4, endRadius: 160)
        }
    }
}
extension View {
    @ViewBuilder func psContainer() -> some View {
        if #available(iOS 17.0, *) { self.containerBackground(for: .widget) { PSBackground() } }
        else { self.padding().background(PSBackground()) }
    }
}
struct Kicker: View {
    let text: String
    var body: some View { Text(text).font(.system(size: 10, weight: .heavy, design: .rounded)).tracking(1.4).foregroundStyle(psCyan) }
}

// MARK: - DAILY DECRYPT
struct DecryptEntry: TimelineEntry {
    let date: Date; let n: Int; let line: String; let letters: Int; let source: String; let solved: Bool; let guesses: Int; let streak: Int
}
struct DecryptProvider: TimelineProvider {
    func entry(for date: Date) -> DecryptEntry {
        let n = Store.dayNumber(date)
        guard let f = Store.decrypt, !f.p.isEmpty else { return DecryptEntry(date: date, n: n, line: "The object was round and ██████ in color.", letters: 6, source: "U.S. Air Force", solved: false, guesses: 0, streak: 0) }
        let p = f.p[(n - 1) % f.p.count]
        let s = Store.shared, dc = s["decrypt"] as? [String: Any] ?? [:]
        let mine = (dc["n"] as? Int) == n
        return DecryptEntry(date: date, n: n, line: p.t, letters: p.l, source: "\(p.agency) · \(p.date)",
                            solved: mine && (dc["ok"] as? Bool ?? false), guesses: mine ? (dc["g"] as? Int ?? 0) : 0, streak: s["streak"] as? Int ?? 0)
    }
    func placeholder(in context: Context) -> DecryptEntry { entry(for: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (DecryptEntry) -> Void) { completion(entry(for: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<DecryptEntry>) -> Void) {
        let cal = Calendar.current, now = Date()
        var entries = [entry(for: now)]
        for k in 1...3 { if let d = cal.date(byAdding: .day, value: k, to: cal.startOfDay(for: now)) { entries.append(entry(for: d)) } }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}
struct DecryptView: View {
    @Environment(\.widgetFamily) var family
    let e: DecryptEntry
    var body: some View {
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                Text(e.solved ? "DECRYPT #\(e.n) · SOLVED" : "DECRYPT #\(e.n)").font(.system(size: 12, weight: .bold))
                Text(e.line).font(.system(size: 12)).lineLimit(2)
            }.widgetURL(URL(string: "projectsignal://open/decrypt"))
        default:
            VStack(alignment: .leading, spacing: family == .systemSmall ? 6 : 8) {
                HStack { Kicker(text: "DAILY DECRYPT"); Spacer(); Text("#\(e.n)").font(.system(size: 11, weight: .bold, design: .monospaced)).foregroundStyle(.white.opacity(0.7)) }
                Text(e.line).font(.system(size: family == .systemSmall ? 13 : 15, weight: .semibold, design: .serif)).foregroundStyle(.white)
                    .lineLimit(family == .systemSmall ? 4 : 3).minimumScaleFactor(0.8)
                Spacer(minLength: 0)
                if family != .systemSmall { Text(e.source).font(.system(size: 10, weight: .medium)).foregroundStyle(.white.opacity(0.6)).lineLimit(1) }
                HStack(spacing: 5) {
                    if e.solved { Image(systemName: "checkmark.seal.fill").foregroundStyle(psCyan); Text("DECRYPTED \(e.guesses)/6") }
                    else { Image(systemName: "lock.fill").foregroundStyle(psViolet); Text("\(e.letters) LETTERS · TAP TO SOLVE") }
                    if e.streak > 1 && family != .systemSmall { Spacer(); Text("\(e.streak)-DAY STREAK").foregroundStyle(.white.opacity(0.6)) }
                }.font(.system(size: 10, weight: .bold, design: .rounded)).foregroundStyle(.white.opacity(0.9))
            }
            .psContainer()
            .widgetURL(URL(string: "projectsignal://open/decrypt"))
        }
    }
}
struct DailyDecryptWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "DailyDecrypt", provider: DecryptProvider()) { DecryptView(e: $0) }
            .configurationDisplayName("Daily Decrypt")
            .description("Today's redacted line from a real declassified document.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

// MARK: - ON THIS DAY
struct DayEntry: TimelineEntry { let date: Date; let item: DayItem? }
struct DayProvider: TimelineProvider {
    static let fmt: DateFormatter = { let f = DateFormatter(); f.dateFormat = "MM-dd"; return f }()
    func entry(for date: Date) -> DayEntry { DayEntry(date: date, item: Store.days?.days[DayProvider.fmt.string(from: date)]) }
    func placeholder(in context: Context) -> DayEntry { entry(for: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (DayEntry) -> Void) { completion(entry(for: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<DayEntry>) -> Void) {
        let cal = Calendar.current, now = Date()
        var entries = [entry(for: now)]
        for k in 1...3 { if let d = cal.date(byAdding: .day, value: k, to: cal.startOfDay(for: now)) { entries.append(entry(for: d)) } }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}
struct DayView: View {
    @Environment(\.widgetFamily) var family
    let e: DayEntry
    var link: URL? { e.item.flatMap { URL(string: "projectsignal://open/\($0.kind)/\($0.id)") } }
    var body: some View {
        let it = e.item
        let kick = (it?.exact ?? true) ? "ON THIS DAY" : (it?.near == "week" ? "THIS WEEK IN HISTORY" : "FROM THE ARCHIVE")
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                Text(it?.date ?? "On this day").font(.system(size: 12, weight: .bold)).lineLimit(1)
                Text(it?.title ?? "Open the Long Watch").font(.system(size: 12)).lineLimit(2)
            }.widgetURL(link)
        default:
            VStack(alignment: .leading, spacing: 6) {
                Kicker(text: kick)
                Text(it?.date.uppercased() ?? "").font(.system(size: 10, weight: .bold, design: .monospaced)).foregroundStyle(.white.opacity(0.7)).lineLimit(1)
                Text(it?.title ?? "Open the Long Watch").font(.system(size: family == .systemSmall ? 14 : 16, weight: .bold)).foregroundStyle(.white)
                    .lineLimit(family == .systemSmall ? 4 : 2).minimumScaleFactor(0.8)
                if family != .systemSmall, let h = it?.hook { Text(h).font(.system(size: 12)).foregroundStyle(.white.opacity(0.75)).lineLimit(2) }
                Spacer(minLength: 0)
                if let p = it?.place, !p.isEmpty { Label(p, systemImage: "mappin.and.ellipse").font(.system(size: 10, weight: .semibold)).foregroundStyle(psCyan).lineLimit(1) }
            }
            .psContainer()
            .widgetURL(link)
        }
    }
}
struct OnThisDayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "OnThisDay", provider: DayProvider()) { DayView(e: $0) }
            .configurationDisplayName("On This Day")
            .description("A sighting or document from this day in history.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

// MARK: - Gold Signal Live Activity (Lock Screen + Dynamic Island). Started by SENTINEL via push-to-start.
#if canImport(ActivityKit)
let psGold = Color(red: 1.0, green: 0.80, blue: 0.36)

@available(iOS 16.2, *)
struct GoldLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: GoldActivityAttributes.self) { ctx in
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) {
                    Image(systemName: "dot.radiowaves.left.and.right").font(.caption.weight(.bold)).foregroundColor(psGold)
                    Text("GOLD SIGNAL").font(.caption2.weight(.heavy)).tracking(1.6).foregroundColor(psGold)
                    Spacer()
                    Text(Date(timeIntervalSince1970: ctx.state.at), style: .relative).font(.caption2.monospacedDigit()).foregroundColor(.white.opacity(0.6))
                }
                Text(ctx.state.headline).font(.headline).foregroundColor(.white).lineLimit(2)
                Text(ctx.state.outlet).font(.caption).foregroundColor(.white.opacity(0.65)).lineLimit(1)
            }
            .padding(14)
            .activityBackgroundTint(Color(red: 0.02, green: 0.04, blue: 0.09))
            .activitySystemActionForegroundColor(psGold)
            .widgetURL(goldURL(ctx.state.url))
        } dynamicIsland: { ctx in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label("GOLD", systemImage: "dot.radiowaves.left.and.right").font(.caption.weight(.heavy)).foregroundColor(psGold)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(Date(timeIntervalSince1970: ctx.state.at), style: .relative).font(.caption2.monospacedDigit()).foregroundColor(.white.opacity(0.6))
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(ctx.state.headline).font(.subheadline.weight(.semibold)).lineLimit(2)
                        Text(ctx.state.outlet).font(.caption2).foregroundColor(.white.opacity(0.6)).lineLimit(1)
                    }
                }
            } compactLeading: {
                Image(systemName: "dot.radiowaves.left.and.right").foregroundColor(psGold)
            } compactTrailing: {
                Text("GOLD").font(.caption2.weight(.heavy)).foregroundColor(psGold)
            } minimal: {
                Image(systemName: "dot.radiowaves.left.and.right").foregroundColor(psGold)
            }
            .widgetURL(goldURL(ctx.state.url))
        }
    }
    private func goldURL(_ story: String) -> URL? {
        var c = URLComponents(string: "projectsignal://open/story")
        c?.queryItems = [URLQueryItem(name: "url", value: story)]
        return c?.url
    }
}
#endif

// MARK: - Control Center / Lock Screen control (iOS 18)
#if canImport(AppIntents)
@available(iOS 18.0, *)
struct OpenDecryptControlIntent: AppIntent {
    static let title: LocalizedStringResource = "Open Daily Decrypt"
    static let description = IntentDescription("Opens today's Daily Decrypt in Project Signal.")
    func perform() async throws -> some IntentResult & OpensIntent {
        .result(opensIntent: OpenURLIntent(URL(string: "projectsignal://open/decrypt")!))
    }
}
@available(iOS 18.0, *)
struct DecryptControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "DailyDecryptControl") {
            ControlWidgetButton(action: OpenDecryptControlIntent()) {
                Label("Daily Decrypt", systemImage: "lock.open")
            }
        }
        .displayName("Daily Decrypt")
        .description("Open today's Daily Decrypt.")
    }
}
#endif

@main
struct SignalWidgets: WidgetBundle {
    var body: some Widget {
        DailyDecryptWidget()
        OnThisDayWidget()
        if #available(iOS 16.2, *) { GoldLiveActivity() }
        if #available(iOS 18.0, *) { DecryptControl() }
    }
}
