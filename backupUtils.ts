import { BackupData, ImportValidationResult } from '../types';

export const validateBackup = (data: any): ImportValidationResult => {
  if (!data || typeof data !== 'object') {
    return { isValid: false, error: 'El archivo no contiene un objeto válido.' };
  }

  const requiredKeys: (keyof BackupData)[] = [
    'meta',
    'members',
    'memberships',
    'plans',
    'products',
    'categories',
    'sales',
    'cashSessions',
    'settings'
  ];

  for (const key of requiredKeys) {
    if (!(key in data)) {
      return { isValid: false, error: `Falta la sección requerida: ${key}` };
    }
  }

  if (data.meta?.app !== 'GYM-POS') {
    return { isValid: false, error: 'El archivo no parece ser un respaldo de este sistema.' };
  }

  return { isValid: true, data: data as BackupData };
};

export const downloadBackup = (data: BackupData) => {
  const fileName = `respaldo_gym_${new Date().toISOString().split('T')[0]}.json`;
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const href = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(href);
};
