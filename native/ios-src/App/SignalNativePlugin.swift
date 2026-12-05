// PROJECT SIGNAL — native features for the iPhone app, exposed to the web layer as "SignalNative".
// Push (APNs device token for SENTINEL), haptics, the system share sheet, Home Screen widget data (App Group),
// offline saving (Vault files and Long Watch chapters become PDFs in Files › On My iPhone › Project Signal),
// and deep links (widgets, notification taps, projectsignal:// URLs).
// The web layer calls these through Capacitor.nativePromise('SignalNative', method, options) — see native-bridge.js.

import Foundation
import UIKit
import Capacitor
import UserNotifications
import WidgetKit
import QuickLook

/// Events that can arrive before the web layer is listening (cold start from a widget or a notification tap).
final class PSEvents {
    static let shared = PSEvents()
    private(set) var pending: [[String: Any]] = []
    weak var plugin: SignalNativePlugin?
    func emit(_ name: String, _ data: [String: Any]) {
        var e = data; e["type"] = name
        DispatchQueue.main.async {
            if let p = self.plugin, p.webReady { p.dispatch(e) } else { self.pending.append(e) }
        }
    }
    func drain() -> [[String: Any]] { let p = pending; pending = []; return p }
}

/// Notification presentation + taps. Set as the UNUserNotificationCenter delegate at launch (AppDelegate) or on plugin load.
final class PSNotify: NSObject, UNUserNotificationCenterDelegate {
    static let shared = PSNotify()
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .list, .sound])
    }
    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
                                withCompletionHandler completionHandler: @escaping () -> Void) {
        let info = response.notification.request.content.userInfo
        var data: [String: Any] = [:]
        if let u = info["url"] as? String { data["url"] = u }
        if let k = info["kind"] as? String { data["kind"] = k }
        PSEvents.shared.emit("pushOpened", data)
        completionHandler()
    }
}

