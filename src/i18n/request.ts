import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { PATH_LOCALE_HEADER, resolveLocale } from "./config";

export default getRequestConfig(async () => {
  const locale = resolveLocale(
    (await headers()).get(PATH_LOCALE_HEADER),
    (await cookies()).get("NEXT_LOCALE")?.value
  );

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
