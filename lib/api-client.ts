export async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);

  if (!response.ok) {
    const error = new Error('An error occurred while fetching the data.');
    // Attach extra info to the error object.
    (error as any).info = await response.json().catch(() => ({}));
    (error as any).status = response.status;
    throw error;
  }

  return response.json();
}
