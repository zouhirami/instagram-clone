import React, { useState, useEffect } from 'react';
import { 
  View,
  TextInput, 
  TouchableOpacity, 
  Text,
  StyleSheet, 
  Platform,
  Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickImageFromGallery, pickImageFromCamera } from '../../services/mediaService';

const MessageInput = ({ onSend, onSendImage }) => {
  const [text, setText] = useState('');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardVisible(true);
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleSend = () => {
    if (text.trim() === '') return;
    onSend(text.trim());
    setText('');
  };

  const handleCameraPress = async () => {
    try {
      const uri = await pickImageFromCamera();
      if (uri && onSendImage) {
        onSendImage(uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
    }
  };

  const handleGalleryPress = async () => {
    try {
      const uri = await pickImageFromGallery();
      if (uri && onSendImage) {
        onSendImage(uri);
      }
    } catch (error) {
      console.error('Gallery error:', error);
    }
  };

  const hasText = text.trim().length > 0;

  // Manage padding dynamically without KeyboardAvoidingView
  const closedPadding = Math.max(12, insets.bottom);
  // We use keyboardHeight on all platforms since adjustResize isn't working as expected.
  // On Android edge-to-edge, the keyboard sits above the navigation bar, so we add insets.bottom
  // to correctly push the input above the absolute height of the keyboard.
  const openPadding = keyboardHeight > 0 
    ? (Platform.OS === 'android' ? keyboardHeight + insets.bottom : keyboardHeight) 
    : 12;
  const bottomPadding = keyboardVisible ? openPadding : closedPadding;

  return (
    <View style={[styles.container, { paddingBottom: bottomPadding }]}>
      <View style={styles.inputWrapper}>
        <TouchableOpacity style={styles.cameraButton} onPress={handleCameraPress}>
          <Ionicons name="camera" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Message..."
          placeholderTextColor="#8E8E8F"
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
        />

          {hasText ? (
            <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
              <Text style={styles.sendButtonText}>Envoyer</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.rightIcons}>
              <TouchableOpacity style={styles.insideIconButton}>
                <Ionicons name="mic-outline" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.insideIconButton} onPress={handleGalleryPress}>
                <Ionicons name="image-outline" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.insideIconButton}>
                <Ionicons name="happy-outline" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000000',
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  cameraButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0095F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#262626',
    borderRadius: 22,
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 4,
    minHeight: 44,
  },
  textInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    paddingTop: Platform.OS === 'ios' ? 10 : 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 8,
    maxHeight: 120,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
  },
  insideIconButton: {
    paddingHorizontal: 8,
  },
  sendButton: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#0095F6',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MessageInput;
