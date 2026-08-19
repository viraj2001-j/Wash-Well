import { requireSuperAdmin } from "@/lib/auth/authorization";
import { getAuditLogs } from "@/lib/audit/audit-logger";
import Link from "next/link";
import { ArrowLeft, Clock, Building } from "lucide-react";

export default async function GlobalAuditLogsPage() {
  await requireSuperAdmin();

  // Super Admin retrieves audit logs across all companies
  const { logs, total } = await getAuditLogs({
    limit: 100,
  });

  return (
    <div className="min-h-screen bg-[#f7f6fa] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/companies"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#e2ddec] text-gray-600 shadow-sm transition hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700 uppercase">
                  Global System Audit
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#17141f]">SaaS Platform Audit Logs</h1>
              <p className="text-xs text-[#827a8c]">{total} total system audit events recorded</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#ebe8f1] bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700">
              <thead className="border-b border-[#ebe8f1] bg-[#fcfbfe] text-[10px] uppercase font-bold text-gray-400">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Actor</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Entity</th>
                  <th className="px-6 py-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2eff8]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      No audit log entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log: any) => (
                    <tr key={log.id} className="hover:bg-[#fbfafd] transition">
                      <td className="px-6 py-4 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-gray-400" />
                          {new Date(log.createdAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {log.company ? (
                          <div className="flex items-center gap-1.5 font-medium text-[#17141f]">
                            <Building className="h-3.5 w-3.5 text-purple-500" />
                            <span>{log.company.name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 font-mono">GLOBAL / SAAS</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {log.actorUser ? (
                          <div>
                            <p className="font-semibold text-[#17141f]">{log.actorUser.name || log.actorUser.email}</p>
                            <p className="text-[10px] text-gray-400">{log.actorUser.role}</p>
                          </div>
                        ) : (
                          <span className="text-gray-400 font-mono">SYSTEM</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-[#5420d8]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-gray-600">
                        {log.entity} {log.entityId ? `(#${log.entityId.slice(0, 8)})` : ""}
                      </td>
                      <td className="px-6 py-4 text-gray-600 max-w-md truncate">
                        {log.description}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
