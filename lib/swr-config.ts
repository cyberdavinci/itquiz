export const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return res.json();
};

export const swrOptions = {
  revalidateOnFocus: false,
  dedupingInterval: 5000,
};
