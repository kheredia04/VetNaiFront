import { useQuery } from '@tanstack/react-query';
import { ownersApi } from '../api/ownersApi';

/** All clinic owners (the /owner endpoint is not paginated). */
export function useOwners() {
  return useQuery({
    queryKey: ['owners'],
    queryFn: async () => {
      const response = await ownersApi.list();
      return response.data ?? [];
    },
  });
}
