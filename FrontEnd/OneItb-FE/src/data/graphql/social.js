import { gql } from '@apollo/client';

// UserProfile, Feed y FollowButton -> consultan GetMyFollowedUserIds -> IDs seguidos en caché
export const GET_MY_FOLLOWED_USER_IDS = gql`
  query GetMyFollowedUserIds {
    myFollowedUserIds
  }
`;

// FollowButton -> ejecuta FollowUser -> agrega targetUserId en caché de GetMyFollowedUserIds
export const FOLLOW_USER = gql`
  mutation FollowUser($targetUserId: UUID!) {
    followUser(targetUserId: $targetUserId) {
      targetUserId
      isFollowing
    }
  }
`;

// FollowButton -> ejecuta UnfollowUser -> quita targetUserId en caché de GetMyFollowedUserIds
export const UNFOLLOW_USER = gql`
  mutation UnfollowUser($targetUserId: UUID!) {
    unfollowUser(targetUserId: $targetUserId) {
      targetUserId
      isFollowing
    }
  }
`;
