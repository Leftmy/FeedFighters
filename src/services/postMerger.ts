import { StorageService } from './storage';
import { Post } from '../types';

export function mergePostsWithLocalState(
  serverPosts: Post[],
  isFirstPage = false,
  searchQuery = ''
): Post[] {
  const deletedIds = new Set(StorageService.getDeletedPostIds());
  const updatedPosts = StorageService.getUpdatedPosts();
  const localPosts = StorageService.getLocalPosts();

  const processedServerPosts = serverPosts
    .filter((p) => !deletedIds.has(p.id))
    .map((p) => ({ ...p, ...updatedPosts[p.id] }));

  if (!isFirstPage) {
    return processedServerPosts;
  }

  const query = searchQuery.trim().toLowerCase();
  const filteredLocalPosts = localPosts
    .filter((p) => !deletedIds.has(p.id))
    .filter(
      (p) =>
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.body.toLowerCase().includes(query)
    );

  return [...filteredLocalPosts, ...processedServerPosts];
}