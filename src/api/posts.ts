import { apiFetch } from './client';
import {
  PostsResponse,
  Post,
  CommentsResponse,
  Comment,
  CreatePostPayload,
  UpdatePostPayload,
  CreateCommentPayload,
} from '../types';

export const postsApi = {
  getPosts: async (limit = 10, skip = 0, search = ''): Promise<PostsResponse> => {
    const endpoint = search
      ? `/posts/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`
      : `/posts?limit=${limit}&skip=${skip}`;
    return apiFetch<PostsResponse>(endpoint);
  },

  getPostById: async (id: number): Promise<Post> => {
    return apiFetch<Post>(`/posts/${id}`);
  },

  getCommentsByPostId: async (postId: number): Promise<CommentsResponse> => {
    return apiFetch<CommentsResponse>(`/comments/post/${postId}`);
  },

  createPost: async (payload: CreatePostPayload): Promise<Post> => {
    return apiFetch<Post>('/posts/add', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updatePost: async (id: number, payload: UpdatePostPayload): Promise<Post> => {
    return apiFetch<Post>(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deletePost: async (id: number): Promise<Post & { isDeleted: boolean }> => {
    return apiFetch<Post & { isDeleted: boolean }>(`/posts/${id}`, {
      method: 'DELETE',
    });
  },

  createComment: async (payload: CreateCommentPayload): Promise<Comment> => {
    return apiFetch<Comment>('/comments/add', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};