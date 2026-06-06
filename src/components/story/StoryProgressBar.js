import React from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const StoryProgressBar = ({ count, currentIndex, progress }) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.segmentContainer}>
          <View style={styles.segmentBg} />
          <Animated.View style={[
            styles.segmentFill,
            {
              width: i < currentIndex ? '100%'
                : i === currentIndex ? progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%']
                  })
                : '0%'
            }
          ]} />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    paddingHorizontal: 8, 
    paddingTop: 8, 
    gap: 4 
  },
  segmentContainer: { 
    flex: 1, 
    height: 2, 
    borderRadius: 1, 
    overflow: 'hidden' 
  },
  segmentBg: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: 'rgba(255,255,255,0.4)' 
  },
  segmentFill: { 
    height: '100%', 
    backgroundColor: '#FFFFFF' 
  }
});

export default StoryProgressBar;
