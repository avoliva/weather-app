export type ZipLookupResult = {
  zip: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
};

const ZIP_RE = /^\d{5}$/;

export function normalizeZip(input: string): string {
  return input.trim();
}

export function isValidZip(zip: string): boolean {
  return ZIP_RE.test(zip);
}

type ZippopotamPlace = {
  ["place name"]: string;
  state: string;
  ["state abbreviation"]: string;
  latitude: string;
  longitude: string;
};

type ZippopotamResponse = {
  ["post code"]: string;
  country: string;
  ["country abbreviation"]: string;
  places: ZippopotamPlace[];
};

function safeNumber(value: string): number | null {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function lookupZip(
  zip: string,
  signal?: AbortSignal,
): Promise<ZipLookupResult> {
  const normalized = normalizeZip(zip);
  if (!isValidZip(normalized)) {
    throw new Error("Please enter a valid 5-digit US ZIP Code.");
  }

  const res = await fetch(`https://api.zippopotam.us/us/${normalized}`, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (res.status === 404) {
    throw new Error("ZIP Code not found. Please try another.");
  }

  if (!res.ok) {
    throw new Error("Unable to look up that ZIP Code. Please try again.");
  }

  const data: ZippopotamResponse = (await res.json()) as ZippopotamResponse;
  const place = data.places?.[0];
  if (!place) {
    throw new Error("ZIP lookup returned no location data. Please try again.");
  }

  const latitude = safeNumber(place.latitude);
  const longitude = safeNumber(place.longitude);
  if (latitude === null || longitude === null) {
    throw new Error("ZIP lookup returned invalid coordinates. Please try again.");
  }

  return {
    zip: normalized,
    city: place["place name"],
    state: place["state abbreviation"] ?? place.state,
    latitude,
    longitude,
  };
}


