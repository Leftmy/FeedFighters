import { MMKV } from 'react-native-mmkv';
import { Post, Comment } from '../types';

export const storage = new MMKV();

const KEYS = {
  SEARCH_QUERY: 'ui.search_query',
  DELETED_IDS: 'data.deleted_post_ids',
  LOCAL_POSTS: 'data.local_posts',
  UPDATED_POSTS: 'data.updated_posts',
  LOCAL_COMMENTS: 'data.local_comments',
};

const safeJsonParse = <T>(value: string | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export const StorageService = {
  getSearchQuery: (): string => storage.getString(KEYS.SEARCH_QUERY) || '',
  setSearchQuery: (query: string) => storage.set(KEYS.SEARCH_QUERY, query),

  getDeletedPostIds: (): number[] => safeJsonParse(storage.getString(KEYS.DELETED_IDS), []),
  addDeletedPostId: (id: number) => {
    const ids = StorageService.getDeletedPostIds();
    if (!ids.includes(id)) {
      storage.set(KEYS.DELETED_IDS, JSON.stringify([...ids, id]));
    }
  },
  removeDeletedPostId: (id: number) => {
    const ids = StorageService.getDeletedPostIds().filter((postId) => postId !== id);
    storage.set(KEYS.DELETED_IDS, JSON.stringify(ids));
  },

  getLocalPosts: (): Post[] => safeJsonParse(storage.getString(KEYS.LOCAL_POSTS), []),
  saveLocalPost: (post: Post) => {
    const posts = StorageService.getLocalPosts();
    const nextPosts = posts.some((item) => item.id === post.id)
      ? posts.map((item) => (item.id === post.id ? post : item))
      : [post, ...posts];
    storage.set(KEYS.LOCAL_POSTS, JSON.stringify(nextPosts));
  },
  removeLocalPost: (id: number) => {
    const posts = StorageService.getLocalPosts().filter((post) => post.id !== id);
    storage.set(KEYS.LOCAL_POSTS, JSON.stringify(posts));
  },

  getUpdatedPosts: (): Record<number, Partial<Post>> => 
    safeJsonParse(storage.getString(KEYS.UPDATED_POSTS), {}),
  
  saveUpdatedPost: (post: Post) => {
    const localPosts = StorageService.getLocalPosts();
    const isLocal = localPosts.some((p) => p.id === post.id);

    if (isLocal) {
      const updatedLocal = localPosts.map((p) => (p.id === post.id ? post : p));
      storage.set(KEYS.LOCAL_POSTS, JSON.stringify(updatedLocal));
    } else {
      const updated = StorageService.getUpdatedPosts();
      updated[post.id] = post;
      storage.set(KEYS.UPDATED_POSTS, JSON.stringify(updated));
    }
  },
  removeUpdatedPost: (id: number) => {
    const updated = StorageService.getUpdatedPosts();
    delete updated[id];
    storage.set(KEYS.UPDATED_POSTS, JSON.stringify(updated));
  },

  getLocalComments: (): Record<number, Comment[]> => 
    safeJsonParse(storage.getString(KEYS.LOCAL_COMMENTS), {}),
  
  saveLocalComment: (postId: number, comment: Comment) => {
    const comments = StorageService.getLocalComments();
    const postComments = comments[postId] || [];
    comments[postId] = [comment, ...postComments];
    storage.set(KEYS.LOCAL_COMMENTS, JSON.stringify(comments));
  },
  removeLocalComment: (postId: number, commentId: number) => {
    const comments = StorageService.getLocalComments();
    comments[postId] = (comments[postId] || []).filter((comment) => comment.id !== commentId);
    storage.set(KEYS.LOCAL_COMMENTS, JSON.stringify(comments));
  },
};