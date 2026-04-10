export default function ToastContainer({ toasts }) {
    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={`px-4 py-3 rounded-xl text-sm font-medium shadow-xl border animate-slide-up
                        ${t.type === "success" ? "bg-gray-900 border-green-500/30 text-green-400" : ""}
                        ${t.type === "error"   ? "bg-gray-900 border-red-500/30 text-red-400"    : ""}
                        ${t.type === "info"    ? "bg-gray-900 border-blue-500/30 text-blue-400"  : ""}
                    `}
                >
                    {t.message}
                </div>
            ))}
        </div>
    );
}