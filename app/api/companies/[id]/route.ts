// import { NextResponse } from "next/server";

// import { createClient } from "@/lib/supabase/server";
// import prisma from "@/lib/db";

// type RouteContext = {
//   params: Promise<{
//     id: string;
//   }>;
// };

// /* =========================================================
//    COMPANY RESPONSE
// ========================================================= */

// const companyInclude = {
//   type: {
//     select: {
//       id: true,
//       name: true,
//       code: true,
//       description: true,
//     },
//   },

//   users: {
//     select: {
//       id: true,
//       role: true,
//       isActive: true,
//       createdAt: true,

//       user: {
//         select: {
//           id: true,
//           name: true,
//           email: true,
//         },
//       },
//     },

//     orderBy: {
//       createdAt: "asc" as const,
//     },
//   },

//   _count: {
//     select: {
//       users: true,
//     },
//   },
// } as const;

// /* =========================================================
//    AUTHENTICATION
// ========================================================= */

// async function getSuperAdmin() {
//   const supabase = await createClient();

//   const {
//     data: { user: authUser },
//     error: authError,
//   } = await supabase.auth.getUser();

//   if (authError || !authUser) {
//     return {
//       error: NextResponse.json(
//         {
//           success: false,
//           message: "Unauthorized.",
//         },
//         { status: 401 }
//       ),
//     };
//   }

//   const currentUser = await prisma.user.findUnique({
//     where: {
//       supabaseId: authUser.id,
//     },

//     select: {
//       id: true,
//       role: true,
//       isActive: true,
//     },
//   });

//   if (!currentUser || !currentUser.isActive) {
//     return {
//       error: NextResponse.json(
//         {
//           success: false,
//           message: "User account not found or inactive.",
//         },
//         { status: 403 }
//       ),
//     };
//   }

//   if (currentUser.role !== "SUPERADMIN") {
//     return {
//       error: NextResponse.json(
//         {
//           success: false,
//           message: "Only SUPERADMIN can manage companies.",
//         },
//         { status: 403 }
//       ),
//     };
//   }

//   return {
//     user: currentUser,
//   };
// }

// /* =========================================================
//    GET COMPANY
//    GET /api/companies/[id]
// ========================================================= */

// export async function GET(
//   _request: Request,
//   context: RouteContext
// ) {
//   try {
//     const { id } = await context.params;

//     if (!id) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company ID is required.",
//         },
//         { status: 400 }
//       );
//     }

//     /* -------------------------------------------------------
//        Authentication
//     ------------------------------------------------------- */

//     const auth = await getSuperAdmin();

//     if (auth.error) {
//       return auth.error;
//     }

//     /* -------------------------------------------------------
//        Company
//     ------------------------------------------------------- */

//     const company = await prisma.company.findUnique({
//       where: {
//         id,
//       },

//       include: companyInclude,
//     });

//     if (!company) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company not found.",
//         },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json({
//       success: true,
//       company,
//     });
//   } catch (error) {
//     console.error("GET COMPANY ERROR:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to load company.",
//       },
//       { status: 500 }
//     );
//   }
// }

// /* =========================================================
//    PATCH COMPANY
//    PATCH /api/companies/[id]

//    Used for:
//    - Edit company
//    - Activate company
//    - Deactivate company
// ========================================================= */

// export async function PATCH(
//   request: Request,
//   context: RouteContext
// ) {
//   try {
//     const { id } = await context.params;

//     if (!id) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company ID is required.",
//         },
//         { status: 400 }
//       );
//     }

//     /* -------------------------------------------------------
//        Authentication
//     ------------------------------------------------------- */

//     const auth = await getSuperAdmin();

//     if (auth.error) {
//       return auth.error;
//     }

//     /* -------------------------------------------------------
//        Existing company
//     ------------------------------------------------------- */

//     const existingCompany =
//       await prisma.company.findUnique({
//         where: {
//           id,
//         },

//         select: {
//           id: true,
//           name: true,
//           code: true,
//           slug: true,
//           logo: true,
//           email: true,
//           phone: true,
//           address: true,
//           city: true,
//           country: true,
//           isActive: true,
//           typeId: true,
//         },
//       });

//     if (!existingCompany) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company not found.",
//         },
//         { status: 404 }
//       );
//     }

//     /* -------------------------------------------------------
//        Read request
//     ------------------------------------------------------- */

//     const contentType =
//       request.headers.get("content-type") || "";

//     let body: Record<string, unknown> = {};

//     if (contentType.includes("application/json")) {
//       try {
//         body = await request.json();
//       } catch {
//         return NextResponse.json(
//           {
//             success: false,
//             message: "Invalid JSON request body.",
//           },
//           { status: 400 }
//         );
//       }
//     } else if (
//       contentType.includes("multipart/form-data")
//     ) {
//       const formData = await request.formData();

