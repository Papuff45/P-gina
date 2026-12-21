import SwiftUI

struct ConsoleView: View {
    let lines: [LogLine]

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                VStack(alignment: .leading, spacing: 3) {
                    ForEach(lines) { l in
                        Text("> " + l.text)
                            .font(.system(size: 10, design: .monospaced))
                            .foregroundStyle(color(l.kind))
                            .id(l.id)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(12)
            }
            .frame(height: 104)
            .onChange(of: lines.count) { _, _ in
                if let last = lines.last { proxy.scrollTo(last.id, anchor: .bottom) }
            }
        }
        .background(Color.black.opacity(0.5))
    }

    private func color(_ k: LogLine.Kind) -> Color {
        switch k { case .info: .secondary; case .ok: .green; case .error: .red }
    }
}
