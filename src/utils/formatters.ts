import { Role } from '../types';

export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function calculateGrade(score: number): { letter: string; gpa: number } {
  if (score >= 85) return { letter: 'A', gpa: 4.0 };
  if (score >= 80) return { letter: 'A-', gpa: 3.67 };
  if (score >= 75) return { letter: 'B+', gpa: 3.33 };
  if (score >= 70) return { letter: 'B', gpa: 3.0 };
  if (score >= 65) return { letter: 'B-', gpa: 2.67 };
  if (score >= 60) return { letter: 'C+', gpa: 2.33 };
  if (score >= 55) return { letter: 'C', gpa: 2.0 };
  if (score >= 50) return { letter: 'D', gpa: 1.0 };
  return { letter: 'F', gpa: 0.0 };
}

export function exportToCsv(filename: string, rows: Record<string, any>[]): void {
  if (!rows || !rows.length) {
    alert('No data available to export.');
    return;
  }

  const separator = ',';
  const keys = Object.keys(rows[0]);
  const csvContent =
    keys.join(separator) +
    '\n' +
    rows
      .map(row => {
        return keys
          .map(k => {
            let cell = row[k] === null || row[k] === undefined ? '' : row[k];
            cell = cell instanceof Date ? cell.toLocaleString() : cell.toString();
            cell = cell.replace(/"/g, '""');
            if (cell.search(/("|,|\n)/g) >= 0) {
              cell = `"${cell}"`;
            }
            return cell;
          })
          .join(separator);
      })
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export function triggerPrint(): void {
  window.print();
}

export function getRoleTheme(role: Role) {
  switch (role) {
    case 'student':
      return {
        primary: 'bg-[#102B46]',
        secondary: 'bg-teal-700',
        accentText: 'text-teal-700',
        badgeBg: 'bg-teal-100 text-teal-800 border-teal-200',
        lightBg: 'bg-teal-50',
        border: 'border-teal-200',
        name: 'Student Portal',
        colorHex: '#0f766e'
      };
    case 'faculty':
      return {
        primary: 'bg-[#1e1b4b]',
        secondary: 'bg-indigo-700',
        accentText: 'text-indigo-700',
        badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        lightBg: 'bg-indigo-50',
        border: 'border-indigo-200',
        name: 'Faculty Workspace',
        colorHex: '#4f46e5'
      };
    case 'administration':
      return {
        primary: 'bg-[#102B46]',
        secondary: 'bg-slate-700',
        accentText: 'text-[#C8A66A]',
        badgeBg: 'bg-amber-100 text-amber-900 border-amber-200',
        lightBg: 'bg-slate-50',
        border: 'border-slate-300',
        name: 'Administration Office',
        colorHex: '#C8A66A'
      };
    case 'finance':
      return {
        primary: 'bg-[#064e3b]',
        secondary: 'bg-emerald-700',
        accentText: 'text-emerald-700',
        badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        lightBg: 'bg-emerald-50',
        border: 'border-emerald-200',
        name: 'Finance & Treasury',
        colorHex: '#047857'
      };
    case 'hod':
      return {
        primary: 'bg-[#4a0404]',
        secondary: 'bg-rose-900',
        accentText: 'text-[#C8A66A]',
        badgeBg: 'bg-rose-100 text-rose-900 border-rose-200',
        lightBg: 'bg-rose-50',
        border: 'border-rose-200',
        name: 'HOD Executive Suite',
        colorHex: '#881337'
      };
    case 'clerk':
      return {
        primary: 'bg-[#451a03]',
        secondary: 'bg-amber-700',
        accentText: 'text-amber-700',
        badgeBg: 'bg-amber-100 text-amber-900 border-amber-200',
        lightBg: 'bg-amber-50',
        border: 'border-amber-200',
        name: 'Department Clerk Office',
        colorHex: '#b45309'
      };
    case 'dean':
      return {
        primary: 'bg-[#1E2E47]',
        secondary: 'bg-[#9F6E23]',
        accentText: 'text-[#9F6E23]',
        badgeBg: 'bg-amber-100 text-[#1E2E47] border-[#DDAD65]',
        lightBg: 'bg-amber-50/70',
        border: 'border-[#DDAD65]',
        name: 'Dean of Faculty Office',
        colorHex: '#9F6E23'
      };
    case 'superadmin':
      return {
        primary: 'bg-[#0f172a]',
        secondary: 'bg-sky-800',
        accentText: 'text-sky-600',
        badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
        lightBg: 'bg-slate-100',
        border: 'border-slate-400',
        name: 'System Control Directorate',
        colorHex: '#0284c7'
      };
  }
}