//       for (const [key, value] of formData.entries()) {
//         body[key] = value;
//       }
//     } else {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Unsupported request format.",
//         },
//         { status: 415 }
//       );
//     }

//     /* =====================================================
//        STATUS ONLY UPDATE
//     ===================================================== */

//     const bodyKeys = Object.keys(body);

//     if (
//       bodyKeys.length === 1 &&
//       bodyKeys[0] === "isActive"
//     ) {
//       const isActive =
//         body.isActive === true ||
//         body.isActive === "true";

//       const updatedCompany =
//         await prisma.company.update({
//           where: {
//             id,
//           },

//           data: {
//             isActive,
//           },

//           include: companyInclude,
//         });

//       return NextResponse.json({
//         success: true,
//         message: isActive
//           ? "Company activated successfully."
//           : "Company deactivated successfully.",
//         company: updatedCompany,
//       });
//     }

//     /* =====================================================
//        FULL COMPANY UPDATE
//     ===================================================== */

//     const name =
//       typeof body.name === "string"
//         ? body.name.trim()
//         : existingCompany.name;

//     const code =
//       typeof body.code === "string"
//         ? body.code.trim().toUpperCase()
//         : existingCompany.code;

//     const typeId =
//       typeof body.typeId === "string" &&
//       body.typeId.trim()
//         ? body.typeId.trim()
//         : existingCompany.typeId;

//     const email =
//       typeof body.email === "string"
//         ? body.email.trim() || null
//         : existingCompany.email;

//     const phone =
//       typeof body.phone === "string"
//         ? body.phone.trim() || null
//         : existingCompany.phone;

//     const address =
//       typeof body.address === "string"
//         ? body.address.trim() || null
//         : existingCompany.address;

//     const city =
//       typeof body.city === "string"
//         ? body.city.trim() || null
//         : existingCompany.city;

//     const country =
//       typeof body.country === "string"
//         ? body.country.trim()
//         : existingCompany.country;

//     const slug =
//       typeof body.slug === "string"
//         ? body.slug.trim().toLowerCase()
//         : existingCompany.slug;

//     let isActive =
//       existingCompany.isActive;

//     if (
//       typeof body.isActive !== "undefined"
//     ) {
//       isActive =
//         body.isActive === true ||
//         body.isActive === "true";
//     }

//     /* -------------------------------------------------------
//        Validation
//     ------------------------------------------------------- */

//     if (!name) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company name is required.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!code) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company code is required.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!typeId) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company type is required.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!slug) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company slug is required.",
//         },
//         { status: 400 }
//       );
//     }

//     /* -------------------------------------------------------
//        Check company type
//     ------------------------------------------------------- */

//     const companyType =
//       await prisma.companyType.findUnique({
//         where: {
//           id: typeId,
//         },

//         select: {
//           id: true,
//         },
//       });

//     if (!companyType) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Selected company type was not found.",
//         },
//         { status: 400 }
//       );
//     }

//     /* -------------------------------------------------------
//        Check duplicate code
//     ------------------------------------------------------- */

//     const duplicateCode =
//       await prisma.company.findFirst({
//         where: {
//           code,

//           NOT: {
//             id,
//           },
//         },

//         select: {
//           id: true,
//         },
//       });

//     if (duplicateCode) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Another company already uses this code.",
//         },
//         { status: 409 }
//       );
//     }

//     /* -------------------------------------------------------
//        Check duplicate slug
//     ------------------------------------------------------- */

//     const duplicateSlug =
//       await prisma.company.findFirst({
//         where: {
//           slug,

//           NOT: {
//             id,
//           },
//         },

//         select: {
//           id: true,
//         },
//       });

//     if (duplicateSlug) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Another company already uses this slug.",
//         },
//         { status: 409 }
//       );
//     }

//     /* -------------------------------------------------------
//        Update
//     ------------------------------------------------------- */

//     const updatedCompany =
//       await prisma.company.update({
//         where: {
//           id,
//         },

//         data: {
//           name,
//           code,
//           slug,
//           typeId,
//           email,
//           phone,
//           address,
//           city,
//           country,
//           isActive,
//         },

//         include: companyInclude,
//       });

//     return NextResponse.json({
//       success: true,
//       message: "Company updated successfully.",
//       company: updatedCompany,
//     });
//   } catch (error: unknown) {
//     console.error(
//       "PATCH COMPANY ERROR:",
//       error
//     );

//     const prismaError = error as {
//       code?: string;
//     };

//     if (prismaError?.code === "P2002") {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "A company with the same unique information already exists.",
//         },
//         { status: 409 }
//       );
//     }

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to update company.",
//       },
//       { status: 500 }
//     );
//   }
// }

