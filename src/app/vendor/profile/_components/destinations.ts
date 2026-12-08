export type DestinationStatus = "Live" | "Paused";

export type Destination = {
  /** IATA code; the backend keys destinations by it. */
  id: string;
  name: string;
  code: string;
  type: "Hub" | "Destination";
  status: DestinationStatus;
};

export const DESTINATION_FILTERS = ["All", "Live", "Paused"] as const;
