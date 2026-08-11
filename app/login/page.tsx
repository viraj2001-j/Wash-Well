// "use client";

// import {
//   FormEvent,
//   Suspense,
//   useState,
// } from "react";
// import {
//   useRouter,
//   useSearchParams,
// } from "next/navigation";

// import { createClient } from "@/lib/supabase/client";
// import { createLoginSession } from "@/app/actions/login-actions";

// /* ============================================================
//    LOGIN FORM
// ============================================================ */

// function LoginForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const [showPassword, setShowPassword] =
//     useState(false);

//   const [loading, setLoading] = useState(false);

//   const [oauthLoading, setOauthLoading] =
//     useState<"google" | "apple" | null>(null);

//   const [error, setError] = useState("");

//   const sessionExpired =
//     searchParams.get("reason") ===
//     "session_expired";

//   /* ==========================================================
//      EMAIL / PASSWORD LOGIN
//   ========================================================== */

//   async function handleLogin(
//     event: FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     if (loading || oauthLoading) {
//       return;
//     }

//     setError("");
//     setLoading(true);

//     try {
//       const supabase = createClient();

//       const { error: loginError } =
//         await supabase.auth.signInWithPassword({
//           email: email.trim().toLowerCase(),
//           password,
//         });

//       if (loginError) {
//         console.error(
//           "Supabase login error:",
//           loginError
//         );

//         setError(
//           "Invalid email or password."
//         );

//         return;
//       }

//       try {
//         await createLoginSession();
//       } catch (sessionError) {
//         console.error(
//           "Application session error:",
//           sessionError
//         );

//         setError(
//           "Your account could not be initialized."
//         );

//         return;
//       }

//       router.replace("/dashboard");
//       router.refresh();
//     } catch (loginError) {
//       console.error(
//         "Login error:",
//         loginError
//       );

//       setError(
//         "Something went wrong. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      GOOGLE LOGIN
//   ========================================================== */

//   async function handleGoogleLogin() {
//     if (loading || oauthLoading) {
//       return;
//     }

//     setError("");
//     setOauthLoading("google");

//     try {
//       const supabase = createClient();

//       const redirectTo =
//         `${window.location.origin}/auth/callback`;

//       const { error: oauthError } =
//         await supabase.auth.signInWithOAuth({
//           provider: "google",
//           options: {
//             redirectTo,
//           },
//         });

//       if (oauthError) {
//         console.error(
//           "Google OAuth error:",
//           oauthError
//         );

//         setError(
//           "Unable to continue with Google."
//         );
//       }
//     } catch (oauthError) {
//       console.error(
//         "Google login error:",
//         oauthError
//       );

//       setError(
//         "Something went wrong with Google login."
//       );
//     } finally {
//       setOauthLoading(null);
//     }
//   }

//   /* ==========================================================
//      APPLE LOGIN
//   ========================================================== */

//   async function handleAppleLogin() {
//     if (loading || oauthLoading) {
//       return;
//     }

//     setError("");
//     setOauthLoading("apple");

//     try {
//       const supabase = createClient();

//       const redirectTo =
//         `${window.location.origin}/auth/callback`;

//       const { error: oauthError } =
//         await supabase.auth.signInWithOAuth({
//           provider: "apple",
//           options: {
//             redirectTo,
//           },
//         });

//       if (oauthError) {
//         console.error(
//           "Apple OAuth error:",
//           oauthError
//         );

//         setError(
//           "Unable to continue with Apple."
//         );
//       }
//     } catch (oauthError) {
//       console.error(
//         "Apple login error:",
//         oauthError
//       );

//       setError(
//         "Something went wrong with Apple login."
//       );
//     } finally {
//       setOauthLoading(null);
//     }
//   }

//   /* ==========================================================
//      SIGN UP
//   ========================================================== */

//   function handleSignUp() {
//     if (loading || oauthLoading) {
//       return;
//     }

//     router.push("/signup");
//   }

//   return (
//     <form
//       onSubmit={handleLogin}
//       className="w-full"
//     >
//       {/* =====================================================
//           SESSION EXPIRED
//       ====================================================== */}

//       {sessionExpired && (
//         <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
//           Your session has expired. Please sign in
//           again.
//         </div>
//       )}

//       {/* =====================================================
//           GOOGLE
//       ====================================================== */}

//       {/* <button
//         type="button"
//         onClick={handleGoogleLogin}
//         disabled={
//           loading ||
//           oauthLoading !== null
//         }
//         className="
//           flex h-[40px] w-full
//           items-center justify-center
//           gap-2.5
//           rounded-full
//           border border-[#e5e5e5]
//           bg-white
//           text-[11px]
//           font-semibold
//           text-[#242424]
//           shadow-[0_1px_3px_rgba(0,0,0,0.03)]
//           transition
//           hover:bg-[#fafafa]
//           disabled:cursor-not-allowed
//           disabled:opacity-60
//         "
//       >
//         {oauthLoading === "google" ? (
//           <span>Connecting...</span>
//         ) : (
//           <>
//             <span className="text-[15px] font-bold">
//               <span className="text-[#4285F4]">
//                 G
//               </span>
//             </span>

//             Continue with Google
//           </>
//         )}
//       </button> */}

//       {/* =====================================================
//           APPLE
//       ====================================================== */}

//       {/* <button
//         type="button"
//         onClick={handleAppleLogin}
//         disabled={
//           loading ||
//           oauthLoading !== null
//         }
//         className="
//           mt-2.5
//           flex h-[40px] w-full
//           items-center
//           justify-center
//           gap-2.5
//           rounded-full
//           border border-[#e5e5e5]
//           bg-white
//           text-[11px]
//           font-semibold
//           text-[#242424]
//           shadow-[0_1px_3px_rgba(0,0,0,0.03)]
//           transition
//           hover:bg-[#fafafa]
//           disabled:cursor-not-allowed
//           disabled:opacity-60
//         "
//       >
//         {oauthLoading === "apple" ? (
//           <span>Connecting...</span>
//         ) : (
//           <>
//             <svg
//               width="15"
//               height="15"
//               viewBox="0 0 24 24"
//               fill="currentColor"
//               aria-hidden="true"
//             >
//               <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.39 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.52 4.09zM12.03 7.25C11.88 5.02 13.69 3.18 15.84 3c.3 2.58-2.34 4.5-3.81 4.25z" />
//             </svg>

