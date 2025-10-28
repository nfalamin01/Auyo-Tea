import React from 'react';

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => {
  const baseClasses = "w-full text-left p-3 rounded-md transition-colors duration-200 text-sm md:text-base whitespace-nowrap";
  const activeClasses = "bg-slate-700 text-sky-400 font-semibold";
  const inactiveClasses = "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200";

  return (
    <li>
      <button
        className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
        onClick={onClick}
      >
        {label}
      </button>
    </li>
  );
};

export default TabButton;
