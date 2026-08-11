// import Sidebar from "@/components/Sidebar";
// import { requireUser } from "@/lib/auth/authorization";

// export default async function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const user = await requireUser();

//   return (
//     <div className="min-h-screen bg-[#f7f7fa]">
//       <div className="flex min-h-screen">

//         <Sidebar role={user.role} />

//         <div className="flex min-w-0 flex-1 flex-col">

//           {/* Header */}

//           <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-[#ebe8f1] bg-[#f7f7fa]/95 px-6 backdrop-blur-xl lg:px-8">

//             <div className="min-w-0">
//               <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#aaa7b2]">
//                 Workspace
//               </p>

//               <h2 className="truncate text-[17px] font-bold tracking-[-0.03em] text-[#17151f]">
//                 Wash & Well
//               </h2>
//             </div>

//             <div className="flex items-center gap-3">

//               <div className="hidden items-center gap-2 rounded-full border border-[#e9e6ef] bg-white px-3 py-2 shadow-[0_3px_12px_rgba(36,20,78,0.035)] sm:flex">
//                 <span className="h-1.5 w-1.5 rounded-full bg-[#20a66a] shadow-[0_0_0_3px_rgba(32,166,106,0.1)]" />

//                 <span className="text-[10px] font-medium text-[#777482]">
//                   System online
//                 </span>
//               </div>

//               <div className="flex items-center gap-3 rounded-full border border-[#e9e6ef] bg-white py-1.5 pl-1.5 pr-3 shadow-[0_3px_12px_rgba(36,20,78,0.035)]">

//                 <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5420d8] text-[10px] font-bold text-white">
//                   {(user.name ??
//                     user.email ??
//                     "U")
//                     .charAt(0)
//                     .toUpperCase()}
//                 </div>

//                 <div className="hidden min-w-0 sm:block">
//                   <p className="max-w-[150px] truncate text-[10px] font-semibold text-[#27232f]">
//                     {user.name ?? user.email}
//                   </p>

//                   <p className="mt-0.5 text-[9px] text-[#aaa7b2]">
//                     {user.role}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </header>

//           {/* Page */}

//           <main className="min-w-0 flex-1 p-5 sm:p-6 lg:p-8">
//             <div className="mx-auto w-full max-w-[1500px]">
//               {children}
//             </div>
//           </main>
//         </div>
//       </div>
//     </div>
//   );
// }




// import Sidebar from "@/components/Sidebar";
// import { requireUser } from "@/lib/auth/authorization";

// export default async function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const user = await requireUser();

//   return (
//     <div className="flex min-h-screen bg-[#f7f5fb]">
//       <Sidebar
//         role={user.role}
//         name={user.name}
//         email={user.email}
//       />

//       <div className="flex min-w-0 flex-1 flex-col">
//         <header className="flex h-20 shrink-0 items-center justify-between border-b border-[#ebe7f2] bg-white px-8">
//           <div>
//             <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#191620]">
//               Wash & Well
//             </h2>

//             <p className="mt-0.5 text-sm text-[#918b99]">
//               Laundry Management System
//             </p>
//           </div>

//           <div className="text-right">
//             <p className="text-sm font-medium text-[#25212c]">
//               {user.name ?? user.email}
//             </p>

//             <p className="mt-0.5 text-xs capitalize text-[#918b99]">
//               {user.role.toLowerCase()}
//             </p>
//           </div>
//         </header>

//         <main className="min-w-0 flex-1 p-6 md:p-8">
//           {children}
//         </main>
//       </div>
//     </div>
//   );
// }




import Sidebar from "@/components/Sidebar";
import { requireUser } from "@/lib/auth/authorization";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-[#f7f6fa]">

      <div className="flex min-h-screen">

        <Sidebar
          role={user.role}
          name={user.name}
          email={user.email}
        />

        <div className="flex min-w-0 flex-1 flex-col">

          {/* Header */}

          <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-[#ebe8f1] bg-white/90 px-5 backdrop-blur-xl sm:px-7 lg:px-9">

            <div className="min-w-0">

              <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.16em] text-[#aaa5b3]">
                Workspace
              </p>

              <h2 className="truncate text-[17px] font-bold tracking-[-0.03em] text-[#17141f]">
                Wash & Well
              </h2>

            </div>

            <div className="flex items-center gap-3">

              <div className="hidden text-right sm:block">

                <p className="max-w-[180px] truncate text-[11px] font-semibold text-[#282330]">
                  {user.name ?? user.email}
                </p>

                <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.08em] text-[#aaa5b3]">
                  {user.role}
                </p>

              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eee8ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.10)]">
                {(user.name ?? user.email ?? "U")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

            </div>

          </header>

          {/* Page */}

          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>

        </div>

      </div>
    </div>
  );
}