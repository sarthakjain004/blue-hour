import AppKit
import WebKit
import UniformTypeIdentifiers
import ImageIO

let root = Bundle.main.resourceURL!.appendingPathComponent("Editor")
let home = URL(string: "bluehour://editor/index.html")!

func importInPhotos(_ file: URL) -> String? {
    let safe = file.path.replacingOccurrences(of:"\\",with:"\\\\").replacingOccurrences(of:"\"",with:"\\\"")
    let source = """
    set pictureFile to (POSIX file "\(safe)") as alias
    tell application "Photos"
        if not (exists album "Blue Hour") then
            make new album named "Blue Hour"
        end if
        set importedItems to import {pictureFile} into album "Blue Hour" skip check duplicates true
        return count of importedItems
    end tell
    """
    var error: NSDictionary?
    let result = NSAppleScript(source:source)?.executeAndReturnError(&error)
    guard error == nil, result?.int32Value == 1 else {
        let reason = error?[NSAppleScript.errorNumber] as? Int == -1743
            ? "Allow Blue Hour to control Photos under System Settings → Privacy & Security → Automation."
            : "Photos could not confirm the import."
        return reason
    }
    return nil
}

class Editor: NSObject, NSApplicationDelegate, WKScriptMessageHandlerWithReply, WKUIDelegate, WKURLSchemeHandler, WKNavigationDelegate, WKDownloadDelegate {
    var window: NSWindow!
    let movie = VideoWriter()
    func applicationWillTerminate(_ notification: Notification) { movie.abort() }
    func applicationDidFinishLaunching(_ notification: Notification) {
        let config = WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(movie, contentWorld: .page, name: "blueHourMovie")
        config.setURLSchemeHandler(self, forURLScheme: "bluehour")
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "blueHourSave")
        let web = WKWebView(frame:.zero, configuration:config)
        web.uiDelegate = self
        web.navigationDelegate = self
        window = NSWindow(contentRect:NSRect(x:0,y:0,width:1180,height:790),styleMask:[.titled,.closable,.miniaturizable,.resizable],backing:.buffered,defer:false)
        window.title = "Blue Hour"
        window.contentView = web
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
        web.load(URLRequest(url:home))
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "editor" else { task.didFailWithError(URLError(.badURL)); return }
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path+"/"), let data = try? Data(contentsOf:file) else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let mime = UTType(filenameExtension:file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let headers = ["Content-Type": mime, "Content-Length": String(data.count)]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let picker = NSOpenPanel()
        picker.allowsMultipleSelection = parameters.allowsMultipleSelection
        picker.beginSheetModal(for:window) { result in completionHandler(result == .OK ? picker.urls : nil) }
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.shouldPerformDownload && action.request.url?.scheme == "blob" { decisionHandler(.download) }
        else { decisionHandler(action.request.url == home ? .allow : .cancel) }
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let dialog = NSSavePanel()
        dialog.nameFieldStringValue = suggestedFilename
        dialog.beginSheetModal(for:window) { result in completionHandler(result == .OK ? dialog.url : nil) }
    }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url == home,
              let payload = message.body as? [String:String], let encoded = payload["data"],
              let data = Data(base64Encoded:encoded), let src = CGImageSourceCreateWithData(data as CFData,nil),
              CGImageSourceGetType(src) as String? == "public.jpeg",
              let name = payload["name"], let destination = payload["destination"] else {
            replyHandler(nil,"Could not read the JPEG."); return
        }
        do {
            let fm = FileManager.default
            let toPhotos = destination == "photos"
            var folder = try fm.url(for:toPhotos ? .picturesDirectory : .downloadsDirectory,in:.userDomainMask,appropriateFor:nil,create:true)
            if toPhotos { folder.appendPathComponent("Blue Hour Exports",isDirectory:true) }
            try fm.createDirectory(at:folder,withIntermediateDirectories:true)
            let stem = String(URL(fileURLWithPath:name).deletingPathExtension().lastPathComponent.prefix(100))
            var file = folder.appendingPathComponent(stem+".jpg")
            var suffix = 2
            while fm.fileExists(atPath:file.path) {
                file = folder.appendingPathComponent(stem+"-"+String(suffix)+".jpg")
                suffix += 1
            }
            try data.write(to:file,options:.withoutOverwriting)
            if toPhotos {
                if let reason = importInPhotos(file) {
                        replyHandler(nil,reason+" JPEG saved in Pictures/Blue Hour Exports."); return
                }
            }
            replyHandler(true,nil)
        } catch { replyHandler(nil,error.localizedDescription) }
    }
}
let app = NSApplication.shared
let delegate = Editor()
app.delegate = delegate
app.setActivationPolicy(.regular)
let menu = NSMenu()
let appMenu = NSMenu()
appMenu.addItem(withTitle:"Quit Blue Hour",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
let mainItem = NSMenuItem()
menu.addItem(mainItem)
mainItem.submenu = appMenu
app.mainMenu = menu
app.run()