// /* =========================================================
//    DELETE COMPANY
//    DELETE /api/companies/[id]
// ========================================================= */

// export async function DELETE(
//   _request: Request,
//   context: RouteContext
// ) {
//   try {
//     const { id } = await context.params;

//     if (!id) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company ID is required.",
//         },
//         { status: 400 }
//       );
//     }

//     /* -------------------------------------------------------
//        Authentication
//     ------------------------------------------------------- */

//     const auth = await getSuperAdmin();

//     if (auth.error) {
//       return auth.error;
//     }

//     /* -------------------------------------------------------
//        Company
//     ------------------------------------------------------- */

//     const company =
//       await prisma.company.findUnique({
//         where: {
//           id,
//         },

//         select: {
//           id: true,
//           name: true,

//           _count: {
//             select: {
//               users: true,
//             },
//           },
//         },
//       });

//     if (!company) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company not found.",
//         },
//         { status: 404 }
//       );
//     }

//     /* -------------------------------------------------------
//        Don't delete companies that have users
//     ------------------------------------------------------- */

//     if (company._count.users > 0) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "This company cannot be deleted because users are assigned to it. Deactivate the company instead.",
//         },
//         { status: 409 }
//       );
//     }

//     /* -------------------------------------------------------
//        Delete
//     ------------------------------------------------------- */

//     await prisma.company.delete({
//       where: {
//         id,
//       },
//     });

//     return NextResponse.json({
//       success: true,
//       message: "Company deleted successfully.",
//     });
//   } catch (error: unknown) {
//     console.error(
//       "DELETE COMPANY ERROR:",
//       error
//     );

//     const prismaError = error as {
//       code?: string;
//     };

//     if (prismaError?.code === "P2003") {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "This company cannot be deleted because other records depend on it. Deactivate the company instead.",
//         },
//         { status: 409 }
//       );
//     }

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to delete company.",
//       },
//       { status: 500 }
//     );
//   }
// }


// import { NextResponse } from "next/server";

// import prisma from "@/lib/db";
// import { getCurrentUser } from "@/lib/auth/authorization";

// type RouteContext = {
//   params: Promise<{
//     id: string;
//   }>;
// };

// // ============================================================
// // COMPANY DETAILS SELECT
// // ============================================================

// const companyDetailsInclude = {
//   type: {
//     select: {
//       id: true,
//       name: true,
//       code: true,
//       description: true,
//       isActive: true,
//     },
//   },

//   users: {
//     select: {
//       id: true,
//       role: true,
//       isActive: true,
//       createdAt: true,

//       user: {
//         select: {
//           id: true,
//           name: true,
//           email: true,
//         },
//       },
//     },

//     orderBy: {
//       createdAt: "asc" as const,
//     },
//   },

//   _count: {
//     select: {
//       users: true,
//     },
//   },
// };

// // ============================================================
// // AUTHORIZATION
// // ============================================================

// async function requireSuperAdmin() {
//   const currentUser = await getCurrentUser();

//   if (!currentUser) {
//     return {
//       error: NextResponse.json(
//         {
//           success: false,
//           message: "Authentication required.",
//         },
//         { status: 401 }
//       ),
//     };
//   }

//   if (!currentUser.isActive) {
//     return {
//       error: NextResponse.json(
//         {
//           success: false,
//           message: "Your account is inactive.",
//         },
//         { status: 403 }
//       ),
//     };
//   }

//   if (currentUser.role !== "SUPERADMIN") {
//     return {
//       error: NextResponse.json(
//         {
//           success: false,
//           message: "Only SUPERADMIN can access companies.",
//         },
//         { status: 403 }
//       ),
//     };
//   }

//   return {
//     currentUser,
//   };
// }

// // ============================================================
// // GET COMPANY
// // GET /api/companies/[id]
// // ============================================================

// export async function GET(
//   _request: Request,
//   context: RouteContext
// ) {
//   try {
//     // --------------------------------------------------------
//     // AUTH
//     // --------------------------------------------------------

//     const auth = await requireSuperAdmin();

//     if (auth.error) {
//       return auth.error;
//     }

//     // --------------------------------------------------------
//     // PARAMS
//     // --------------------------------------------------------

//     const { id } = await context.params;

//     if (!id) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company ID is required.",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // COMPANY
//     // --------------------------------------------------------

//     const company = await prisma.company.findUnique({
//       where: {
//         id,
//       },

//       include: companyDetailsInclude,
//     });

//     // --------------------------------------------------------
//     // NOT FOUND
//     // --------------------------------------------------------

//     if (!company) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company not found.",
//         },
//         { status: 404 }
//       );
//     }

//     // --------------------------------------------------------
//     // SUCCESS
//     // --------------------------------------------------------