//             Continue with Apple
//           </>
//         )}
//       </button> */}

//       {/* =====================================================
//           DIVIDER
//       ====================================================== */}

//       {/* <div className="my-3 flex items-center gap-3">
//         <div className="h-px flex-1 bg-[#e5e5e5]" />

//         <span className="text-[10px] text-[#b5b5b5]">
//           Or
//         </span>

//         <div className="h-px flex-1 bg-[#e5e5e5]" />
//       </div> */}

//       {/* =====================================================
//           EMAIL
//       ====================================================== */}

//       <div>
//         <label
//           htmlFor="email"
//           className="mb-1.5 block text-[10px] font-medium text-[#292929]"
//         >
//           Email
//         </label>

//         <input
//           id="email"
//           type="email"
//           value={email}
//           onChange={(event) =>
//             setEmail(event.target.value)
//           }
//           autoComplete="username"
//           required
//           disabled={
//             loading ||
//             oauthLoading !== null
//           }
//           placeholder="Your Email"
//           className="
//             h-[40px]
//             w-full
//             rounded-full
//             border border-[#e5e5e5]
//             bg-white
//             px-4
//             text-[11px]
//             text-[#222]
//             outline-none
//             transition
//             placeholder:text-[#d0d0d0]
//             focus:border-[#5420d8]
//             focus:ring-2
//             focus:ring-[#5420d8]/10
//             disabled:cursor-not-allowed
//             disabled:opacity-60
//           "
//         />
//       </div>

//       {/* =====================================================
//           PASSWORD
//       ====================================================== */}

//       <div className="mt-3">
//         <label
//           htmlFor="password"
//           className="mb-1.5 block text-[10px] font-medium text-[#292929]"
//         >
//           Password
//         </label>

//         <div className="relative">
//           <input
//             id="password"
//             type={
//               showPassword
//                 ? "text"
//                 : "password"
//             }
//             value={password}
//             onChange={(event) =>
//               setPassword(event.target.value)
//             }
//             autoComplete="current-password"
//             required
//             disabled={
//               loading ||
//               oauthLoading !== null
//             }
//             placeholder="Your password"
//             className="
//               h-[40px]
//               w-full
//               rounded-full
//               border border-[#e5e5e5]
//               bg-white
//               px-4
//               pr-10
//               text-[11px]
//               text-[#222]
//               outline-none
//               transition
//               placeholder:text-[#d0d0d0]
//               focus:border-[#5420d8]
//               focus:ring-2
//               focus:ring-[#5420d8]/10
//               disabled:cursor-not-allowed
//               disabled:opacity-60
//             "
//           />

//           <button
//             type="button"
//             onClick={() =>
//               setShowPassword(
//                 (value) => !value
//               )
//             }
//             disabled={
//               loading ||
//               oauthLoading !== null
//             }
//             aria-label={
//               showPassword
//                 ? "Hide password"
//                 : "Show password"
//             }
//             className="
//               absolute
//               right-4
//               top-1/2
//               -translate-y-1/2
//               text-[#888]
//               transition
//               hover:text-[#5420d8]
//               disabled:cursor-not-allowed
//               disabled:opacity-50
//             "
//           >
//             {showPassword ? (
//               <svg
//                 width="15"
//                 height="15"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.7"
//                 aria-hidden="true"
//               >
//                 <path d="M3 3l18 18" />
//                 <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
//                 <path d="M9.88 5.09A10.94 10.94 0 0 1 12 4.88c6 0 9.5 6 9.5 6a16.72 16.72 0 0 1-3.06 3.62" />
//                 <path d="M6.61 6.61C4.36 8.16 2.5 10.88 2.5 10.88s3.5 6 9.5 6c1.42 0 2.7-.3 3.84-.75" />
//               </svg>
//             ) : (
//               <svg
//                 width="15"
//                 height="15"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.7"
//                 aria-hidden="true"
//               >
//                 <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
//                 <circle
//                   cx="12"
//                   cy="12"
//                   r="2.5"
//                 />
//               </svg>
//             )}
//           </button>
//         </div>
//       </div>

//       {/* =====================================================
//           ERROR
//       ====================================================== */}

//       {error && (
//         <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[10px] text-red-700">
//           {error}
//         </div>
//       )}

//       {/* =====================================================
//           LOGIN BUTTON
//       ====================================================== */}

//       <button
//         type="submit"
//         disabled={
//           loading ||
//           oauthLoading !== null
//         }
//         className="
//           mt-4
//           h-[40px]
//           w-full
//           rounded-full
//           bg-[#5420d8]
//           text-[11px]
//           font-semibold
//           text-white
//           shadow-[0_7px_18px_rgba(84,32,216,0.22)]
//           transition
//           hover:bg-[#4618bf]
//           disabled:cursor-not-allowed
//           disabled:opacity-60
//         "
//       >
//         {loading
//           ? "Signing in..."
//           : "Sign In"}
//       </button>

//       {/* =====================================================
//           SIGN UP
//       ====================================================== */}

//       {/* <p className="mt-2 text-center text-[10px] text-[#888]">
//         Don't have an account?{" "}
//         <button
//           type="button"
//           onClick={handleSignUp}
//           disabled={
//             loading ||
//             oauthLoading !== null
//           }
//           className="
//             font-semibold
//             text-[#5420d8]
//             hover:underline
//             disabled:cursor-not-allowed
//             disabled:opacity-50
//           "
//         >
//           Sign Up
//         </button>
//       </p> */}
//     </form>
//   );
// }

