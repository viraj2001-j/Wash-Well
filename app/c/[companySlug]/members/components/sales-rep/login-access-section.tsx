"use client";

type LoginAccessData = {
  username: string;
  password: string;
  role: string;
};

type Props = {
  data: LoginAccessData;
  availableRoles: string[];
  onChange: (field: keyof LoginAccessData, value: string) => void;
  onGeneratePassword: () => void;
};

export function LoginAccessSection({
  data,
  availableRoles,
  onChange,
  onGeneratePassword,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#f1edff] pb-2">
        <h4 className="text-xs font-bold text-[#17141f]">Login & Access Credentials</h4>
        <p className="text-[10px] text-gray-500">Configure username, temporary password, and company permissions</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        {/* Username */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Login Username *
          </label>
          <input
            type="text"
            required
            value={data.username}
            onChange={(e) => onChange("username", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="e.g. ruwan.perera"
          />
        </div>

        {/* User Role */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            User Role / Access *
          </label>
          <select
            value={data.role}
            onChange={(e) => onChange("role", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden bg-white"
          >
            {availableRoles
              .filter((r) => r !== "SUPERADMIN")
              .map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
          </select>
        </div>

        {/* Password */}
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Login Password (Temporary) *
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={data.password}
              className="w-full rounded-xl border border-[#e2ddec] bg-gray-50 px-3.5 py-2.5 text-xs font-mono font-bold text-[#5420d8]"
            />
            <button
              type="button"
              onClick={onGeneratePassword}
              className="shrink-0 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#4216b5]"
            >
              Generate
            </button>
          </div>
          <p className="mt-1 text-[10px] text-gray-500">
            User will be required to update this temporary password upon first login.
          </p>
        </div>
      </div>
    </div>
  );
}
