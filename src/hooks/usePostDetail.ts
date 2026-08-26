import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './usePosts';
import { Post, PostsResponse } from '../types';
import { ReconciliationService } from '../services/reconciliation';
import { StorageService } from '../services/storage';
import { useComments } from './useComments';

export function usePostDetail(postId: number) {
  const queryClient = useQueryClient();

  const postQuery = useQuery({
    queryKey: queryKeys.posts.detail(postId),
    queryFn: () => ReconciliationService.getReconciledPostById(postId),
    initialData: () => {
      const localPosts = StorageService.getLocalPosts();
      const localFound = localPosts.find((p) => p.id === postId);
      if (localFound) return localFound;

      const cachedLists = queryClient.getQueriesData<{ pages: PostsResponse[] }>({
        queryKey: queryKeys.posts.lists(),
      });

      for (const [_, listData] of cachedLists) {
        if (!listData?.pages) continue;
        for (const page of listData.pages) {
          const found = page.posts.find((p: Post) => p.id === postId);
          if (found) {
            const updated = StorageService.getUpdatedPosts()[postId];
            return updated ? { ...found, ...updated } : found;
          }
        }
      }
      return undefined;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });

  const commentsQuery = useComments(postId);

  return {
    post: postQuery.data,
    isPostLoading: postQuery.isLoading,
    postError: postQuery.error,
    comments: commentsQuery.data || [],
    isCommentsLoading: commentsQuery.isLoading,
    refetchComments: commentsQuery.refetch,
  };
}