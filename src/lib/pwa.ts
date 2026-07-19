import { PWA_CACHE_ID } from './pwaVersion'

export async function removeOutdatedAppCaches(): Promise<string[]> {
  if (typeof caches === 'undefined') return []
  const names = await caches.keys()
  const outdated = names.filter((name) => name.startsWith('english-quest-') && !name.startsWith(PWA_CACHE_ID))
  await Promise.all(outdated.map((name) => caches.delete(name)))
  return outdated
}

export async function requestServiceWorkerUpdate(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.getRegistration()
  await registration?.update()
}