//     return NextResponse.json(
//       {
//         success: true,
//         company,
//       },
//       { status: 200 }
//     );
//   } catch (error) {
//     console.error("GET COMPANY ERROR:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to load company.",
//       },
//       { status: 500 }
//     );
//   }
// }

// // ============================================================
// // PATCH COMPANY
// // PATCH /api/companies/[id]
// // ============================================================

// export async function PATCH(
//   request: Request,
//   context: RouteContext
// ) {
//   try {
//     // --------------------------------------------------------
//     // AUTH
//     // --------------------------------------------------------

//     const auth = await requireSuperAdmin();

//     if (auth.error) {
//       return auth.error;
//     }

//     // --------------------------------------------------------
//     // PARAMS
//     // --------------------------------------------------------

//     const { id } = await context.params;

//     if (!id) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company ID is required.",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // EXISTING COMPANY
//     // --------------------------------------------------------

//     const existingCompany =
//       await prisma.company.findUnique({
//         where: {
//           id,
//         },

//         select: {
//           id: true,
//           name: true,
//           code: true,
//           slug: true,
//           logo: true,
//           email: true,
//           phone: true,
//           address: true,
//           city: true,
//           country: true,
//           isActive: true,
//           typeId: true,
//         },
//       });

//     if (!existingCompany) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company not found.",
//         },
//         { status: 404 }
//       );
//     }

//     // --------------------------------------------------------
//     // BODY
//     // --------------------------------------------------------

//     let body: Record<string, unknown>;

//     try {
//       body = await request.json();
//     } catch {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid JSON request body.",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // VALUES
//     // --------------------------------------------------------

//     const name =
//       typeof body.name === "string"
//         ? body.name.trim()
//         : existingCompany.name;

//     const code =
//       typeof body.code === "string"
//         ? body.code.trim().toUpperCase()
//         : existingCompany.code;

//     const slug =
//       typeof body.slug === "string"
//         ? body.slug.trim().toLowerCase()
//         : existingCompany.slug;

//     const typeId =
//       typeof body.typeId === "string" &&
//       body.typeId.trim()
//         ? body.typeId.trim()
//         : existingCompany.typeId;

//     const email =
//       typeof body.email === "string"
//         ? body.email.trim() || null
//         : existingCompany.email;

//     const phone =
//       typeof body.phone === "string"
//         ? body.phone.trim() || null
//         : existingCompany.phone;

//     const address =
//       typeof body.address === "string"
//         ? body.address.trim() || null
//         : existingCompany.address;

//     const city =
//       typeof body.city === "string"
//         ? body.city.trim() || null
//         : existingCompany.city;

//     const country =
//       typeof body.country === "string"
//         ? body.country.trim()
//         : existingCompany.country;

//     const logo =
//       typeof body.logo === "string"
//         ? body.logo.trim() || null
//         : existingCompany.logo;

//     let isActive = existingCompany.isActive;

//     if (typeof body.isActive !== "undefined") {
//       isActive =
//         body.isActive === true ||
//         body.isActive === "true";
//     }

//     // --------------------------------------------------------
//     // VALIDATION
//     // --------------------------------------------------------

//     if (!name) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company name is required.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!code) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company code is required.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!slug) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company slug is required.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!typeId) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company type is required.",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // COMPANY TYPE
//     // --------------------------------------------------------

//     const companyType =
//       await prisma.companyType.findUnique({
//         where: {
//           id: typeId,
//         },

//         select: {
//           id: true,
//         },
//       });

//     if (!companyType) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Selected company type was not found.",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // DUPLICATE CODE
//     // --------------------------------------------------------

//     const duplicateCode =
//       await prisma.company.findFirst({
//         where: {
//           code,

//           NOT: {
//             id,
//           },
//         },

//         select: {
//           id: true,
//         },
//       });

//     if (duplicateCode) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Another company already uses this code.",
//         },
//         { status: 409 }
//       );
//     }

//     // --------------------------------------------------------
//     // DUPLICATE SLUG
//     // --------------------------------------------------------

//     const duplicateSlug =
//       await prisma.company.findFirst({
//         where: {
//           slug,

//           NOT: {
//             id,
//           },
//         },

//         select: {
//           id: true,
//         },
//       });

//     if (duplicateSlug) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Another company already uses this slug.",
//         },
//         { status: 409 }
//       );
//     }

//     // --------------------------------------------------------
//     // UPDATE
//     // --------------------------------------------------------

//     const updatedCompany =
//       await prisma.company.update({
//         where: {
//           id,
//         },

//         data: {
//           name,
//           code,
//           slug,
//           logo,
//           email,
//           phone,
//           address,
//           city,
//           country,
//           typeId,
//           isActive,
//         },

//         include: companyDetailsInclude,
//       });

