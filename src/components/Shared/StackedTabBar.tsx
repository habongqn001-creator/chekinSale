import React, { useEffect, useRef } from 'react';

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface Props {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
}

export default function StackedTabBar({ tabs, activeTab, onTabChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (activeTabRef.current && containerRef.current) {
      const container = containerRef.current;
      const activeTabElement = activeTabRef.current;
      
      const scrollLeft = activeTabElement.offsetLeft - (container.clientWidth / 2) + (activeTabElement.clientWidth / 2);
      
      container.scrollTo({
        left: scrollLeft,
        behavior: 'smooth'
      });
    }
  }, [activeTab]);

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-20 px-2 py-2.5">
      <div 
        ref={containerRef}
        className="flex bg-gray-100 rounded-[20px] p-1.5 overflow-x-auto no-scrollbar shadow-inner items-center h-[52px]"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {tabs.map(t => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              ref={isActive ? activeTabRef : null}
              onClick={() => onTabChange(t.id)}
              className={`
                flex-shrink-0 px-3 py-2 text-[12px] font-bold rounded-xl transition-all duration-200 relative flex items-center gap-1.5 justify-center mr-1.5 last:mr-0 h-[36px]
                ${isActive 
                  ? 'bg-white text-blue-600 shadow-md -translate-y-[2px] z-10 border border-gray-200' 
                  : 'bg-gray-50 text-gray-500 translate-y-[1px] border border-gray-200/50 shadow-sm hover:bg-gray-200/50'
                }
              `}
            >
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[3px] bg-blue-600 rounded-b-full" />
              )}
              {t.icon && <div>{t.icon}</div>}
              <span className="uppercase tracking-tight whitespace-nowrap">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
