// PROJECT SIGNAL — the Gold Signal Live Activity's data. Compiled into both the app and the widget extension.
// SENTINEL starts it remotely (APNs push-to-start, iOS 17.2+) when a Gold Signal story breaks.
import Foundation
#if canImport(ActivityKit)
import ActivityKit

@available(iOS 16.1, *)
struct GoldActivityAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        /// headline as published (never rewritten), the outlet, the story link inside the app, and when it broke (Unix seconds)
        var headline: String
        var outlet: String
        var url: String
        var at: Double
    }
    /// "gold" today; room for other alert kinds later
    var kind: String
}
#endif
