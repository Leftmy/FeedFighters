import { InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../api/posts';
import { queryKeys } from './usePosts';
import { StorageService } from '../services/storage';
import { CreatePostPayload, Post, PostsResponse, UpdatePostPayload } from '../types';
import { useAddComment } from './useAddComment';

type PostsCache = InfiniteData<PostsResponse>;

function updatePostPages(
  data: PostsCache | undefined,
  updater: (posts: Post[], pageIndex: number) => Post[],
): PostsCache | undefined {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page, pageIndex) => ({
      ...page,
      posts: updater(page.posts, pageIndex),
    })),
  };
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePostPayload) => postsApi.createPost(payload),
    onMutate: async (payload) => {
      const listKey = queryKeys.posts.lists();
      await queryClient.cancelQueries({ queryKey: listKey });
      const previousLists = queryClient.getQueriesData<PostsCache>({ queryKey: listKey });
      const optimisticPost: Post = {
        id: -Date.now(),
        title: payload.title,
        body: payload.body,
        tags: payload.tags,
        reactions: 0,
        userId: payload.userId,
      };

      StorageService.saveLocalPost(optimisticPost);
      queryClient.setQueriesData<PostsCache>({ queryKey: listKey }, (data) =>
        updatePostPages(data, (posts, pageIndex) =>
          pageIndex === 0 ? [optimisticPost, ...posts] : posts,
        ),
      );

      return { previousLists, optimisticPost };
    },
    onError: (_error, _payload, context) => {
      if (!context) return;
      StorageService.removeLocalPost(context.optimisticPost.id);
      context.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.lists() });
    },
  });
}

export function useEditPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdatePostPayload }) =>
      postsApi.updatePost(id, payload),
    onMutate: async ({ id, payload }) => {
      const listKey = queryKeys.posts.lists();
      await queryClient.cancelQueries({ queryKey: listKey });
      const previousLists = queryClient.getQueriesData<PostsCache>({ queryKey: listKey });
      const previousPost = previousLists
        .flatMap(([, data]) => data?.pages.flatMap((page) => page.posts) || [])
        .find((post) => post.id === id) || queryClient.getQueryData<Post>(queryKeys.posts.detail(id));
      
      const optimisticPost: Post = {
        ...(previousPost || {
          id,
          title: '',
          body: '',
          tags: [],
          reactions: 0,
          userId: 1,
        }),
        ...payload,
        id,
      };
      const previousUpdated = StorageService.getUpdatedPosts()[id];

      StorageService.saveUpdatedPost(optimisticPost);
      queryClient.setQueriesData<PostsCache>({ queryKey: listKey }, (data) =>
        updatePostPages(data, (posts) =>
          posts.map((post) => (post.id === id ? optimisticPost : post)),
        ),
      );
      queryClient.setQueryData(queryKeys.posts.detail(id), optimisticPost);

      return { previousLists, previousPost, previousUpdated };
    },
    onError: (_error, variables, context) => {
      if (!context) return;
      if (context.previousPost) {
        StorageService.saveUpdatedPost(context.previousPost);
      } else if (context.previousUpdated) {
        StorageService.saveUpdatedPost({ id: variables.id, ...context.previousUpdated } as Post);
      } else {
        StorageService.removeUpdatedPost(variables.id);
      }
      context.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
      queryClient.setQueryData(queryKeys.posts.detail(variables.id), context.previousPost);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.lists() });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => postsApi.deletePost(postId),
    onMutate: async (postId) => {
      const listKey = queryKeys.posts.lists();
      await queryClient.cancelQueries({ queryKey: listKey });
      const previousLists = queryClient.getQueriesData<PostsCache>({ queryKey: listKey });
      const previousPost = previousLists
        .flatMap(([, data]) => data?.pages.flatMap((page) => page.posts) || [])
        .find((post) => post.id === postId);

      StorageService.addDeletedPostId(postId);
      queryClient.setQueriesData<PostsCache>({ queryKey: listKey }, (data) =>
        updatePostPages(data, (posts) => posts.filter((post) => post.id !== postId)),
      );
      queryClient.removeQueries({ queryKey: queryKeys.posts.detail(postId) });

      return { previousLists, previousPost };
    },
    onError: (_error, postId, context) => {
      if (!context) return;
      StorageService.removeDeletedPostId(postId);
      context.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
      if (context.previousPost) {
        queryClient.setQueryData(queryKeys.posts.detail(postId), context.previousPost);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.lists() });
    },
  });
}

export function useMutatePost() {
  const createPost = useCreatePost();
  const editPost = useEditPost();
  const deletePost = useDeletePost();
  const addComment = useAddComment();

  return {
    deletePost: deletePost.mutate,
    savePost: (variables: { id?: number; payload: CreatePostPayload | UpdatePostPayload }) => {
      if (variables.id !== undefined) {
        editPost.mutate({ id: variables.id, payload: variables.payload });
      } else {
        createPost.mutate(variables.payload as CreatePostPayload);
      }
    },
    createComment: addComment.mutate,
  };
}