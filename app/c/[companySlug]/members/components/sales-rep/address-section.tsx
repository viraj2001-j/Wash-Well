"use client";

type AddressData = {
  address1: string;
  address2: string;
  city: string;
  postalCode: string;
  country: string;
  province: string;
  latitude: string;
  longitude: string;
};

type Props = {
  data: AddressData;
  onChange: (field: keyof AddressData, value: string) => void;
};

export function AddressSection({ data, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#f1edff] pb-2">
        <h4 className="text-xs font-bold text-[#17141f]">Residential & Location Address</h4>
        <p className="text-[10px] text-gray-500">Billing address, regional province, and GPS coordinates</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Address Line 1 <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            value={data.address1}
            onChange={(e) => onChange("address1", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="No. 45, Temple Road"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            value={data.address2}
            onChange={(e) => onChange("address2", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Kandy Central"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            City / Town
          </label>
          <input
            type="text"
            value={data.city}
            onChange={(e) => onChange("city", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Kandy"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Province / State
          </label>
          <input
            type="text"
            value={data.province}
            onChange={(e) => onChange("province", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Central Province"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Postal Code
          </label>
          <input
            type="text"
            value={data.postalCode}
            onChange={(e) => onChange("postalCode", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="20000"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Country
          </label>
          <input
            type="text"
            value={data.country}
            onChange={(e) => onChange("country", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Sri Lanka"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Latitude <span className="text-gray-400 font-normal">(GPS)</span>
          </label>
          <input
            type="number"
            step="0.000001"
            value={data.latitude}
            onChange={(e) => onChange("latitude", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="7.290572"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Longitude <span className="text-gray-400 font-normal">(GPS)</span>
          </label>
          <input
            type="number"
            step="0.000001"
            value={data.longitude}
            onChange={(e) => onChange("longitude", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="80.633726"
          />
        </div>
      </div>
    </div>
  );
}
