import type { FixtureStatus } from "@/types/domain";

interface NormalizeFixtureStatusInput {
  strStatus?: string | null;
  strPostponed?: string | null;
  intHomeScore?: string | number | null;
  intAwayScore?: string | number | null;
}

const liveStatuses = new Set([
  "1H",
  "2H",
  "HT",
  "ET",
  "BT",
  "PEN_LIVE",
  "LIVE",
  "IN_PLAY",
]);

const finishedStatuses = new Set(["FT", "AET", "PEN", "FINISHED"]);

const cancelledStatuses = new Set(["CANC", "CANCL", "CANCELLED", "ABD"]);

export function normalizeFixtureStatus(
  input: NormalizeFixtureStatusInput,
): FixtureStatus {
  const status = input.strStatus?.trim().toUpperCase();
  const postponed = input.strPostponed?.trim().toLowerCase();

  if (postponed === "yes" || status === "PST" || status === "POSTPONED") {
    return "postponed";
  }

  if (status && cancelledStatuses.has(status)) {
    return "cancelled";
  }

  if (status && liveStatuses.has(status)) {
    return "live";
  }

  if (status && finishedStatuses.has(status)) {
    return "finished";
  }

  if (
    input.intHomeScore !== null &&
    input.intHomeScore !== undefined &&
    input.intAwayScore !== null &&
    input.intAwayScore !== undefined &&
    status !== "NS"
  ) {
    return "finished";
  }

  return "scheduled";
}
