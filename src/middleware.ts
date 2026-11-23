import { defineMiddleware } from "astro:middleware";
import {
  isLocale,
  languageCookie,
  languageSwitchParam,
  preferredLanguage,
} from "./utils/language-preference";

export const onRequest = defineMiddleware(
  async ({ request, url, cookies }, next) => {
    if (
      (request.method !== "GET" && request.method !== "HEAD") ||
      url.searchParams.has("_preview")
    ) {
      return next();
    }

    const selected = url.searchParams.get(languageSwitchParam);
    const pathLocale = /^\/fr(?:\/|$)/.test(url.pathname) ? "fr" : "en";
    if (
      isLocale(selected) &&
      selected === pathLocale &&
      !/^\/[/_]/.test(url.pathname)
    ) {
      cookies.set(languageCookie, selected, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        httpOnly: true,
        sameSite: "lax",
        secure: import.meta.env.PROD,
      });
      url.searchParams.delete(languageSwitchParam);
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.pathname + url.search,
          "Cache-Control": "private, no-store",
        },
      });
    }

    // Negotiate only the homepage; shared links keep their URL's language.
    if (url.pathname !== "/") return next();

    const saved = cookies.get(languageCookie)?.value;
    const locale = isLocale(saved)
      ? saved
      : preferredLanguage(request.headers.get("Accept-Language"));
    const response =
      locale === "fr"
        ? new Response(null, {
            status: 302,
            headers: { Location: `/fr/${url.search}` },
          })
        : await next();

    response.headers.set("Cache-Control", "private, no-store");
    response.headers.append("Vary", "Accept-Language, Cookie");
    return response;
  },
);
