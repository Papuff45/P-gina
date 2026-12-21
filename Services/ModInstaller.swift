import Foundation

enum InstallError: LocalizedError {
    case noFolder, wrongFolder, noResources, writeFailed(String)

    var errorDescription: String? {
        switch self {
        case .noFolder:      "Vincula primero la carpeta de Free Fire."
        case .wrongFolder:   "Esa carpeta no parece de Free Fire."
        case .noResources:   "El pack no está incluido en la app."
        case .writeFailed(let p): "No se pudo escribir \(p)."
        }
    }
}

enum ModInstaller {

    static func looksLikeFreeFire(_ url: URL) -> Bool {
        let n = url.lastPathComponent.lowercased()
        if n.contains("free") || n.contains("fire") || n.contains("garena") { return true }
        let names = ((try? FileManager.default.contentsOfDirectory(atPath: url.path())) ?? []).map { $0.lowercased() }
        return names.contains { $0.contains("config") || $0.contains("cache") || $0.contains("library") }
    }

    static func install(_ mod: Mod, into root: URL) throws {
        let fm = FileManager.default
        let scoped = root.startAccessingSecurityScopedResource()
        defer { if scoped { root.stopAccessingSecurityScopedResource() } }

        guard looksLikeFreeFire(root) else { throw InstallError.wrongFolder }
        guard let base = Bundle.main.resourceURL?.appendingPathComponent("Mods/\(mod.id)") else {
            throw InstallError.noResources
        }

        let stamp = Int(Date().timeIntervalSince1970)
        let backup = root.appendingPathComponent("_ffbackup/\(mod.id)-\(stamp)")
        try? fm.createDirectory(at: backup, withIntermediateDirectories: true)

        var pairs: [[String]] = []
        for f in mod.files {
            let src = base.appendingPathComponent(f.src)
            let dst = root.appendingPathComponent(f.dst)

            if fm.fileExists(atPath: dst.path) {
                let b = backup.appendingPathComponent(f.dst)
                try? fm.createDirectory(at: b.deletingLastPathComponent(), withIntermediateDirectories: true)
                try? fm.copyItem(at: dst, to: b)
            }

            try? fm.createDirectory(at: dst.deletingLastPathComponent(), withIntermediateDirectories: true)
            if fm.fileExists(atPath: dst.path) { try? fm.removeItem(at: dst) }
            guard fm.fileExists(atPath: src.path) else { throw InstallError.writeFailed(f.src) }
            do { try fm.copyItem(at: src, to: dst) }
            catch { throw InstallError.writeFailed(f.dst) }

            pairs.append([f.src, f.dst])
        }

        let manifest = try JSONSerialization.data(withJSONObject: pairs, options: .prettyPrinted)
        try? manifest.write(to: backup.appendingPathComponent("restore.json"))
    }

    static func uninstall(_ mod: Mod, from root: URL) throws {
        let fm = FileManager.default
        let scoped = root.startAccessingSecurityScopedResource()
        defer { if scoped { root.stopAccessingSecurityScopedResource() } }

        let dir = root.appendingPathComponent("_ffbackup")
        let all = (try? fm.contentsOfDirectory(atPath: dir.path())) ?? []
        guard let latest = all.filter({ $0.hasPrefix(mod.id + "-") }).sorted().last else { return }
        let backup = dir.appendingPathComponent(latest)

        guard let data = try? Data(contentsOf: backup.appendingPathComponent("restore.json")),
              let pairs = try? JSONSerialization.jsonObject(with: data) as? [[String]]
        else { return }

        for p in pairs where p.count == 2 {
            let b = backup.appendingPathComponent(p[1])
            let dst = root.appendingPathComponent(p[1])
            if fm.fileExists(atPath: b.path) {
                try? fm.removeItem(at: dst)
                try? fm.copyItem(at: b, to: dst)
            }
        }
        try? fm.removeItem(at: backup)
    }
}
