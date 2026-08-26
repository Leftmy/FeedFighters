import { useInfiniteQuery } from '@tanstack/react-query';
import { postsApi } from '../api/posts';
import { mergePostsWithLocalState } from '../services/postMerger';

export const queryKeys = {
  posts: {
    all: ['posts'] as const,
    lists: () => [...queryKeys.posts.all, 'list'] as const,
    list: (search: string) => [...queryKeys.posts.lists(), search] as const,
    details: () => [...queryKeys.posts.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.posts.details(), id] as const,
  },
  comments: {
    byPost: (postId: number) => ['comments', postId] as const,
  },
};

export function useInfinitePosts(searchQuery: string = '') {
  return useInfiniteQuery({
    queryKey: queryKeys.posts.list(searchQuery),
    queryFn: ({ pageParam = 0 }) => postsApi.getPosts(10, pageParam, searchQuery),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.posts.length;
      return nextSkip < lastPage.total ? nextSkip : undefined;
    },
    select: (data) => ({
      ...data,
      pages: data.pages.map((page, index) => ({
        ...page,
        posts: mergePostsWithLocalState(page.posts, index === 0, searchQuery),
      })),
    }),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}