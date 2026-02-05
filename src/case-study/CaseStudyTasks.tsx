import { useEffect, useMemo, useState } from "react";
import { useTasks } from "./useTasks";
import type { Task } from "./taskTypes";

function priorityStyle(p: Task["priority"]) {
  switch (p) {
    case "high":
      return "bg-red-100 text-red-700";
    case "medium":
      return "bg-yellow-100 text-yellow-700";
    case "low":
      return "bg-green-100 text-green-700";
  }
}

export default function CaseStudyTasks() {
  const {
    visibleTasks,
    filter,
    setFilter,
    addTask,
    toggleTask,
    removeTask,
    clearDone,
    stats,
  } = useTasks();

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");

  // 🔥 state konfirmasi
  const [confirmTaskId, setConfirmTaskId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const canSubmit = useMemo(() => title.trim().length >= 3, [title]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    addTask(title, priority);
    setTitle("");
    setPriority("medium");
  }

  // ESC untuk nutup popup
  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setConfirmTaskId(null);
        setConfirmClear(false);
      }
    }
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-6">
      <div className="mx-auto max-w-xl space-y-6">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-3xl font-bold text-slate-800">Task Manager</h1>
          <p className="mt-1 text-sm text-slate-500">
            Langsung atur tugas-mu dengan mudaaahh!
          </p>
        </header>

        {/* Card */}
        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-lg">
          {/* Form */}
          <form onSubmit={onSubmit} className="flex gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tulis task baru..."
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-200"
            />

            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as Task["priority"])
              }
              className="rounded-xl border border-slate-200 px-3 text-sm"
            >
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>

            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-600 disabled:opacity-40"
            >
              Add
            </button>
          </form>

          {/* Filter */}
          <div className="flex justify-center gap-2">
            {(["all", "active", "done"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                disabled={filter === f}
                className={`rounded-full px-4 py-1 text-xs font-medium transition ${
                  filter === f
                    ? "bg-cyan-500 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="space-y-2">
            {visibleTasks.length === 0 && (
              <div className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                Belum ada task di siniii, ayoo selesaikann cepettt
              </div>
            )}

            {visibleTasks.map((t) => (
              <div
                key={t.id}
                className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 transition hover:bg-slate-100"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => toggleTask(t.id)}
                    className="mt-1"
                  />

                  <div>
                    <p
                      className={`text-sm ${
                        t.done
                          ? "line-through text-slate-400"
                          : "text-slate-800"
                      }`}
                    >
                      {t.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${priorityStyle(
                      t.priority,
                    )}`}
                  >
                    {t.priority}
                  </span>

                  <button
                    onClick={() => setConfirmTaskId(t.id)}
                    className="text-xs text-red-500 opacity-0 transition group-hover:opacity-100"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <footer className="flex items-center justify-between border-t pt-3 text-xs text-slate-600">
            <span>
              Total {stats.total} · Active {stats.active} · Done {stats.done}
            </span>

            {stats.done > 0 && (
              <button
                onClick={() => setConfirmClear(true)}
                className="font-medium text-red-500 hover:underline"
              >
                Clear done
              </button>
            )}
          </footer>
        </div>
      </div>

      {/* 🔴 Popup hapus task */}
      {confirmTaskId && (
        <div
          onClick={() => setConfirmTaskId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg"
          >
            <h2 className="text-lg font-semibold">Hapus task?</h2>
            <p className="mt-2 text-sm text-slate-500">
              Task yang dihapus tidak bisa dikembalikan.
            </p>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setConfirmTaskId(null)}
                className="rounded-lg px-4 py-2 text-sm hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  removeTask(confirmTaskId);
                  setConfirmTaskId(null);
                }}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
              >
                Ya, hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🧹 Popup clear done */}
      {confirmClear && (
        <div
          onClick={() => setConfirmClear(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg"
          >
            <h2 className="text-lg font-semibold">Clear semua task selesai?</h2>
            <p className="mt-2 text-sm text-slate-500">
              Semua task yang sudah done akan dihapus.
            </p>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setConfirmClear(false)}
                className="rounded-lg px-4 py-2 text-sm hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  clearDone();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
              >
                Ya, clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}