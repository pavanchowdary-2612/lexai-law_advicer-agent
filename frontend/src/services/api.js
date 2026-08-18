export async function fetchCountries() {
  const res = await fetch('/api/countries')
  if (!res.ok) throw new Error('Failed to load countries')
  return res.json()
}
