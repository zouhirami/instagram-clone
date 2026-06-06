import React, { useState, useRef, useCallback } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import { Image } from 'expo-image';
import { TapGestureHandler, State } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const PostImage = ({ imageUrl, onDoubleTap }) => {
  const [showHeart, setShowHeart] = useState(false);
  const scaleValue = useRef(new Animated.Value(0)).current;

  const onSingleTap = (event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      // Single tap reserved for tags or other actions
    }
  };

  const onDoubleTapEvent = useCallback((event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      onDoubleTap();
      setShowHeart(true);
      
      Animated.sequence([
        Animated.spring(scaleValue, {
          toValue: 1,
          useNativeDriver: true,
          bounciness: 20,
        }),
        Animated.delay(500),
        Animated.timing(scaleValue, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => setShowHeart(false));
    }
  }, [onDoubleTap, scaleValue]);

  const doubleTapRef = useRef();

  return (
    <TapGestureHandler onHandlerStateChange={onSingleTap} waitFor={doubleTapRef}>
      <TapGestureHandler ref={doubleTapRef} onHandlerStateChange={onDoubleTapEvent} numberOfTaps={2}>
        <View style={styles.container}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
            cachePolicy="memory-disk"
          />
          {showHeart && (
            <Animated.View style={[styles.heartContainer, { transform: [{ scale: scaleValue }] }]}>
              <Ionicons name="heart" size={100} color="rgba(255, 255, 255, 0.9)" />
            </Animated.View>
          )}
        </View>
      </TapGestureHandler>
    </TapGestureHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width,
    height: width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: width,
    height: width,
    backgroundColor: '#FAFAFA',
  },
  heartContainer: {
    position: 'absolute',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
});

export default PostImage;