//     return NextResponse.json(
//       {
//         success: true,
//         message: "Company updated successfully.",
//         company: updatedCompany,
//       },
//       { status: 200 }
//     );
//   } catch (error: unknown) {
//     console.error("PATCH COMPANY ERROR:", error);

//     const prismaError =
//       error as { code?: string };

//     if (prismaError.code === "P2002") {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "A company with the same code or slug already exists.",
//         },
//         { status: 409 }
//       );
//     }

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to update company.",
//       },
//       { status: 500 }
//     );
//   }
// }

// // ============================================================
// // DELETE COMPANY
// // DELETE /api/companies/[id]
// // ============================================================

// export async function DELETE(
//   _request: Request,
//   context: RouteContext
// ) {
//   try {
//     // --------------------------------------------------------
//     // AUTH
//     // --------------------------------------------------------

//     const auth = await requireSuperAdmin();

//     if (auth.error) {
//       return auth.error;
//     }

//     // --------------------------------------------------------
//     // PARAMS
//     // --------------------------------------------------------

//     const { id } = await context.params;

//     if (!id) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company ID is required.",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // COMPANY
//     // --------------------------------------------------------

//     const company =
//       await prisma.company.findUnique({
//         where: {
//           id,
//         },

//         select: {
//           id: true,
//           name: true,

//           _count: {
//             select: {
//               users: true,
//             },
//           },
//         },
//       });

//     if (!company) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company not found.",
//         },
//         { status: 404 }
//       );
//     }

//     // --------------------------------------------------------
//     // USERS CHECK
//     // --------------------------------------------------------

//     if (company._count.users > 0) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "This company cannot be deleted because users are assigned to it. Deactivate the company instead.",
//         },
//         { status: 409 }
//       );
//     }

//     // --------------------------------------------------------
//     // DELETE
//     // --------------------------------------------------------

//     await prisma.company.delete({
//       where: {
//         id,
//       },
//     });

//     return NextResponse.json(
//       {
//         success: true,
//         message: "Company deleted successfully.",
//       },
//       { status: 200 }
//     );
//   } catch (error: unknown) {
//     console.error("DELETE COMPANY ERROR:", error);

//     const prismaError =
//       error as { code?: string };

//     if (prismaError.code === "P2003") {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "This company cannot be deleted because other records depend on it. Deactivate the company instead.",
//         },
//         { status: 409 }
//       );
//     }

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to delete company.",
//       },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";

import prisma from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// ============================================================
// COMPANY DETAILS SELECT
// ============================================================

const companyDetailsInclude = {
  type: {
    select: {
      id: true,
      name: true,
      code: true,
      description: true,
      isActive: true,
    },
  },

  users: {
    select: {
      id: true,
      role: true,
      isActive: true,
      createdAt: true,

      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },

    orderBy: {
      createdAt: "asc" as const,
    },
  },

  _count: {
    select: {
      users: true,
    },
  },
};

// ============================================================
// SUPABASE STORAGE
// ============================================================

const COMPANY_LOGO_BUCKET = "company-logos";

// ============================================================
// AUTHORIZATION
// ============================================================

async function requireSuperAdmin() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      ),
    };
  }

  if (!currentUser.isActive) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "Your account is inactive.",
        },
        { status: 403 }
      ),
    };
  }

  if (currentUser.role !== "SUPERADMIN") {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "Only SUPERADMIN can access companies.",
        },
        { status: 403 }
      ),
    };
  }

  return {
    currentUser,
  };
}

// ============================================================
// HELPERS
// ============================================================

