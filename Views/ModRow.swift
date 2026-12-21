import SwiftUI

struct ModRow: View {
    let mod: Mod
    let installed: Bool
    let busy: Bool
    var action: () -> Void

    var body: some View {
        HStack(spacing: 11) {
            RoundedRectangle(cornerRadius: 9)
                .fill(Color.white.opacity(0.06))
                .overlay(Image(systemName: "square.stack.3d.up").font(.system(size: 13)).foregroundStyle(.blue))
                .frame(width: 34, height: 34)
            VStack(alignment: .leading, spacing: 2) {
                Text(mod.name).font(.system(size: 12.5, weight: .medium))
                Text("\(mod.author) · v\(mod.version)").font(.system(size: 10)).foregroundStyle(.secondary)
                Text(mod.summary).font(.system(size: 10)).foregroundStyle(.tertiary).lineLimit(1)
            }
            Spacer()
            Button(action: action) {
                if busy { ProgressView().controlSize(.mini) }
                else { Text(installed ? "listo" : "instalar").font(.system(size: 10.5, weight: .semibold)) }
            }
            .buttonStyle(.bordered)
            .tint(installed ? .green : .gray)
            .disabled(busy)
        }
        .padding(.vertical, 11)
    }
}
