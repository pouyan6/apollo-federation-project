// posts-service.js
const { ApolloServer, gql } = require('apollo-server');
const { buildSubgraphSchema } = require('@apollo/subgraph');

// Sample data
const posts = [
  { id: '1', title: 'Title-1', content: 'Content One...', authorId: '1' },
  { id: '2', title: 'Title-2', content: 'Content Two...', authorId: '1' },
  { id: '3', title: 'Title-3', content: 'Content Three...', authorId: '2' }
];

// Schema extending User type from users service
const typeDefs = gql`
  extend schema
    @link(url: "https://specs.apollo.dev/federation/v2.0",
          import: ["@key", "@external", "@requires"])

  type Post @key(fields: "id") {
    id: ID!
    title: String!
    content: String!
    author: User!
  }

  # Extend User type from users service
  type User @key(fields: "id") {
    id: ID!
    posts: [Post!]!
  }

  type Query {
    post(id: ID!): Post
    posts: [Post!]!
  }

  type Mutation {
    addPost(title: String!, content: String!, authorId: ID!): Post!
    deletePost(id: ID!): Boolean!
  }
`;

const resolvers = {
  Query: {
    post: (_, { id }) => posts.find(p => p.id === id),
    posts: () => posts
  },
  Mutation: {
    addPost: (_, { title, content, authorId }) => {
      const newPost = {
        id: String(posts.length + 1),
        title,
        content,
        authorId
      };
      posts.push(newPost);
      return newPost;
    },
    deletePost: (_, { id }) => {
      const index = posts.findIndex(p => p.id === id);
      if (index === -1) return false;
      posts.splice(index, 1);
      return true;
    }
  },
  Post: {
    author(post) {
      return { __typename: 'User', id: post.authorId };
    },
    __resolveReference(ref) {
      return posts.find(p => p.id === ref.id);
    }
  },
  User: {
    posts(user) {
      return posts.filter(p => p.authorId === user.id);
    },
    __resolveReference(user) {
      return { id: user.id };
    }
  }
};

const server = new ApolloServer({
  schema: buildSubgraphSchema({ typeDefs, resolvers })
});

server.listen({ port: 4002 }).then(({ url }) => {
  console.log(`Posts service ready at ${url}`);
});