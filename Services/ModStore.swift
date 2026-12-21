import SwiftUI

@MainActor
final class ModStore: ObservableObject {
    @Published var mods: [Mod] = []
    @Published var installed: Set<String> = []
    @Published var logs: [LogLine] = []
    @Published var rootName: String?

    private let bookmarkKey = "ff.root.bookmark"

    init() {
        load()
        installed = Set(UserDefaults.standard.stringArray(forKey: "ff.installed") ?? [])
        if let d = UserDefaults.standard.data(forKey: bookmarkKey) {
            rootName = resolve(d)?.lastPathComponent
        }
    }

    private func load() {
        guard let url = Bundle.main.url(forResource: "mods", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let list = try? JSONDecoder().decode([Mod].self, from: data)
        else { return }
        mods = list
    }

    func saveRoot(_ url: URL) {
        guard let data = try? url.bookmarkData(
            options: .minimalBookmark, includingResourceValuesForKeys: nil, relativeTo: nil
        ) else { return }
        UserDefaults.standard.set(data, forKey: bookmarkKey)
        rootName = url.lastPathComponent
    }

    func resolve(_ data: Data) -> URL? {
        var stale = false
        return try? URL(resolvingBookmarkData: data, bookmarkDataIsStale: &stale)
    }

    var rootURL: URL? {
        guard let d = UserDefaults.standard.data(forKey: bookmarkKey) else { return nil }
        return resolve(d)
    }

    func log(_ text: String, _ kind: LogLine.Kind = .info) {
        logs.append(LogLine(text: text, kind: kind))
    }

    func persistInstalled() {
        UserDefaults.standard.set(Array(installed), forKey: "ff.installed")
    }
}

struct LogLine: Identifiable {
    enum Kind { case info, ok, error }
    let id = UUID()
    let text: String
    let kind: Kind
}
