import type { QueryClient, QueryKey } from '@tanstack/react-query'

export async function invalidateQueries(queryClient: QueryClient, queryKeys: ReadonlyArray<QueryKey>) {
  await Promise.all(queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
}