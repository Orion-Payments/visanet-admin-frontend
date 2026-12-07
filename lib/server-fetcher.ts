export async function fetchFromAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const baseUrl = process.env.SPRING_BOOT_API_URL;
  const apiKey = process.env.VISANET_API_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error('API Configuration is missing');
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
}