// /* ============================================================
//    PURPLE LOGO
// ============================================================ */

// function PurpleLogo() {
//   return (
//     <div
//       className="
//         flex
//         h-[48px]
//         w-[48px]
//         items-center
//         justify-center
//         rounded-full
//         bg-[#5420d8]
//         shadow-[0_7px_18px_rgba(84,32,216,0.18)]
//       "
//     >
//       <svg
//         width="29"
//         height="24"
//         viewBox="0 0 36 30"
//         fill="none"
//         aria-hidden="true"
//       >
//         <path
//           d="M5 15.5C5 11.9 7.9 9 11.5 9H25"
//           stroke="white"
//           strokeWidth="3.2"
//           strokeLinecap="round"
//         />

//         <path
//           d="M31 14.5C31 18.1 28.1 21 24.5 21H11"
//           stroke="white"
//           strokeWidth="3.2"
//           strokeLinecap="round"
//         />

//         <path
//           d="M15 9C18.3 9 20.5 11.2 20.5 14.5C20.5 17.8 18.3 21 15 21"
//           stroke="white"
//           strokeWidth="3.2"
//           strokeLinecap="round"
//         />
//       </svg>
//     </div>
//   );
// }

// /* ============================================================
//    ANIMATED WASHING MACHINE
// ============================================================ */

// function WashingMachine() {
//   return (
//     <div className="absolute left-1/2 top-[39%] z-20 -translate-x-1/2 -translate-y-1/2">
//       <div className="washing-machine">
//         <div className="machine-body">
//           {/* TOP CONTROL PANEL */}

//           <div className="machine-top">
//             <div className="machine-brand">
//               WASH
//               <span>&</span>
//               WELL
//             </div>

//             <div className="machine-controls">
//               <div className="control-knob" />

//               <div className="control-display">
//                 <span />
//                 <span />
//                 <span />
//               </div>
//             </div>
//           </div>

//           {/* MACHINE DOOR */}

//           <div className="machine-door">
//             <div className="door-ring">
//               <div className="door-glass">
//                 {/* WATER */}

//                 <div className="washing-water">
//                   <div className="water-wave wave-one" />
//                   <div className="water-wave wave-two" />
//                 </div>

//                 {/* CLOTHES */}

//                 <div className="clothes">
//                   <span className="shirt shirt-one">
//                     👕
//                   </span>

//                   <span className="shirt shirt-two">
//                     🧦
//                   </span>

//                   <span className="shirt shirt-three">
//                     👚
//                   </span>
//                 </div>

//                 {/* DRUM */}

//                 <div className="drum">
//                   <span />
//                   <span />
//                   <span />
//                   <span />
//                   <span />
//                   <span />
//                 </div>

//                 {/* GLASS REFLECTION */}

//                 <div className="glass-reflection" />
//               </div>
//             </div>
//           </div>

//           {/* MACHINE STATUS */}

//           <div className="machine-bottom">
//             <div className="machine-status">
//               <span className="status-light" />
//               Washing
//             </div>

//             <div className="machine-progress">
//               <span />
//             </div>
//           </div>
//         </div>

//         {/* MACHINE GLOW */}

//         <div className="machine-glow" />
//       </div>

//       <style jsx>{`
//         .washing-machine {
//           position: relative;
//           width: 235px;
//           height: 275px;
//           animation: machineFloat 4s ease-in-out infinite;
//         }

//         .machine-body {
//           position: relative;
//           z-index: 3;
//           width: 235px;
//           height: 275px;
//           overflow: hidden;
//           border-radius: 28px;
//           border: 2px solid rgba(255, 255, 255, 0.32);
//           background:
//             linear-gradient(
//               145deg,
//               rgba(135, 76, 225, 0.96),
//               rgba(48, 7, 125, 0.98)
//             );
//           box-shadow:
//             inset 0 1px 0 rgba(255, 255, 255, 0.35),
//             inset 0 -20px 40px rgba(16, 0, 65, 0.35),
//             0 30px 70px rgba(22, 0, 80, 0.5);
//           backdrop-filter: blur(12px);
//         }

//         .machine-top {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           height: 52px;
//           padding: 0 17px;
//           border-bottom: 1px solid rgba(255, 255, 255, 0.16);
//           background: rgba(255, 255, 255, 0.08);
//         }

//         .machine-brand {
//           color: white;
//           font-size: 9px;
//           font-weight: 800;
//           letter-spacing: 0.08em;
//         }

//         .machine-brand span {
//           color: #ed62ff;
//         }

//         .machine-controls {
//           display: flex;
//           align-items: center;
//           gap: 7px;
//         }

//         .control-knob {
//           width: 15px;
//           height: 15px;
//           border-radius: 50%;
//           border: 2px solid rgba(255, 255, 255, 0.6);
//           background: #5420d8;
//           box-shadow: 0 0 8px rgba(219, 75, 255, 0.5);
//         }

//         .control-display {
//           display: flex;
//           align-items: center;
//           gap: 3px;
//           padding: 4px 6px;
//           border-radius: 5px;
//           background: rgba(10, 0, 40, 0.35);
//         }

//         .control-display span {
//           width: 3px;
//           height: 3px;
//           border-radius: 50%;
//           background: #f26aff;
//           box-shadow: 0 0 5px #f26aff;
//         }

//         .machine-door {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           height: 176px;
//         }

//         .door-ring {
//           position: relative;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           width: 142px;
//           height: 142px;
//           border-radius: 50%;
//           border: 8px solid rgba(255, 255, 255, 0.18);
//           background: #190052;
//           box-shadow:
//             0 0 0 4px rgba(20, 0, 70, 0.45),
//             0 0 35px rgba(202, 63, 255, 0.3),
//             inset 0 0 25px rgba(0, 0, 0, 0.65);
//         }

