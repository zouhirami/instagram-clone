import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { View, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import { getCommentsRealtime, addComment, deleteComment } from '../../services/commentService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { deletePost } from '../../services/postService';
import PostCard from '../../components/post/PostCard';
import CommentItem from '../../components/comments/CommentItem';
import CommentInput from '../../components/comments/CommentInput';
import { useHeaderHeight } from '@react-navigation/elements';

const PostDetailScreen = ({ route, navigation }) => {
  const { post: initialPost, postId } = route.params || {};
  const [post, setPost] = useState(initialPost);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [posting, setPosting] = useState(false);
  
  const { user } = useAuth();
  const { userData } = useUser(user?.uid);
  const flatListRef = useRef(null);
  const headerHeight = useHeaderHeight();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: post?.authorUsername ? `Publications de ${post.authorUsername}` : 'Commentaires',
    });
  }, [navigation, post]);

  useEffect(() => {
    const fetchPost = async () => {
      if (!post && postId) {
        const docRef = doc(db, 'posts', postId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPost({ id: docSnap.id, ...docSnap.data() });
        }
      }
    };
    fetchPost();
  }, [postId, post]);

  useEffect(() => {
    const idToUse = post?.id || postId;
    if (!idToUse) return;

    const unsubscribe = getCommentsRealtime(idToUse, (fetchedComments) => {
      setComments(fetchedComments);
      setLoadingComments(false);
    });

    return () => unsubscribe();
  }, [post, postId]);

  const handleAddComment = async (text) => {
    if (!user) return;
    setPosting(true);
    try {
      await addComment(post.id, {
        authorId: user.uid,
        authorUsername: userData?.username || user.displayName || 'Utilisateur',
        authorAvatarUrl: userData?.avatarUrl || '',
        text,
        postAuthorId: post.authorId,
        postImageUrl: post.imageUrl
      });
      // Scroll to bottom after adding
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

  const handleMorePress = () => {
    if (post.authorId === user?.uid) {
      Alert.alert(
        "Options de la publication",
        "Que voulez-vous faire ?",
        [
          { text: "Annuler", style: "cancel" },
          { 
            text: "Supprimer", 
            style: "destructive",
            onPress: () => {
              Alert.alert(
                "Confirmer",
                "Êtes-vous sûr de vouloir supprimer cette publication ?",
                [
                  { text: "Annuler", style: "cancel" },
                  { 
                    text: "Supprimer", 
                    style: "destructive",
                    onPress: async () => {
                      try {
                        await deletePost(post.id, post.authorId, user.uid);
                        navigation.goBack();
                      } catch (err) {
                        Alert.alert("Erreur", "Impossible de supprimer la publication.");
                      }
                    }
                  }
                ]
              );
            }
          }
        ]
      );
    }
  };

  if (!post) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  const renderHeader = () => (
    <>
      <PostCard 
        post={post}
        currentUserId={user?.uid}
        onMorePress={handleMorePress}
        onUsernamePress={() => {}}
        onSharePress={() => {}}
        isDetailView={true}
      />
      <View style={styles.commentsHeader}>
        <Text style={styles.commentsHeaderText}>Commentaires</Text>
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <FlatList
        ref={flatListRef}
        data={comments}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
          <CommentItem 
            comment={item} 
            currentUserId={user?.uid}
            onDeletePress={handleDeleteComment} 
          />
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={loadingComments ? <ActivityIndicator style={{ margin: 20 }} /> : null}
      />
      <CommentInput onSubmit={handleAddComment} loading={posting} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentsHeader: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
    backgroundColor: '#000000',
  },
  commentsHeaderText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#FFF',
  },
  listContent: {
    paddingBottom: 20,
  },
});

export default PostDetailScreen;
