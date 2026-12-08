import { redirect } from "next/navigation";

// src/proxy.ts sends "/" to the signed-in user's home; this covers a request that skips it.
export default function Home() {
  redirect("/login");
}
