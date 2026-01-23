# Apollo Federation Project

A full-stack microservices application demonstrating **Apollo Federation** with GraphQL. This project implements a federated GraphQL architecture with separate user and post services, unified through an Apollo Gateway, and a React frontend.

## 🏗️ Architecture

This project follows a microservices architecture with Apollo Federation:

```
┌─────────────────┐
│   React Client  │ (Port 3000)
│   (Vite + React)│
└────────┬────────┘
         │
         ↓ /graphql (proxy)
┌─────────────────┐
│ Apollo Gateway  │ (Port 4000)
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌────────┐ ┌────────┐
│ Users  │ │ Posts  │
│Service │ │Service │
│:4001   │ │:4002   │
└────────┘ └────────┘
```

### Components

- **Apollo Gateway** (`apollo-gateway/`) - Federates subgraphs and provides a unified GraphQL API
- **User Service** (`user-service/`) - Manages user data and operations
- **Post Service** (`post-service/`) - Manages posts with references to users
- **Frontend** (`front-end/`) - React application with Vite for interacting with the federated API

## 🚀 Features

- **Federated GraphQL Schema**: Users and Posts services compose into a unified graph
- **Type Extension**: Post service extends the User type to add a `posts` field
- **Entity References**: Cross-service relationships using `@key` directives
- **Full CRUD Operations**: Create, read, and delete users and posts
- **Modern React Frontend**: Built with React 18 and Vite
- **Real-time Updates**: Fetch and display federated data seamlessly

## 📋 Prerequisites

- Node.js (v14.15.0 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/pouyan6/apollo-federation-project.git
   cd apollo-federation-project
   ```

2. **Install dependencies for all services**
   ```bash
   # Install gateway dependencies
   cd apollo-gateway
   npm install

   # Install user service dependencies
   cd ../user-service
   npm install

   # Install post service dependencies
   cd ../post-service
   npm install

   # Install frontend dependencies
   cd ../front-end
   npm install
   ```

## 🏃 Running the Application

You need to start all services in the correct order:

### Option 1: Manual Start (Recommended for Development)

1. **Start User Service** (Terminal 1)
   ```bash
   cd user-service
   npm start
   # Users service ready at http://localhost:4001/
   ```

2. **Start Post Service** (Terminal 2)
   ```bash
   cd post-service
   npm start
   # Posts service ready at http://localhost:4002/
   ```

3. **Start Apollo Gateway** (Terminal 3)
   ```bash
   cd apollo-gateway
   npm start
   # Gateway ready at http://localhost:4000/
   ```

4. **Start Frontend** (Terminal 4)
   ```bash
   cd front-end
   npm run dev
   # Frontend running at http://localhost:3000/
   ```

### Option 2: Using Concurrently (if configured)

Add a root `package.json` with:
```json
{
  "scripts": {
    "start": "concurrently \"cd user-service && npm start\" \"cd post-service && npm start\" \"cd apollo-gateway && npm start\" \"cd front-end && npm run dev\""
  }
}
```

## 🔍 GraphQL Schema

### User Service Schema

```graphql
type User @key(fields: "id") {
  id: ID!
  name: String!
  email: String!
}

type Query {
  user(id: ID!): User
  users: [User!]!
}

type Mutation {
  addUser(name: String!, email: String!): User!
  deleteUser(id: ID!): Boolean!
}
```

### Post Service Schema

```graphql
type Post @key(fields: "id") {
  id: ID!
  title: String!
  content: String!
  author: User!
}

# Extends User from users service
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
```

## 🎯 Example Queries

Access Apollo Studio at `http://localhost:4000/` to run these queries:

### Fetch all users with their posts
```graphql
query {
  users {
    id
    name
    email
    posts {
      id
      title
      content
    }
  }
}
```

### Add a new user
```graphql
mutation {
  addUser(name: "John Doe", email: "john@example.com") {
    id
    name
    email
  }
}
```

### Add a new post
```graphql
mutation {
  addPost(
    title: "My First Post"
    content: "This is the content of my post"
    authorId: "1"
  ) {
    id
    title
    content
    author {
      name
    }
  }
}
```

### Delete a post
```graphql
mutation {
  deletePost(id: "1")
}
```

## 📦 Technology Stack

### Backend
- **Apollo Federation** (v2.5.0) - Schema composition and gateway
- **Apollo Server** (v3.12.0) - GraphQL server implementation
- **@apollo/subgraph** (v2.5.0) - Subgraph utilities for federation
- **GraphQL** (v16.8.0) - Query language

### Frontend
- **React** (v18.2.0) - UI framework
- **Vite** (v5.0.0) - Build tool and dev server
- **Lucide React** (v0.263.1) - Icon library

## 🗂️ Project Structure

```
apollo-federation-project/
├── apollo-gateway/
│   ├── gateway.js           # Apollo Gateway configuration
│   └── package.json
├── user-service/
│   ├── users-service.js     # User subgraph implementation
│   └── package.json
├── post-service/
│   ├── posts-service.js     # Post subgraph implementation
│   └── package.json
└── front-end/
    ├── src/
    │   ├── App.jsx          # Main React component
    │   ├── main.jsx         # React entry point
    │   └── index.css        # Styles
    ├── vite.config.js       # Vite configuration with proxy
    └── package.json
```

## 🔧 Configuration

### Gateway Configuration
The gateway automatically discovers and composes subgraphs using `IntrospectAndCompose`:

```javascript
const gateway = new ApolloGateway({
  supergraphSdl: new IntrospectAndCompose({
    subgraphs: [
      { name: 'users', url: 'http://localhost:4001' },
      { name: 'posts', url: 'http://localhost:4002' }
    ]
  })
});
```

### Frontend Proxy Configuration
Vite is configured to proxy GraphQL requests to the gateway:

```javascript
server: {
  port: 3000,
  proxy: {
    '/graphql': {
      target: 'http://localhost:4000',
      changeOrigin: true
    }
  }
}
```

## 📝 Sample Data

### Users
- Alice (alice@example.com)
- Bob (bob@example.com)
- Charlie (charlie@example.com)

### Posts
- Title-1 by Alice
- Title-2 by Alice
- Title-3 by Bob

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🔗 Resources

- [Apollo Federation Documentation](https://www.apollographql.com/docs/federation/)
- [Apollo Server Documentation](https://www.apollographql.com/docs/apollo-server/)
- [GraphQL Specification](https://graphql.org/)
- [React Documentation](https://react.dev/)

## 📧 Contact

For questions or feedback, please open an issue in this repository.
