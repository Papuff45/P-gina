import SwiftUI

@main
struct FFToolsApp: App {
    @StateObject private var store = ModStore()
    var body: some Scene {
        WindowGroup { HomeView().environmentObject(store) }
    }
}
