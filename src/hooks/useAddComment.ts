import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../api/posts';
import { queryKeys } from './usePosts';
import { StorageService } from '../services/storage';
import { Comment, CreateCommentPayload } from '../types';

export function useAddComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateCommentPayload) => {
      const localPosts = StorageService.getLocalPosts();
      const isLocalPost = localPosts.some((p) => p.id === payload.postId);

      if (isLocalPost) {
        return {
          id: Date.now(),
          body: payload.body,
          postId: payload.postId,
          user: { id: payload.userId, username: 'You' },
        };
      }

      return postsApi.createComment(payload);
    },
    onMutate: async (payload) => {
      const queryKey = queryKeys.comments.byPost(payload.postId);
      await queryClient.cancelQueries({ queryKey });

      const previousComments = queryClient.getQueryData<Comment[]>(queryKey) || [];
      const optimisticComment: Comment = {
        id: Date.now(),
        body: payload.body,
        postId: payload.postId,
        user: { id: payload.userId, username: 'You' },
        likes: 0,
      };

      StorageService.saveLocalComment(payload.postId, optimisticComment);
      queryClient.setQueryData<Comment[]>(queryKey, (old = []) => [optimisticComment, ...old]);

      return { previousComments, optimisticComment };
    },
    onError: (_error, payload, context) => {
      if (context) {
        StorageService.removeLocalComment(payload.postId, context.optimisticComment.id);
        queryClient.setQueryData(queryKeys.comments.byPost(payload.postId), context.previousComments);
      }
    },
    onSettled: (_data, _error, payload) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.byPost(payload.postId) });
    },
  });
}