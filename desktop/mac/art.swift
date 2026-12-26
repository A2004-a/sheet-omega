// Draws the build artwork: `art icon <source.png> <out.png>` (1024 px app icon) or `art dmg <out.png> <scale>` (installer window).
import AppKit
func render(_ w: Int, _ h: Int, _ scale: CGFloat, _ out: String, _ draw: () -> Void) {
    let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    r.size = NSSize(width: CGFloat(w) / scale, height: CGFloat(h) / scale)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r)
    NSGraphicsContext.current!.imageInterpolation = .high
    draw()
    NSGraphicsContext.restoreGraphicsState()
    try! r.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out))
}
let a = CommandLine.arguments
if a[1] == "icon" {
    let img = NSImage(contentsOfFile: a[2])!
    render(1024, 1024, 1, a[3]) {
        let box = NSRect(x: 100, y: 100, width: 824, height: 824)
        NSBezierPath(roundedRect: box, xRadius: 185, yRadius: 185).addClip()
        img.draw(in: box.insetBy(dx: -8, dy: -8), from: .zero, operation: .sourceOver, fraction: 1)
    }
} else {
    let s = CGFloat(Double(a[3])!)
    render(Int(640 * s), Int(400 * s), s, a[2]) {
        NSColor(red: 0.965, green: 0.972, blue: 0.975, alpha: 1).setFill(); NSRect(x: 0, y: 0, width: 640, height: 400).fill()
        let p = NSBezierPath(); p.lineWidth = 3; p.lineCapStyle = .round; p.lineJoinStyle = .round
        p.move(to: NSPoint(x: 284, y: 214)); p.line(to: NSPoint(x: 356, y: 214)); p.move(to: NSPoint(x: 342, y: 228)); p.line(to: NSPoint(x: 356, y: 214)); p.line(to: NSPoint(x: 342, y: 200))
        NSColor(red: 0.06, green: 0.46, blue: 0.43, alpha: 1).setStroke(); p.stroke()
        func text(_ t: String, _ y: CGFloat, _ size: CGFloat, _ w: NSFont.Weight, _ c: CGFloat) {
            let at: [NSAttributedString.Key: Any] = [.font: NSFont.systemFont(ofSize: size, weight: w), .foregroundColor: NSColor(white: c, alpha: 1)]
            let z = (t as NSString).size(withAttributes: at); (t as NSString).draw(at: NSPoint(x: 320 - z.width / 2, y: y), withAttributes: at)
        }
        text("Drag Sheet Omega to Applications", 336, 18, .semibold, 0.15)
        text("First launch: if macOS blocks it, open System Settings › Privacy & Security and choose Open Anyway.", 34, 11, .regular, 0.4)
    }
}
