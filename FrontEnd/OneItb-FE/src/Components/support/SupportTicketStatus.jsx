import React from 'react';

const statuses = {
  Pending: ['Pendiente', 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100'],
  InProgress: ['En proceso', 'bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100'],
  Approved: ['Aprobado', 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100'],
  Rejected: ['Rechazado', 'bg-red-100 text-red-900 dark:bg-red-900 dark:text-red-100'],
};

export const supportTicketStatusLabel = (status) => statuses[status]?.[0] ?? status;
export const isOpenSupportTicket = ({ status }) => status === 'Pending' || status === 'InProgress';

// Estado del ticket -> aplica etiqueta y estilo accesibles -> insignia de soporte
export const SupportTicketStatus = ({ status }) => (
  <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${statuses[status]?.[1] ?? ''}`}>
    {supportTicketStatusLabel(status)}
  </span>
);
