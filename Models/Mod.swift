import Foundation

enum ModCategory: String, Codable, CaseIterable, Identifiable {
    case aim, sens, hud, skins, perf
    var id: String { rawValue }
    var title: String {
        switch self {
        case .aim: "Aim"; case .sens: "Sens"; case .hud: "HUD"
        case .skins: "Skins"; case .perf: "Perf"
        }
    }
}

struct ModFile: Codable { let src: String; let dst: String }

struct Mod: Identifiable, Codable {
    let id: String
    let name: String
    let author: String
    let version: String
    let category: ModCategory
    let summary: String
    let files: [ModFile]
}
