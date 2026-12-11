'use client';

import { useState, type ReactNode } from 'react';
import DashboardHeader from './dashboard-header';
import DashboardSidebar from './dashboard-sidebar';

export default function DashboardShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="dash-layout">
      <DashboardSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="dash-main-column">
        <DashboardHeader onOpenSidebar={() => setMobileOpen(true)} />
        <main className="dash-content">{children}</main>
        <footer className="dash-footer">
          <span>© {new Date().getFullYear()} Haliyora English Course (HEC) · Online Learning Dashboard</span>
          <span>Learn With Heart · Bahasa Inggris Online &amp; Tatap Muka</span>
        </footer>
      </div>
    </div>
  );
}
