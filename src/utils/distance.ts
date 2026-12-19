
/**
 * Represents a geographic location using latitude and longitude.
 */
export type Coordinates = {
  latitude: number;
  longitude: number;
};

/**
 * Calculates the distance between two geographic coordinates
 * using the Haversine formula.
 *
 * @returns Distance in meters.
 */
export function distanceM(
  pointA: Coordinates,
  pointB: Coordinates,
): number {
  const earthRadiusMeters = 6_371_000;

  const toRadians = (degrees: number): number =>
    (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(
    pointB.latitude - pointA.latitude,
  );

  const longitudeDifference = toRadians(
    pointB.longitude - pointA.longitude,
  );

  const latitudeA = toRadians(pointA.latitude);
  const latitudeB = toRadians(pointB.latitude);

  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(latitudeA) *
      Math.cos(latitudeB) *
      Math.sin(longitudeDifference / 2) ** 2;

  const centralAngle =
    2 *
    Math.atan2(
      Math.sqrt(haversine),
      Math.sqrt(1 - haversine),
    );

  return earthRadiusMeters * centralAngle;
}
