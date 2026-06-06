import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../common/Avatar';
import { getStoryViewers } from '../../services/storyService';
import { formatDate } from '../../utils/formatDate';

const StoryViewersSheet = ({ storyId, onClose }) => {
  const [viewers, setViewers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchViewers = async () => {
      try {
        const data = await getStoryViewers(storyId);
        setViewers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchViewers();
  }, [storyId]);

  return (
    <Modal
      visible={true}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
        
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <View style={styles.headerIndicator} />
            <Text style={styles.headerTitle}>Vues</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <ActivityIndicator style={{ marginTop: 20 }} color="#000" />
          ) : (
            <FlatList
              data={viewers}
              keyExtractor={(item) => item.userId}
              renderItem={({ item }) => (
                <View style={styles.viewerItem}>
                  <Avatar uri={item.avatarUrl} size={44} />
                  <View style={styles.viewerInfo}>
                    <Text style={styles.username}>{item.username || 'Utilisateur'}</Text>
                    {item.viewedAt && (
                      <Text style={styles.time}>{formatDate(item.viewedAt)}</Text>
                    )}
                  </View>
                </View>
              )}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <Text style={styles.emptyText}>Aucune vue pour l'instant</Text>
              }
            />
          )}
        </View>
      </View>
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
  },
  contentContainer: {
    backgroundColor: '#fff',
    height: '60%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
  },
  headerIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#DBDBDB',
    borderRadius: 2,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#262626',
  },
  closeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  listContent: {
    paddingBottom: 20,
    paddingTop: 10,
  },
  viewerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  viewerInfo: {
    marginLeft: 12,
  },
  username: {
    fontWeight: '600',
    fontSize: 14,
    color: '#262626',
  },
  time: {
    color: '#8E8E8E',
    fontSize: 12,
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8E8E8E',
    marginTop: 20,
  }
});

export default StoryViewersSheet;
