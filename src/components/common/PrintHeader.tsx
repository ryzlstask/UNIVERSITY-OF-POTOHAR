import React from 'react';
import { UOPLogo } from './UOPLogo';

interface PrintHeaderProps {
  documentTitle: string;
  referenceNo?: string;
  department?: string;
  issueDate?: string;
}

export const PrintHeader: React.FC<PrintHeaderProps> = ({
  documentTitle,
  referenceNo = `UOP/DOC/${new Date().getFullYear()}/001`,
  department = 'Office of the Registrar & Examinations',
  issueDate = new Date().toLocaleDateString('en-GB')
}) => {
  return (
    <div className="hidden print:block mb-6 border-b-2 border-slate-900 pb-4 text-slate-900">
      <div className="flex items-center justify-between">
        <UOPLogo size="md" variant="dark" />
        <div className="text-right text-xs">
          <p className="font-bold uppercase tracking-wider">{department}</p>
          <p className="text-[11px] text-slate-600">Ref: {referenceNo}</p>
          <p className="text-[11px] text-slate-600">Date of Issue: {issueDate}</p>
        </div>
      </div>
      <div className="mt-4 pt-2 border-t border-slate-300 text-center">
        <h2 className="font-serif text-xl font-bold uppercase tracking-wider">{documentTitle}</h2>
        <p className="text-xs text-slate-600 italic">Official University Document — Verified by UOP ERP System</p>
      </div>
    </div>
  );
};
