import { gql } from '@apollo/client';

// MediaComponent -> ejecuta LinkPreview para la primera URL -> metadatos para la vista previa
export const GET_LINK_PREVIEW = gql`
  query LinkPreview($url: String!) {
    linkPreview(url: $url) {
      success
      title
      description
      imageUrl
      originalUrl
      domain
    }
  }
`;
