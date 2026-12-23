import Cocoa
import WebKit

final class Game: NSObject, NSApplicationDelegate {
    private var window: NSWindow!
    private let testing = CommandLine.arguments.contains("--smoke-test")

    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "退出倭瓜来袭！", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let item = NSMenuItem()
        menu.addItem(item)
        item.submenu = appMenu
        NSApp.mainMenu = menu

        let config = WKWebViewConfiguration()
        if testing { config.websiteDataStore = .nonPersistent() }
        let view = WKWebView(frame: .zero, configuration: config)
        let visible = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1280, height: 800)
        let width = min(1280, visible.width * 0.94, (visible.height - 44) * 16 / 9)
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: width, height: width * 9 / 16),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "倭瓜来袭！"
        window.contentMinSize = NSSize(width: 720, height: 405)
        window.isReleasedWhenClosed = false
        window.contentView = view
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        let root = Bundle.main.resourceURL!.appendingPathComponent("web", isDirectory: true)
        view.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
        if testing {
            let path = Bundle.main.url(forResource: "smoke", withExtension: "js")!
            let script = try! String(contentsOf: path, encoding: .utf8)
            DispatchQueue.main.asyncAfter(deadline: .now() + 40) { fatalError("WebKit load timeout") }
            check(view, script)
        }
    }

    private func check(_ view: WKWebView, _ script: String) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
            view.evaluateJavaScript(script) { result, error in
                if let error = error { fatalError(error.localizedDescription) }
                if result as? String == "loading" { self.check(view, script); return }
                guard result as? String == "ok" else { fatalError(String(describing: result)) }
                print("PASS: 20 levels, local storage and battle start")
                exit(0)
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
let game = Game()
app.setActivationPolicy(.regular)
app.delegate = game
app.run()
