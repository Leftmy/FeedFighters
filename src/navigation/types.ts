import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Feed: undefined;
  PostDetail: { postId: number; title?: string };
};

export type FeedScreenProps = NativeStackScreenProps<RootStackParamList, 'Feed'>;
export type PostDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'PostDetail'>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}