import { StorageService } from './storage';
import { Post, Comment } from '../types';
import { postsApi } from '../api/posts';

export const ReconciliationService = {
  getReconciledPostById: async (id: number): Promise<Post> => {
    const deletedIds = StorageService.getDeletedPostIds();
    if (deletedIds.includes(id)) {
      throw new Error('Post deleted locally');
    }

    const localPosts = StorageService.getLocalPosts();
    const localCreated = localPosts.find((p) => p.id === id);
    if (localCreated) return localCreated;

    const serverPost = await postsApi.getPostById(id);
    const updatedPosts = StorageService.getUpdatedPosts();
    return updatedPosts[id] ? { ...serverPost, ...updatedPosts[id] } : serverPost;
  },

  getReconciledComments: async (postId: number): Promise<Comment[]> => {
    const localComments = StorageService.getLocalComments()[postId] || [];
    const localPosts = StorageService.getLocalPosts();
    const isLocalPost = localPosts.some((p) => p.id === postId);

    if (isLocalPost) {
      return localComments;
    }

    try {
      const response = await postsApi.getCommentsByPostId(postId);
      return [...localComments, ...response.comments];
    } catch {
      return localComments;
    }
  },
};