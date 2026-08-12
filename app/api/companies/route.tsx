// import { NextRequest, NextResponse } from "next/server";
// import { createClient } from "@/lib/supabase/server";
// import { createAdminClient } from "@/lib/supabase/admin";
// import prisma from "@/lib/db";

// const MAX_LOGO_SIZE = 5 * 1024 * 1024;

// const ALLOWED_IMAGE_TYPES = [
//   "image/jpeg",
//   "image/png",
//   "image/webp",
// ];



// // ============================================================
// // POST /api/companies
// // Create Company
// // ============================================================

// //SLUG
// function createSlug(value: string) {
//   return value
//     .toLowerCase()
//     .trim()
//     .replace(/[^a-z0-9\s-]/g, "")
//     .replace(/\s+/g, "-")
//     .replace(/-+/g, "-");
// }

// export async function POST(request: NextRequest) {
//   try {
//     // --------------------------------------------------------
//     // 1. Authenticate
//     // --------------------------------------------------------

//     const supabase = await createClient();

//     const {
//       data: { user: authUser },
//       error: authError,
//     } = await supabase.auth.getUser();

//     if (authError || !authUser) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Unauthorized",
//         },
//         { status: 401 }
//       );
//     }

//     // --------------------------------------------------------
//     // 2. Find application user
//     // --------------------------------------------------------

//     const currentUser = await prisma.user.findUnique({
//       where: {
//         supabaseId: authUser.id,
//       },
//       select: {
//         id: true,
//         role: true,
//         isActive: true,
//       },
//     });

//     if (!currentUser || !currentUser.isActive) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "User account not found or inactive",
//         },
//         { status: 403 }
//       );
//     }

//     // --------------------------------------------------------
//     // 3. Permission
//     // --------------------------------------------------------

//     if (currentUser.role !== "SUPERADMIN") {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Only a Super Admin can create companies",
//         },
//         { status: 403 }
//       );
//     }

//     // --------------------------------------------------------
//     // 4. Read form data
//     // --------------------------------------------------------

//     const formData = await request.formData();

//     const name = String(formData.get("name") ?? "").trim();

//     const code = String(formData.get("code") ?? "")
//       .trim()
//       .toUpperCase();

//       const baseSlug = createSlug(name);

//     const typeId = String(formData.get("typeId") ?? "").trim();

//     const email =
//       String(formData.get("email") ?? "").trim() || null;

//     const phone =
//       String(formData.get("phone") ?? "").trim() || null;

//     const address =
//       String(formData.get("address") ?? "").trim() || null;

//     const city =
//       String(formData.get("city") ?? "").trim() || null;

//     const country =
//       String(formData.get("country") ?? "").trim() ||
//       "Sri Lanka";

//     // --------------------------------------------------------
//     // 5. Validate required fields
//     // --------------------------------------------------------

//     if (!name) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company name is required",
//         },
//         { status: 400 }
//       );
//     }

//     if (!code) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company code is required",
//         },
//         { status: 400 }
//       );
//     }

//     if (!typeId) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company type is required",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // 6. Validate company code
//     // --------------------------------------------------------

//     if (!/^[A-Z0-9_-]+$/.test(code)) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Company code can only contain letters, numbers, hyphens and underscores",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // 7. Check company type
//     // --------------------------------------------------------

//     const companyType = await prisma.companyType.findFirst({
//       where: {
//         id: typeId,
//         isActive: true,
//       },
//       select: {
//         id: true,
//       },
//     });

//     if (!companyType) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid or inactive company type",
//         },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------------
//     // 8. Check duplicate company code
//     // --------------------------------------------------------

//     const existingCompany = await prisma.company.findUnique({
//       where: {
//         code,
//       },
//       select: {
//         id: true,
//       },
//     });

//     if (existingCompany) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company code already exists",
//         },
//         { status: 409 }
//       );
//     }

//     // --------------------------------------------------------
//     // 9. Validate logo
//     // --------------------------------------------------------

