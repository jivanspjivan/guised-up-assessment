import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

import { motion } from '../theme/tokens';

type Props = {
  style?: StyleProp<ViewStyle>;
};

export const Shimmer = memo(function Shimmer({ style }: Props) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          duration: motion.fast,
          easing: Easing.inOut(Easing.ease),
          toValue: 0.82,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          duration: motion.fast,
          easing: Easing.inOut(Easing.ease),
          toValue: 0.45,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return <Animated.View style={[style, { opacity }]} />;
});
