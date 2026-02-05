
import React from 'react';

interface FormSectionProps {
  title: string;
  icon?: React.ReactNode;
  iconColor?: string;
  children: React.ReactNode;
}

const FormSection: React.FC<FormSectionProps> = ({ title, icon, iconColor = 'bg-slate-100 text-slate-600', children }) => {
  return (
    <section className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="px-8 pt-8 pb-2 flex items-center gap-4">
        {icon && (
          <div className={`p-2.5 rounded-xl ${iconColor}`}>
            {icon}
          </div>
        )}
        <h3 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h3>
      </div>
      <div className="px-8 pb-8 pt-4">
        {children}
      </div>
    </section>
  );
};

export default FormSection;