//     const logo = formData.get("logo");

//     let logoFile: File | null = null;

//     if (logo instanceof File && logo.size > 0) {
//       logoFile = logo;

//       if (!ALLOWED_IMAGE_TYPES.includes(logoFile.type)) {
//         return NextResponse.json(
//           {
//             success: false,
//             message: "Logo must be JPG, PNG or WebP",
//           },
//           { status: 400 }
//         );
//       }

//       if (logoFile.size > MAX_LOGO_SIZE) {
//         return NextResponse.json(
//           {
//             success: false,
//             message: "Logo cannot be larger than 5MB",
//           },
//           { status: 400 }
//         );
//       }
//     }

//     // --------------------------------------------------------
//     // 10. Create company
//     // --------------------------------------------------------

//     let slug = baseSlug;

// let slugExists = await prisma.company.findUnique({
//   where: {
//     slug,
//   },
//   select: {
//     id: true,
//   },
// });

// let counter = 2;

// while (slugExists) {
//   slug = `${baseSlug}-${counter}`;

//   slugExists = await prisma.company.findUnique({
//     where: {
//       slug,
//     },
//     select: {
//       id: true,
//     },
//   });

//   counter++;
// }

//     const company = await prisma.company.create({
//       data: {
//         name,
//         code,
//         slug,
//         typeId,
//         email,
//         phone,
//         address,
//         city,
//         country,
//       },
//     });

//     // --------------------------------------------------------
//     // 11. Upload logo
//     // --------------------------------------------------------

//     let logoUrl: string | null = null;

//     if (logoFile) {
//       const supabaseAdmin = createAdminClient();

//       const extension =
//         logoFile.name.split(".").pop()?.toLowerCase() || "webp";

//       const filePath = `${company.id}/logo.${extension}`;

//       const fileBuffer = await logoFile.arrayBuffer();

//       const { error: uploadError } =
//         await supabaseAdmin.storage
//           .from("company-logos")
//           .upload(filePath, fileBuffer, {
//             contentType: logoFile.type,
//             upsert: true,
//           });

//       if (uploadError) {
//         // Roll back company if logo upload fails
//         await prisma.company.delete({
//           where: {
//             id: company.id,
//           },
//         });

//         return NextResponse.json(
//           {
//             success: false,
//             message: `Logo upload failed: ${uploadError.message}`,
//           },
//           { status: 500 }
//         );
//       }

//       const {
//         data: { publicUrl },
//       } = supabaseAdmin.storage
//         .from("company-logos")
//         .getPublicUrl(filePath);

//       logoUrl = publicUrl;

//       await prisma.company.update({
//         where: {
//           id: company.id,
//         },
//         data: {
//           logo: logoUrl,
//         },
//       });
//     }

//     // --------------------------------------------------------
//     // 12. Add creator to company
//     // --------------------------------------------------------
//     //
//     // IMPORTANT:
//     // This uses SUPERADMIN because your current
//     // CompanyUser role setup appears to support it.
//     //
//     // If CompanyUser.role uses ADMIN instead, change this
//     // to role: "ADMIN".
//     // --------------------------------------------------------

//     try {
//       await prisma.companyUser.create({
//         data: {
//           userId: currentUser.id,
//           companyId: company.id,
//           role: "SUPERADMIN",
//         },
//       });
//     } catch (companyUserError) {
//       console.error(
//         "CREATE COMPANY USER ERROR:",
//         companyUserError
//       );

//       // Remove uploaded logo if company-user creation fails
//       if (logoFile) {
//         try {
//           const supabaseAdmin = createAdminClient();

//           const { data: files } =
//             await supabaseAdmin.storage
//               .from("company-logos")
//               .list(company.id);

