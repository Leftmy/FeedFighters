import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './usePosts';
import { ReconciliationService } from '../services/reconciliation';

export function useComments(postId: number) {
  return useQuery({
    queryKey: queryKeys.comments.byPost(postId),
    queryFn: () => ReconciliationService.getReconciledComments(postId),
    staleTime: 0,
    gcTime: 1000 * 60 * 5,
  });
}