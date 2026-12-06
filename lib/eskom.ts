const API = 'https://developer.sepush.co.za/business/2.0';
export async function eskomFetch(path: string) {
  const token = process.env.STATUS_API_TOKEN;
  if (!token) throw new Error('Missing STATUS_API_TOKEN. Add your EskomSePush API token to .env.local.');
  const response = await fetch(`${API}${path}`, { headers: { token, Accept: 'application/json' }, next: { revalidate: 60 } });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error || data?.message || `EskomSePush request failed (${response.status})`);
  return data;
}
