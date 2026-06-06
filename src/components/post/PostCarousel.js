import React, { useState, useRef } from 'react';
import { FlatList, Dimensions, View, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';
import { TapGestureHandler, State } from 'react-native-gesture-handler';

const { width } = Dimensions.get('window');

const PostCarousel = ({ mediaUrls, onDoubleTap }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);
  
  const onScroll = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const handleDoubleTap = (event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      if (onDoubleTap) onDoubleTap();
    }
  };
  
  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={mediaUrls}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => (
          <TapGestureHandler onHandlerStateChange={handleDoubleTap} numberOfTaps={2}>
            <Image
              source={{ uri: item }}
              style={{ width, height: width }}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          </TapGestureHandler>
        )}
      />
      {/* Indicateurs de pagination */}
      {mediaUrls && mediaUrls.length > 1 && (
        <View style={styles.dotsContainer}>
          {mediaUrls.map((_, i) => (
            <View key={i} style={[
              styles.dot,
              i === activeIndex && styles.dotActive
            ]} />
          ))}
        </View>
      )}
      {/* Compteur discret en haut droite */}
      {mediaUrls && mediaUrls.length > 1 && (
        <View style={styles.counter}>
          <Text style={styles.counterText}>{activeIndex + 1}/{mediaUrls.length}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  dotsContainer: {
    flexDirection: 'row', 
    justifyContent: 'center',
    position: 'absolute', 
    bottom: 12, 
    width: '100%'
  },
  dot: {
    width: 6, 
    height: 6, 
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.6)', 
    marginHorizontal: 3
  },
  dotActive: { 
    backgroundColor: '#3897F0' 
  },
  counter: {
    position: 'absolute', 
    top: 10, 
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12, 
    paddingHorizontal: 8, 
    paddingVertical: 4
  },
  counterText: { 
    color: '#fff', 
    fontSize: 12, 
    fontWeight: '600' 
  }
});

export default PostCarousel;
