// PROJECT SIGNAL — the iPhone-only layer:
//   Spotlight      every Vault file and Long Watch event is searchable from the Home Screen (CoreSpotlight)
//   iCloud         the agent profile (streaks, progress, codex) follows the person to their other devices (key-value store)
//   Game Center    best Daily Decrypt streak on a leaderboard
//   Siri/Shortcuts "Open today's Decrypt", "On This Day", "Latest intel", "Open the Vault" (App Intents)
//   Live Activity  Gold Signal on the Lock Screen and in the Dynamic Island (push-to-start token for SENTINEL)
// Everything reaches the web layer as projectsignal:// deep links or psnative events (see native-bridge.js).

import Foundation
import UIKit
import CoreSpotlight
import UniformTypeIdentifiers
import GameKit
import CoreLocation
#if canImport(ActivityKit)
import ActivityKit
#endif
#if canImport(AppIntents)
import AppIntents
#endif

// MARK: - Spotlight
enum PSSpotlight {
    /// Index once per app build, from the bundled site's spotlight.json (written by build-web.mjs).
    static func indexIfNeeded() {
        let defaults = UserDefaults.standard
        let build = (Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String) ?? "0"
        guard defaults.string(forKey: "ps.spotlight.build") != build, CSSearchableIndex.isIndexingAvailable() else { return }
        DispatchQueue.global(qos: .utility).async {
            guard let url = Bundle.main.url(forResource: "spotlight", withExtension: "json", subdirectory: "public"),
                  let data = try? Data(contentsOf: url),
                  let obj = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
                  let raw = obj["items"] as? [[String: Any]] else { return }
            let thumb = UIImage(named: "LaunchEmblem")?.pngData()
            let items: [CSSearchableItem] = raw.compactMap { it in
                guard let id = it["id"] as? String, let link = it["url"] as? String, let title = it["title"] as? String else { return nil }
                let a = CSSearchableItemAttributeSet(contentType: .text)
                a.title = title
                a.displayName = title
                a.contentDescription = it["text"] as? String
                a.keywords = it["keywords"] as? [String]
                a.thumbnailData = thumb
                return CSSearchableItem(uniqueIdentifier: link, domainIdentifier: id.hasPrefix("vault/") ? "vault" : "watch", attributeSet: a)
            }
            CSSearchableIndex.default().deleteAllSearchableItems { _ in
                CSSearchableIndex.default().indexSearchableItems(items) { err in
                    if err == nil { defaults.set(build, forKey: "ps.spotlight.build") }
                }
            }
        }
    }
    /// A Spotlight result was tapped: its identifier is the deep link.
    @discardableResult static func handle(_ activity: NSUserActivity) -> Bool {
        guard activity.activityType == CSSearchableItemActionType,
              let link = activity.userInfo?[CSSearchableItemActivityIdentifier] as? String,
              link.hasPrefix("projectsignal://") else { return false }
        PSEvents.shared.emit("openUrl", ["url": link])
        return true
    }
}

// MARK: - iCloud key-value sync
final class PSCloud {
    static let shared = PSCloud()
    private let store = NSUbiquitousKeyValueStore.default
    private var observer: NSObjectProtocol?
    func start() {
        guard observer == nil else { return }
        observer = NotificationCenter.default.addObserver(forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification,
                                                          object: store, queue: .main) { n in
            let keys = (n.userInfo?[NSUbiquitousKeyValueStoreChangedKeysKey] as? [String]) ?? []
            PSEvents.shared.emit("cloudChanged", ["keys": keys])
        }
        store.synchronize()
    }
    func get(_ key: String) -> String? { store.string(forKey: key) }
    func set(_ key: String, _ value: String) {
        // the store allows 1 MB per app; the agent profile is a few KB
        guard value.utf8.count < 900_000 else { return }
        store.set(value, forKey: key)
        store.synchronize()
    }
    var signedIn: Bool { FileManager.default.ubiquityIdentityToken != nil }
}

// MARK: - Game Center
final class PSGame: NSObject, GKGameCenterControllerDelegate {
    static let shared = PSGame()
    static let leaderboard = "ps.decrypt.beststreak"
    private var waiting: [(Bool) -> Void] = []
    private var asked = false
    var authenticated: Bool { GKLocalPlayer.local.isAuthenticated }

    /// Signs in to Game Center only when the person first uses a Game Center feature (not at launch).
    func authenticate(from presenter: UIViewController?, _ done: @escaping (Bool) -> Void) {
        if authenticated { done(true); return }
        waiting.append(done)
        if asked { return }
        asked = true
        GKLocalPlayer.local.authenticateHandler = { [weak self] vc, _ in
            guard let self = self else { return }
            if let vc = vc, let p = presenter { p.present(vc, animated: true); return }
            let ok = GKLocalPlayer.local.isAuthenticated
            self.waiting.forEach { $0(ok) }; self.waiting.removeAll()
            if !ok { self.asked = false }
        }
    }
    func submit(best: Int) {
        guard authenticated, best > 0 else { return }
        GKLeaderboard.submitScore(best, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [PSGame.leaderboard]) { _ in }
    }
    /// True only when Game Center already serves this leaderboard, so the sheet never opens on an empty or error screen.
    func ready(_ done: @escaping (Bool) -> Void) {
        guard authenticated else { done(false); return }
        GKLeaderboard.loadLeaderboards(IDs: [PSGame.leaderboard]) { boards, error in
            DispatchQueue.main.async { done(error == nil && !(boards ?? []).isEmpty) }
        }
    }
    func show(from presenter: UIViewController?) {
        guard let p = presenter else { return }
        let vc = GKGameCenterViewController(leaderboardID: PSGame.leaderboard, playerScope: .global, timeScope: .allTime)
        vc.gameCenterDelegate = self
        p.present(vc, animated: true)
    }
    func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}

