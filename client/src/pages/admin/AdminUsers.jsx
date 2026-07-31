import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { usersApi } from '../../api/client.js';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    usersApi
      .list()
      .then(({ data }) => setUsers(data))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateRole = async (id, role) => {
    try {
      await usersApi.update(id, { role });
      toast.success('User updated');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await usersApi.remove(id);
      toast.success('Removed');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-card">
        <h1 className="font-display text-2xl font-semibold text-white">Users</h1>
        <p className="mt-1 text-sm text-slate-400">Manage customer access and permissions.</p>
      </div>
      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-10 text-center text-slate-400 shadow-card">
          Loading…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-slate-900/70 shadow-card">
          <table className="min-w-full divide-y divide-white/10 text-sm">
            <thead className="bg-slate-950/60">
              <tr>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Name</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Email</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Role</th>
                <th className="px-4 py-3 text-right font-semibold uppercase tracking-wide text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((u) => (
                <tr key={u._id} className="bg-slate-900/40 transition hover:bg-white/5">
                  <td className="px-4 py-3 font-medium text-slate-200">{u.name}</td>
                  <td className="px-4 py-3 text-slate-400">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none"
                      value={u.role}
                      onChange={(e) => updateRole(u._id, e.target.value)}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" className="text-sm font-medium text-rose-300 transition hover:text-rose-200" onClick={() => remove(u._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