//           if (files && files.length > 0) {
//             await supabaseAdmin.storage
//               .from("company-logos")
//               .remove(
//                 files.map(
//                   (file) =>
//                     `${company.id}/${file.name}`
//                 )
//               );
//           }
//         } catch (storageError) {
//           console.error(
//             "ROLLBACK LOGO ERROR:",
//             storageError
//           );
//         }
//       }

//       // Remove company
//       await prisma.company.delete({
//         where: {
//           id: company.id,
//         },
//       });

//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             "Company was created but could not be assigned to the creator",
//         },
//         { status: 500 }
//       );
//     }

//     // --------------------------------------------------------
//     // 13. Get final company
//     // --------------------------------------------------------

//     const createdCompany =
//       await prisma.company.findUnique({
//         where: {
//           id: company.id,
//         },
//         include: {
//           type: {
//             select: {
//               id: true,
//               name: true,
//               code: true,
//               description: true,
//             },
//           },

//           _count: {
//             select: {
//               users: true,
//             },
//           },
//         },
//       });

//     // --------------------------------------------------------
//     // 14. Return
//     // --------------------------------------------------------

//     return NextResponse.json(
//       {
//         success: true,
//         message: "Company created successfully",
//         company: createdCompany,
//       },
//       { status: 201 }
//     );
//   } catch (error: any) {
//     console.error("CREATE COMPANY ERROR:", error);

//     // Prisma unique constraint
//     if (error?.code === "P2002") {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Company code already exists",
//         },
//         { status: 409 }
//       );
//     }

//     return NextResponse.json(
//       {
//         success: false,
//         message:
//           "Something went wrong while creating the company",
//       },
//       { status: 500 }
//     );
//   }
// }

// // ============================================================
// // GET /api/companies
// // List Companies + Statistics
// // ============================================================

// export async function GET(request: NextRequest) {
//   try {
//     // --------------------------------------------------------
//     // 1. Authenticate
//     // --------------------------------------------------------

//     const supabase = await createClient();

//     const {
//       data: { user: authUser },
//       error: authError,
//     } = await supabase.auth.getUser();

//     if (authError || !authUser) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Unauthorized",
//         },
//         { status: 401 }
//       );
//     }

//     // --------------------------------------------------------
//     // 2. Find application user
//     // --------------------------------------------------------

//     const currentUser = await prisma.user.findUnique({
//       where: {
//         supabaseId: authUser.id,
//       },
//       select: {
//         id: true,
//         role: true,
//         isActive: true,
//       },
//     });

//     if (!currentUser || !currentUser.isActive) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "User account not found or inactive",
//         },
//         { status: 403 }
//       );
//     }

//     // --------------------------------------------------------
//     // 3. Permission
//     // --------------------------------------------------------

//     if (currentUser.role !== "SUPERADMIN") {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Only a Super Admin can view companies",
//         },
//         { status: 403 }
//       );
//     }

//     // --------------------------------------------------------
//     // 4. Query parameters
//     // --------------------------------------------------------

//     const searchParams = request.nextUrl.searchParams;

//     const search =
//       searchParams.get("search")?.trim() || "";

//     const typeId =
//       searchParams.get("typeId")?.trim() || "";

//     const status =
//       searchParams.get("status")?.trim() || "all";

//     // --------------------------------------------------------
//     // 5. Build filters
//     // --------------------------------------------------------

//     const where: {
//       OR?: Array<{
//         name?: {
//           contains: string;
//           mode: "insensitive";
//         };
//         code?: {
//           contains: string;
//           mode: "insensitive";
//         };
//       }>;
//       typeId?: string;
//       isActive?: boolean;
//     } = {};

//     if (search) {
//       where.OR = [
//         {
//           name: {
//             contains: search,
//             mode: "insensitive",
//           },
//         },
//         {
//           code: {
//             contains: search,
//             mode: "insensitive",
//           },
//         },
//       ];
//     }

//     if (typeId) {
//       where.typeId = typeId;
//     }

//     if (status === "active") {
//       where.isActive = true;
//     }

//     if (status === "inactive") {
//       where.isActive = false;
//     }

