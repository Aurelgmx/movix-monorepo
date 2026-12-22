import { localStore } from './storage';

export async function buildLaunchUrl(): Promise<string> {
  const baseUrl = await localStore.getServerUrl();
  const lastPath = await localStore.getLastPath();
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = lastPath.startsWith('/') ? lastPath : `/${lastPath}`;
  return `${cleanBase}${cleanPath}`;
}
