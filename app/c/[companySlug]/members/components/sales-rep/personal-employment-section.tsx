"use client";

type PersonalEmploymentData = {
  name: string;
  nationalId: string;
  phone: string;
  workPhone: string;
  email: string;
  salary: string;
  commissionRate: string;
  commissionType: string;
};

type Props = {
  data: PersonalEmploymentData;
  role: string;
  onChange: (field: keyof PersonalEmploymentData, value: string) => void;
};

export function PersonalEmploymentSection({ data, role, onChange }: Props) {
  const isRep = role === "REP";

  return (
    <div className="space-y-4">
      <div className="border-b border-[#f1edff] pb-2">
        <h4 className="text-xs font-bold text-[#17141f]">Personal & Employment Details</h4>
        <p className="text-[10px] text-gray-500">
          {isRep
            ? "Identity, contact numbers, and compensation structure"
            : "General employee identity and contact information"}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        {/* Name */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            {isRep ? "Sales Rep Name *" : "Full Name *"}
          </label>
          <input
            type="text"
            required
            value={data.name}
            onChange={(e) => onChange("name", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder={isRep ? "e.g. Ruwan Perera" : "e.g. John Silva"}
          />
        </div>

        {/* National ID */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            National ID Number *
          </label>
          <input
            type="text"
            required
            value={data.nationalId}
            onChange={(e) => onChange("nationalId", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="e.g. 199428501928"
          />
        </div>

        {/* Contact Mobile */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Contact Mobile *
          </label>
          <input
            type="tel"
            required
            value={data.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="+94 77 123 4567"
          />
        </div>

        {/* Work Phone */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Work Phone <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <input
            type="tel"
            value={data.workPhone}
            onChange={(e) => onChange("workPhone", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="+94 11 234 5678"
          />
        </div>

        {/* Email ID */}
        <div className={isRep ? "sm:col-span-2" : "sm:col-span-1"}>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Email ID *
          </label>
          <input
            type="email"
            required
            value={data.email}
            onChange={(e) => onChange("email", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="employee@company.com"
          />
        </div>

        {/* Base Salary */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Base Salary (LKR) <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={data.salary}
            onChange={(e) => onChange("salary", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="75000.00"
          />
        </div>

        {/* Commission (Only for Sales Rep) */}
        {isRep && (
          <div className="grid grid-cols-2 gap-2 sm:col-span-2">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Commission
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={data.commissionRate}
                onChange={(e) => onChange("commissionRate", e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
                placeholder="5.0"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Type
              </label>
              <select
                value={data.commissionType}
                onChange={(e) => onChange("commissionType", e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] px-2.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden bg-white"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (LKR)</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