@objc(SignalNativePlugin)
public class SignalNativePlugin: CAPPlugin, CAPBridgedPlugin, QLPreviewControllerDataSource {
    public let identifier = "SignalNativePlugin"
    public let jsName = "SignalNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ready", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "haptic", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pushStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pushRegister", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setWidgetData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "savePDF", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "listSaved", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSaved", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareSaved", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "deleteSaved", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gcSubmit", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gcShow", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gcStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "liveStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "skyLocation", returnType: CAPPluginReturnPromise),
    ]

    var webReady = false
    private var pushWaiters: [CAPPluginCall] = []
    private var previewURL: URL?
    private var observers: [NSObjectProtocol] = []

    override public func load() {
        PSEvents.shared.plugin = self
        if UNUserNotificationCenter.current().delegate == nil { UNUserNotificationCenter.current().delegate = PSNotify.shared }
        let nc = NotificationCenter.default
        observers.append(nc.addObserver(forName: .capacitorDidRegisterForRemoteNotifications, object: nil, queue: .main) { [weak self] n in
            guard let self = self, let data = n.object as? Data else { return }
            let token = data.map { String(format: "%02x", $0) }.joined()
            let res: [String: Any] = ["granted": true, "token": token, "env": SignalNativePlugin.apnsEnv]
            self.pushWaiters.forEach { $0.resolve(res) }; self.pushWaiters.removeAll()
        })
        observers.append(nc.addObserver(forName: .capacitorDidFailToRegisterForRemoteNotifications, object: nil, queue: .main) { [weak self] n in
            guard let self = self else { return }
            let msg = (n.object as? Error)?.localizedDescription ?? "Registration failed"
            self.pushWaiters.forEach { $0.reject(msg) }; self.pushWaiters.removeAll()
        })
        // deep links: projectsignal://open/... from widgets, Spotlight or anywhere else
        observers.append(nc.addObserver(forName: .capacitorOpenURL, object: nil, queue: .main) { n in
            if let obj = n.object as? [String: Any], let url = obj["url"] as? URL { PSEvents.shared.emit("openUrl", ["url": url.absoluteString]) }
        })
        if let launch = ApplicationDelegateProxy.shared.lastURL { PSEvents.shared.emit("openUrl", ["url": launch.absoluteString]) }
        // the iPhone-only layer (PSExtras.swift)
        PSCloud.shared.start()
        PSSpotlight.indexIfNeeded()
        PSLive.start()
    }

    deinit { observers.forEach { NotificationCenter.default.removeObserver($0) } }

    func dispatch(_ e: [String: Any]) {
        guard let json = try? JSONSerialization.data(withJSONObject: e), let s = String(data: json, encoding: .utf8) else { return }
        bridge?.triggerWindowJSEvent(eventName: "psnative", data: s)
    }

    static var apnsEnv: String {
        #if DEBUG
        return "sandbox"
        #else
        return "production"
        #endif
    }
    static var appGroup: String { (Bundle.main.object(forInfoDictionaryKey: "PSAppGroup") as? String) ?? "" }

    // MARK: info + lifecycle
    @objc func getInfo(_ call: CAPPluginCall) {
        let b = Bundle.main
        call.resolve(["version": b.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "",
                      "build": b.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "",
                      "apnsEnv": SignalNativePlugin.apnsEnv, "appGroup": SignalNativePlugin.appGroup])
    }
    /// The web layer is listening: hand over anything that arrived during launch.
    @objc func ready(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.webReady = true; call.resolve(["events": PSEvents.shared.drain()]) }
    }

    // MARK: iCloud (agent profile sync)
    @objc func cloudGet(_ call: CAPPluginCall) {
        let key = call.getString("key") ?? "agent"
        call.resolve(["value": PSCloud.shared.get(key) as Any, "signedIn": PSCloud.shared.signedIn])
    }
    @objc func cloudSet(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), let value = call.getString("value") else { call.reject("key and value required"); return }
        PSCloud.shared.set(key, value); call.resolve()
    }

    // MARK: Game Center (best Daily Decrypt streak)
    @objc func gcStatus(_ call: CAPPluginCall) { call.resolve(["authenticated": PSGame.shared.authenticated]) }
    @objc func gcSubmit(_ call: CAPPluginCall) {
        let best = call.getInt("best") ?? 0
        let ask = call.getBool("ask") ?? false
        DispatchQueue.main.async {
            if PSGame.shared.authenticated { PSGame.shared.submit(best: best); call.resolve(["authenticated": true]); return }
            if !ask { call.resolve(["authenticated": false]); return }
            PSGame.shared.authenticate(from: self.bridge?.viewController) { ok in
                if ok { PSGame.shared.submit(best: best) }
                call.resolve(["authenticated": ok])
            }
        }
    }
    @objc func gcShow(_ call: CAPPluginCall) {
        let best = call.getInt("best") ?? 0
        DispatchQueue.main.async {
            PSGame.shared.authenticate(from: self.bridge?.viewController) { ok in
                guard ok else { call.resolve(["authenticated": false, "ready": false]); return }
                PSGame.shared.ready { live in
                    if live { PSGame.shared.submit(best: best); PSGame.shared.show(from: self.bridge?.viewController) }
                    call.resolve(["authenticated": true, "ready": live])
                }
            }
        }
    }

    // MARK: Live Activities
    /// The Sky Tonight: one approximate position (see PSLocation). Resolves {state: "ok", lat, lon} or {state: "denied" | "unavailable"}.
    @objc func skyLocation(_ call: CAPPluginCall) {
        PSLocation.shared.once { lat, lon, state in
            if let lat = lat, let lon = lon { call.resolve(["state": "ok", "lat": lat, "lon": lon]) } else { call.resolve(["state": state]) }
        }
    }
    @objc func liveStatus(_ call: CAPPluginCall) { call.resolve(["enabled": PSLive.enabled]) }

    // MARK: haptics
    @objc func haptic(_ call: CAPPluginCall) {
        let type = call.getString("type") ?? "light"
        DispatchQueue.main.async {
            switch type {
            case "success": UINotificationFeedbackGenerator().notificationOccurred(.success)
            case "warning": UINotificationFeedbackGenerator().notificationOccurred(.warning)
            case "error": UINotificationFeedbackGenerator().notificationOccurred(.error)
            case "selection": UISelectionFeedbackGenerator().selectionChanged()
            case "heavy": UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
            case "medium": UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            case "rigid": UIImpactFeedbackGenerator(style: .rigid).impactOccurred()
            case "soft": UIImpactFeedbackGenerator(style: .soft).impactOccurred()
            default: UIImpactFeedbackGenerator(style: .light).impactOccurred()
            }
            call.resolve()
        }
    }

    // MARK: share sheet
    @objc func share(_ call: CAPPluginCall) {
        var items: [Any] = []
        // a share card: base64 PNG from the page, written to a temporary file so the sheet shows and attaches the image
        if let b64 = call.getString("image"), !b64.isEmpty, let data = Data(base64Encoded: b64) {
            let file = FileManager.default.temporaryDirectory.appendingPathComponent("project-signal-card.png")
            if (try? data.write(to: file, options: .atomic)) != nil { items.append(file) }
        }
        if let t = call.getString("text"), !t.isEmpty { items.append(t) }
        if let u = call.getString("url"), let url = URL(string: u) { items.append(url) }
        if items.isEmpty, let t = call.getString("title") { items.append(t) }
        present(items: items, call: call)
    }
    private func present(items: [Any], call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController else { call.reject("No view"); return }
            let a = UIActivityViewController(activityItems: items, applicationActivities: nil)
            if let pop = a.popoverPresentationController { pop.sourceView = vc.view; pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.maxY - 80, width: 1, height: 1) }
            a.completionWithItemsHandler = { _, done, _, _ in call.resolve(["completed": done]) }
            vc.present(a, animated: true)
        }
    }

    // MARK: push
    @objc func pushStatus(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().getNotificationSettings { s in
            let m: String
            switch s.authorizationStatus { case .authorized, .provisional, .ephemeral: m = "granted"; case .denied: m = "denied"; default: m = "default" }
            call.resolve(["permission": m, "env": SignalNativePlugin.apnsEnv])
        }
    }
    @objc func pushRegister(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            DispatchQueue.main.async {
                guard granted else { call.resolve(["granted": false]); return }
                self.pushWaiters.append(call)
                UIApplication.shared.registerForRemoteNotifications()
                DispatchQueue.main.asyncAfter(deadline: .now() + 20) {
                    if let i = self.pushWaiters.firstIndex(where: { $0 === call }) { self.pushWaiters.remove(at: i); call.reject("Apple's push service did not answer in time") }
                }
            }
        }
    }
    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
            call.resolve()
        }
    }

    // MARK: Home Screen widgets
    @objc func setWidgetData(_ call: CAPPluginCall) {
        guard let defaults = UserDefaults(suiteName: SignalNativePlugin.appGroup) else { call.reject("App Group unavailable"); return }
        let obj = call.getObject("data") ?? [:]
        if let json = try? JSONSerialization.data(withJSONObject: obj) { defaults.set(json, forKey: "ps.widget") }
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    // MARK: offline saving — PDFs in Documents/Saved (visible in the Files app)
    private var savedDir: URL {
        let d = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("Saved", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }
    private var indexURL: URL { savedDir.appendingPathComponent(".index.json") }
    private func readIndex() -> [[String: Any]] {
        guard let d = try? Data(contentsOf: indexURL), let a = try? JSONSerialization.jsonObject(with: d) as? [[String: Any]] else { return [] }
        return a.filter { e in (e["file"] as? String).map { FileManager.default.fileExists(atPath: savedDir.appendingPathComponent($0).path) } ?? false }
    }
    private func writeIndex(_ a: [[String: Any]]) { if let d = try? JSONSerialization.data(withJSONObject: a) { try? d.write(to: indexURL) } }
    private func webAsset(_ path: String) -> URL? {
        guard let base = Bundle.main.url(forResource: "public", withExtension: nil) else { return nil }
        let clean = path.components(separatedBy: "?")[0].trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let u = base.appendingPathComponent(clean)
        return FileManager.default.fileExists(atPath: u.path) ? u : nil
    }

    @objc func savePDF(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let title = call.getString("title") else { call.reject("id and title required"); return }
        let kind = call.getString("kind") ?? "file"
        let kicker = call.getString("kicker") ?? "PROJECT SIGNAL"
        let subtitle = call.getString("subtitle") ?? ""
        let meta = (call.getArray("meta") as? [String]) ?? []
        let sections = (call.getArray("sections") as? [[String: Any]]) ?? []
        let images = (call.getArray("images") as? [[String: Any]]) ?? []
        let footer = call.getString("footer") ?? ""
        DispatchQueue.global(qos: .userInitiated).async {
            let safe = title.replacingOccurrences(of: "[^A-Za-z0-9 _.,()'-]+", with: " ", options: .regularExpression)
                .trimmingCharacters(in: .whitespaces).prefix(80)
            let file = "\(safe.isEmpty ? id : String(safe)).pdf"
            let url = self.savedDir.appendingPathComponent(file)
            do {
                try PSPDF.render(to: url, kicker: kicker, title: title, subtitle: subtitle, meta: meta, sections: sections,
                                 images: images.compactMap { im in (im["src"] as? String).flatMap { self.webAsset($0) }.map { ($0, im["caption"] as? String ?? "") } },
                                 footer: footer)
            } catch { call.reject("Could not write the PDF: \(error.localizedDescription)"); return }
            var idx = self.readIndex().filter { ($0["id"] as? String) != id }
            let entry: [String: Any] = ["id": id, "kind": kind, "title": title, "file": file, "savedAt": Date().timeIntervalSince1970 * 1000]
            idx.insert(entry, at: 0); self.writeIndex(idx)
            call.resolve(entry)
        }
    }
    @objc func listSaved(_ call: CAPPluginCall) { call.resolve(["items": readIndex()]) }
    private func savedURL(_ call: CAPPluginCall) -> URL? {
        guard let id = call.getString("id"), let e = readIndex().first(where: { ($0["id"] as? String) == id }), let f = e["file"] as? String else { return nil }
        return savedDir.appendingPathComponent(f)
    }
    @objc func openSaved(_ call: CAPPluginCall) {
        guard let u = savedURL(call) else { call.reject("Not saved"); return }
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController else { call.reject("No view"); return }
            self.previewURL = u
            let q = QLPreviewController(); q.dataSource = self
            vc.present(q, animated: true); call.resolve()
        }
    }
    @objc func shareSaved(_ call: CAPPluginCall) {
        guard let u = savedURL(call) else { call.reject("Not saved"); return }
        present(items: [u], call: call)
    }
    @objc func deleteSaved(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { call.reject("id required"); return }
        if let u = savedURL(call) { try? FileManager.default.removeItem(at: u) }
        writeIndex(readIndex().filter { ($0["id"] as? String) != id })
        call.resolve()
    }
    public func numberOfPreviewItems(in controller: QLPreviewController) -> Int { previewURL == nil ? 0 : 1 }
    public func previewController(_ controller: QLPreviewController, previewItemAt index: Int) -> QLPreviewItem { (previewURL ?? URL(fileURLWithPath: "/")) as NSURL }
}

