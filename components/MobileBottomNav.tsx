import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, Crop, FolderHeart, Wrench } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

const MobileBottomNav = ({ lang = 'en' }: { lang?: Language }) => {
  const t = TRANSLATIONS[lang];
  const { pathname } = useLocation();
  const tabs = [
    { to: '/', icon: Crop, label: t.navResize },
    { to: '/my-form-kit', icon: FolderHeart, label: t.navKit },
    { to: '/exam-form-dates', icon: CalendarDays, label: t.navDates },
    { to: '/#form-tools', icon: Wrench, label: t.navTools },
  ];

  return (
    <nav aria-label="Quick links" className="lg:hidden fixed bottom-0 inset-x-0 bg-card/95 backdrop-blur-md border-t border-rule z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-stretch">
        {tabs.map(({ to, icon: Icon, label }) => {
          const isActive = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-1 flex-1 py-2.5 transition-colors ${isActive ? 'text-signal' : 'text-muted'}`}
            >
              {isActive && <span className="absolute top-0 inset-x-5 h-0.5 bg-signal" />}
              <Icon size={19} strokeWidth={isActive ? 2.4 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
