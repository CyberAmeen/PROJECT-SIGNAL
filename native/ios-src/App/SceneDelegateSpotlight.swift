// PROJECT SIGNAL — Spotlight results reach a scene-based app here (added only when the template's SceneDelegate
// doesn't already implement scene(_:continue:)).
import UIKit

extension SceneDelegate {
    @objc func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        PSSpotlight.handle(userActivity)
    }
}