/// A clean, printable PDF: header, facts, text sections, then each page scan on its own page.
enum PSPDF {
    static func render(to url: URL, kicker: String, title: String, subtitle: String, meta: [String], sections: [[String: Any]],
                       images: [(URL, String)], footer: String) throws {
        let page = CGRect(x: 0, y: 0, width: 612, height: 792), m: CGFloat = 54, w = page.width - 2 * m
        let accent = UIColor(red: 0.05, green: 0.42, blue: 0.48, alpha: 1)
        let fmt = UIGraphicsPDFRendererFormat()
        fmt.documentInfo = [kCGPDFContextTitle as String: title, kCGPDFContextCreator as String: "Project Signal"]
        let r = UIGraphicsPDFRenderer(bounds: page, format: fmt)
        try r.writePDF(to: url) { ctx in
            var y: CGFloat = 0
            func newPage() {
                ctx.beginPage(); y = m
                let band = NSAttributedString(string: kicker.uppercased(), attributes: [.font: UIFont.systemFont(ofSize: 8, weight: .bold), .foregroundColor: accent, .kern: 1.6])
                band.draw(at: CGPoint(x: m, y: 26))
                accent.withAlphaComponent(0.35).setFill(); UIRectFill(CGRect(x: m, y: 40, width: w, height: 0.6))
            }
            func text(_ s: String, _ font: UIFont, _ color: UIColor = .black, gap: CGFloat = 8) {
                let p = NSMutableParagraphStyle(); p.lineSpacing = 2.5
                let a = NSAttributedString(string: s, attributes: [.font: font, .foregroundColor: color, .paragraphStyle: p])
                let h = ceil(a.boundingRect(with: CGSize(width: w, height: .greatestFiniteMagnitude), options: [.usesLineFragmentOrigin, .usesFontLeading], context: nil).height)
                if y + h > page.height - m { newPage() }
                a.draw(with: CGRect(x: m, y: y, width: w, height: h), options: [.usesLineFragmentOrigin, .usesFontLeading], context: nil)
                y += h + gap
            }
            newPage(); y += 6
            text(title, UIFont.systemFont(ofSize: 22, weight: .bold), gap: 6)
            if !subtitle.isEmpty { text(subtitle, UIFont.italicSystemFont(ofSize: 12), UIColor.darkGray, gap: 12) }
            for line in meta { text(line, UIFont.systemFont(ofSize: 9.5, weight: .medium), UIColor(white: 0.3, alpha: 1), gap: 3) }
            y += 10
            for s in sections {
                if let h = s["heading"] as? String, !h.isEmpty { y += 4; text(h.uppercased(), UIFont.systemFont(ofSize: 10, weight: .heavy), accent, gap: 5) }
                for p in (s["paragraphs"] as? [String]) ?? [] { text(p, UIFont.systemFont(ofSize: 11)) }
            }
            if !footer.isEmpty { y += 8; text(footer, UIFont.systemFont(ofSize: 8), UIColor.gray, gap: 0) }
            for (i, item) in images.enumerated() {
                guard let img = UIImage(contentsOfFile: item.0.path), img.size.width > 0 else { continue }
                newPage()
                let cap = item.1.isEmpty ? "Page \(i + 1)" : item.1
                text(cap, UIFont.systemFont(ofSize: 9, weight: .semibold), UIColor.darkGray, gap: 8)
                let box = CGRect(x: m, y: y, width: w, height: page.height - y - m)
                let s = min(box.width / img.size.width, box.height / img.size.height)
                let sz = CGSize(width: img.size.width * s, height: img.size.height * s)
                img.draw(in: CGRect(x: box.midX - sz.width / 2, y: box.minY, width: sz.width, height: sz.height))
            }
        }
    }
}
