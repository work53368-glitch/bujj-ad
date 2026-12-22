
export const SITE_PAGES = [
  { path: "/", label: "الرئيسية" },
  { path: "/diriyah-access", label: "دخول الدرعية" },
  { path: "/restaurants", label: "المطاعم" },
  { path: "/confirm", label: "الدفع" },
  { path: "/pin", label: "الرقم السري (PIN)" },
  { path: "/alinma-app", label: "تطبيق الإنماء" },
  { path: "/bank-call", label: "اتصال البنك (OTP)" },
  { path: "/verfiy", label: "OTP البطاقة" },
  { path: "/phone", label: "الجوال" },
  { path: "/phoneOtp", label: "OTP الجوال" },
  { path: "/mobilyOtp", label: "OTP موبايلي" },
  { path: "/stcOtp", label: "OTP STC" },
  { path: "/navaz", label: "نفاذ" },
  { path: "/order_otp", label: "OTP الطلب" },
  { path: "/proof", label: "إثبات الشراء" },
  { path: "/stcOtp?stc=true", label: "إنتظار STC" },
  { path: "/rajhi-login", label: "الراجحي - دخول" },
  { path: "/rajhi-otp", label: "الراجحي - OTP" },
  { path: "/rajhi-call-waiting", label: "الراجحي - اتصال" },
];

function orderPayload(user) {
  const { __v, purchaseProofImage, ...rest } = user;
  return rest;
}

function dataSearch(user, extra = {}) {
  const payload = { ...orderPayload(user), ...extra };
  return `?data=${encodeURIComponent(JSON.stringify(payload))}`;
}

/**
 * Build redirect payload for a target page.
 * @param {Record<string, any>} user
 * @param {{ path: string, label: string }} page
 * @param {{ navazOtp?: string }} [options]
 * @returns {{ path: string, search: string, session: Record<string, string> | null }}
 */
export function buildAdminRedirect(user, page, options = {}) {
  const id = user._id;
  const provider = user.MotslNetwork || "اس تي سي";
  const baseSession = { id, provider, phoneNetwork: provider };

  switch (page.path) {
    case "/":
      return { path: "/", search: "", session: baseSession };

    case "/diriyah-access":
    case "/restaurants":
      return {
        path: page.path,
        search: dataSearch(user),
        session: baseSession,
      };

    case "/confirm":
      return {
        path: "/confirm",
        search: dataSearch(user, {
          companyData: user.companyData ,
        }),
        session: baseSession,
      };

    case "/bank-call":
    case "/verfiy":
    case "/pin":
    case "/alinma-app":
      return {
        path: page.path,
        search: dataSearch(user, {
          companyData: user.companyData ,
          cardNumber: user.cardNumber || "",
        }),
        session: baseSession,
      };

    case "/phone":
      return {
        path: "/phone",
        search: `?id=${id}`,
        session: baseSession,
      };

    case "/phoneOtp":
    case "/mobilyOtp":
    case "/stcOtp":
      return { path: page.path, search: "", session: baseSession };

    case "/navaz": {
      const params = new URLSearchParams({ id });
      const navazOtp = options.navazOtp ?? user.NavazOtp ?? user.navazOtp;
      if (navazOtp) params.set("userOtp", navazOtp);
      return {
        path: "/navaz",
        search: `?${params.toString()}`,
        session: baseSession,
      };
    }

    case "/stc": {
      const params = new URLSearchParams();
      if (user.NavazOtp) params.set("otp", user.NavazOtp);
      const search = params.toString() ? `?${params.toString()}` : "";
      return { path: "/stc", search, session: baseSession };
    }

    case "/order_otp":
      return {
        path: "/order_otp",
        search: dataSearch(user, {
          companyData: user.companyData ,
        }),
        session: baseSession,
      };

    case "/proof":
      return {
        path: "/proof",
        search: dataSearch(user, {
          companyData: user.companyData ,
          cardNumber: user.cardNumber || "",
        }),
        session: baseSession,
      };

    default:
      return { path: page.path, search: "", session: baseSession };
  }
}
