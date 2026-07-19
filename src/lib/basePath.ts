export function getBasePath(repository?: string): string {
  if (!repository) return '/'
  const name = repository.split('/')[1]
  return name ? `/${name}/` : '/'
}
