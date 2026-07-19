import type { AppPage } from '../app/useHashNavigation'

const items: { page: AppPage; icon: string; label: string }[] = [
  { page: 'home', icon: '🏠', label: '首頁' }, { page: 'learn', icon: '🗺️', label: '學習' },
  { page: 'review', icon: '🔁', label: '複習' }, { page: 'quiz', icon: '🧩', label: '測驗' },
  { page: 'progress', icon: '📊', label: '進度' },
]

export function BottomNav({ current, navigate }: { current: AppPage; navigate: (page: AppPage) => void }) {
  return (
    <nav className="bottom-nav" aria-label="主要導覽">
      {items.map((item) => (
        <button key={item.page} type="button" className={current === item.page ? 'active' : ''} aria-current={current === item.page ? 'page' : undefined} onClick={() => navigate(item.page)}>
          <span aria-hidden="true">{item.icon}</span><span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
