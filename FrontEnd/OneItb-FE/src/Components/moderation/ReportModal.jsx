import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { REPORT_INQUIRY, REPORT_COMMENT } from '../../data/graphql/mutations/moderation';

// Modal de reporte -> captura motivo con cierre Escape y envia denuncia -> dialogo
export const ReportModal = ({
  isOpen,
  onClose,
  inquiryId,
  commentId,
  targetKind = commentId ? 'comment' : 'inquiry',
  onReported,
}) => {
  const [reason, setReason] = useState('');
  const [reportInquiry, { loading: loadingInquiry, error: errorInquiry }] = useMutation(REPORT_INQUIRY);
  const [reportComment, { loading: loadingComment, error: errorComment }] = useMutation(REPORT_COMMENT);

  const loading = loadingInquiry || loadingComment;
  const error = errorInquiry || errorComment;
  const isComment = targetKind === 'comment' || Boolean(commentId);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onClose]);

  // Envio formulario -> despacha reportComment o reportInquiry y cierra -> callback
  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedReason = reason.trim();
    if (!trimmedReason) return;

    if (isComment && commentId) {
      await reportComment({
        variables: {
          commentId,
          reason: trimmedReason,
        },
      });
    } else if (inquiryId) {
      await reportInquiry({
        variables: {
          inquiryId,
          reason: trimmedReason,
        },
      });
    } else {
      return;
    }

    setReason('');
    onClose();
    onReported?.();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[0_24px_80px_rgba(2,6,23,0.55)] dark:[&_h2]:text-white dark:[&_p]:text-slate-400">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isComment ? 'Reportar comentario' : 'Reportar publicación'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isComment
                ? 'El equipo de moderación revisará el motivo y el comentario.'
                : 'El equipo de moderación revisará el motivo y la publicación.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 dark:hover:text-slate-100">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            rows={4}
            required
            placeholder="Describí el problema..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-red-500/20"
          />
          {error && <p className="text-sm text-red-600">{error.message}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !reason.trim()}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? 'Enviando...' : 'Enviar reporte'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