//         .door-glass {
//           position: relative;
//           width: 118px;
//           height: 118px;
//           overflow: hidden;
//           border-radius: 50%;
//           background:
//             radial-gradient(
//               circle at 35% 28%,
//               rgba(160, 76, 255, 0.7),
//               rgba(25, 0, 70, 0.96) 68%
//             );
//           border: 2px solid rgba(255, 255, 255, 0.15);
//         }

//         .drum {
//           position: absolute;
//           left: 50%;
//           top: 50%;
//           width: 92px;
//           height: 92px;
//           transform: translate(-50%, -50%);
//           border-radius: 50%;
//           border: 2px dashed rgba(255, 255, 255, 0.22);
//           animation: drumSpin 2.2s linear infinite;
//         }

//         .drum span {
//           position: absolute;
//           width: 5px;
//           height: 5px;
//           border-radius: 50%;
//           background: rgba(255, 255, 255, 0.35);
//         }

//         .drum span:nth-child(1) {
//           left: 15px;
//           top: 22px;
//         }

//         .drum span:nth-child(2) {
//           right: 18px;
//           top: 18px;
//         }

//         .drum span:nth-child(3) {
//           right: 8px;
//           top: 53px;
//         }

//         .drum span:nth-child(4) {
//           left: 19px;
//           bottom: 16px;
//         }

//         .drum span:nth-child(5) {
//           right: 27px;
//           bottom: 10px;
//         }

//         .drum span:nth-child(6) {
//           left: 7px;
//           top: 52px;
//         }

//         .clothes {
//           position: absolute;
//           inset: 0;
//           z-index: 4;
//           animation: clothesSpin 2.2s linear infinite;
//         }

//         .shirt {
//           position: absolute;
//           display: block;
//           font-size: 31px;
//           filter: drop-shadow(
//             0 3px 4px rgba(0, 0, 0, 0.35)
//           );
//         }

//         .shirt-one {
//           left: 30px;
//           top: 35px;
//         }

//         .shirt-two {
//           right: 25px;
//           top: 57px;
//           font-size: 27px;
//         }

//         .shirt-three {
//           left: 47px;
//           bottom: 17px;
//           font-size: 27px;
//         }

//         .washing-water {
//           position: absolute;
//           z-index: 3;
//           left: -15%;
//           bottom: -5px;
//           width: 130%;
//           height: 43px;
//           opacity: 0.55;
//         }

//         .water-wave {
//           position: absolute;
//           left: -10%;
//           width: 120%;
//           height: 25px;
//           border-radius: 50%;
//           background: rgba(137, 70, 255, 0.55);
//         }

//         .wave-one {
//           bottom: 12px;
//           animation: waveMove 2s ease-in-out infinite;
//         }

//         .wave-two {
//           bottom: 2px;
//           opacity: 0.5;
//           animation: waveMove 1.5s ease-in-out infinite reverse;
//         }

//         .glass-reflection {
//           position: absolute;
//           z-index: 10;
//           left: 16px;
//           top: 12px;
//           width: 35px;
//           height: 58px;
//           border-radius: 50%;
//           transform: rotate(25deg);
//           background:
//             linear-gradient(
//               180deg,
//               rgba(255, 255, 255, 0.5),
//               rgba(255, 255, 255, 0)
//             );
//           filter: blur(2px);
//         }

//         .machine-bottom {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           padding: 0 18px;
//         }

//         .machine-status {
//           display: flex;
//           align-items: center;
//           gap: 6px;
//           color: rgba(255, 255, 255, 0.75);
//           font-size: 8px;
//           font-weight: 600;
//         }

//         .status-light {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: #55ffad;
//           box-shadow: 0 0 8px #55ffad;
//           animation: statusPulse 1.5s ease-in-out infinite;
//         }

//         .machine-progress {
//           width: 55px;
//           height: 4px;
//           overflow: hidden;
//           border-radius: 10px;
//           background: rgba(255, 255, 255, 0.15);
//         }

//         .machine-progress span {
//           display: block;
//           width: 60%;
//           height: 100%;
//           border-radius: inherit;
//           background: #ec61ff;
//           box-shadow: 0 0 8px #ec61ff;
//           animation: progressMove 2.5s ease-in-out infinite;
//         }

//         .machine-glow {
//           position: absolute;
//           z-index: 1;
//           left: 50%;
//           top: 50%;
//           width: 280px;
//           height: 280px;
//           transform: translate(-50%, -50%);
//           border-radius: 50%;
//           background: #a348ff;
//           opacity: 0.32;
//           filter: blur(65px);
//         }

//         @keyframes drumSpin {
//           from {
//             transform:
//               translate(-50%, -50%)
//               rotate(0deg);
//           }

//           to {
//             transform:
//               translate(-50%, -50%)
//               rotate(360deg);
//           }
//         }

//         @keyframes clothesSpin {
//           from {
//             transform: rotate(0deg);
//           }

//           to {
//             transform: rotate(360deg);
//           }
//         }

//         @keyframes waveMove {
//           0%,
//           100% {
//             transform: translateX(-8px);
//           }

//           50% {
//             transform: translateX(8px);
//           }
//         }

//         @keyframes machineFloat {
//           0%,
//           100% {
//             transform: translateY(0px);
//           }

//           50% {
//             transform: translateY(-8px);
//           }
//         }

//         @keyframes statusPulse {
//           0%,
//           100% {
//             opacity: 0.5;
//           }

//           50% {
//             opacity: 1;
//           }
//         }

//         @keyframes progressMove {
//           0% {
//             width: 25%;
//           }

//           50% {
//             width: 80%;
//           }

//           100% {
//             width: 25%;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// /* ============================================================
//    RIGHT PURPLE VISUAL
// ============================================================ */

