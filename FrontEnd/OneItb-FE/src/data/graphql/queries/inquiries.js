import { gql } from '@apollo/client';

// useInquiryPage -> ejecuta GetInquiriesPage con filtros -> página de publicaciones y cursor
export const GET_INQUIRIES_PAGE = gql`
  query GetInquiriesPage($searchTerm: String, $careerId: Int, $careerIds: [Int!], $subjectIds: [Int!], $inquiryId: UUID, $authorId: UUID, $first: Int!, $after: String, $withAppeals: Boolean! = false) {
    inquiriesPage(searchTerm: $searchTerm, careerId: $careerId, careerIds: $careerIds, subjectIds: $subjectIds, inquiryId: $inquiryId, authorId: $authorId, first: $first, after: $after) {
      hasNextPage
      nextCursor
      totalCount
      items {
        id
        title
        content
        isActive
        isHiddenByModerator
        ... @include(if: $withAppeals) {
          appealCount
          appealStatus
          moderatorAppealMessage
          canAuthorEdit
        }
        fileUrl
        attachments {
          id
          fileUrl
          originalFileName
          contentType
          size
          sortOrder
        }
        publishDate
        preferAttachmentCover
        reportCount
        user {
          id
          firstName
          lastName
          avatarUrl
          role
          totalPosts
          totalComments
          totalLikesReceived
        }
        subject {
          id
          name
          code
        }
        reactions {
          id
          userId
        }
        comments {
          id
          inquiryId
          userId
          parentCommentId
          replyToUserId
          replyToUser {
            id
            firstName
            lastName
            fullName
          }
          content
          fileUrl
          attachments {
            id
            fileUrl
            originalFileName
            contentType
            size
            sortOrder
          }
          reactions {
            id
            userId
          }
          createdAt
          isActive
          isHiddenByModerator
          reportCount
          user {
            id
            firstName
            lastName
            avatarUrl
            role
            totalPosts
            totalComments
            totalLikesReceived
          }
        }
      }
    }
  }
`;

// ReactionUsersModal -> ejecuta GetInquiryReactionUsersPage -> página de usuarios que reaccionaron
export const GET_INQUIRY_REACTION_USERS_PAGE = gql`
  query GetInquiryReactionUsersPage($inquiryId: UUID!, $first: Int!, $after: String) {
    inquiryReactionUsersPage(inquiryId: $inquiryId, first: $first, after: $after) {
      hasNextPage
      nextCursor
      totalCount
      items {
        id
        firstName
        lastName
        avatarUrl
        role
      }
    }
  }
`;
