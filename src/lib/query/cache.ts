import type { QueryClient, QueryKey } from "@tanstack/react-query";

export const setCacheData = <TData,>(queryClient: QueryClient, queryKey: QueryKey, data: TData) => {
  queryClient.setQueryData(queryKey, data);
};

export const staleInBackground = (queryClient: QueryClient, queryKey: QueryKey) => {
  void queryClient.invalidateQueries({ queryKey, refetchType: "none" });
};

export const prependToCacheList = <TItem,>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  item: TItem,
) => {
  queryClient.setQueryData<{ data: TItem[] }>(queryKey, (current) => ({
    data: [item, ...(current?.data ?? [])],
  }));
};

export const updateInCacheList = <TItem extends { id: string },>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  item: TItem,
) => {
  queryClient.setQueryData<{ data: TItem[] }>(queryKey, (current) => ({
    data: (current?.data ?? []).map((entry) => (entry.id === item.id ? item : entry)),
  }));
};

export const removeFromCacheList = <TItem extends { id: string },>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  id: string,
) => {
  queryClient.setQueryData<{ data: TItem[] }>(queryKey, (current) => ({
    data: (current?.data ?? []).filter((entry) => entry.id !== id),
  }));
};