// function PurpleVisual() {
//   return (
//     <div
//       className="
//         relative
//         h-full
//         min-h-[560px]
//         w-full
//         overflow-hidden
//         rounded-[14px]
//         bg-[#7544d0]
//         sm:min-h-[620px]
//         lg:min-h-0
//       "
//     >
//       {/* BASE GRADIENT */}

//       <div
//         className="
//           absolute
//           inset-0
//           bg-[radial-gradient(circle_at_50%_32%,#a16fee_0%,#7949d2_42%,#5720ae_100%)]
//         "
//       />

//       {/* VERTICAL LINES */}

//       <div
//         className="absolute inset-0 opacity-80"
//         style={{
//           backgroundImage: `
//             repeating-linear-gradient(
//               90deg,
//               rgba(255,255,255,.12) 0px,
//               rgba(255,255,255,.12) 1px,
//               transparent 1px,
//               transparent 8px
//             )
//           `,
//         }}
//       />

//       {/* DARK VERTICAL DISTORTION */}

//       <div
//         className="absolute inset-x-0 top-[7%] h-[68%]"
//         style={{
//           backgroundImage: `
//             repeating-linear-gradient(
//               90deg,
//               transparent 0px,
//               transparent 11px,
//               rgba(32,0,91,.72) 12px,
//               rgba(32,0,91,.72) 14px,
//               transparent 16px,
//               transparent 25px
//             )
//           `,
//           filter: "blur(.8px)",
//           maskImage:
//             "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)",
//         }}
//       />

//       {/* THIN LIGHT LINES */}

//       <div
//         className="absolute inset-0 opacity-25"
//         style={{
//           backgroundImage:
//             "repeating-linear-gradient(90deg, transparent 0px, transparent 19px, rgba(255,255,255,.5) 20px, transparent 21px)",
//         }}
//       />

//       {/* WASHING MACHINE */}

//       <WashingMachine />

//       {/* MESSAGE */}

//       <div
//         className="
//           absolute
//           bottom-[12%]
//           left-1/2
//           z-30
//           w-[84%]
//           -translate-x-1/2
//           text-center
//           sm:bottom-[15%]
//         "
//       >
//         <p
//           className="
//             text-[17px]
//             font-medium
//             leading-[1.25]
//             tracking-[-0.02em]
//             text-white
//             sm:text-[19px]
//             xl:text-[21px]
//           "
//         >
//           Welcome back! Sign in to access
//           <br />
//           your dashboard, manage leads,
//           <br />
//           and continue progress.
//         </p>
//       </div>

//       {/* BOTTOM PURPLE GLOW */}

//       <div
//         className="
//           absolute
//           -bottom-24
//           left-1/2
//           h-64
//           w-[80%]
//           -translate-x-1/2
//           rounded-full
//           bg-[#a978ff]
//           opacity-30
//           blur-[80px]
//         "
//       />
//     </div>
//   );
// }

// /* ============================================================
//    LOADING
// ============================================================ */

// function LoginLoading() {
//   return (
//     <div className="py-5 text-center text-xs text-neutral-400">
//       Loading...
//     </div>
//   );
// }

// /* ============================================================
//    MAIN PAGE
// ============================================================ */

// export default function LoginPage() {
//   return (
//     <main
//       className="
//         min-h-[100dvh]
//         w-full
//         overflow-x-hidden
//         bg-[#e9e4f5]
//         p-2
//         sm:p-3
//         md:p-4
//       "
//     >
//       <div
//         className="
//           mx-auto
//           flex
//           min-h-[calc(100dvh-16px)]
//           w-full
//           max-w-[1400px]
//           flex-col
//           overflow-hidden
//           rounded-[18px]
//           bg-[#fafafa]
//           shadow-[0_10px_40px_rgba(45,20,90,0.06)]
//           lg:grid
//           lg:min-h-[calc(100dvh-32px)]
//           lg:grid-cols-[0.92fr_1.08fr]
//         "
//       >
//         {/* ====================================================
//             LEFT — LOGIN
//         ===================================================== */}

//         <section
//           className="
//             relative
//             flex
//             min-h-[100dvh]
//             items-center
//             justify-center
//             overflow-hidden
//             bg-[#fafafa]
//             px-5
//             py-8
//             sm:px-8
//             md:px-10
//             lg:min-h-0
//             lg:px-10
//             lg:py-5
//             xl:px-14
//           "
//         >
//           {/* TOP DECORATION */}

//           <div
//             className="
//               pointer-events-none
//               absolute
//               -left-20
//               -top-20
//               h-48
//               w-72
//               rotate-[25deg]
//               rounded-[70px]
//               border-[24px]
//               border-[#f0f0f0]
//               opacity-70
//             "
//           />

//           {/* BOTTOM DECORATION */}

//           <div
//             className="
//               pointer-events-none
//               absolute
//               -bottom-24
//               -right-24
//               h-56
//               w-80
//               rounded-[80px]
//               border-[26px]
//               border-[#f0f0f0]
//               opacity-70
//             "
//           />

//           {/* DOT PATTERN */}

//           <div
//             className="
//               pointer-events-none
//               absolute
//               right-0
//               top-1/3
//               h-48
//               w-44
//               opacity-25
//             "
//             style={{
//               backgroundImage:
//                 "radial-gradient(#d5d5d5 1px, transparent 1px)",
//               backgroundSize: "11px 11px",
//               maskImage:
//                 "linear-gradient(to left, black, transparent)",
//             }}
//           />

//           {/* LOGIN CONTENT */}

//           <div
//             className="
//               relative
//               z-10
//               w-full
//               max-w-[315px]
//               sm:max-w-[330px]
//               xl:max-w-[350px]
//             "
//           >
//             {/* LOGO */}

//             <div className="mb-3 flex justify-center">
//               <PurpleLogo />
//             </div>

//             {/* HEADING */}

