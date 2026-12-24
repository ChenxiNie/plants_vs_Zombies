// The published v1.0.0 launcher predates --smoke-test. Check that it
// creates a visible, game-sized window without reading screen contents.
import Cocoa

let game = Process()
game.executableURL = URL(fileURLWithPath: CommandLine.arguments[1])
try game.run()
defer { if game.isRunning { game.terminate() } }

func hasWindow() -> Bool {
    guard let windows = CGWindowListCopyWindowInfo(.optionOnScreenOnly, kCGNullWindowID)
            as? [[String: Any]] else { return false }
    return windows.contains { window in
        guard let pid = window[kCGWindowOwnerPID as String] as? NSNumber,
              pid.int32Value == game.processIdentifier,
              let bounds = window[kCGWindowBounds as String] as? [String: NSNumber],
              let width = bounds["Width"], let height = bounds["Height"] else { return false }
        return width.intValue >= 640 && height.intValue >= 360
    }
}

for _ in 0..<40 {
    if !game.isRunning || hasWindow() { break }
    Thread.sleep(forTimeInterval: 0.5)
}
Thread.sleep(forTimeInterval: 4)
guard game.isRunning && hasWindow() else {
    if game.isRunning { game.terminate() }
    print("FAIL: no stable game window")
    exit(1)
}
print("PASS: v1.0.0 launched and retained its game window")