// MARK: - Live Activity (Gold Signal)
enum PSLive {
    static var enabled: Bool {
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) { return ActivityAuthorizationInfo().areActivitiesEnabled }
        #endif
        return false
    }
    /// Push-to-start token for SENTINEL (iOS 17.2+). Delivered to the web layer, which adds it to the alert subscription.
    static func start() {
        #if canImport(ActivityKit)
        if #available(iOS 17.2, *) {
            Task {
                for await data in Activity<GoldActivityAttributes>.pushToStartTokenUpdates {
                    let hex = data.map { String(format: "%02x", $0) }.joined()
                    PSEvents.shared.emit("liveToken", ["token": hex])
                }
            }
            // tidy: a Gold Signal older than 12 hours leaves the Lock Screen
            Task {
                for activity in Activity<GoldActivityAttributes>.activities where Date().timeIntervalSince1970 - activity.content.state.at > 12 * 3600 {
                    await activity.end(nil, dismissalPolicy: .immediate)
                }
            }
        }
        #endif
    }
}

// MARK: - Siri & Shortcuts (App Intents)
#if canImport(AppIntents)
@available(iOS 16.0, *)
struct OpenDecryptIntent: AppIntent {
    static let title: LocalizedStringResource = "Open today's Daily Decrypt"
    static let description = IntentDescription("Opens Project Signal on today's Daily Decrypt puzzle.")
    static let openAppWhenRun: Bool = true
    @MainActor func perform() async throws -> some IntentResult {
        PSEvents.shared.emit("openUrl", ["url": "projectsignal://open/decrypt"]); return .result()
    }
}
@available(iOS 16.0, *)
struct OpenOnThisDayIntent: AppIntent {
    static let title: LocalizedStringResource = "Show On This Day"
    static let description = IntentDescription("Opens the real UFO record from the archive tied to today's date.")
    static let openAppWhenRun: Bool = true
    @MainActor func perform() async throws -> some IntentResult {
        PSEvents.shared.emit("openUrl", ["url": "projectsignal://open/onthisday"]); return .result()
    }
}
@available(iOS 16.0, *)
struct OpenIntelIntent: AppIntent {
    static let title: LocalizedStringResource = "Show the latest UFO news"
    static let description = IntentDescription("Opens the Intel Deck with the latest UFO and UAP reports.")
    static let openAppWhenRun: Bool = true
    @MainActor func perform() async throws -> some IntentResult {
        PSEvents.shared.emit("openUrl", ["url": "projectsignal://open/intel"]); return .result()
    }
}
@available(iOS 16.0, *)
struct OpenVaultIntent: AppIntent {
    static let title: LocalizedStringResource = "Open the Vault"
    static let description = IntentDescription("Opens the Vault of declassified government UFO files.")
    static let openAppWhenRun: Bool = true
    @MainActor func perform() async throws -> some IntentResult {
        PSEvents.shared.emit("openUrl", ["url": "projectsignal://open/vault"]); return .result()
    }
}
@available(iOS 17.0, *)
struct PSShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: OpenDecryptIntent(), phrases: ["Open today's Decrypt in \(.applicationName)",
                                                            "Start the Daily Decrypt in \(.applicationName)"],
                    shortTitle: "Daily Decrypt", systemImageName: "lock.open")
        AppShortcut(intent: OpenOnThisDayIntent(), phrases: ["Show On This Day in \(.applicationName)",
                                                              "What happened today in \(.applicationName)"],
                    shortTitle: "On This Day", systemImageName: "calendar")
        AppShortcut(intent: OpenIntelIntent(), phrases: ["Show the latest UFO news in \(.applicationName)",
                                                          "Open the Intel Deck in \(.applicationName)"],
                    shortTitle: "Latest intel", systemImageName: "dot.radiowaves.left.and.right")
        AppShortcut(intent: OpenVaultIntent(), phrases: ["Open the Vault in \(.applicationName)"],
                    shortTitle: "The Vault", systemImageName: "archivebox")
    }
}
#endif

// MARK: - The Sky Tonight: one approximate position
/// Asked for only after the user taps "Use my location". When-in-use, reduced accuracy, one fix, and the
/// coordinates are rounded to 0.1 degree (about 11 km) before they leave this class. Nothing is stored here
/// and nothing is sent anywhere: the web layer does the sky calculation on the device.
final class PSLocation: NSObject, CLLocationManagerDelegate {
    static let shared = PSLocation()
    private let manager = CLLocationManager()
    private var waiters: [(Double?, Double?, String) -> Void] = []

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyReduced
    }

    /// Calls back on the main queue with (latitude, longitude, "ok") or (nil, nil, "denied" | "unavailable").
    func once(_ done: @escaping (Double?, Double?, String) -> Void) {
        DispatchQueue.main.async {
            self.waiters.append(done)
            switch self.manager.authorizationStatus {
            case .notDetermined: self.manager.requestWhenInUseAuthorization()
            case .authorizedWhenInUse, .authorizedAlways: self.manager.requestLocation()
            default: self.finish(nil, "denied")
            }
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        guard !waiters.isEmpty else { return }
        switch manager.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways: manager.requestLocation()
        case .notDetermined: break
        default: finish(nil, "denied")
        }
    }
    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) { finish(locations.last, "unavailable") }
    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) { finish(nil, "unavailable") }

    private func finish(_ location: CLLocation?, _ failure: String) {
        let pending = waiters
        waiters = []
        let round1 = { (v: Double) -> Double in (v * 10).rounded() / 10 }
        for done in pending {
            if let c = location?.coordinate { done(round1(c.latitude), round1(c.longitude), "ok") } else { done(nil, nil, failure) }
        }
    }
}
