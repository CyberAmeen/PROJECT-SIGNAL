// PROJECT SIGNAL — the app's root view: Capacitor's bridge view controller plus the SignalNative plugin.
import UIKit
import Capacitor

class MainViewController: CAPBridgeViewController {
    private let space = UIColor(red: 0.004, green: 0.012, blue: 0.035, alpha: 1)
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SignalNativePlugin())
    }
    override func viewDidLoad() {
        super.viewDidLoad()
        // no white flash before the first paint: the web view sits on the same deep-space colour as the launch screen
        view.backgroundColor = space
        webView?.isOpaque = false
        webView?.backgroundColor = space
        webView?.scrollView.backgroundColor = space
        webView?.allowsLinkPreview = false
        // the iPhone edge swipe goes Back: every deck, sheet and file has its own history entry (deck-routes.js)
        webView?.allowsBackForwardNavigationGestures = true
    }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    // Size, not device: phone-sized windows stay portrait (as on every iPhone); a window whose short side is
    // tablet-sized (iPhone Duo unfolded) may rotate freely. Re-evaluated whenever the window changes size,
    // e.g. folding or unfolding the Duo. The web layout itself is fully responsive and reflows on resize.
    private var isLarge: Bool {
        let b = view.window?.bounds ?? view.bounds
        return min(b.width, b.height) >= 600
    }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        isLarge ? [.portrait, .landscapeLeft, .landscapeRight] : .portrait
    }
    override func viewWillTransition(to size: CGSize, with coordinator: UIViewControllerTransitionCoordinator) {
        super.viewWillTransition(to: size, with: coordinator)
        coordinator.animate(alongsideTransition: nil) { [weak self] _ in self?.refreshOrientations() }
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        refreshOrientations()
    }
    private var lastLarge: Bool?
    private func refreshOrientations() {
        let now = isLarge
        guard now != lastLarge else { return }
        lastLarge = now
        if #available(iOS 16.0, *) { setNeedsUpdateOfSupportedInterfaceOrientations() }
    }
}
