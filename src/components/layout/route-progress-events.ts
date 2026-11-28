/** Start the top loading bar for programmatic navigation (router.push after a form submit, sign-out, ...). */
export const ROUTE_PROGRESS_START = "route-progress:start";

export function startRouteProgress() {
  window.dispatchEvent(new Event(ROUTE_PROGRESS_START));
}
