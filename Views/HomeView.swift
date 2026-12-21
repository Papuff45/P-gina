import SwiftUI

struct HomeView: View {
    @EnvironmentObject var store: ModStore
    @State private var query = ""
    @State private var category: ModCategory?
    @State private var showPicker = false
    @State private var busy: String?
    @State private var alert: String?

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                linkCard
                searchField
                chipRow
                list
                ConsoleView(lines: store.logs)
            }
            .background(Color(red: 0.043, green: 0.055, blue: 0.075))
            .navigationTitle("FF Tools")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .navigationBar)
        }
        .preferredColorScheme(.dark)
        .sheet(isPresented: $showPicker) {
            FolderPicker { url in
                guard ModInstaller.looksLikeFreeFire(url) else {
                    alert = InstallError.wrongFolder.errorDescription
                    return
                }
                store.saveRoot(url)
                store.log("ruta vinculada: \(url.lastPathComponent)", .ok)
            }
        }
        .alert("Aviso", isPresented: .constant(alert != nil)) {
            Button("OK") { alert = nil }
        } message: { Text(alert ?? "") }
    }

    private var linkCard: some View {
        HStack(spacing: 10) {
            Circle()
                .fill(store.rootName == nil ? .red : .green)
                .frame(width: 8, height: 8)
            VStack(alignment: .leading, spacing: 2) {
                Text(store.rootName == nil ? "Free Fire sin vincular" : "Vinculado: \(store.rootName!)")
                    .font(.system(size: 12, weight: .medium))
                Text("Selecciona la carpeta en Archivos")
                    .font(.system(size: 10)).foregroundStyle(.secondary)
            }
            Spacer()
            Button(store.rootName == nil ? "Vincular" : "Cambiar") { showPicker = true }
                .font(.system(size: 11, weight: .semibold))
                .buttonStyle(.borderedProminent)
        }
        .padding(10)
        .background(Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 12))
        .padding(.horizontal, 16).padding(.top, 12)
    }

    private var searchField: some View {
        HStack(spacing: 8) {
            Image(systemName: "magnifyingglass").font(.system(size: 12)).foregroundStyle(.secondary)
            TextField("Buscar pack...", text: $query)
                .font(.system(size: 12))
                .autocorrectionDisabled()
        }
        .padding(.horizontal, 12).padding(.vertical, 9)
        .background(Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 10))
        .padding(.horizontal, 16).padding(.top, 10)
    }

    private var chipRow: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 7) {
                chip("Todo", nil)
                ForEach(ModCategory.allCases) { c in chip(c.title, c) }
            }
            .padding(.horizontal, 16)
        }
        .padding(.top, 12)
    }

    private func chip(_ label: String, _ value: ModCategory?) -> some View {
        let on = category == value
        return Button(label) { category = value }
            .font(.system(size: 11, weight: .medium))
            .padding(.horizontal, 11).padding(.vertical, 6)
            .background(on ? Color.blue.opacity(0.22) : Color.white.opacity(0.05), in: Capsule())
            .foregroundStyle(on ? .blue : .secondary)
    }

    private var list: some View {
        ScrollView {
            LazyVStack(spacing: 0) {
                ForEach(filtered) { mod in
                    ModRow(mod: mod,
                           installed: store.installed.contains(mod.id),
                           busy: busy == mod.id) { toggle(mod) }
                    Divider().overlay(Color.white.opacity(0.06))
                }
            }
            .padding(.horizontal, 16)
        }
        .padding(.top, 8)
    }

    private var filtered: [Mod] {
        store.mods.filter { m in
            (category == nil || m.category == category) &&
            (query.isEmpty || m.name.localizedCaseInsensitiveContains(query))
        }
    }

    private func toggle(_ mod: Mod) {
        guard let root = store.rootURL else {
            store.log("error: vincula la carpeta primero", .error); return
        }
        busy = mod.id
        Task {
            defer { busy = nil }
            if store.installed.contains(mod.id) {
                try? ModInstaller.uninstall(mod, from: root)
                store.installed.remove(mod.id)
                store.log("desinstalado \(mod.id), backup restaurado", .ok)
            } else {
                store.log("instalando \(mod.id) (\(mod.files.count) archivos)")
                do {
                    try ModInstaller.install(mod, into: root)
                    store.installed.insert(mod.id)
                    store.log("ok · reinicia Free Fire", .ok)
                } catch {
                    store.log(error.localizedDescription, .error)
                }
            }
            store.persistInstalled()
        }
    }
}
