export interface PopularCity {
  name: string;
  lat: number;
  lng: number;
}

export const POPULAR_CITIES: PopularCity[] = [
  { name: "Quetta", lat: 30.1798, lng: 66.975 },
  { name: "Islamabad", lat: 33.6844, lng: 73.0479 },
  { name: "Lahore", lat: 31.5497, lng: 74.3436 },
  { name: "Karachi", lat: 24.8607, lng: 67.0011 },
  { name: "Peshawar", lat: 34.0151, lng: 71.5249 },
];

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineDistanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestCity(lat: number, lng: number): PopularCity {
  return POPULAR_CITIES.reduce((closest, city) => {
    const closestDistance = haversineDistanceKm({ lat, lng }, closest);
    const cityDistance = haversineDistanceKm({ lat, lng }, city);
    return cityDistance < closestDistance ? city : closest;
  }, POPULAR_CITIES[0]);
}
