import { redirect } from "next/navigation";

/** The provider home is the request inbox. */
export default function ProviderHomePage() {
  redirect("/provider/requests");
}
