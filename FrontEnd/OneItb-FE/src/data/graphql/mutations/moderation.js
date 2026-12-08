import { gql } from '@apollo/client';

// ReportModal -> reporta una publicación con ReportInquiry -> reporte de moderación
export const REPORT_INQUIRY = gql`
  mutation ReportInquiry($inquiryId: UUID!, $reason: String!) {
    reportInquiry(inquiryId: $inquiryId, reason: $reason) {
      id
      inquiryId
      reporterId
      status
      createdAt
    }
  }
`;

// ReportModal -> reporta un comentario con ReportComment -> reporte vinculado al comentario
export const REPORT_COMMENT = gql`
  mutation ReportComment($commentId: UUID!, $reason: String!) {
    reportComment(commentId: $commentId, reason: $reason) {
      id
      inquiryId
      commentId
    }
  }
`;

// ModerationManagement -> cambia el estado con UpdateReportStatus -> recarga GET_COMMUNITY_REPORTS
export const UPDATE_REPORT_STATUS = gql`
  mutation UpdateReportStatus($reportId: UUID!, $status: String!) {
    updateReportStatus(reportId: $reportId, status: $status) {
      id
      status
    }
  }
`;
