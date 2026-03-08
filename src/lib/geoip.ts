// Simulated GeoIP data for demo purposes
export interface GeoLocation {
  ip: string;
  country: string;
  countryCode: string;
  city: string;
  lat: number;
  lng: number;
  isp: string;
  threat: 'low' | 'medium' | 'high';
}

const GEO_DATABASE: Record<string, GeoLocation> = {
  '192.168.1.100': { ip: '192.168.1.100', country: 'United States', countryCode: 'US', city: 'New York', lat: 40.7128, lng: -74.006, isp: 'Local Network', threat: 'low' },
  '10.0.0.1': { ip: '10.0.0.1', country: 'United States', countryCode: 'US', city: 'San Francisco', lat: 37.7749, lng: -122.4194, isp: 'Internal', threat: 'low' },
  '45.33.32.156': { ip: '45.33.32.156', country: 'Russia', countryCode: 'RU', city: 'Moscow', lat: 55.7558, lng: 37.6173, isp: 'ScanMe Corp', threat: 'high' },
  '185.220.101.1': { ip: '185.220.101.1', country: 'Germany', countryCode: 'DE', city: 'Berlin', lat: 52.52, lng: 13.405, isp: 'Tor Exit Node', threat: 'high' },
  '103.235.46.39': { ip: '103.235.46.39', country: 'China', countryCode: 'CN', city: 'Beijing', lat: 39.9042, lng: 116.4074, isp: 'ChinaNet', threat: 'high' },
  '91.108.56.1': { ip: '91.108.56.1', country: 'Netherlands', countryCode: 'NL', city: 'Amsterdam', lat: 52.3676, lng: 4.9041, isp: 'VPN Provider', threat: 'medium' },
  '77.88.55.80': { ip: '77.88.55.80', country: 'Russia', countryCode: 'RU', city: 'St Petersburg', lat: 59.9343, lng: 30.3351, isp: 'Yandex', threat: 'medium' },
  '178.128.0.1': { ip: '178.128.0.1', country: 'Singapore', countryCode: 'SG', city: 'Singapore', lat: 1.3521, lng: 103.8198, isp: 'DigitalOcean', threat: 'medium' },
  '212.47.228.1': { ip: '212.47.228.1', country: 'France', countryCode: 'FR', city: 'Paris', lat: 48.8566, lng: 2.3522, isp: 'Scaleway', threat: 'low' },
};

// Generate a random location for unknown IPs
function generateRandomGeo(ip: string): GeoLocation {
  const countries = [
    { country: 'Brazil', code: 'BR', city: 'São Paulo', lat: -23.5505, lng: -46.6333 },
    { country: 'India', code: 'IN', city: 'Mumbai', lat: 19.076, lng: 72.8777 },
    { country: 'Ukraine', code: 'UA', city: 'Kyiv', lat: 50.4501, lng: 30.5234 },
    { country: 'South Korea', code: 'KR', city: 'Seoul', lat: 37.5665, lng: 126.978 },
    { country: 'Nigeria', code: 'NG', city: 'Lagos', lat: 6.5244, lng: 3.3792 },
    { country: 'Iran', code: 'IR', city: 'Tehran', lat: 35.6892, lng: 51.389 },
    { country: 'Romania', code: 'RO', city: 'Bucharest', lat: 44.4268, lng: 26.1025 },
    { country: 'Vietnam', code: 'VN', city: 'Hanoi', lat: 21.0278, lng: 105.8342 },
  ];
  
  // Use IP hash for deterministic location
  const hash = ip.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const loc = countries[hash % countries.length];
  const threats: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
  
  return {
    ip,
    country: loc.country,
    countryCode: loc.code,
    city: loc.city,
    lat: loc.lat + (Math.random() - 0.5) * 2,
    lng: loc.lng + (Math.random() - 0.5) * 2,
    isp: 'Unknown ISP',
    threat: threats[hash % 3],
  };
}

export function lookupGeoIP(ip: string): GeoLocation {
  return GEO_DATABASE[ip] || generateRandomGeo(ip);
}

export function getCountryFlag(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
