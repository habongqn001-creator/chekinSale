import React from 'react';

export function WeCareLogo() {
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-12 h-12">
        <img src="/wecare-logo.png" alt="WeCare Logo" className="w-full h-full object-contain" />
      </div>
    </div>
  );
}

export function BottomNavBtn({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full transition-colors ${active ? 'text-[#3492ab]' : 'text-gray-300 hover:text-gray-500'}`}
    >
      <div>{icon}</div>
    </button>
  );
}
