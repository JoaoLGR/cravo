import { getSportsDbApiKey } from "@/lib/env";
import type {
  FetchFixturesByRoundInput,
  FetchFixturesByRoundResult,
} from "@/services/sports-providers/types";
import { normalizeTheSportsDBEvent } from "@/services/sports-providers/thesportsdb/normalizers";
import type { TheSportsDBRoundResponse } from "@/services/sports-providers/thesportsdb/types";

const MIN_REQUEST_INTERVAL_MS = 3000;
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_RETRIES = 2;

let lastRequestAt = 0;

const responseCache = new Map<
  string,
  { expiresAt: number; value: FetchFixturesByRoundResult }
>();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function throttleProviderRequest() {
  const now = Date.now();
  const nextAllowedAt = lastRequestAt + MIN_REQUEST_INTERVAL_MS;

  if (now < nextAllowedAt) {
    await sleep(nextAllowedAt - now);
  }

  lastRequestAt = Date.now();
}

function buildEventsRoundUrl(input: FetchFixturesByRoundInput) {
  const apiKey = getSportsDbApiKey();
  const url = new URL(
    `https://www.thesportsdb.com/api/v1/json/${apiKey}/eventsround.php`,
  );

  url.searchParams.set("id", input.leagueId);
  url.searchParams.set("r", String(input.round));
  url.searchParams.set("s", input.season);

  return url;
}

async function fetchJsonWithRetry(url: URL) {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await throttleProviderRequest();

      const response = await fetch(url, {
        headers: {
          accept: "application/json",
        },
        next: {
          revalidate: 600,
        },
      });

      if (response.status === 429 && attempt < MAX_RETRIES) {
        await sleep(2000 * (attempt + 1));
        continue;
      }

      if (!response.ok) {
        throw new Error(`TheSportsDB returned HTTP ${response.status}`);
      }

      const payload = (await response.json()) as TheSportsDBRoundResponse;
      return {
        httpStatus: response.status,
        payload,
      };
    } catch (error) {
      lastError = error;

      if (attempt < MAX_RETRIES) {
        await sleep(1000 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("TheSportsDB request failed.");
}

export async function fetchTheSportsDBFixturesByRound(
  input: FetchFixturesByRoundInput,
): Promise<FetchFixturesByRoundResult> {
  const url = buildEventsRoundUrl(input);
  const cacheKey = url.toString();
  const cached = responseCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const { payload, httpStatus } = await fetchJsonWithRetry(url);
  const fixtures =
    payload.events
      ?.map(normalizeTheSportsDBEvent)
      .filter((fixture): fixture is NonNullable<typeof fixture> => Boolean(fixture)) ||
    [];

  const result: FetchFixturesByRoundResult = {
    provider: "thesportsdb",
    requestUrl: url.toString(),
    httpStatus,
    fixtures,
  };

  responseCache.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    value: result,
  });

  return result;
}
