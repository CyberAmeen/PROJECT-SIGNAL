// PROJECT SIGNAL — hand the APNs device token to SignalNativePlugin (which sends it on to SENTINEL from the web layer).
// Added only when the Capacitor template's AppDelegate doesn't already forward these (setup-ios.sh checks).
import UIKit
import Capacitor

extension AppDelegate {
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }
    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
}
