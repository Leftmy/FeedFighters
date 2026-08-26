export interface PostReactions {
  likes: number;
  dislikes: number;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  tags: string[];
  reactions: number | PostReactions;
  views?: number;
  userId: number;
}

export interface CommentUser {
  id: number;
  username: string;
  fullName?: string;
}

export interface Comment {
  id: number;
  body: string;
  postId: number;
  user: CommentUser;
  likes?: number;
}

export interface PostsResponse {
  posts: Post[];
  total: number;
  skip: number;
  limit: number;
}

export interface CommentsResponse {
  comments: Comment[];
  total: number;
  skip: number;
  limit: number;
}

export interface CreatePostPayload {
  title: string;
  body: string;
  tags: string[];
  userId: number;
}

export interface UpdatePostPayload {
  title?: string;
  body?: string;
  tags?: string[];
}

export interface CreateCommentPayload {
  body: string;
  postId: number;
  userId: number;
}