import { API_BASE } from "@/redux/api/baseApi";
import type { ReportSlug } from "@/redux/api/reportsApi";

/**
 * Downloads `GET /admin/analytics/:report?format=csv` in the browser with the signed-in bearer token.
 * Resolves to an error message, or nothing when the file was saved.
 */
export async function downloadReportCsv(report: ReportSlug, token: string | null): Promise<string | void> {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/${report}?format=csv`, {
      cache: "no-store",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      const raw = body?.message ?? "Export failed";
      return /^[A-Z][A-Z0-9_]{2,}:\s*(.*)$/.exec(raw)?.[1] ?? raw;
    }
    const blob = await res.blob();
    const disposition = res.headers.get("content-disposition") ?? "";
    const filename = /filename="?([^";]+)"?/.exec(disposition)?.[1] ?? `wowmiles-${report}.csv`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch {
    return "Could not reach the server. Try again.";
  }
}
