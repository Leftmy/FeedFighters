import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { usePostDetail } from '../hooks/usePostDetail';
import { useMutatePost } from '../hooks/useMutatePost';
import { PostDetailScreenProps } from '../navigation/types';

export function PostDetailScreen({ route }: PostDetailScreenProps) {
  const { postId } = route.params;
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const [commentText, setCommentText] = useState('');

  const {
    post,
    isPostLoading,
    comments,
    isCommentsLoading,
  } = usePostDetail(postId);

  const { createComment } = useMutatePost();

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    createComment({
      postId,
      body: commentText,
      userId: 1,
    });
    setCommentText('');
    Keyboard.dismiss();
  };

  if (isPostLoading && !post) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Post wasn't found</Text>
      </View>
    );
  }

  const likesCount =
    typeof post.reactions === 'number'
      ? post.reactions
      : post.reactions?.likes || 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={headerHeight}
    >
      <View style={styles.innerContainer}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.card}>
            <Text style={styles.author}>Автор #{post.userId}</Text>
            <Text style={styles.title}>{post.title}</Text>
            <Text style={styles.body}>{post.body}</Text>

            <View style={styles.metaRow}>
              <View style={styles.tagsContainer}>
                {post.tags?.map((tag) => (
                  <View key={tag} style={styles.tagBadge}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.reactions}>❤️ {likesCount}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Comments: ({comments.length})</Text>

          {isCommentsLoading && comments.length === 0 ? (
            <ActivityIndicator color="#2563EB" style={styles.loader} />
          ) : (
            comments.map((item) => (
              <View key={item.id} style={styles.commentCard}>
                <Text style={styles.commentUser}>
                  {item.user.fullName || item.user.username}
                </Text>
                <Text style={styles.commentBody}>{item.body}</Text>
              </View>
            ))
          )}
        </ScrollView>

        <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TextInput
            style={styles.commentInput}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Type comment..."
            placeholderTextColor="#94A3B8"
          />
          <Pressable style={styles.sendBtn} onPress={handleAddComment}>
            <Text style={styles.sendBtnText}>Send</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  innerContainer: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16, color: '#EF4444' },
  scrollContent: { padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  author: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  title: { fontSize: 20, fontWeight: '700', color: '#0F172A', marginBottom: 10 },
  body: { fontSize: 15, color: '#334155', lineHeight: 22, marginBottom: 16 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  tagBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  tagText: { fontSize: 12, color: '#475569' },
  reactions: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  loader: { marginVertical: 12 },
  commentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  commentUser: { fontSize: 13, fontWeight: '600', color: '#2563EB', marginBottom: 4 },
  commentBody: { fontSize: 14, color: '#334155' },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  sendBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 8,
  },
  sendBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});