"use client";

type BankDetailsData = {
  bankAccountName: string;
  bankAccountNumber: string;
  bankAccountType: string;
  bankName: string;
  bankBranch: string;
  ifscCode: string;
  swiftCode: string;
};

type Props = {
  data: BankDetailsData;
  onChange: (field: keyof BankDetailsData, value: string) => void;
};

export function BankDetailsSection({ data, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#f1edff] pb-2">
        <h4 className="text-xs font-bold text-[#17141f]">Bank Account Details</h4>
        <p className="text-[10px] text-gray-500">Payroll disbursement and financial account information</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Account Holder Name
          </label>
          <input
            type="text"
            value={data.bankAccountName}
            onChange={(e) => onChange("bankAccountName", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Ruwan Perera"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Account Number
          </label>
          <input
            type="text"
            value={data.bankAccountNumber}
            onChange={(e) => onChange("bankAccountNumber", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden font-mono"
            placeholder="80019284729"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Account Type
          </label>
          <select
            value={data.bankAccountType}
            onChange={(e) => onChange("bankAccountType", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden bg-white"
          >
            <option value="SAVINGS">SAVINGS</option>
            <option value="CURRENT">CURRENT</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Bank Name
          </label>
          <input
            type="text"
            value={data.bankName}
            onChange={(e) => onChange("bankName", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Commercial Bank of Ceylon"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Bank Branch
          </label>
          <input
            type="text"
            value={data.bankBranch}
            onChange={(e) => onChange("bankBranch", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Kandy Main Branch"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              IFSC Code
            </label>
            <input
              type="text"
              value={data.ifscCode}
              onChange={(e) => onChange("ifscCode", e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] px-2.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden font-mono"
              placeholder="CCB0001"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              SWIFT Code
            </label>
            <input
              type="text"
              value={data.swiftCode}
              onChange={(e) => onChange("swiftCode", e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] px-2.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden font-mono"
              placeholder="CCBCEKLX"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
