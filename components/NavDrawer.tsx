'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavItem = { href: string; label: string; icon: string; tone?: 'warning' };

const SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Operação',
    items: [
      { href: '/', label: 'Dashboard', icon: 'dashboard' },
      { href: '/network-log', label: 'Monitor de Tráfego', icon: 'monitoring' },
      { href: '/settlements', label: 'Liquidação Base II', icon: 'event_available' },
    ],
  },
  {
    title: 'Cadastro',
    items: [
      { href: '/cards', label: 'Simulador de Cartões', icon: 'credit_card' },
      { href: '/bins', label: 'Switching (BINs)', icon: 'alt_route' },
      { href: '/issuers', label: 'Emissores', icon: 'account_balance' },
    ],
  },
  {
    title: 'Ferramentas',
    items: [
      { href: '/guide', label: 'Guia e Documentação', icon: 'menu_book' },
      { href: '/chaos-lab', label: 'Laboratório de Caos', icon: 'science', tone: 'warning' },
    ],
  },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}

/** Navigation drawer (M3): item ativo em pílula com secondary-container, ripple do Material Web. */
export function NavDrawer() {
  const pathname = usePathname() ?? '/';

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Navegação principal">
      {SECTIONS.map((section) => (
        <div key={section.title} className="mb-2">
          <p className="px-4 pt-3 pb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            {section.title}
          </p>
          {section.items.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={[
                  'relative flex h-12 items-center gap-3 rounded-full px-4 text-sm font-medium transition-colors',
                  active
                    ? 'bg-secondary-container text-on-secondary-container'
                    : item.tone === 'warning'
                      ? 'text-warning hover:bg-warning-container/60'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
                ].join(' ')}
              >
                <md-ripple></md-ripple>
                <md-icon className={active ? 'filled' : undefined} style={{ fontSize: 22 }}>
                  {item.icon}
                </md-icon>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
