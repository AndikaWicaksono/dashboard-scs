import { useLocation } from 'react-router-dom'
import { NAV_ITEMS, BOTTOM_NAV_ITEMS } from '@/constants/navigation'
import type { NavItem } from '@/constants/navigation'

export function useNavigation() {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  const isParentActive = (item: NavItem) => {
    if (item.children) {
      return item.children.some((child) => location.pathname.startsWith(child.path))
    }
    return location.pathname === item.path
  }

  const getCurrentPageTitle = () => {
    const allItems = [...NAV_ITEMS, ...BOTTOM_NAV_ITEMS]
    for (const item of allItems) {
      if (item.path === location.pathname) return item.label
      if (item.children) {
        for (const child of item.children) {
          if (child.path === location.pathname) return child.label
        }
      }
    }
    return 'Dashboard'
  }

  const getCurrentPageBreadcrumb = () => {
    const allItems = [...NAV_ITEMS, ...BOTTOM_NAV_ITEMS]
    for (const item of allItems) {
      if (item.path === location.pathname) return [item.label]
      if (item.children) {
        for (const child of item.children) {
          if (child.path === location.pathname) return [item.label, child.label]
        }
      }
    }
    return ['Dashboard']
  }

  return { isActive, isParentActive, getCurrentPageTitle, getCurrentPageBreadcrumb, pathname: location.pathname }
}
