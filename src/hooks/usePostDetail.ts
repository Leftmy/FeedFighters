import { useQuery, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../api/posts';
import { queryKeys } from './usePosts';
import { Post, PostsResponse } from '../types';

export function usePostDetail(postId: number) {
  const queryClient = useQueryClient();

  const postQuery = useQuery({
    queryKey: queryKeys.posts.detail(postId),
    queryFn: () => postsApi.getPostById(postId),
    placeholderData: () => {
      const cachedLists = queryClient.getQueriesData<{ pages: PostsResponse[] }>({
        queryKey: queryKeys.posts.lists(),
      });

      for (const [_, listData] of cachedLists) {
        if (!listData?.pages) continue;
        for (const page of listData.pages) {
          const found = page.posts.find((p: Post) => p.id === postId);
          if (found) return found;
        }
      }
      return undefined;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const commentsQuery = useQuery({
    queryKey: queryKeys.comments.byPost(postId),
    queryFn: () => postsApi.getCommentsByPostId(postId),
    staleTime: 0,
    gcTime: 1000 * 60 * 5,
  });

  return {
    post: postQuery.data,
    isPostLoading: postQuery.isLoading,
    postError: postQuery.error,
    comments: commentsQuery.data?.comments || [],
    isCommentsLoading: commentsQuery.isLoading,
    refetchComments: commentsQuery.refetch,
  };
}