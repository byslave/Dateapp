import { useEffect, useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';

export function useLocation(userId: string | undefined) {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [loading, setLoading] = useState(true);

  const requestPermission = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setPermissionGranted(status === 'granted');
    return status === 'granted';
  }, []);

  const updateLocation = useCallback(async () => {
    if (!userId) return null;

    const granted = permissionGranted || (await requestPermission());
    if (!granted) return null;

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
    setLocation(coords);

    await supabase
      .from('profiles')
      .update({
        latitude: coords.latitude,
        longitude: coords.longitude,
        last_location_update: new Date().toISOString(),
      })
      .eq('id', userId);

    return coords;
  }, [userId, permissionGranted, requestPermission]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    updateLocation().finally(() => setLoading(false));
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  return { location, permissionGranted, loading, updateLocation, requestPermission };
}
