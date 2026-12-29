import * as Network from "expo-network";

export const getIsOnline = async () => {
  const state = await Network.getNetworkStateAsync();
  return Boolean(state.isConnected && state.isInternetReachable !== false);
};
