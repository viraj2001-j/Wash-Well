
import { createServerClient } from "@supabase/ssr";
import {
  NextResponse,
  type NextRequest,
} from "next/server";

export async function updateSession(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  let supabaseResponse = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;

  /*
   * Routes that require Supabase authentication.
   */
  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    (pathname.startsWith("/c/") && !pathname.endsWith("/login"));

  /*
   * If not a protected route, skip network calls to prevent unneeded delays.
   */
  if (!isProtectedRoute) {
    return supabaseResponse;
  }

  let user = null;
  try {
    const { data, error: authErr } = await supabase.auth.getUser();
    if (!authErr && data?.user) {
      user = data.user;
    } else if (authErr) {
      const allCookies = request.cookies.getAll();
      allCookies.forEach((c) => {
        if (c.name.startsWith("sb-") || c.name.includes("auth-token")) {
          supabaseResponse.cookies.delete(c.name);
        }
      });
    }
  } catch {
    // Ignore invalid or missing refresh token in cookies
  }

  /*
   * If the user is NOT authenticated,
   * protect dashboard/admin/tenant routes.
   */
  if (isProtectedRoute && !user) {
    const loginUrl = request.nextUrl.clone();

    if (pathname.startsWith("/c/")) {
      const parts = pathname.split("/").filter(Boolean);
      const companySlug = parts[1];
      if (companySlug) {
        loginUrl.pathname = `/c/${companySlug}/login`;
      } else {
        loginUrl.pathname = "/login";
      }
    } else {
      loginUrl.pathname = "/login";
    }

    loginUrl.search = "";
    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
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
