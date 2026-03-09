import React from 'react';

type PrimitiveProps = {
  children: React.ReactNode;
  className?: string;
};

export function AppCard({ children, className = '' }: PrimitiveProps) {
  return <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`.trim()}>{children}</div>;
}

export function PageSection({
  title,
  action,
  className = '',
  children,
}: PrimitiveProps & { title: string; action?: React.ReactNode }) {
  return (
    <section className={className}>
      <div className="flex items-center justify-between px-1 mb-3">
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ message, className = '' }: { message: string; className?: string }) {
  return <div className={`text-center py-10 text-gray-400 text-sm ${className}`.trim()}>{message}</div>;
}

export function StatusBadge({
  label,
  className = '',
}: {
  label: string;
  className?: string;
}) {
  return <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${className}`.trim()}>{label}</span>;
}

export function TabPanel({ active, children, className = '' }: PrimitiveProps & { active: boolean }) {
  if (!active) return null;
  return <div className={className}>{children}</div>;
}

export function ErrorState({ message }: { message: string }) {
  return <div className="text-center py-10 text-red-500 text-sm">{message}</div>;
}

export function ListSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-20 bg-gray-100 rounded-xl" />
      <div className="h-20 bg-gray-100 rounded-xl" />
      <div className="h-20 bg-gray-100 rounded-xl" />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-gray-100 rounded-lg" />
      <div className="h-24 bg-gray-100 rounded-xl" />
      <div className="h-24 bg-gray-100 rounded-xl" />
    </div>
  );
}

