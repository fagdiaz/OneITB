import { gql } from '@apollo/client';

export const appealStatusLabels = {
  Pending: 'Pendiente',
  EditEnabled: 'Edición habilitada',
  Resubmitted: 'Cambios en revisión',
  Approved: 'Aprobada',
  Rejected: 'Rechazada',
};

export const INQUIRY_APPEAL_FIELDS = gql`
  fragment InquiryAppealFields on Inquiry {
    id title content isActive isHiddenByModerator
    appealCount appealStatus appealReason moderatorAppealMessage canAuthorEdit
  }
`;

export const MODERATION_APPEALS = gql`
  ${INQUIRY_APPEAL_FIELDS}
  query ModerationAppeals {
    moderationAppeals {
      ...InquiryAppealFields
      user { id fullName }
    }
  }
`;

export const SUBMIT_INQUIRY_APPEAL = gql`
  ${INQUIRY_APPEAL_FIELDS}
  mutation SubmitInquiryAppeal($inquiryId: UUID!, $reason: String!) {
    submitInquiryAppeal(inquiryId: $inquiryId, reason: $reason) { ...InquiryAppealFields }
  }
`;

export const RESPOND_TO_INQUIRY_APPEAL = gql`
  ${INQUIRY_APPEAL_FIELDS}
  mutation RespondToInquiryAppeal($inquiryId: UUID!, $action: String!, $moderatorMessage: String) {
    respondToInquiryAppeal(inquiryId: $inquiryId, action: $action, moderatorMessage: $moderatorMessage) {
      ...InquiryAppealFields
    }
  }
`;

export const UPDATE_APPEALED_INQUIRY = gql`
  ${INQUIRY_APPEAL_FIELDS}
  mutation UpdateAppealedInquiry($inquiryId: UUID!, $title: String!, $content: String!) {
    updateAppealedInquiry(inquiryId: $inquiryId, title: $title, content: $content) { ...InquiryAppealFields }
  }
`;

export const COMMENT_APPEAL_FIELDS = gql`
  fragment CommentAppealFields on Comment {
    id inquiryId content isActive isHiddenByModerator
    appealCount appealStatus appealReason moderatorAppealMessage canAuthorEdit
  }
`;

export const MODERATION_COMMENT_APPEALS = gql`
  ${COMMENT_APPEAL_FIELDS}
  query ModerationCommentAppeals {
    moderationCommentAppeals {
      ...CommentAppealFields
      user { id fullName }
    }
  }
`;

export const MY_DEACTIVATED_COMMENTS = gql`
  ${COMMENT_APPEAL_FIELDS}
  query MyDeactivatedComments($inquiryId: UUID!) {
    myDeactivatedComments(inquiryId: $inquiryId) { ...CommentAppealFields }
  }
`;

export const SUBMIT_COMMENT_APPEAL = gql`
  ${COMMENT_APPEAL_FIELDS}
  mutation SubmitCommentAppeal($commentId: UUID!, $reason: String!) {
    submitCommentAppeal(commentId: $commentId, reason: $reason) { ...CommentAppealFields }
  }
`;

export const RESPOND_TO_COMMENT_APPEAL = gql`
  ${COMMENT_APPEAL_FIELDS}
  mutation RespondToCommentAppeal($commentId: UUID!, $action: String!, $moderatorMessage: String) {
    respondToCommentAppeal(commentId: $commentId, action: $action, moderatorMessage: $moderatorMessage) {
      ...CommentAppealFields
    }
  }
`;

export const UPDATE_APPEALED_COMMENT = gql`
  ${COMMENT_APPEAL_FIELDS}
  mutation UpdateAppealedComment($commentId: UUID!, $content: String!) {
    updateAppealedComment(commentId: $commentId, content: $content) { ...CommentAppealFields }
  }
`;
