import React from 'react';

interface CardProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, description, children }) => {
  return (
    <div className="bg-slate-800/50 rounded-xl shadow-lg p-6 border border-slate-700 max-w-4xl mx-auto w-full">
      <h2 className="text-2xl font-bold text-sky-400 mb-2">{title}</h2>
      <p className="text-slate-400 mb-6">{description}</p>
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};

export default Card;
