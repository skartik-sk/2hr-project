import * as Location from 'expo-location';

export type GeoCoordinate = {
  latitude: number;
  longitude: number;
};

// Calculate distance using Haversine formula
export function getDistanceBetweenPoints(
  pointA: GeoCoordinate,
  pointB: GeoCoordinate
): number {
  const EARTH_RADIUS_METERS = 6371000;
  
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  
  const lat1Rad = toRadians(pointA.latitude);
  const lat2Rad = toRadians(pointB.latitude);
  const latDelta = toRadians(pointB.latitude - pointA.latitude);
  const lonDelta = toRadians(pointB.longitude - pointA.longitude);

  const haversineValue =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(lonDelta / 2) ** 2;
  
  const centralAngle = 2 * Math.atan2(Math.sqrt(haversineValue), Math.sqrt(1 - haversineValue));

  return EARTH_RADIUS_METERS * centralAngle;
}

export async function requestLocationAccess(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentUserPosition(): Promise<Location.LocationObject | null> {
  try {
    const hasPermission = await requestLocationAccess();
    if (!hasPermission) {
      console.warn('Location permission denied');
      return null;
    }
    
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    
    return position;
  } catch (error) {
    console.error('Error fetching location:', error);
    return null;
  }
}

export function formatDistanceDisplay(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

export function isWithinRadius(
  userPosition: GeoCoordinate,
  targetPosition: GeoCoordinate,
  radiusMeters: number
): boolean {
  const distanceToTarget = getDistanceBetweenPoints(userPosition, targetPosition);
  return distanceToTarget <= radiusMeters;
}

// Generate a location proof signature (to be replaced with actual crypto signing)
export function generateLocationProof(
  coords: GeoCoordinate,
  timestamp: number
): string {
  const dataString = `${coords.latitude},${coords.longitude},${timestamp}`;
  // This is a placeholder - in production, use proper cryptographic signing
  return Buffer.from(dataString).toString('base64');
}
