// "use client";

// import {
//   Filter,
//   Search,
// } from "lucide-react";

// import type { CompanyType } from "./company";

// type Props = {
//   search: string;
//   typeId: string;
//   status: string;

//   companyTypes: CompanyType[];
//   loadingTypes: boolean;

//   onSearchChange: (value: string) => void;
//   onTypeChange: (value: string) => void;
//   onStatusChange: (value: string) => void;
// };

// export default function CompanyFilters({
//   search,
//   typeId,
//   status,
//   companyTypes,
//   loadingTypes,
//   onSearchChange,
//   onTypeChange,
//   onStatusChange,
// }: Props) {
//   return (
//     <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
//       <div className="flex flex-col gap-3 lg:flex-row">

//         {/* Search */}
//         <div className="relative flex-1">
//           <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

//           <input
//             value={search}
//             onChange={(event) =>
//               onSearchChange(event.target.value)
//             }
//             placeholder="Search company name or code..."
//             className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:bg-white focus:ring-4 focus:ring-gray-900/5"
//           />
//         </div>

//         {/* Company Type */}
//         <div className="relative">
//           <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

//           <select
//             value={typeId}
//             onChange={(event) =>
//               onTypeChange(event.target.value)
//             }
//             disabled={loadingTypes}
//             className="h-11 min-w-[220px] appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-9 text-sm outline-none transition focus:border-gray-900 focus:bg-white"
//           >
//             <option value="">
//               All company types
//             </option>

//             {companyTypes.map((type) => (
//               <option
//                 key={type.id}
//                 value={type.id}
//               >
//                 {type.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Status */}
//         <select
//           value={status}
//           onChange={(event) =>
//             onStatusChange(event.target.value)
//           }
//           className="h-11 min-w-[160px] rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-gray-900 focus:bg-white"
//         >
//           <option value="all">
//             All status
//           </option>

//           <option value="active">
//             Active
//           </option>

//           <option value="inactive">
//             Inactive
//           </option>
//         </select>

//       </div>
//     </section>
//   );
// }





"use client";

import {
  Filter,
  Search,
} from "lucide-react";

import type { CompanyType } from "./company";

type Props = {
  search: string;
  typeId: string;
  status: string;

  companyTypes: CompanyType[];
  loadingTypes: boolean;

  onSearchChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onStatusChange: (value: string) => void;
};

export default function CompanyFilters({
  search,
  typeId,
  status,
  companyTypes,
  loadingTypes,
  onSearchChange,
  onTypeChange,
  onStatusChange,
}: Props) {
  return (
    <section className="mb-5 rounded-[20px] border border-[#ebe7f2] bg-white p-4 shadow-[0_5px_24px_rgba(35,20,70,0.04)] transition-all duration-300">
      <div className="flex flex-col gap-3 lg:flex-row">

        {/* Search */}

        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
            strokeWidth={1.8}
          />

          <input
            value={search}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search company name or code..."
            className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-11 pr-4 text-[10px] font-medium text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)]"
          />
        </div>

        {/* Company Type */}

        <div className="relative">
          <Filter
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
            strokeWidth={1.8}
          />

          <select
            value={typeId}
            onChange={(event) =>
              onTypeChange(event.target.value)
            }
            disabled={loadingTypes}
            className="h-11 min-w-[220px] appearance-none rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-9 text-[10px] font-medium text-[#514a5d] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)] disabled:cursor-not-allowed disabled:bg-[#faf9fc] disabled:text-[#aaa5b1]"
          >
            <option value="">
              All company types
            </option>

            {companyTypes.map((type) => (
              <option
                key={type.id}
                value={type.id}
              >
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}

        <select
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value)
          }
          className="h-11 min-w-[160px] rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] font-medium text-[#514a5d] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)]"
        >
          <option value="all">
            All status
          </option>

          <option value="active">
            Active
          </option>

          <option value="inactive">
            Inactive
          </option>
        </select>

      </div>
    </section>
  );
}