function getFileExtension(file: File) {
  const originalName = file.name || "";

  const extension = originalName.includes(".")
    ? originalName.split(".").pop()
    : "";

  if (!extension) {
    return "jpg";
  }

  return extension.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getStoragePathFromLogo(logo: string | null) {
  if (!logo) {
    return null;
  }

  try {
    const url = new URL(logo);

    const marker = `/storage/v1/object/public/${COMPANY_LOGO_BUCKET}/`;

    const index = url.pathname.indexOf(marker);

    if (index === -1) {
      return null;
    }

    return decodeURIComponent(
      url.pathname.substring(index + marker.length)
    );
  } catch {
    return null;
  }
}

async function deleteOldLogo(
   supabase: ReturnType<typeof createAdminClient>,
  oldLogo: string | null
) {
  const oldPath = getStoragePathFromLogo(oldLogo);

  if (!oldPath) {
    return;
  }

  try {
    const { error } = await supabase.storage
      .from(COMPANY_LOGO_BUCKET)
      .remove([oldPath]);

    if (error) {
      console.error(
        "FAILED TO DELETE OLD COMPANY LOGO:",
        error
      );
    }
  } catch (error) {
    console.error(
      "OLD COMPANY LOGO DELETE ERROR:",
      error
    );
  }
}

// ============================================================
// GET COMPANY
// GET /api/companies/[id]
// ============================================================

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    // --------------------------------------------------------
    // AUTH
    // --------------------------------------------------------

    const auth = await requireSuperAdmin();

    if (auth.error) {
      return auth.error;
    }

    // --------------------------------------------------------
    // PARAMS
    // --------------------------------------------------------

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Company ID is required.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // COMPANY
    // --------------------------------------------------------

    const company =
      await prisma.company.findUnique({
        where: {
          id,
        },

        include: companyDetailsInclude,
      });

    // --------------------------------------------------------
    // NOT FOUND
    // --------------------------------------------------------

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found.",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------------
    // SUCCESS
    // --------------------------------------------------------

    return NextResponse.json(
      {
        success: true,
        company,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "GET COMPANY ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load company.",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// PATCH COMPANY
// PATCH /api/companies/[id]
// ============================================================

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    // --------------------------------------------------------
    // AUTH
    // --------------------------------------------------------

    const auth = await requireSuperAdmin();

    if (auth.error) {
      return auth.error;
    }

    // --------------------------------------------------------
    // PARAMS
    // --------------------------------------------------------

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Company ID is required.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // EXISTING COMPANY
    // --------------------------------------------------------

    const existingCompany =
      await prisma.company.findUnique({
        where: {
          id,
        },

        select: {
          id: true,
          name: true,
          code: true,
          slug: true,
          logo: true,
          email: true,
          phone: true,
          address: true,
          city: true,
          country: true,
          isActive: true,
          typeId: true,
        },
      });

    if (!existingCompany) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found.",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------------
    // DETECT REQUEST TYPE
    // --------------------------------------------------------

    const contentType =
      request.headers.get("content-type") || "";

    let name = existingCompany.name;
    let code = existingCompany.code;
    let slug = existingCompany.slug;
    let typeId = existingCompany.typeId;
    let email = existingCompany.email;
    let phone = existingCompany.phone;
    let address = existingCompany.address;
    let city = existingCompany.city;
    let country = existingCompany.country;

    let isActive = existingCompany.isActive;

    let newLogoFile: File | null = null;

    let keepExistingLogo = true;

    let requestedLogo: string | null =
      existingCompany.logo;

    // ========================================================
    // FORM DATA REQUEST
    // ========================================================

    if (
      contentType
        .toLowerCase()
        .includes("multipart/form-data")
    ) {
      const formData =
        await request.formData();

      // ------------------------------------------------------
      // TEXT VALUES
      // ------------------------------------------------------

      const formName =
        formData.get("name");

      const formCode =
        formData.get("code");

      const formSlug =
        formData.get("slug");

      const formTypeId =
        formData.get("typeId");

      const formEmail =
        formData.get("email");

      const formPhone =
        formData.get("phone");

      const formAddress =
        formData.get("address");

      const formCity =
        formData.get("city");

      const formCountry =
        formData.get("country");

      // ------------------------------------------------------
      // COMPANY VALUES
      // ------------------------------------------------------

      if (typeof formName === "string") {
        name = formName.trim();
      }

      if (typeof formCode === "string") {
        code = formCode
          .trim()
          .toUpperCase();
      }

      if (typeof formSlug === "string") {
        slug = formSlug
          .trim()
          .toLowerCase();
      }

      if (
        typeof formTypeId === "string" &&
        formTypeId.trim()
      ) {
        typeId = formTypeId.trim();
      }

      if (typeof formEmail === "string") {
        email =
          formEmail.trim() || null;
      }

      if (typeof formPhone === "string") {
        phone =
          formPhone.trim() || null;
      }

      if (typeof formAddress === "string") {
        address =
          formAddress.trim() || null;
      }

      if (typeof formCity === "string") {
        city =
          formCity.trim() || null;
      }

      if (typeof formCountry === "string") {
        country =
          formCountry.trim();
      }

      // ------------------------------------------------------
      // LOGO
      // ------------------------------------------------------

      const logoFile =
        formData.get("logoFile");

      if (
        logoFile instanceof File &&
        logoFile.size > 0
      ) {
        newLogoFile = logoFile;
        keepExistingLogo = false;
      } else {
        /*
         * No new file.
         *
         * Keep existing logo.
         */
        keepExistingLogo = true;

        requestedLogo =
          existingCompany.logo;
      }
    }

    // ========================================================
    // JSON REQUEST
    // ========================================================

    else if (
      contentType
        .toLowerCase()
        .includes("application/json")
    ) {
      let body: Record<
        string,
        unknown
      >;

      try {
        body =
          (await request.json()) as Record<
            string,
            unknown
          >;
      } catch {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid JSON request body.",
          },
          { status: 400 }
        );
      }

      // ------------------------------------------------------
      // COMPANY VALUES
      // ------------------------------------------------------

      if (
        typeof body.name === "string"
      ) {
        name =
          body.name.trim();
      }

      if (
        typeof body.code === "string"
      ) {
        code =
          body.code
            .trim()
            .toUpperCase();
      }

      if (
        typeof body.slug === "string"
      ) {
        slug =
          body.slug
            .trim()
            .toLowerCase();
      }

      if (
        typeof body.typeId === "string" &&
        body.typeId.trim()
      ) {
        typeId =
          body.typeId.trim();
      }

      if (
        typeof body.email === "string"
      ) {
        email =
          body.email.trim() || null;
      }

      if (
        typeof body.phone === "string"
      ) {
        phone =
          body.phone.trim() || null;
      }

      if (
        typeof body.address === "string"
      ) {
        address =
          body.address.trim() || null;
      }

      if (
        typeof body.city === "string"
      ) {
        city =
          body.city.trim() || null;
      }

      if (
        typeof body.country === "string"
      ) {
        country =
          body.country.trim();
      }

      // ------------------------------------------------------
      // LOGO
      // ------------------------------------------------------

      if (
        typeof body.logo === "string"
      ) {
        requestedLogo =
          body.logo.trim() || null;

        keepExistingLogo = false;
      }

      // ------------------------------------------------------
      // STATUS
      // ------------------------------------------------------

      if (
        typeof body.isActive !==
        "undefined"
      ) {
        isActive =
          body.isActive === true ||
          body.isActive === "true";
      }
    }

    // ========================================================
    // UNSUPPORTED REQUEST
    // ========================================================

    else {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unsupported request content type.",
        },
        { status: 415 }
      );
    }

    // ========================================================
    // VALIDATION
    // ========================================================

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company name is required.",
        },
        { status: 400 }
      );
    }

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company code is required.",
        },
        { status: 400 }
      );
    }

    if (!slug) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company slug is required.",
        },
        { status: 400 }
      );
    }

    if (!typeId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company type is required.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // COMPANY TYPE
    // ========================================================

    const companyType =
      await prisma.companyType.findUnique({
        where: {
          id: typeId,
        },

        select: {
          id: true,
        },
      });

    if (!companyType) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected company type was not found.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // DUPLICATE CODE
    // ========================================================

    const duplicateCode =
      await prisma.company.findFirst({
        where: {
          code,

          NOT: {
            id,
          },
        },

        select: {
          id: true,
        },
      });

    if (duplicateCode) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another company already uses this code.",
        },
        { status: 409 }
      );
    }

    // ========================================================
    // DUPLICATE SLUG
    // ========================================================

    const duplicateSlug =
      await prisma.company.findFirst({
        where: {
          slug,

          NOT: {
            id,
          },
        },

        select: {
          id: true,
        },
      });

    if (duplicateSlug) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another company already uses this slug.",
        },
        { status: 409 }
      );
    }

    // ========================================================
    // LOGO UPLOAD
    // ========================================================

    let finalLogo =
      existingCompany.logo;

    let uploadedLogoPath:
      string | null = null;

    if (newLogoFile) {
      // ------------------------------------------------------
      // VALIDATE FILE TYPE
      // ------------------------------------------------------

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/jpg",
      ];

      if (
        !allowedTypes.includes(
          newLogoFile.type
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid logo format. Please upload JPG, PNG, or WEBP.",
          },
          { status: 400 }
        );
      }

      // ------------------------------------------------------
      // MAX SIZE
      // ------------------------------------------------------

      const maxFileSize =
        5 * 1024 * 1024;

      if (
        newLogoFile.size >
        maxFileSize
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Logo image must be smaller than 5 MB.",
          },
          { status: 400 }
        );
      }

      // ------------------------------------------------------
      // SUPABASE
      // ------------------------------------------------------

    //   const supabase =
    //     await createClient();

    const supabase = createAdminClient();

      // ------------------------------------------------------
      // UNIQUE FILE NAME
      // ------------------------------------------------------

      const extension =
        getFileExtension(
          newLogoFile
        );

      const fileName =
        `${crypto.randomUUID()}.${extension}`;

      const storagePath =
        `${id}/${fileName}`;

      // ------------------------------------------------------
      // UPLOAD
      // ------------------------------------------------------

      const fileBuffer =
        await newLogoFile.arrayBuffer();

      const { error: uploadError } =
        await supabase.storage
          .from(COMPANY_LOGO_BUCKET)
          .upload(
            storagePath,
            fileBuffer,
            {
              contentType:
                newLogoFile.type,
              cacheControl:
                "3600",
              upsert: false,
            }
          );

      if (uploadError) {
        console.error(
          "COMPANY LOGO UPLOAD ERROR:",
          uploadError
        );

        return NextResponse.json(
          {
            success: false,
            message:
             uploadError.message ||
              "Failed to upload company logo.",
          },
          { status: 500 }
        );
      }

      uploadedLogoPath =
        storagePath;

      // ------------------------------------------------------
      // PUBLIC URL
      // ------------------------------------------------------

      const {
        data: publicUrlData,
      } =
        supabase.storage
          .from(
            COMPANY_LOGO_BUCKET
          )
          .getPublicUrl(
            storagePath
          );

      if (
        !publicUrlData?.publicUrl
      ) {
        // Upload succeeded but URL
        // could not be generated.
        await supabase.storage
          .from(
            COMPANY_LOGO_BUCKET
          )
          .remove([
            storagePath,
          ]);

        return NextResponse.json(
          {
            success: false,
            message:
              "Logo was uploaded but its public URL could not be generated.",
          },
          { status: 500 }
        );
      }

      finalLogo =
        publicUrlData.publicUrl;
    } else if (
      !keepExistingLogo
    ) {
      /*
       * JSON request explicitly
       * changed the logo value.
       */
      finalLogo =
        requestedLogo;
    }

    // ========================================================
    // UPDATE DATABASE
    // ========================================================

    let updatedCompany;

    try {
      updatedCompany =
        await prisma.company.update({
          where: {
            id,
          },

          data: {
            name,
            code,
            slug,
            logo: finalLogo,
            email,
            phone,
            address,
            city,
            country,
            typeId,
            isActive,
          },

          include:
            companyDetailsInclude,
        });
    } catch (error) {
      // ------------------------------------------------------
      // ROLLBACK UPLOADED IMAGE
      // ------------------------------------------------------

      if (uploadedLogoPath) {
        try {
        const supabase = createAdminClient();

          await supabase.storage
            .from(
              COMPANY_LOGO_BUCKET
            )
            .remove([
              uploadedLogoPath,
            ]);
        } catch (cleanupError) {
          console.error(
            "FAILED TO CLEAN UP UPLOADED LOGO:",
            cleanupError
          );
        }
      }

      throw error;
    }

    // ========================================================
    // DELETE OLD LOGO
    // ========================================================

    if (
      newLogoFile &&
      existingCompany.logo &&
      finalLogo !==
        existingCompany.logo
    ) {
const supabase = createAdminClient();

      await deleteOldLogo(
        supabase,
        existingCompany.logo
      );
    }

    // ========================================================
    // SUCCESS
    // ========================================================

    return NextResponse.json(
      {
        success: true,
        message:
          "Company updated successfully.",
        company: updatedCompany,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(
      "PATCH COMPANY ERROR:",
      error
    );

    const prismaError =
      error as {
        code?: string;
      };

    if (
      prismaError.code ===
      "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A company with the same code or slug already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update company.",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// DELETE COMPANY
// DELETE /api/companies/[id]
// ============================================================

export async function DELETE(
  _request: Request,
  context: RouteContext
) {
  try {
    // --------------------------------------------------------
    // AUTH
    // --------------------------------------------------------

    const auth =
      await requireSuperAdmin();

    if (auth.error) {
      return auth.error;
    }

    // --------------------------------------------------------
    // PARAMS
    // --------------------------------------------------------

    const { id } =
      await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company ID is required.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // COMPANY
    // --------------------------------------------------------

    const company =
      await prisma.company.findUnique({
        where: {
          id,
        },

        select: {
          id: true,
          name: true,
          logo: true,

          _count: {
            select: {
              users: true,
            },
          },
        },
      });

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company not found.",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------------
    // USERS CHECK
    // --------------------------------------------------------

    if (
      company._count.users > 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This company cannot be deleted because users are assigned to it. Deactivate the company instead.",
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // DELETE COMPANY
    // --------------------------------------------------------

    await prisma.company.delete({
      where: {
        id,
      },
    });

    // --------------------------------------------------------
    // DELETE LOGO
    // --------------------------------------------------------

    if (company.logo) {
      try {
        const supabase =
          await createClient();

        await deleteOldLogo(
          supabase,
          company.logo
        );
      } catch (logoError) {
        console.error(
          "DELETE COMPANY LOGO ERROR:",
          logoError
        );
      }
    }

    // --------------------------------------------------------
    // SUCCESS
    // --------------------------------------------------------

    return NextResponse.json(
      {
        success: true,
        message:
          "Company deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(
      "DELETE COMPANY ERROR:",
      error
    );

    const prismaError =
      error as {
        code?: string;
      };

    if (
      prismaError.code ===
      "P2003"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This company cannot be deleted because other records depend on it. Deactivate the company instead.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to delete company.",
      },
      { status: 500 }
    );
  }
}