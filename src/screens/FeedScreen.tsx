import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useInfinitePosts } from '../hooks/usePosts';
import { useMutatePost } from '../hooks/useMutatePost';
import { StorageService } from '../services/storage';
import { PostCard } from '../components/PostCard';
import { PostFormBottomSheet } from '../components/PostFormBottomSheet';
import { Post } from '../types';
import { FeedScreenProps } from '../navigation/types';

export function FeedScreen({ navigation }: FeedScreenProps) {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState(() => StorageService.getSearchQuery());
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useInfinitePosts(search);

  const { deletePost, savePost } = useMutatePost();

  useEffect(() => {
    StorageService.setSearchQuery(search);
  }, [search]);

  const posts = data?.pages.flatMap((page) => page.posts) || [];

  const handleCreate = () => {
    setSelectedPost(null);
    bottomSheetRef.current?.present();
  };

  const handleEdit = useCallback((post: Post) => {
    setSelectedPost(post);
    bottomSheetRef.current?.present();
  }, []);

  const handleDelete = useCallback(
    (postId: number) => {
      Alert.alert('Delete post', 'Are you sure that you want to delete this post?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePost(postId),
        },
      ]);
    },
    [deletePost]
  );

  const handleSubmitForm = useCallback(
    (payload: { title: string; body: string; tags: string[] }) => {
      savePost({
        id: selectedPost?.id,
        payload: { ...payload, userId: selectedPost?.userId || 1 },
      });
    },
    [savePost, selectedPost]
  );

  const renderItem = useCallback(
    ({ item }: { item: Post }) => (
      <PostCard
        post={item}
        onPress={() => navigation.navigate('PostDetail', { postId: item.id, title: item.title })}
        onEdit={() => handleEdit(item)}
        onDelete={() => handleDelete(item.id)}
      />
    ),
    [navigation, handleEdit, handleDelete]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Пошук постів за заголовком..."
          placeholderTextColor="#94A3B8"
          clearButtonMode="while-editing"
        />
        <Pressable style={styles.addBtn} onPress={handleCreate}>
          <Text style={styles.addBtnText}>+ Новий</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Помилка завантаження даних</Text>
          <Pressable style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryText}>Повторити</Text>
          </Pressable>
        </View>
      ) : (
        <FlashList
          data={posts}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>Постів не знайдено</Text>
            </View>
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator style={styles.loader} color="#2563EB" />
            ) : null
          }
          contentContainerStyle={styles.listPadding}
        />
      )}

      <PostFormBottomSheet
        ref={bottomSheetRef}
        initialPost={selectedPost}
        onSubmit={handleSubmitForm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', padding: 16, gap: 10, alignItems: 'center' },
  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0F172A',
  },
  addBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { color: '#EF4444', fontSize: 16, marginBottom: 12 },
  emptyText: { color: '#64748B', fontSize: 16, marginTop: 40 },
  retryBtn: { backgroundColor: '#2563EB', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
  retryText: { color: '#FFFFFF', fontWeight: '500' },
  listPadding: { paddingHorizontal: 16, paddingBottom: 20 },
  loader: { marginVertical: 16 },
});