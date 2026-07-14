import { Image } from 'expo-image';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { radius } from '@/shared/theme';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Flight {
  id: number;
  imageUri: string;
  from: Rect;
  to: Rect;
}

interface FlyToCartContextValue {
  /** Launch a cover flying from `from` to the registered cart button. No-op without a target. */
  fly: (imageUri: string, from: Rect) => void;
  /** CartButton registers a lazy measurer so the target position is fresh at launch time. */
  registerTarget: (measure: (() => Promise<Rect | null>) | null) => void;
}

/** Default no-op: components work (and test) fine without the provider mounted. */
const FlyToCartContext = createContext<FlyToCartContextValue>({
  fly: () => undefined,
  registerTarget: () => undefined,
});

export function useFlyToCart() {
  return useContext(FlyToCartContext);
}

const FLIGHT_DURATION_MS = 650;

export function FlyToCartProvider({ children }: { children: React.ReactNode }) {
  const targetMeasurer = useRef<(() => Promise<Rect | null>) | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const flightId = useRef(0);
  // a11y: users who ask the OS for less motion get none — the badge still confirms the add
  const reducedMotion = useReducedMotion();

  const registerTarget = useCallback((measure: (() => Promise<Rect | null>) | null) => {
    targetMeasurer.current = measure;
  }, []);

  const fly = useCallback(
    (imageUri: string, from: Rect) => {
      if (reducedMotion) return;
      void (async () => {
        const to = await targetMeasurer.current?.();
        if (!to) return; // no cart button on screen — silently skip the flourish
        flightId.current += 1;
        setFlight({ id: flightId.current, imageUri, from, to });
      })();
    },
    [reducedMotion],
  );

  const value = useMemo(() => ({ fly, registerTarget }), [fly, registerTarget]);

  return (
    <FlyToCartContext.Provider value={value}>
      {children}
      {flight ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <FlyingCover key={flight.id} flight={flight} onDone={() => setFlight(null)} />
        </View>
      ) : null}
    </FlyToCartContext.Provider>
  );
}

function FlyingCover({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const progress = useSharedValue(0);

  // launch immediately on mount; runOnJS hands cleanup back to React
  progress.value = withTiming(
    1,
    { duration: FLIGHT_DURATION_MS, easing: Easing.in(Easing.cubic) },
    (finished) => {
      if (finished) runOnJS(onDone)();
    },
  );

  const style = useAnimatedStyle(() => {
    const { from, to } = flight;
    const scale = interpolate(progress.value, [0, 1], [1, 0.12]);
    // scale shrinks around the center, so track center-to-center
    const x = interpolate(progress.value, [0, 1], [from.x + from.width / 2, to.x + to.width / 2]);
    const y = interpolate(progress.value, [0, 1], [from.y + from.height / 2, to.y + to.height / 2]);

    return {
      position: 'absolute',
      left: x - from.width / 2,
      top: y - from.height / 2,
      width: from.width,
      height: from.height,
      borderRadius: radius.md,
      overflow: 'hidden',
      opacity: interpolate(progress.value, [0, 0.85, 1], [1, 0.9, 0]),
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View style={style} testID="fly-to-cart-overlay">
      <Image source={{ uri: flight.imageUri }} style={styles.image} contentFit="cover" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
});
