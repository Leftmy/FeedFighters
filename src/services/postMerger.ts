import { StorageService } from './storage';

export function mergePostsWithLocalState(serverPosts: any[]) {
  const deletedIds = new Set(StorageService.getDeletedPostIds());
  const updatedPosts = StorageService.getUpdatedPosts();
  const localPosts = StorageService.getLocalPosts();

  const processedServerPosts = serverPosts
    .filter((p) => !deletedIds.has(p.id))
    .map((p) => updatedPosts[p.id] || p);

  const filteredLocalPosts = localPosts.filter((p) => !deletedIds.has(p.id));

  return [...filteredLocalPosts, ...processedServerPosts];
}