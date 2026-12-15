interface NetworkInformationLike {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
}

export function getNetworkConnection(): NetworkInformationLike | undefined {
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

export function isSaveDataEnabled(): boolean {
  try {
    return Boolean(getNetworkConnection()?.saveData);
  } catch {
    return false;
  }
}

export function isSlowConnection(): boolean {
  try {
    const connection = getNetworkConnection();
    return Boolean(connection?.saveData ?? connection?.effectiveType?.includes('2g'));
  } catch {
    return false;
  }
}
