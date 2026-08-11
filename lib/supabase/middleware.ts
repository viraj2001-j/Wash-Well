
import { createServerClient } from "@supabase/ssr";
import {
  NextResponse,
  type NextRequest,
} from "next/server";

export async function updateSession(
  request: NextRequest
) {
  let supabaseResponse =
    NextResponse.next({
      request,
    });

  const supabase =
    createServerClient(
      process.env
        .NEXT_PUBLIC_SUPABASE_URL!,
      process.env
        .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },

          setAll(cookiesToSet) {
            cookiesToSet.forEach(
              ({
                name,
                value,
              }) => {
                request.cookies.set(
                  name,
                  value
                );
              }
            );

            supabaseResponse =
              NextResponse.next({
                request,
              });

            cookiesToSet.forEach(
              ({
                name,
                value,
                options,
              }) => {
                supabaseResponse.cookies.set(
                  name,
                  value,
                  options
                );
              }
            );
          },
        },
      }
    );

  /*
   * IMPORTANT:
   *
   * Use getUser() rather than getSession()
   * when checking the authenticated user.
   */
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname =
    request.nextUrl.pathname;

  /*
   * Routes that require Supabase authentication.
   */
  const isProtectedRoute =
    pathname.startsWith(
      "/dashboard"
    ) ||
    pathname.startsWith("/admin");

  /*
   * If the user is NOT authenticated,
   * protect dashboard/admin routes.
   */
  if (
    isProtectedRoute &&
    !user
  ) {
    const loginUrl =
      request.nextUrl.clone();

    loginUrl.pathname = "/login";

    loginUrl.search = "";

    loginUrl.searchParams.set(
      "redirect",
      pathname
    );

    return NextResponse.redirect(
      loginUrl
    );
  }

  /*
   * IMPORTANT:
   *
   * Do NOT redirect /login → /dashboard
   * here.
   *
   * The application also has its own
   * Prisma UserSession.
   *
   * If Supabase is logged in but the
   * application session is invalid,
   * redirecting here would create:
   *
   * /login → /dashboard → /login
   *
   * forever.
   */
  return supabaseResponse;
}
