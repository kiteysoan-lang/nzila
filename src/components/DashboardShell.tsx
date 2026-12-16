import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { appConfig } from "@/config/app";

interface DashboardShellProps {
  title: string;
  eyebrow: string;
  children: ReactNode;
  navigation: Array<{ href: string; label: string; key?: string }>;
  webLayout?: boolean;
  activeKey?: string;
  onNavigate?: (key: string) => void;
}

export function DashboardShell({
  title,
  eyebrow,
  children,
  navigation,
  webLayout = false,
  activeKey,
  onNavigate,
}: DashboardShellProps) {
  return (
    <main className={`dashboard-shell${webLayout ? " web-layout" : ""}`}>
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-brand" aria-label="Accueil Nzila">
          <Image src={appConfig.logo} alt="" width={48} height={48} />
          <strong>{appConfig.name}</strong>
        </Link>
        <nav>
          {navigation.map((item) => {
            const key = item.key || item.href;
            const active = activeKey ? activeKey === key : false;
            return onNavigate ? (
              <button
                type="button"
                className={active ? "active" : ""}
                key={key}
                onClick={() => onNavigate(key)}
              >
                {item.label}
              </button>
            ) : (
              <Link
                className={active ? "active" : ""}
                href={item.href}
                key={key}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <span>{eyebrow}</span>
            <h1>{title}</h1>
          </div>
          <div className="dashboard-user">JM</div>
        </header>
        {children}
      </section>
    </main>
  );
}
