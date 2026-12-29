import AppKit
import UniformTypeIdentifiers
import WebKit

/// Serves the bundled web app from sheetomega://app/ (a real origin, so storage and fetch behave as on a site)
/// and hands files the user opened to the page without passing them through a script string.
final class AppFiles: NSObject, WKURLSchemeHandler {
    static let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml", "png": "image/png", "json": "application/json"]
    let root: URL
    var opened: [String: URL] = [:]
    init(root: URL) { self.root = root.standardizedFileURL }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let path = url.path
        var file: URL?
        if path.hasPrefix("/__open/") { file = opened.removeValue(forKey: url.lastPathComponent) }
        else {
            let f = root.appendingPathComponent(path == "/" || path.isEmpty ? "index.html" : path).standardizedFileURL
            if f.path.hasPrefix(root.path + "/") { file = f }
        }
        guard let f = file, let data = try? Data(contentsOf: f, options: .mappedIfSafe) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            task.didFinish()
            return
        }
        let type = AppFiles.types[f.pathExtension.lowercased()] ?? "application/octet-stream"
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": type + (type.hasPrefix("text/") ? "; charset=utf-8" : ""), "Content-Length": String(data.count)])!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKScriptMessageHandlerWithReply, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate {
    private var window: NSWindow!
    private(set) var webView: WKWebView!
    private var files: AppFiles!
    private var pageReady = false
    private var pending: [URL] = []
    private var saveURL: URL?
    private var printView: WKWebView?
    private var awake: NSObjectProtocol?
    /// Sources that answer without CORS headers, fetched natively for the Search Hub.
    private let fetchHosts: Set<String> = ["export.arxiv.org"]

    func applicationDidFinishLaunching(_ note: Notification) {
        buildMenus()
        files = AppFiles(root: Bundle.main.resourceURL!.appendingPathComponent("web"))
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(files, forURLScheme: "sheetomega")
        config.preferences.javaScriptCanOpenWindowsAutomatically = true
        let c = config.userContentController
        c.add(self, name: "soWindow")
        c.add(self, name: "soPrint")
        c.addScriptMessageHandler(self, contentWorld: .page, name: "soFetch")
        c.addScriptMessageHandler(self, contentWorld: .page, name: "soCopy")
        c.addScriptMessageHandler(self, contentWorld: .page, name: "soMcp")
        if #available(macOS 14.0, *) { config.preferences.inactiveSchedulingPolicy = .none }
        c.addUserScript(WKUserScript(source: AppDelegate.frameScript, injectionTime: .atDocumentStart, forMainFrameOnly: false))
        c.addUserScript(WKUserScript(source: AppDelegate.pageScript, injectionTime: .atDocumentStart, forMainFrameOnly: true))

        let frame = NSRect(x: 0, y: 0, width: 1360, height: 860)
        window = NSWindow(contentRect: frame, styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "Sheet Omega"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.toolbar = NSToolbar(identifier: "main")
        window.toolbarStyle = .unifiedCompact
        window.minSize = NSSize(width: 900, height: 600)
        window.isReleasedWhenClosed = false
        window.center()
        window.setFrameAutosaveName("SheetOmegaMain")
        for n in [NSWindow.didEnterFullScreenNotification, NSWindow.didExitFullScreenNotification] {
            NotificationCenter.default.addObserver(self, selector: #selector(fullScreenChanged), name: n, object: window)
        }
        webView = WKWebView(frame: frame, configuration: config)
        webView.autoresizingMask = [.width, .height]
        webView.uiDelegate = self
        webView.navigationDelegate = self
        window.contentView = webView
        webView.load(URLRequest(url: URL(string: "sheetomega://app/index.html")!))
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    /// Autosave runs in the background, so a quit waits for it. Large workbooks get up to 30 s.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard pageReady else { return .terminateNow }
        var replied = false
        let finish = { if !replied { replied = true; sender.reply(toApplicationShouldTerminate: true) } }
        webView.callAsyncJavaScript("if (window.AmiyoApp && AmiyoApp.flushSave) await AmiyoApp.flushSave(); return true;", arguments: [:], in: nil, in: .page) { r in
            if case .failure(let e) = r {
                let a = NSAlert()
                a.messageText = "Your last changes could not be saved"
                a.informativeText = e.localizedDescription + "\n\nQuit anyway?"
                a.addButton(withTitle: "Cancel"); a.addButton(withTitle: "Quit Anyway")
                if a.runModal() == .alertFirstButtonReturn { replied = true; sender.reply(toApplicationShouldTerminate: false); return }
            }
            finish()
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 30) { finish() }
        return .terminateLater
    }

    // MARK: - Opening and saving files

    func application(_ app: NSApplication, open urls: [URL]) {
        pending.append(contentsOf: urls.filter { $0.isFileURL })
        openPending()
    }

    private func openPending() {
        guard pageReady, !pending.isEmpty else { return }
        let list = pending.map { u -> [String: String] in
            let id = UUID().uuidString
            files.opened[id] = u
            NSDocumentController.shared.noteNewRecentDocumentURL(u)
            return ["id": id, "name": u.lastPathComponent]
        }
        pending = []
        webView.callAsyncJavaScript("await __soOpen(list)", arguments: ["list": list], in: nil, in: .page) { r in
            if case .failure(let e) = r { self.warn("Could not open the file", e.localizedDescription) }
        }
    }

    @objc private func openFile() {
        let p = NSOpenPanel()
        p.allowsMultipleSelection = true
        p.allowedContentTypes = ["csv", "tsv", "txt", "xlsx", "xls", "xlsm", "ods", "json"].compactMap { UTType(filenameExtension: $0) }
        p.beginSheetModal(for: window) { r in if r == .OK { self.pending = p.urls; self.openPending() } }
    }

    /// The first save always asks where, so an opened original is never overwritten without the user choosing it.
    @objc private func save() { if let u = saveURL { writeWorkbook(u) } else { saveAs() } }
    @objc private func saveAs() {
        webView.evaluateJavaScript("(window.__AmiyoCtx && __AmiyoCtx.workbook.active) || 'Workbook'") { v, _ in
            self.savePanel(((v as? String) ?? "Workbook") + ".xlsx") { u in self.writeWorkbook(u) }
        }
    }
    private func writeWorkbook(_ url: URL) {
        webView.callAsyncJavaScript("return await __soWorkbook()", arguments: [:], in: nil, in: .page) { r in
            switch r {
            case .success(let v):
                guard let s = v as? String, let d = Data(base64Encoded: s), !d.isEmpty else { self.warn("Could not save", "The workbook could not be prepared."); return }
                do {
                    try d.write(to: url, options: .atomic)
                    self.saveURL = url
                    self.window.title = url.lastPathComponent
                    NSDocumentController.shared.noteNewRecentDocumentURL(url)
                    self.run("__AmiyoCtx.showAmiyoToast('Saved ' + \(self.quoted(url.lastPathComponent)), 'success')")
                } catch { self.warn("Could not save", error.localizedDescription) }
            case .failure(let e): self.warn("Could not save", e.localizedDescription)
            }
        }
    }
    private func savePanel(_ name: String, cancelled: (() -> Void)? = nil, _ done: @escaping (URL) -> Void) {
        #if SELFTEST
        done(URL(fileURLWithPath: ProcessInfo.processInfo.environment["SO_OUT"]!).appendingPathComponent(name)); return
        #else
        let p = NSSavePanel()
        p.nameFieldStringValue = name
        p.canCreateDirectories = true
        p.beginSheetModal(for: window) { r in if r == .OK, let u = p.url { done(u) } else { cancelled?() } }
        #endif
    }
    private func quoted(_ s: String) -> String { String(data: try! JSONSerialization.data(withJSONObject: [s]), encoding: .utf8)!.dropFirst().dropLast().description }
    private func warn(_ title: String, _ text: String) {
        let a = NSAlert(); a.messageText = title; a.informativeText = text; a.alertStyle = .warning
        a.beginSheetModal(for: window, completionHandler: nil)
    }

    // MARK: - Page

    func webView(_ wv: WKWebView, didFinish navigation: WKNavigation!) {
        if wv === printView { runPrint(wv); return }
        pageReady = true
        fullScreenChanged()
        openPending()
        #if SELFTEST
        selfTest()
        #endif
    }
    /// A crashed web process would leave a blank window; reloading brings back the autosaved workbook.
    func webViewWebContentProcessDidTerminate(_ wv: WKWebView) { if wv === webView { pageReady = false; wv.reload() } }

    @objc private func fullScreenChanged() { run("document.documentElement.classList.toggle('so-full', \(window.styleMask.contains(.fullScreen)))") }
    private func run(_ js: String) { webView?.evaluateJavaScript(js, completionHandler: nil) }
    private func click(_ id: String) { run("(document.getElementById('\(id)')||{click(){}}).click()") }
    @objc private func newWorkbook() { saveURL = nil; window.title = "Sheet Omega"; run("SONewWorkbook()") }
    @objc private func newSheet() { run("__AmiyoCtx.addSheet()") }
    @objc private func exportCsv() { click("optExportCsv") }
    @objc private func exportJson() { click("optExportJson") }
    @objc private func printSheet() { run("window.PS && PS.preview ? PS.preview() : window.print()") }
    @objc private func aiControl() { run("__AmiyoCtx.ai && __AmiyoCtx.ai.panel()") }
    @objc private func searchAll() { run("SOSearchHub.open('all')") }
    @objc private func searchData() { run("SOSearchHub.open('data')") }
    @objc private func searchPapers() { run("SOSearchHub.open('papers')") }
    @objc private func searchWeb() { run("SOSearchHub.open('web')") }
    @objc private func actualSize() { webView.pageZoom = 1 }
    @objc private func zoomIn() { webView.pageZoom = min(2.5, webView.pageZoom + 0.1) }
    @objc private func zoomOut() { webView.pageZoom = max(0.5, webView.pageZoom - 0.1) }
    @objc private func openSite() { NSWorkspace.shared.open(URL(string: "https://github.com/A2004-a/sheet-omega")!) }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        if m.name == "soPrint" {
            guard let html = m.body as? String, !html.isEmpty else { runPrint(webView); return }
            let v = WKWebView(frame: NSRect(x: 0, y: 0, width: 800, height: 1100))
            v.navigationDelegate = self
            printView = v
            printPaper = paperSize(in: html)
            v.loadHTMLString(html, baseURL: nil)
            return
        }
        switch m.body as? String {
        case "drag": if let e = NSApp.currentEvent { window.performDrag(with: e) }
        case "zoom": window.performZoom(nil)
        case "open": openFile()
        case "save": save()
        case "saveAs": saveAs()
        case "new": newWorkbook()
        default: break
        }
    }
    /// The paper chosen in Page Layout, from "@page{size:210mm 297mm", in points.
    private var printPaper: NSSize?
    private func paperSize(in html: String) -> NSSize? {
        guard let r = html.range(of: #"@page\{size:[\d.]+mm [\d.]+mm"#, options: .regularExpression) else { return nil }
        let n = html[r].dropFirst("@page{size:".count).components(separatedBy: "mm").compactMap { Double($0.trimmingCharacters(in: .whitespaces)) }
        guard n.count == 2, n[0] > 0, n[1] > 0 else { return nil }
        return NSSize(width: n[0] * 72 / 25.4, height: n[1] * 72 / 25.4)
    }
    private func runPrint(_ v: WKWebView) {
        #if SELFTEST
        testLog.append("print:\(v === webView ? "page" : "document")")
        #else
        let info = NSPrintInfo.shared.copy() as! NSPrintInfo
        info.horizontalPagination = .fit
        if v !== webView, let p = printPaper {   // the pages already carry their own margins
            info.orientation = p.width > p.height ? .landscape : .portrait
            info.paperSize = p
            info.topMargin = 0; info.bottomMargin = 0; info.leftMargin = 0; info.rightMargin = 0
        }
        let op = v.printOperation(with: info)
        op.view?.frame = v.bounds
        op.showsPrintPanel = true
        op.runModal(for: window, delegate: nil, didRun: nil, contextInfo: nil)
        #endif
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler reply: @escaping (Any?, String?) -> Void) {
        if m.name == "soMcp" { mcp(m, reply); return }
        if m.name == "soCopy" {
            guard let o = m.body as? [String: String] else { reply(nil, "nothing to copy"); return }
            #if SELFTEST
            let pb = NSPasteboard(name: .init("so-selftest"))
            #else
            let pb = NSPasteboard.general
            #endif
            if o["read"] != nil { reply(["text": pb.string(forType: .string) ?? "", "html": pb.string(forType: .html) ?? ""], nil); return }
            let item = NSPasteboardItem()
            if let b = o["png"], let d = Data(base64Encoded: b) { item.setData(d, forType: .png) }
            if let h = o["html"] { item.setString(h, forType: .html) }
            if let t = o["text"] { item.setString(t, forType: .string) }
            guard !item.types.isEmpty else { reply(nil, "nothing to copy"); return }
            pb.clearContents()
            if pb.writeObjects([item]) { reply(true, nil) } else { reply(nil, "the clipboard is not available") }
            return
        }
        guard let s = m.body as? String, let url = URL(string: s), url.scheme == "https", let host = url.host, fetchHosts.contains(host) else { reply(nil, "blocked address"); return }
        var req = URLRequest(url: url, timeoutInterval: 15)
        req.httpShouldHandleCookies = false
        URLSession.shared.dataTask(with: req) { data, resp, err in
            let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
            DispatchQueue.main.async {
                if let d = data, code == 200 { reply(String(decoding: d, as: UTF8.self), nil) } else { reply(nil, err?.localizedDescription ?? "HTTP \(code)") }
            }
        }.resume()
    }

    // MARK: - AI control

    /// The app's own page gets the token shared with Resources/mcp/sheet-omega-mcp.mjs, a picture of the window,
    /// and freedom from App Nap while an AI app works with the window behind others.
    private func mcp(_ m: WKScriptMessage, _ reply: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "sheetomega" else { reply(nil, "not allowed"); return }
        switch m.body as? String {
        case "info":
            do { reply(["token": try mcpToken(), "script": Bundle.main.resourceURL!.appendingPathComponent("mcp/sheet-omega-mcp.mjs").path], nil) } catch { reply(nil, error.localizedDescription) }
        case "awake":
            if awake == nil { awake = ProcessInfo.processInfo.beginActivity(options: .userInitiatedAllowingIdleSystemSleep, reason: "AI control is on") }
            reply(true, nil)
        case "sleep":
            if let a = awake { ProcessInfo.processInfo.endActivity(a); awake = nil }
            reply(true, nil)
        case "snap":
            let c = WKSnapshotConfiguration()
            c.snapshotWidth = NSNumber(value: Double(min(1400, webView.bounds.width)))
            webView.takeSnapshot(with: c) { image, error in
                guard let t = image?.tiffRepresentation, let d = NSBitmapImageRep(data: t)?.representation(using: .jpeg, properties: [.compressionFactor: 0.8]) else { reply(nil, error?.localizedDescription ?? "no picture"); return }
                reply(d.base64EncodedString(), nil)
            }
        default: reply(nil, "unknown request")
        }
    }
    private func mcpToken() throws -> String {
        let env = ProcessInfo.processInfo.environment["OMEGA_HOME"]
        let dir = env.map { URL(fileURLWithPath: $0) } ?? FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".sheet-omega"), file = dir.appendingPathComponent("mcp-token")
        func read() -> String? { (try? String(contentsOf: file, encoding: .utf8))?.trimmingCharacters(in: .whitespacesAndNewlines) }
        if let t = read(), t.count >= 32 { return t }
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
        var bytes = [UInt8](repeating: 0, count: 24)
        guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else { throw CocoaError(.featureUnsupported) }
        let t = bytes.map { String(format: "%02x", $0) }.joined()
        _ = FileManager.default.createFile(atPath: file.path, contents: Data((t + "\n").utf8), attributes: [.posixPermissions: 0o600])
        return read() ?? t
    }

    // MARK: - Dialogs, links, downloads

    private func ask(_ text: String, cancel: Bool, field: NSTextField? = nil, _ done: @escaping (Bool) -> Void) {
        let a = NSAlert(); a.messageText = "Sheet Omega"; a.informativeText = text
        a.addButton(withTitle: "OK"); if cancel { a.addButton(withTitle: "Cancel") }
        if let f = field { a.accessoryView = f; a.window.initialFirstResponder = f }
        a.beginSheetModal(for: window) { done($0 == .alertFirstButtonReturn) }
    }
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping () -> Void) { ask(m, cancel: false) { _ in h() } }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping (Bool) -> Void) { ask(m, cancel: true, h) }
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt m: String, defaultText d: String?, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping (String?) -> Void) {
        let t = NSTextField(frame: NSRect(x: 0, y: 0, width: 320, height: 24)); t.stringValue = d ?? ""
        ask(m, cancel: true, field: t) { h($0 ? t.stringValue : nil) }
    }
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel(); o.allowsMultipleSelection = p.allowsMultipleSelection; o.canChooseDirectories = p.allowsDirectories
        o.beginSheetModal(for: window) { h($0 == .OK ? o.urls : nil) }
    }
    private func external(_ url: URL?) -> Bool {
        guard let u = url, let s = u.scheme, ["http", "https", "mailto", "tel"].contains(s) else { return false }
        NSWorkspace.shared.open(u); return true
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? { _ = external(a.request.url); return nil }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler h: @escaping (WKNavigationActionPolicy) -> Void) {
        if a.shouldPerformDownload { h(.download); return }
        if a.targetFrame?.isMainFrame ?? true, external(a.request.url) { h(.cancel); return }
        h(.allow)
    }
    func webView(_ w: WKWebView, decidePolicyFor r: WKNavigationResponse, decisionHandler h: @escaping (WKNavigationResponsePolicy) -> Void) { h(r.canShowMIMEType ? .allow : .download) }
    func webView(_ w: WKWebView, navigationAction: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename n: String, completionHandler h: @escaping (URL?) -> Void) {
        savePanel(n.isEmpty ? "export.dat" : n, cancelled: { h(nil) }) { u in
            /* the save panel already asked about replacing; WebKit refuses to write over an existing file */
            try? FileManager.default.removeItem(at: u)
            h(u)
        }
    }
    func download(_ d: WKDownload, didFailWithError e: Error, resumeData: Data?) { if (e as NSError).code != NSURLErrorCancelled { warn("Export failed", e.localizedDescription) } }

    // MARK: - Menus

    private func buildMenus() {
        let bar = NSMenu(); NSApp.mainMenu = bar
        func menu(_ title: String) -> NSMenu { let i = NSMenuItem(), m = NSMenu(title: title); i.submenu = m; bar.addItem(i); return m }
        func add(_ m: NSMenu, _ title: String, _ s: Selector, _ key: String = "", _ mods: NSEvent.ModifierFlags = .command) { m.addItem(withTitle: title, action: s, keyEquivalent: key).keyEquivalentModifierMask = mods }
        let a = menu("Sheet Omega")
        add(a, "About Sheet Omega", #selector(NSApplication.orderFrontStandardAboutPanel(_:))); a.addItem(.separator())
        add(a, "Hide Sheet Omega", #selector(NSApplication.hide(_:)), "h")
        add(a, "Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option])
        add(a, "Show All", #selector(NSApplication.unhideAllApplications(_:))); a.addItem(.separator())
        add(a, "Quit Sheet Omega", #selector(NSApplication.terminate(_:)), "q")
        let f = menu("File")
        add(f, "New Workbook", #selector(newWorkbook), "n"); add(f, "New Sheet", #selector(newSheet), "n", [.command, .shift])
        add(f, "Open…", #selector(openFile), "o"); f.addItem(.separator())
        add(f, "Save as Excel", #selector(save), "s"); add(f, "Save As…", #selector(saveAs), "s", [.command, .shift])
        add(f, "Export Sheet as CSV…", #selector(exportCsv)); add(f, "Export Workbook as JSON…", #selector(exportJson)); f.addItem(.separator())
        add(f, "Print / Save as PDF…", #selector(printSheet), "p"); add(f, "Close Window", #selector(NSWindow.performClose(_:)), "w")
        let e = menu("Edit")
        add(e, "Undo", Selector(("undo:")), "z"); add(e, "Redo", Selector(("redo:")), "z", [.command, .shift]); e.addItem(.separator())
        add(e, "Cut", #selector(NSText.cut(_:)), "x"); add(e, "Copy", #selector(NSText.copy(_:)), "c"); add(e, "Paste", #selector(NSText.paste(_:)), "v"); add(e, "Select All", #selector(NSText.selectAll(_:)), "a")
        e.addItem(.separator()); add(e, "AI Control…", #selector(aiControl))
        let s = menu("Search")
        add(s, "Search Everything…", #selector(searchAll), "k"); add(s, "Datasets…", #selector(searchData)); add(s, "Papers…", #selector(searchPapers)); add(s, "Web…", #selector(searchWeb))
        let v = menu("View")
        add(v, "Actual Size", #selector(actualSize), "0"); add(v, "Zoom In", #selector(zoomIn), "+"); add(v, "Zoom Out", #selector(zoomOut), "-"); v.addItem(.separator())
        add(v, "Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control])
        let w = menu("Window")
        add(w, "Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"); add(w, "Zoom", #selector(NSWindow.performZoom(_:)))
        NSApp.windowsMenu = w
        let h = menu("Help"); add(h, "Sheet Omega on GitHub", #selector(openSite)); NSApp.helpMenu = h
    }

    // MARK: - Scripts

    /// Web views have no working print(); the top page prints itself, a frame sends its document over.
    static let frameScript = """
    window.print = function () {
      dispatchEvent(new Event('beforeprint'));
      webkit.messageHandlers.soPrint.postMessage(window === top ? '' : '<!doctype html>' + document.documentElement.outerHTML);
      setTimeout(function () { dispatchEvent(new Event('afterprint')) }, window === top ? 1500 : 0);
    };
    """
    static let pageScript = """
    (function () {
      window.__soNative = true;
      document.documentElement.classList.add('so-mac');
      var win = function (m) { webkit.messageHandlers.soWindow.postMessage(m) }, clip = function (o) { return webkit.messageHandlers.soCopy.postMessage(o) };
      var b64 = function (blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || '') }; r.onerror = no; r.readAsDataURL(blob) }) };
      window.ClipboardItem = function (d) { this.types = Object.keys(d); this.getType = async function (t) { var v = await d[t]; return typeof v === 'string' ? new Blob([v], { type: t }) : v } };
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText: function (t) { return clip({ text: String(t) }) },
        write: async function (items) { var o = {}; for (var it of items) for (var t of it.types) { var v = await it.getType(t); if (t === 'image/png') o.png = await b64(v); else if (t === 'text/plain') o.text = await v.text(); else if (t === 'text/html') o.html = await v.text() } return clip(o) },
        readText: async function () { return (await clip({ read: '1' })).text },
        read: async function () { var r = await clip({ read: '1' }), d = {}; if (r.html) d['text/html'] = r.html; if (r.text) d['text/plain'] = r.text; return [new ClipboardItem(d)] }
      } });
      addEventListener('keydown', function (e) {
        if (!e.metaKey || e.ctrlKey || e.altKey) return;
        var k = e.key.toLowerCase(), m = k === 's' ? (e.shiftKey ? 'saveAs' : 'save') : !e.shiftKey && k === 'o' ? 'open' : !e.shiftKey && k === 'n' ? 'new' : '';
        if (m) { e.preventDefault(); e.stopImmediatePropagation(); win(m) }
      }, true);
      document.addEventListener('mousedown', function (e) {
        if (e.button || !e.target.closest('#amiyoOneLine') || e.target.closest('button,input,select,a,.wordmark-wrap,[role=menu]')) return;
        win(e.detail === 2 ? 'zoom' : 'drag');
      });
      window.__soOpen = async function (list) {
        await __AmiyoCtx.whenRestored;
        var files = [];
        for (var f of list) { var r = await fetch('/__open/' + f.id); if (!r.ok) throw new Error(f.name + ' could not be read'); files.push(new File([await r.blob()], f.name)) }
        __AmiyoCtx.importFiles(files);
      };
      window.__soWorkbook = async function () { await __AmiyoCtx.whenRestored; return b64(new Blob([AmiyoApp.xlsx.build().bytes])) };
    })();
    """

    #if SELFTEST
    var testLog: [String] = []
    private func selfTest() {
        let env = ProcessInfo.processInfo.environment
        guard let p = env["SO_TEST"], let js = try? String(contentsOfFile: p, encoding: .utf8) else { return }
        let out = URL(fileURLWithPath: env["SO_OUT"]!)
        webView.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { r in
            var text = "\(r)"
            if case .success(let v) = r { text = "\(v)" }
            if env["SO_SAVE"] != nil { self.saveAs() }
            let fv = self.window.contentView!.superview!
            for b in [NSWindow.ButtonType.closeButton, .zoomButton] { if let v = self.window.standardWindowButton(b) { self.testLog.append("button \(v.convert(v.bounds, to: nil))") } }
            for x in [40.0, 200, 420, 700, 1000] { let h = fv.hitTest(NSPoint(x: x, y: fv.bounds.height - 20)); self.testLog.append("hit \(x) \(h.map { String(describing: type(of: $0)) } ?? "none")") }
            DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                try? (text + "\n" + self.testLog.joined(separator: "\n")).write(to: out.appendingPathComponent("result.txt"), atomically: true, encoding: .utf8)
                NSApp.terminate(nil)
            }
        }
    }
    #endif
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate()
app.delegate = delegate
app.run()
