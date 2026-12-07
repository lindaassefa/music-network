const USER_AGENT = "music-network/1.0 (Northeastern Web Development student project)";

export class CatalogError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let tail: Promise<void> = Promise.resolve();

function schedule<T>(task: () => Promise<T>) {
  const run = tail.then(task);
  tail = run.then(
    async () => {
      await new Promise((resolve) => setTimeout(resolve, 1100));
    },
    async () => {
      await new Promise((resolve) => setTimeout(resolve, 1100));
    },
  );
  return run;
}

async function request<T>(path: string, attempt: number): Promise<T> {
  const response = await fetch(`https://musicbrainz.org/ws/2/${path}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
  });
  if ((response.status === 503 || response.status === 429) && attempt < 4) {
    await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)));
    return request(path, attempt + 1);
  }
  if (response.status === 503 || response.status === 429) {
    throw new CatalogError(503, "MusicBrainz is busy. Wait a moment and try again.");
  }
  if (!response.ok) {
    throw new CatalogError(response.status, "MusicBrainz did not return that request.");
  }
  return (await response.json()) as T;
}

export async function musicbrainz<T>(path: string) {
  return schedule(() => request<T>(path, 0));
}
