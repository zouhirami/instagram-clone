import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, KeyboardAvoidingView, Platform, FlatList, ActivityIndicator, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import { getCommentsRealtime, addComment, deleteComment } from '../../services/commentService';
import CommentItem from './CommentItem';
import CommentInput from './CommentInput';

const { height } = Dimensions.get('window');

const ReelCommentsModal = ({ visible, onClose, post }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const { user } = useAuth();
  const { userData } = useUser(user?.uid);
  const flatListRef = useRef(null);

  useEffect(() => {
    if (!visible || !post?.id) return;
    setLoading(true);
    const unsubscribe = getCommentsRealtime(post.id, (fetched) => {
      setComments(fetched);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [post?.id, visible]);

  const handleAddComment = async (text) => {
    if (!user || !post) return;
    setPosting(true);
    try {
      await addComment(post.id, {
        authorId: user.uid,
        authorUsername: userData?.username || user.displayName || 'Utilisateur',
        authorAvatarUrl: userData?.avatarUrl || '',
        text,
        postAuthorId: post.authorId,
        postImageUrl: post.thumbnailUrl || post.imageUrl
      });
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 300);
    } catch (error) {
      console.error(error);
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(post.id, commentId, user.uid, user.uid);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        style={styles.modalContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
        
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Commentaires</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <ActivityIndicator style={{ marginTop: 20 }} color="#FFF" />
          ) : (
            <FlatList
              ref={flatListRef}
              data={comments}
              renderItem={({ item }) => (
                <CommentItem 
                  comment={item} 
                  currentUserId={user?.uid}
                  onDeletePress={handleDeleteComment} 
                />
              )}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={<Text style={styles.emptyText}>Soyez le premier à commenter !</Text>}
            />
          )}
          
          <CommentInput onSubmit={handleAddComment} loading={posting} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  contentContainer: {
    backgroundColor: '#000000',
    height: height * 0.65,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  closeButton: {
    position: 'absolute',
    right: 15,
  },
  listContent: {
    paddingBottom: 20,
    paddingTop: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#A8A8A8',
    marginTop: 20,
  }
});

export default ReelCommentsModal;
