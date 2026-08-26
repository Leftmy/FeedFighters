import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../api/posts';
import { queryKeys } from './usePosts';
import { StorageService } from '../services/storage';
import { CreatePostPayload, UpdatePostPayload, CreateCommentPayload } from '../types';

export function useMutatePost() {
  const queryClient = useQueryClient();

  const deletePostMutation = useMutation({
    mutationFn: (postId: number) => postsApi.deletePost(postId),
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.all });
      const previousData = queryClient.getQueriesData({ queryKey: queryKeys.posts.all });

      StorageService.addDeletedPostId(postId);
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });

      return { previousData };
    },
    onError: (_err, _variables, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });

  const savePostMutation = useMutation({
    mutationFn: async ({ id, payload }: { id?: number; payload: CreatePostPayload | UpdatePostPayload }) => {
      if (id) {
        return postsApi.updatePost(id, payload);
      }
      return postsApi.createPost(payload as CreatePostPayload);
    },
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.all });
      const previousData = queryClient.getQueriesData({ queryKey: queryKeys.posts.all });

      const optimisticPost = {
        id: id || Date.now(),
        reactions: 0,
        tags: payload.tags || [],
        title: payload.title || '',
        body: payload.body || '',
        userId: (payload as CreatePostPayload).userId || 1,
      };

      if (id) {
        StorageService.saveUpdatedPost(optimisticPost);
      } else {
        StorageService.saveLocalPost(optimisticPost);
      }

      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      return { previousData };
    },
    onError: (_err, _variables, context) => {
      context?.previousData.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: (payload: CreateCommentPayload) => postsApi.createComment(payload),
    onMutate: async (newComment) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.comments.byPost(newComment.postId) });
      const previousComments = queryClient.getQueryData(queryKeys.comments.byPost(newComment.postId));

      const optimisticComment = {
        id: Date.now(),
        body: newComment.body,
        postId: newComment.postId,
        user: { id: newComment.userId, username: 'You' },
        likes: 0,
      };

      queryClient.setQueryData(queryKeys.comments.byPost(newComment.postId), (old: any) => ({
        ...old,
        comments: [optimisticComment, ...(old?.comments || [])],
      }));

      return { previousComments };
    },
    onError: (_err, newComment, context) => {
      if (context?.previousComments) {
        queryClient.setQueryData(queryKeys.comments.byPost(newComment.postId), context.previousComments);
      }
    },
    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.byPost(variables.postId) });
    },
  });

  return {
    deletePost: deletePostMutation.mutate,
    savePost: savePostMutation.mutate,
    createComment: createCommentMutation.mutate,
  };
}