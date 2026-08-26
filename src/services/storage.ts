import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV();

const KEYS = {
  SEARCH_QUERY: 'ui.search_query',
  DELETED_IDS: 'data.deleted_post_ids',
  LOCAL_POSTS: 'data.local_posts',
  UPDATED_POSTS: 'data.updated_posts',
};

export const StorageService = {
  getSearchQuery: (): string => storage.getString(KEYS.SEARCH_QUERY) || '',
  setSearchQuery: (query: string) => storage.set(KEYS.SEARCH_QUERY, query),

  getDeletedPostIds: (): number[] => {
    const raw = storage.getString(KEYS.DELETED_IDS);
    return raw ? JSON.parse(raw) : [];
  },
  addDeletedPostId: (id: number) => {
    const ids = StorageService.getDeletedPostIds();
    if (!ids.includes(id)) {
      storage.set(KEYS.DELETED_IDS, JSON.stringify([...ids, id]));
    }
  },

  getLocalPosts: (): any[] => {
    const raw = storage.getString(KEYS.LOCAL_POSTS);
    return raw ? JSON.parse(raw) : [];
  },
  saveLocalPost: (post: any) => {
    const posts = StorageService.getLocalPosts();
    storage.set(KEYS.LOCAL_POSTS, JSON.stringify([post, ...posts]));
  },

  getUpdatedPosts: (): Record<number, any> => {
    const raw = storage.getString(KEYS.UPDATED_POSTS);
    return raw ? JSON.parse(raw) : {};
  },
  saveUpdatedPost: (post: any) => {
    const updated = StorageService.getUpdatedPosts();
    updated[post.id] = post;
    storage.set(KEYS.UPDATED_POSTS, JSON.stringify(updated));
  },
};