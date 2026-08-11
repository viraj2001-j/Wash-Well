
// import dotenv from "dotenv";
// import path from "path";

// dotenv.config({
//   path: path.resolve(process.cwd(), ".env"),
// });

// import { createClient } from "@supabase/supabase-js";

// const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// const email = process.env.BOOTSTRAP_SUPERADMIN_EMAIL;
// const password = process.env.BOOTSTRAP_SUPERADMIN_PASSWORD;
// const name = process.env.BOOTSTRAP_SUPERADMIN_NAME;

// async function main() {
//   // Import Prisma AFTER .env has been loaded
//   const { default: prisma } = await import("../lib/db");

//   try {
//     console.log("Starting SUPERADMIN bootstrap...");

//     // --------------------------------------------------
//     // 1. Validate environment variables
//     // --------------------------------------------------

//     if (!supabaseUrl) {
//       throw new Error(
//         "Missing NEXT_PUBLIC_SUPABASE_URL"
//       );
//     }

//     if (!serviceRoleKey) {
//       throw new Error(
//         "Missing SUPABASE_SERVICE_ROLE_KEY"
//       );
//     }

//     if (!email) {
//       throw new Error(
//         "Missing BOOTSTRAP_SUPERADMIN_EMAIL"
//       );
//     }

//     if (!password) {
//       throw new Error(
//         "Missing BOOTSTRAP_SUPERADMIN_PASSWORD"
//       );
//     }

//     if (!name) {
//       throw new Error(
//         "Missing BOOTSTRAP_SUPERADMIN_NAME"
//       );
//     }

//     if (password.length < 8) {
//       throw new Error(
//         "Bootstrap password must be at least 8 characters."
//       );
//     }

//     const normalizedEmail = email
//       .trim()
//       .toLowerCase();

//     // --------------------------------------------------
//     // 2. Check whether SUPERADMIN already exists
//     // --------------------------------------------------

//     const existingSuperAdmin =
//       await prisma.user.findFirst({
//         where: {
//           role: "SUPERADMIN",
//         },
//       });

//     if (existingSuperAdmin) {
//       throw new Error(
//         "A SUPERADMIN already exists. Bootstrap stopped."
//       );
//     }

//     // --------------------------------------------------
//     // 3. Check whether email already exists in Prisma
//     // --------------------------------------------------

//     const existingUser =
//       await prisma.user.findUnique({
//         where: {
//           email: normalizedEmail,
//         },
//       });

//     if (existingUser) {
//       throw new Error(
//         `A Prisma user already exists with email: ${normalizedEmail}`
//       );
//     }

//     // --------------------------------------------------
//     // 4. Create Supabase Admin client
//     // --------------------------------------------------

//     const supabaseAdmin = createClient(
//       supabaseUrl,
//       serviceRoleKey,
//       {
//         auth: {
//           autoRefreshToken: false,
//           persistSession: false,
//         },
//       }
//     );

//     // --------------------------------------------------
//     // 5. Create Supabase Auth user
//     // --------------------------------------------------

//     console.log(
//       "Creating Supabase Auth user..."
//     );

//     const {
//       data: authData,
//       error: authError,
//     } =
//       await supabaseAdmin.auth.admin.createUser({
//         email: normalizedEmail,
//         password,
//         email_confirm: true,
//         user_metadata: {
//           name,
//         },
//       });

//     if (authError || !authData.user) {
//       throw new Error(
//         `Supabase Auth creation failed: ${
//           authError?.message ?? "Unknown error"
//         }`
//       );
//     }

//     const supabaseUserId = authData.user.id;

//     // --------------------------------------------------
//     // 6. Create Prisma User
//     // --------------------------------------------------

//     console.log(
//       "Creating Prisma SUPERADMIN..."
//     );

//     try {
//       const user = await prisma.user.create({
//         data: {
//           supabaseId: supabaseUserId,
//           email: normalizedEmail,
//           name,
//           role: "SUPERADMIN",
//           isActive: true,
//         },
//       });

//       console.log("");
//       console.log(
//         "========================================"
//       );
//       console.log(
//         "SUPERADMIN CREATED SUCCESSFULLY"
//       );
//       console.log(
//         "========================================"
//       );
//       console.log(`Email: ${user.email}`);
//       console.log(`Role: ${user.role}`);
//       console.log(`Active: ${user.isActive}`);
//       console.log("");
//       console.log(
//         "You can now log in through your application."
//       );
//       console.log(
//         "Remove the bootstrap environment variables before production."
//       );
//       console.log("");
//     } catch (databaseError) {
//       console.error(
//         "Prisma user creation failed."
//       );

//       console.error(databaseError);

//       // ------------------------------------------------
//       // 7. Roll back Supabase Auth user
//       // ------------------------------------------------

//       console.log(
//         "Rolling back Supabase Auth user..."
//       );

//       const {
//         error: deleteError,
//       } =
//         await supabaseAdmin.auth.admin.deleteUser(
//           supabaseUserId
//         );

//       if (deleteError) {
//         console.error(
//           "WARNING: Could not remove Auth user:",
//           deleteError.message
//         );
//       }

//       throw new Error(
//         "SUPERADMIN bootstrap failed."
//       );
//     }
//   } finally {
//     // Prisma was imported inside main(),
//     // so disconnect it here by importing it again.
//     const { default: prisma } = await import("../lib/db");

//     await prisma.$disconnect();
//   }
// }

// main().catch((error) => {
//   console.error("");
//   console.error(
//     "BOOTSTRAP FAILED"
//   );
//   console.error(error);
//   process.exitCode = 1;
// });
