import Foundation
import WebKit

// Stream MP4 writes into a private, seekable file. Save the completed movie
// only after the muxer has patched its headers and closed the stream.
final class VideoWriter: NSObject, WKScriptMessageHandlerWithReply {
    private var handle: FileHandle?
    private var partial: URL?
    private var destination: URL?
    private var photos = false

    func abort() {
        try? handle?.close()
        if let partial { try? FileManager.default.removeItem(at: partial) }
        handle = nil
        partial = nil
        destination = nil
    }

    private func start(_ name: String, toPhotos: Bool) throws {
        abort()
        photos = toPhotos
        let fm = FileManager.default
        var folder = try fm.url(for: photos ? .moviesDirectory : .downloadsDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        if photos { folder.appendPathComponent("Blue Hour Exports", isDirectory: true) }
        try fm.createDirectory(at: folder, withIntermediateDirectories: true)
        let stem = String(URL(fileURLWithPath: name).deletingPathExtension().lastPathComponent.prefix(90))
        var output = folder.appendingPathComponent(stem+".mp4")
        var n = 2
        while fm.fileExists(atPath: output.path) {
            output = folder.appendingPathComponent(stem+"-\(n).mp4")
            n += 1
        }
        destination = output
        let pending = folder.appendingPathComponent(".bluehour-\(UUID().uuidString).mp4")
        try Data().write(to: pending, options: .withoutOverwriting)
        partial = pending
        handle = try FileHandle(forWritingTo: pending)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url == home,
              let body = message.body as? [String: Any] else {
            replyHandler(nil, "Invalid video request.")
            return
        }
        do {
            switch body["action"] as? String {
            case "start":
                guard let name = body["name"] as? String else { throw CocoaError(.fileWriteInvalidFileName) }
                try start(name, toPhotos: body["destination"] as? String == "photos")
            case "write":
                guard let handle, let position = body["position"] as? NSNumber,
                      let encoded = body["encoded"] as? String, let bytes = Data(base64Encoded: encoded)
                else { throw CocoaError(.fileWriteUnknown) }
                try handle.seek(toOffset: position.uint64Value)
                try handle.write(contentsOf: bytes)
            case "finish":
                guard let handle, let partial, let destination else { throw CocoaError(.fileWriteUnknown) }
                try handle.close()
                self.handle = nil
                try FileManager.default.moveItem(at: partial, to: destination)
                self.partial = nil
                self.destination = nil
                if photos {
                    if let error = importInPhotos(destination) {
                        replyHandler(nil, error+" Video saved in Movies/Blue Hour Exports.")
                        return
                    }
                    replyHandler("Saved to the Blue Hour album in Photos.", nil)
                } else {
                    replyHandler("Saved \(destination.lastPathComponent) in Downloads.", nil)
                }
                return
            case "abort": abort()
            default: throw CocoaError(.fileWriteUnknown)
            }
            replyHandler(true, nil)
        } catch {
            abort()
            replyHandler(nil, error.localizedDescription)
        }
    }
}