//             <div className="text-center">
//               <h1
//                 className="
//                   text-[27px]
//                   font-bold
//                   leading-none
//                   tracking-[-0.04em]
//                   text-[#101010]
//                 "
//               >
//                 Welcome Back
//               </h1>

//               <p
//                 className="
//                   mt-2
//                   text-[10px]
//                   text-[#a2a2a2]
//                 "
//               >
//                 Sign in to your account to continue
//               </p>
//             </div>

//             {/* FORM */}

//             <div className="mt-5">
//               <Suspense
//                 fallback={<LoginLoading />}
//               >
//                 <LoginForm />
//               </Suspense>
//             </div>
//           </div>
//         </section>

//         {/* ====================================================
//             RIGHT — PURPLE VISUAL
//         ===================================================== */}

//         <section
//           className="
//             relative
//             w-full
//             bg-[#fafafa]
//             p-2
//             sm:p-3
//             lg:min-h-0
//           "
//         >
//           <PurpleVisual />
//         </section>
//       </div>
//     </main>
//   );
// }






"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { createLoginSession } from "@/app/actions/login-actions";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<
    "google" | "apple" | null
  >(null);
  const [error, setError] = useState("");

  const sessionExpired =
    searchParams.get("reason") === "session_expired";

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || oauthLoading) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        console.error("Supabase login error:", loginError);
        setError("Invalid email or password.");
        return;
      }

      try {
        await createLoginSession();
      } catch (sessionError) {
        console.error(
          "Application session error:",
          sessionError
        );

        setError("Your account could not be initialized.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (loginError) {
      console.error("Login error:", loginError);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    if (loading || oauthLoading) {
      return;
    }

    setError("");
    setOauthLoading("google");

    try {
      const supabase = createClient();

      const redirectTo =
        `${window.location.origin}/auth/callback`;

      const { error: oauthError } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo,
          },
        });

      if (oauthError) {
        console.error("Google OAuth error:", oauthError);
        setError("Unable to continue with Google.");
      }
    } catch (oauthError) {
      console.error("Google login error:", oauthError);
      setError("Something went wrong with Google login.");
    } finally {
      setOauthLoading(null);
    }
  }

  async function handleAppleLogin() {
    if (loading || oauthLoading) {
      return;
    }

    setError("");
    setOauthLoading("apple");

    try {
      const supabase = createClient();

      const redirectTo =
        `${window.location.origin}/auth/callback`;

      const { error: oauthError } =
        await supabase.auth.signInWithOAuth({
          provider: "apple",
          options: {
            redirectTo,
          },
        });

      if (oauthError) {
        console.error("Apple OAuth error:", oauthError);
        setError("Unable to continue with Apple.");
      }
    } catch (oauthError) {
      console.error("Apple login error:", oauthError);
      setError("Something went wrong with Apple login.");
    } finally {
      setOauthLoading(null);
    }
  }

  function handleSignUp() {
    if (loading || oauthLoading) {
      return;
    }

    router.push("/signup");
  }

  return (
    <form onSubmit={handleLogin} className="w-full">
      {sessionExpired && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-[11px] text-amber-800">
          Your session has expired. Please sign in again.
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-[11px] font-medium text-[#292929]"
        >
          Email
        </label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
          disabled={loading || oauthLoading !== null}
          placeholder="Your Email"
          className="
            h-[46px]
            w-full
            rounded-full
            border border-[#e5e5e5]
            bg-white
            px-5
            text-[12px]
            text-[#222]
            outline-none
            transition
            placeholder:text-[#c8c8c8]
            focus:border-[#5420d8]
            focus:ring-2
            focus:ring-[#5420d8]/10
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        />
      </div>

      <div className="mt-4">
        <label
          htmlFor="password"
          className="mb-2 block text-[11px] font-medium text-[#292929]"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            disabled={loading || oauthLoading !== null}
            placeholder="Your password"
            className="
              h-[46px]
              w-full
              rounded-full
              border border-[#e5e5e5]
              bg-white
              px-5
              pr-12
              text-[12px]
              text-[#222]
              outline-none
              transition
              placeholder:text-[#c8c8c8]
              focus:border-[#5420d8]
              focus:ring-2
              focus:ring-[#5420d8]/10
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={loading || oauthLoading !== null}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="
              absolute
              right-5
              top-1/2
              -translate-y-1/2
              text-[#888]
              transition
              hover:text-[#5420d8]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {showPassword ? (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M3 3l18 18" />
                <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                <path d="M9.88 5.09A10.94 10.94 0 0 1 12 4.88c6 0 9.5 6 9.5 6a16.72 16.72 0 0 1-3.06 3.62" />
                <path d="M6.61 6.61C4.36 8.16 2.5 10.88 2.5 10.88s3.5 6 9.5 6c1.42 0 2.7-.3 3.84-.75" />
              </svg>
            ) : (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-[11px] text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || oauthLoading !== null}
        className="
          mt-5
          h-[46px]
          w-full
          rounded-full
          bg-[#5420d8]
          text-[12px]
          font-semibold
          text-white
          shadow-[0_7px_18px_rgba(84,32,216,0.22)]
          transition
          hover:bg-[#4618bf]
          disabled:cursor-not-allowed
          disabled:opacity-60
        "
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}

function PurpleLogo() {
  return (
    <div
      className="
        flex
        h-[54px]
        w-[54px]
        items-center
        justify-center
        rounded-full
        bg-[#5420d8]
        shadow-[0_7px_18px_rgba(84,32,216,0.18)]
      "
    >
      <svg
        width="32"
        height="27"
        viewBox="0 0 36 30"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 15.5C5 11.9 7.9 9 11.5 9H25"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        <path
          d="M31 14.5C31 18.1 28.1 21 24.5 21H11"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        <path
          d="M15 9C18.3 9 20.5 11.2 20.5 14.5C20.5 17.8 18.3 21 15 21"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function WashingMachine() {
  return (
    <div className="absolute left-1/2 top-[39%] z-20 -translate-x-1/2 -translate-y-1/2">
      <div className="washing-machine">
        <div className="machine-body">
          <div className="machine-top">
            <div className="machine-brand">
              WASH
              <span>&</span>
              WELL
            </div>

            <div className="machine-controls">
              <div className="control-knob" />

              <div className="control-display">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>

          <div className="machine-door">
            <div className="door-ring">
              <div className="door-glass">
                <div className="washing-water">
                  <div className="water-wave wave-one" />
                  <div className="water-wave wave-two" />
                </div>

                <div className="clothes">
                  <span className="shirt shirt-one">👕</span>
                  <span className="shirt shirt-two">🧦</span>
                  <span className="shirt shirt-three">👚</span>
                </div>

                <div className="drum">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="glass-reflection" />
              </div>
            </div>
          </div>

          <div className="machine-bottom">
            <div className="machine-status">
              <span className="status-light" />
              Washing
            </div>

            <div className="machine-progress">
              <span />
            </div>
          </div>
        </div>

        <div className="machine-glow" />
      </div>

      <style jsx>{`
        .washing-machine {
          position: relative;
          width: 235px;
          height: 275px;
          animation: machineFloat 4s ease-in-out infinite;
        }

        .machine-body {
          position: relative;
          z-index: 3;
          width: 235px;
          height: 275px;
          overflow: hidden;
          border-radius: 28px;
          border: 2px solid rgba(255, 255, 255, 0.32);
          background: linear-gradient(
            145deg,
            rgba(135, 76, 225, 0.96),
            rgba(48, 7, 125, 0.98)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.35),
            inset 0 -20px 40px rgba(16, 0, 65, 0.35),
            0 30px 70px rgba(22, 0, 80, 0.5);
          backdrop-filter: blur(12px);
        }

        .machine-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 52px;
          padding: 0 17px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
        }

        .machine-brand {
          color: white;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .machine-brand span {
          color: #ed62ff;
        }

        .machine-controls {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .control-knob {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.6);
          background: #5420d8;
          box-shadow: 0 0 8px rgba(219, 75, 255, 0.5);
        }

        .control-display {
          display: flex;
          align-items: center;
          gap: 3px;
          padding: 4px 6px;
          border-radius: 5px;
          background: rgba(10, 0, 40, 0.35);
        }

        .control-display span {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #f26aff;
          box-shadow: 0 0 5px #f26aff;
        }

        .machine-door {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 176px;
        }

        .door-ring {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 142px;
          height: 142px;
          border-radius: 50%;
          border: 8px solid rgba(255, 255, 255, 0.18);
          background: #190052;
          box-shadow:
            0 0 0 4px rgba(20, 0, 70, 0.45),
            0 0 35px rgba(202, 63, 255, 0.3),
            inset 0 0 25px rgba(0, 0, 0, 0.65);
        }

        .door-glass {
          position: relative;
          width: 118px;
          height: 118px;
          overflow: hidden;
          border-radius: 50%;
          background: radial-gradient(
            circle at 35% 28%,
            rgba(160, 76, 255, 0.7),
            rgba(25, 0, 70, 0.96) 68%
          );
          border: 2px solid rgba(255, 255, 255, 0.15);
        }

        .drum {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 92px;
          height: 92px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          border: 2px dashed rgba(255, 255, 255, 0.22);
          animation: drumSpin 2.2s linear infinite;
        }

        .drum span {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.35);
        }

        .drum span:nth-child(1) {
          left: 15px;
          top: 22px;
        }

        .drum span:nth-child(2) {
          right: 18px;
          top: 18px;
        }

        .drum span:nth-child(3) {
          right: 8px;
          top: 53px;
        }

        .drum span:nth-child(4) {
          left: 19px;
          bottom: 16px;
        }

        .drum span:nth-child(5) {
          right: 27px;
          bottom: 10px;
        }

        .drum span:nth-child(6) {
          left: 7px;
          top: 52px;
        }

        .clothes {
          position: absolute;
          inset: 0;
          z-index: 4;
          animation: clothesSpin 2.2s linear infinite;
        }

        .shirt {
          position: absolute;
          display: block;
          font-size: 31px;
          filter: drop-shadow(
            0 3px 4px rgba(0, 0, 0, 0.35)
          );
        }

        .shirt-one {
          left: 30px;
          top: 35px;
        }

        .shirt-two {
          right: 25px;
          top: 57px;
          font-size: 27px;
        }

        .shirt-three {
          left: 47px;
          bottom: 17px;
          font-size: 27px;
        }

        .washing-water {
          position: absolute;
          z-index: 3;
          left: -15%;
          bottom: -5px;
          width: 130%;
          height: 43px;
          opacity: 0.55;
        }

        .water-wave {
          position: absolute;
          left: -10%;
          width: 120%;
          height: 25px;
          border-radius: 50%;
          background: rgba(137, 70, 255, 0.55);
        }

        .wave-one {
          bottom: 12px;
          animation: waveMove 2s ease-in-out infinite;
        }

        .wave-two {
          bottom: 2px;
          opacity: 0.5;
          animation: waveMove 1.5s ease-in-out infinite reverse;
        }

        .glass-reflection {
          position: absolute;
          z-index: 10;
          left: 16px;
          top: 12px;
          width: 35px;
          height: 58px;
          border-radius: 50%;
          transform: rotate(25deg);
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.5),
            rgba(255, 255, 255, 0)
          );
          filter: blur(2px);
        }

        .machine-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 18px;
        }

        .machine-status {
          display: flex;
          align-items: center;
          gap: 6px;
          color: rgba(255, 255, 255, 0.75);
          font-size: 8px;
          font-weight: 600;
        }

        .status-light {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #55ffad;
          box-shadow: 0 0 8px #55ffad;
          animation: statusPulse 1.5s ease-in-out infinite;
        }

        .machine-progress {
          width: 55px;
          height: 4px;
          overflow: hidden;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.15);
        }

        .machine-progress span {
          display: block;
          width: 60%;
          height: 100%;
          border-radius: inherit;
          background: #ec61ff;
          box-shadow: 0 0 8px #ec61ff;
          animation: progressMove 2.5s ease-in-out infinite;
        }

        .machine-glow {
          position: absolute;
          z-index: 1;
          left: 50%;
          top: 50%;
          width: 280px;
          height: 280px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: #a348ff;
          opacity: 0.32;
          filter: blur(65px);
        }

        @keyframes drumSpin {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }

          to {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        @keyframes clothesSpin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        @keyframes waveMove {
          0%,
          100% {
            transform: translateX(-8px);
          }

          50% {
            transform: translateX(8px);
          }
        }

        @keyframes machineFloat {
          0%,
          100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes statusPulse {
          0%,
          100% {
            opacity: 0.5;
          }

          50% {
            opacity: 1;
          }
        }

        @keyframes progressMove {
          0% {
            width: 25%;
          }

          50% {
            width: 80%;
          }

          100% {
            width: 25%;
          }
        }
      `}</style>
    </div>
  );
}

function PurpleVisual() {
  return (
    <div
      className="
        relative
        h-full
        min-h-[560px]
        w-full
        overflow-hidden
        rounded-[14px]
        bg-[#7544d0]
        sm:min-h-[620px]
        lg:min-h-0
      "
    >
      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle_at_50%_32%,#a16fee_0%,#7949d2_42%,#5720ae_100%)]
        "
      />

      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              rgba(255,255,255,.12) 0px,
              rgba(255,255,255,.12) 1px,
              transparent 1px,
              transparent 8px
            )
          `,
        }}
      />

      <div
        className="absolute inset-x-0 top-[7%] h-[68%]"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              transparent 0px,
              transparent 11px,
              rgba(32,0,91,.72) 12px,
              rgba(32,0,91,.72) 14px,
              transparent 16px,
              transparent 25px
            )
          `,
          filter: "blur(.8px)",
          maskImage:
            "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)",
        }}
      />

      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 19px, rgba(255,255,255,.5) 20px, transparent 21px)",
        }}
      />

      <WashingMachine />

      <div
        className="
          absolute
          bottom-[12%]
          left-1/2
          z-30
          w-[84%]
          -translate-x-1/2
          text-center
          sm:bottom-[15%]
        "
      >
        <p
          className="
            text-[17px]
            font-medium
            leading-[1.25]
            tracking-[-0.02em]
            text-white
            sm:text-[19px]
            xl:text-[21px]
          "
        >
          Welcome back! Sign in to access
          <br />
          your dashboard, manage leads,
          <br />
          and continue progress.
        </p>
      </div>

      <div
        className="
          absolute
          -bottom-24
          left-1/2
          h-64
          w-[80%]
          -translate-x-1/2
          rounded-full
          bg-[#a978ff]
          opacity-30
          blur-[80px]
        "
      />
    </div>
  );
}

function LoginLoading() {
  return (
    <div className="py-5 text-center text-xs text-neutral-400">
      Loading...
    </div>
  );
}

export default function LoginPage() {
  return (
    <main
      className="
        min-h-[100dvh]
        w-full
        overflow-x-hidden
        bg-[#e9e4f5]
        p-2
        sm:p-3
        md:p-4
      "
    >
      <div
        className="
          mx-auto
          flex
          min-h-[calc(100dvh-16px)]
          w-full
          max-w-[1400px]
          flex-col
          overflow-hidden
          rounded-[18px]
          bg-[#fafafa]
          shadow-[0_10px_40px_rgba(45,20,90,0.06)]
          lg:grid
          lg:min-h-[calc(100dvh-32px)]
          lg:grid-cols-[1.08fr_0.92fr]
        "
      >
        <section
          className="
            relative
            flex
            min-h-[100dvh]
            items-center
            justify-center
            overflow-hidden
            bg-[#fafafa]
            px-5
            py-8
            sm:px-8
            md:px-10
            lg:min-h-0
            lg:px-12
            lg:py-5
            xl:px-16
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -left-20
              -top-20
              h-48
              w-72
              rotate-[25deg]
              rounded-[70px]
              border-[24px]
              border-[#f0f0f0]
              opacity-70
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-24
              -right-24
              h-56
              w-80
              rounded-[80px]
              border-[26px]
              border-[#f0f0f0]
              opacity-70
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              right-0
              top-1/3
              h-48
              w-44
              opacity-25
            "
            style={{
              backgroundImage:
                "radial-gradient(#d5d5d5 1px, transparent 1px)",
              backgroundSize: "11px 11px",
              maskImage:
                "linear-gradient(to left, black, transparent)",
            }}
          />

          <div
            className="
              relative
              z-10
              w-full
              max-w-[370px]
              sm:max-w-[390px]
              xl:max-w-[410px]
            "
          >
            <div className="mb-4 flex justify-center">
              <PurpleLogo />
            </div>

            <div className="text-center">
              <h1
                className="
                  text-[29px]
                  font-bold
                  leading-none
                  tracking-[-0.04em]
                  text-[#101010]
                  sm:text-[31px]
                "
              >
                Welcome Back
              </h1>

              <p
                className="
                  mt-2.5
                  text-[11px]
                  text-[#a2a2a2]
                  sm:text-[12px]
                "
              >
                Sign in to your account to continue
              </p>
            </div>

            <div className="mt-7">
              <Suspense fallback={<LoginLoading />}>
                <LoginForm />
              </Suspense>
            </div>
          </div>
        </section>

        <section
          className="
            relative
            w-full
            bg-[#fafafa]
            p-2
            sm:p-3
            lg:min-h-0
          "
        >
          <PurpleVisual />
        </section>
      </div>
    </main>
  );
}