//     // --------------------------------------------------------
//     // 6. Get companies
//     // --------------------------------------------------------

//     const companies = await prisma.company.findMany({
//       where,

//       orderBy: {
//         createdAt: "desc",
//       },

//       select: {
//         id: true,
//         name: true,
//         code: true,
//         logo: true,
//         email: true,
//         phone: true,
//         city: true,
//         country: true,
//         isActive: true,
//         createdAt: true,

//         type: {
//           select: {
//             id: true,
//             name: true,
//             code: true,
//           },
//         },

//         _count: {
//           select: {
//             users: true,
//           },
//         },
//       },
//     });

//     // --------------------------------------------------------
//     // 7. Statistics
//     // --------------------------------------------------------

//     const [total, active, inactive] =
//       await Promise.all([
//         prisma.company.count(),

//         prisma.company.count({
//           where: {
//             isActive: true,
//           },
//         }),

//         prisma.company.count({
//           where: {
//             isActive: false,
//           },
//         }),
//       ]);

//     // --------------------------------------------------------
//     // 8. Return
//     // --------------------------------------------------------

//     return NextResponse.json({
//       success: true,
//       companies,
//       stats: {
//         total,
//         active,
//         inactive,
//       },
//     });
//   } catch (error) {
//     console.error("GET COMPANIES ERROR:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to load companies",
//       },
//       { status: 500 }
//     );
//   }
// }





import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import prisma from "@/lib/db";

const MAX_LOGO_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// ============================================================
// Helpers
// ============================================================

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ============================================================
// POST /api/companies
// Create Company
// ============================================================

