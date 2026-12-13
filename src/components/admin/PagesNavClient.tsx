'use client'

import { Link, NavGroup, useDocumentEvents } from '@payloadcms/ui'
import { Plus } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Icon } from '../Icons'

type Props = {
  adminRoute: string
  pages: { id: number | string; label: string }[]
  canCreate: boolean
  isOpen?: boolean
}

type NavLink = {
  id: string
  label: string
  href: string
  isCreateAction?: boolean
}

export function PagesNavClient({ adminRoute, pages, canCreate, isOpen }: Props) {
  const router = useRouter()
  const { mostRecentUpdate } = useDocumentEvents()

  // Payload reports draft saves, publication, and creation through this provider.
  useEffect(() => {
    if (mostRecentUpdate?.entitySlug === 'pages') router.refresh()
  }, [mostRecentUpdate, router])

  const links: NavLink[] = pages.map(({ id, label }) => ({
    id: `nav-page-${id}`,
    label,
    href: `${adminRoute}/collections/pages/${id}`,
  }))
  if (canCreate) links.push({
    id: 'nav-page-create',
    label: 'Create new page',
    href: `${adminRoute}/collections/pages/create`,
    isCreateAction: true,
  })

  return <AdminNavGroup label="Pages" links={links} isOpen={isOpen} />
}

export function AdminNavGroup({ label, links, isOpen }: {
  label: string
  links: NavLink[]
  isOpen?: boolean
}) {
  const pathname = usePathname()
  return <NavGroup label={label} isOpen={isOpen}>
    {links.map(({ id, label, href, isCreateAction }) => {
      const active = pathname === href || pathname.startsWith(`${href}/`)
      return <Link
        className={isCreateAction ? 'nav__link nav__link--create' : 'nav__link'}
        href={href}
        id={id}
        key={id}
        prefetch={false}
        aria-current={active ? 'page' : undefined}
      >
        {active && <div className="nav__link-indicator" />}
        <span className="nav__link-label">{isCreateAction && <Plus size={14} aria-hidden="true" />}{label}</span>
      </Link>
    })}
  </NavGroup>
}

export function AnimalsNavClient({ adminRoute }: { adminRoute: string }) {
  const pathname = usePathname()
  const href = `${adminRoute}/collections/animals`
  return <Link className="nav__link nav__link--standalone" href={href} id="nav-animals" prefetch={false} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}>
    <Icon kind="paw" className="cms-nav-icon" /><span className="nav__link-label">Animals</span>
  </Link>
}
