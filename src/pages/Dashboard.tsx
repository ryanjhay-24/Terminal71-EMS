import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, RefreshCw, User } from "lucide-react";
import { authService } from "../modules/auth/auth.service";
import { usersService, type ApiUser } from "../modules/users/users.service";
import { useAuthStore } from "../store/auth.store";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDept, setEditDept] = useState("");

  const isAdmin = user?.role?.includes("ADMIN") ?? false;

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await usersService.list();
      setUsers(list);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? String((err as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Failed to load users")
          : "Failed to load users. Is the backend running on port 8080?";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleLogout = async () => {
    await authService.logout();
    navigate("/auth/login");
  };

  const startEdit = (u: ApiUser) => {
    setEditingUid(u.uid);
    setEditName(u.name ?? "");
    setEditDept(u.department ?? "");
  };

  const saveEdit = async (uid: string) => {
    try {
      await usersService.update(uid, { name: editName, department: editDept });
      setEditingUid(null);
      await loadUsers();
    } catch {
      setError("Update failed.");
    }
  };

  const handleDelete = async (uid: string) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await usersService.remove(uid);
      await loadUsers();
    } catch {
      setError("Delete failed (admin only).");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/80 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-emerald-400">Terminal71 EMS</h1>
          <p className="text-sm text-zinc-400">Backend connection test dashboard</p>
          <p className="text-xs text-zinc-500 mt-1">
            Welcome, {user?.name || user?.email || "Operator"}.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Session card — confirms login worked */}
        <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-emerald-500/20">
              <User className="h-5 w-5 text-emerald-400" />
            </div>
            <h2 className="text-lg font-semibold text-emerald-400">Logged in successfully</h2>
          </div>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-zinc-500">Name</dt>
            <dd>{user?.name}</dd>
            <dt className="text-zinc-500">Email</dt>
            <dd>{user?.email}</dd>
            <dt className="text-zinc-500">Role</dt>
            <dd className="font-mono text-xs">{user?.role}</dd>
            <dt className="text-zinc-500">Status</dt>
            <dd>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs">
                {user?.accountStatus}
              </span>
            </dd>
            <dt className="text-zinc-500">Department</dt>
            <dd>{user?.department || "—"}</dd>
            <dt className="text-zinc-500">Rank / Stars</dt>
            <dd>
              {user?.rank} · {user?.totalStars}★
            </dd>
          </dl>
        </section>

        {/* Users CRUD */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Users (Firestore CRUD)</h2>
            <button
              onClick={loadUsers}
              disabled={loading}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {error && (
            <p className="mb-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              {error}
            </p>
          )}

          {loading ? (
            <p className="text-zinc-500 text-sm">Loading users from API…</p>
          ) : users.length === 0 ? (
            <p className="text-zinc-500 text-sm">No users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-zinc-500 border-b border-zinc-800">
                    <th className="pb-2 pr-4">Name</th>
                    <th className="pb-2 pr-4">Email</th>
                    <th className="pb-2 pr-4">Dept</th>
                    <th className="pb-2 pr-4">Role</th>
                    <th className="pb-2 pr-4">Status</th>
                    <th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.uid} className="border-b border-zinc-800/50">
                      <td className="py-2 pr-4">
                        {editingUid === u.uid ? (
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-white"
                          />
                        ) : (
                          u.name || "—"
                        )}
                      </td>
                      <td className="py-2 pr-4 text-zinc-400">{u.email}</td>
                      <td className="py-2 pr-4">
                        {editingUid === u.uid ? (
                          <input
                            value={editDept}
                            onChange={(e) => setEditDept(e.target.value)}
                            className="w-full px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-white"
                          />
                        ) : (
                          u.department || "—"
                        )}
                      </td>
                      <td className="py-2 pr-4 font-mono text-xs">{u.role}</td>
                      <td className="py-2 pr-4">{u.accountStatus}</td>
                      <td className="py-2 space-x-2">
                        {editingUid === u.uid ? (
                          <>
                            <button
                              onClick={() => saveEdit(u.uid)}
                              className="text-emerald-400 hover:underline"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingUid(null)}
                              className="text-zinc-400 hover:underline"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(u)}
                              className="text-emerald-400 hover:underline"
                            >
                              Edit
                            </button>
                            {isAdmin && (
                              <button
                                onClick={() => handleDelete(u.uid)}
                                className="text-red-400 hover:underline"
                              >
                                Delete
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!isAdmin && (
            <p className="mt-3 text-xs text-zinc-500">Delete is only available for ADMIN / SUPER_ADMIN roles.</p>
          )}
        </section>
      </main>
    </div>
  );
}
