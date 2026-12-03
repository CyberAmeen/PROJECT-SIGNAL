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
    }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
}