export async function POST(request: NextRequest) {
  try {
    // --------------------------------------------------------
    // 1. Authenticate
    // --------------------------------------------------------

    const supabase = await createClient();

    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // --------------------------------------------------------
    // 2. Find application user
    // --------------------------------------------------------

    const currentUser = await prisma.user.findUnique({
      where: {
        supabaseId: authUser.id,
      },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User account not found or inactive",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 3. Permission
    // --------------------------------------------------------

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Only a Super Admin can create companies",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 4. Read form data
    // --------------------------------------------------------

    const formData = await request.formData();

    const name = String(formData.get("name") ?? "").trim();

    const code = String(formData.get("code") ?? "")
      .trim()
      .toUpperCase();

    const typeId = String(formData.get("typeId") ?? "").trim();

    const email =
      String(formData.get("email") ?? "").trim() || null;

    const phone =
      String(formData.get("phone") ?? "").trim() || null;

    const address =
      String(formData.get("address") ?? "").trim() || null;

    const city =
      String(formData.get("city") ?? "").trim() || null;

    const country =
      String(formData.get("country") ?? "").trim() ||
      "Sri Lanka";

    // --------------------------------------------------------
    // 5. Validate required fields
    // --------------------------------------------------------

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Company name is required",
        },
        { status: 400 }
      );
    }

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message: "Company code is required",
        },
        { status: 400 }
      );
    }

    if (!typeId) {
      return NextResponse.json(
        {
          success: false,
          message: "Company type is required",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 6. Create slug
    // --------------------------------------------------------

    const baseSlug = createSlug(name);

    if (!baseSlug) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company name cannot generate a valid slug",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 7. Validate company code
    // --------------------------------------------------------

    if (!/^[A-Z0-9_-]+$/.test(code)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company code can only contain letters, numbers, hyphens and underscores",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 8. Check company type
    // --------------------------------------------------------

    const companyType =
      await prisma.companyType.findFirst({
        where: {
          id: typeId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

    if (!companyType) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or inactive company type",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 9. Check duplicate company code
    // --------------------------------------------------------

    const existingCompany =
      await prisma.company.findUnique({
        where: {
          code,
        },
        select: {
          id: true,
        },
      });

    if (existingCompany) {
      return NextResponse.json(
        {
          success: false,
          message: "Company code already exists",
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // 10. Generate unique slug
    // --------------------------------------------------------

    let slug = baseSlug;

    let slugExists = await prisma.company.findUnique({
      where: {
        slug,
      },
      select: {
        id: true,
      },
    });

    let counter = 2;

    while (slugExists) {
      slug = `${baseSlug}-${counter}`;

      slugExists = await prisma.company.findUnique({
        where: {
          slug,
        },
        select: {
          id: true,
        },
      });

      counter++;
    }

    // --------------------------------------------------------
    // 11. Validate logo
    // --------------------------------------------------------

    const logo = formData.get("logo");

    let logoFile: File | null = null;

    if (logo instanceof File && logo.size > 0) {
      logoFile = logo;

      if (!ALLOWED_IMAGE_TYPES.includes(logoFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Logo must be JPG, PNG or WebP",
          },
          { status: 400 }
        );
      }

      if (logoFile.size > MAX_LOGO_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Logo cannot be larger than 5MB",
          },
          { status: 400 }
        );
      }
    }

    // --------------------------------------------------------
    // 12. Create company
    // --------------------------------------------------------

    const company = await prisma.company.create({
      data: {
        name,
        code,
        slug,
        typeId,
        email,
        phone,
        address,
        city,
        country,
      },
    });

    // --------------------------------------------------------
    // 13. Upload logo
    // --------------------------------------------------------

    let logoUrl: string | null = null;

    if (logoFile) {
      const supabaseAdmin = createAdminClient();

      const extension =
        logoFile.name.split(".").pop()?.toLowerCase() ||
        "webp";

      const filePath =
        `${company.id}/logo.${extension}`;

      const fileBuffer =
        await logoFile.arrayBuffer();

      const { error: uploadError } =
        await supabaseAdmin.storage
          .from("company-logos")
          .upload(filePath, fileBuffer, {
            contentType: logoFile.type,
            upsert: true,
          });

      if (uploadError) {
        // -----------------------------------------------
        // Rollback company
        // -----------------------------------------------

        await prisma.company.delete({
          where: {
            id: company.id,
          },
        });

        return NextResponse.json(
          {
            success: false,
            message:
              `Logo upload failed: ${uploadError.message}`,
          },
          { status: 500 }
        );
      }

      const {
        data: { publicUrl },
      } =
        supabaseAdmin.storage
          .from("company-logos")
          .getPublicUrl(filePath);

      logoUrl = publicUrl;

      // -----------------------------------------------
      // Save logo URL
      // -----------------------------------------------

      await prisma.company.update({
        where: {
          id: company.id,
        },
        data: {
          logo: logoUrl,
        },
      });
    }

    // --------------------------------------------------------
    // 14. Add creator to company
    // --------------------------------------------------------

    try {
      await prisma.companyUser.create({
        data: {
          userId: currentUser.id,
          companyId: company.id,
          role: "SUPERADMIN",
        },
      });
    } catch (companyUserError) {
      console.error(
        "CREATE COMPANY USER ERROR:",
        companyUserError
      );

      // -----------------------------------------------
      // Remove uploaded logo
      // -----------------------------------------------

      if (logoFile) {
        try {
          const supabaseAdmin =
            createAdminClient();

          const { data: files } =
            await supabaseAdmin.storage
              .from("company-logos")
              .list(company.id);

          if (files && files.length > 0) {
            await supabaseAdmin.storage
              .from("company-logos")
              .remove(
                files.map(
                  (file) =>
                    `${company.id}/${file.name}`
                )
              );
          }
        } catch (storageError) {
          console.error(
            "ROLLBACK LOGO ERROR:",
            storageError
          );
        }
      }

      // -----------------------------------------------
      // Remove company
      // -----------------------------------------------

      await prisma.company.delete({
        where: {
          id: company.id,
        },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "Company was created but could not be assigned to the creator",
        },
        { status: 500 }
      );
    }

    // --------------------------------------------------------
    // 15. Get final company
    // --------------------------------------------------------

    const createdCompany =
      await prisma.company.findUnique({
        where: {
          id: company.id,
        },

        include: {
          type: {
            select: {
              id: true,
              name: true,
              code: true,
              description: true,
            },
          },

          _count: {
            select: {
              users: true,
            },
          },
        },
      });

    // --------------------------------------------------------
    // 16. Return
    // --------------------------------------------------------

    return NextResponse.json(
      {
        success: true,
        message: "Company created successfully",
        company: createdCompany,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error(
      "CREATE COMPANY ERROR:",
      error
    );

    // --------------------------------------------------------
    // Prisma unique constraint
    // --------------------------------------------------------

    if (error?.code === "P2002") {
      const target = error?.meta?.target;

      if (
        Array.isArray(target) &&
        target.includes("slug")
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A company with this name already exists",
          },
          { status: 409 }
        );
      }

      if (
        Array.isArray(target) &&
        target.includes("code")
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Company code already exists",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message:
            "A company with these details already exists",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong while creating the company",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// GET /api/companies
// List Companies + Statistics
// ============================================================

export async function GET(
  request: NextRequest
) {
  try {
    // --------------------------------------------------------
    // 1. Authenticate
    // --------------------------------------------------------

    const supabase = await createClient();

    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // --------------------------------------------------------
    // 2. Find application user
    // --------------------------------------------------------

    const currentUser =
      await prisma.user.findUnique({
        where: {
          supabaseId: authUser.id,
        },

        select: {
          id: true,
          role: true,
          isActive: true,
        },
      });

    if (
      !currentUser ||
      !currentUser.isActive
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "User account not found or inactive",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 3. Permission
    // --------------------------------------------------------

    if (
      currentUser.role !== "SUPERADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only a Super Admin can view companies",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 4. Query parameters
    // --------------------------------------------------------

    const searchParams =
      request.nextUrl.searchParams;

    const search =
      searchParams
        .get("search")
        ?.trim() || "";

    const typeId =
      searchParams
        .get("typeId")
        ?.trim() || "";

    const status =
      searchParams
        .get("status")
        ?.trim() || "all";

    // --------------------------------------------------------
    // 5. Build filters
    // --------------------------------------------------------

    const where: {
      OR?: Array<{
        name?: {
          contains: string;
          mode: "insensitive";
        };

        code?: {
          contains: string;
          mode: "insensitive";
        };
      }>;

      typeId?: string;
      isActive?: boolean;
    } = {};

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },

        {
          code: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    if (typeId) {
      where.typeId = typeId;
    }

    if (status === "active") {
      where.isActive = true;
    }

    if (status === "inactive") {
      where.isActive = false;
    }

    // --------------------------------------------------------
    // 6. Get companies
    // --------------------------------------------------------

    const companies =
      await prisma.company.findMany({
        where,

        orderBy: {
          createdAt: "desc",
        },

        select: {
          id: true,
          name: true,
          code: true,
          slug: true,
          logo: true,
          email: true,
          phone: true,
          city: true,
          country: true,
          isActive: true,
          createdAt: true,

          type: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },

          _count: {
            select: {
              users: true,
            },
          },
        },
      });

    // --------------------------------------------------------
    // 7. Statistics
    // --------------------------------------------------------

    const [
      total,
      active,
      inactive,
    ] = await Promise.all([
      prisma.company.count(),

      prisma.company.count({
        where: {
          isActive: true,
        },
      }),

      prisma.company.count({
        where: {
          isActive: false,
        },
      }),
    ]);

    // --------------------------------------------------------
    // 8. Return
    // --------------------------------------------------------

    return NextResponse.json({
      success: true,

      companies,

      stats: {
        total,
        active,
        inactive,
      },
    });
  } catch (error) {
    console.error(
      "GET COMPANIES ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to load companies",
      },
      { status: 500 }
    );
  }
}