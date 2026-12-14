export interface DeviceIdentity {
  deviceId: string;
  tagCode: string; // e.g. TAG-7K2A
  handle: string;  // e.g. FERAL OWL
  accentHex: string;
}

const ADJECTIVES = [
  "FERAL", "CALM", "PETTY", "BLUNT", "SPICY", "COLD", "SWIFT", "LOUD",
  "SHARP", "DRY", "CRISP", "STERN", "RAW", "BOLD", "SLICK", "KEEN",
  "BRISK", "CURT", "TART", "GRIM", "WILY", "FRANK", "BRASH", "SNARK",
  "STOUT", "VIVID", "TERSE", "LUCID", "PRIME", "ROGUE", "SOLAR", "IRON",
];

const NOUNS = [
  "OWL", "FALCON", "VIPER", "HAWK", "WOLF", "RAVEN", "LYNX", "FOX",
  "CROW", "BADGER", "OTTER", "SHARK", "COBRA", "BISON", "GECKO", "CRANE",
  "TIGER", "JACKAL", "MANTIS", "HORNET", "ORCA", "FERRET", "PIGEON", "DINGO",
  "HOUND", "DRAKE", "CONDOR", "PANTHER", "STOAT", "QUAIL", "MAGPIE", "EGRET",
];

const TAG_SWATCHES = [
  "#C22B24", "#B66A14", "#1F6F54", "#2B5B84", "#7C3B66", "#8F3D1E", "#3B6E4C", "#5B4A8A",
];

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function fnv1a(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function deriveDeviceTag(deviceId: string): DeviceIdentity {
  const clean = deviceId.trim().slice(0, 128) || "anonymous-device";
  const h1 = fnv1a(clean);
  const h2 = fnv1a(`${clean}:handle`);
  const h3 = fnv1a(`${clean}:swatch`);

  let code = "";
  let n = h1;
  for (let i = 0; i < 4; i++) {
    code += ALPHABET[n % ALPHABET.length];
    n = Math.floor(n / ALPHABET.length) + (i + 7) * 13;
  }

  const adj = ADJECTIVES[h2 % ADJECTIVES.length];
  const noun = NOUNS[Math.floor(h2 / ADJECTIVES.length) % NOUNS.length];
  const accentHex = TAG_SWATCHES[h3 % TAG_SWATCHES.length];

  return {
    deviceId: clean,
    tagCode: `TAG-${code}`,
    handle: `${adj} ${noun}`,
    accentHex,
  };
}

export const DEVICE_STORAGE_KEY = "insult_archive_device_id_v1";

export function getOrCreateBrowserDeviceIdentity(): DeviceIdentity {
  if (typeof window === "undefined") {
    return deriveDeviceTag("ssr-placeholder");
  }
  let id = "";
  try {
    id = window.localStorage.getItem(DEVICE_STORAGE_KEY) || "";
  } catch {
    // ignore storage errors
  }

  if (!id) {
    const cookieMatch = document.cookie.match(new RegExp(`(?:^|; )${DEVICE_STORAGE_KEY}=([^;]+)`));
    if (cookieMatch?.[1]) {
      id = decodeURIComponent(cookieMatch[1]);
    }
  }

  if (!id) {
    const bytes = new Uint8Array(12);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
      id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    } else {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    }
  }

  try {
    window.localStorage.setItem(DEVICE_STORAGE_KEY, id);
  } catch {
    // ignore
  }
  try {
    document.cookie = `${DEVICE_STORAGE_KEY}=${encodeURIComponent(id)}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {
    // ignore
  }

  return deriveDeviceTag(id);
}
