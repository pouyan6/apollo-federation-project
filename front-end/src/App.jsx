import React, { useState, useEffect } from 'react';
import { Users, FileText, Plus, Trash2, RefreshCw } from 'lucide-react';

// GraphQL gateway endpoint (proxied or relative)
const GATEWAY_URL = '/graphql';

export default function App() {
  // Application state
  const [users, setUsers] = useState([]); // list of users with posts
  const [selectedUser, setSelectedUser] = useState(null); // currently selected user
  const [posts, setPosts] = useState([]); // posts for selected user
  const [loading, setLoading] = useState(false); // global loading flag
  const [error, setError] = useState(null); // error message

  // Form state for creating new resources
  const [newUser, setNewUser] = useState({ name: '', email: '' });
  const [newPost, setNewPost] = useState({ title: '', content: '' });

  // Helper to perform GraphQL requests
  // Accepts a query/mutation string and optional variables object
  const graphqlRequest = async (query, variables = {}) => {
    try {
      const response = await fetch(GATEWAY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables })
      });
      const result = await response.json();
      // GraphQL errors surface in result.errors
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    } catch (err) {
      // Re-throw with a consistent Error instance
      throw new Error(err.message);
    }
  };

  // Fetch all users (including their posts)
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await graphqlRequest(`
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
      `);
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a new user via GraphQL mutation
  const addUser = async () => {
    if (!newUser.name || !newUser.email) return; // simple validation

    setLoading(true);
    setError(null);
    try {
      await graphqlRequest(`
        mutation($name: String!, $email: String!) {
          addUser(name: $name, email: $email) {
            id
            name
            email
          }
        }
      `, newUser);
      // Clear form and refresh user list
      setNewUser({ name: '', email: '' });
      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete a user by id
  const deleteUser = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await graphqlRequest(`
        mutation($id: ID!) {
          deleteUser(id: $id)
        }
      `, { id });
      // Clear selection and refresh
      setSelectedUser(null);
      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a post for the selected user
  const addPost = async () => {
    if (!newPost.title || !newPost.content || !selectedUser) return; // validation

    setLoading(true);
    setError(null);
    try {
      await graphqlRequest(`
        mutation($title: String!, $content: String!, $authorId: ID!) {
          addPost(title: $title, content: $content, authorId: $authorId) {
            id
            title
            content
          }
        }
      `, { ...newPost, authorId: selectedUser.id });
      setNewPost({ title: '', content: '' });
      await fetchUsers(); // refresh to get updated posts
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete a post by id
  const deletePost = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await graphqlRequest(`
        mutation($id: ID!) {
          deletePost(id: $id)
        }
      `, { id });
      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load users on initial mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Keep posts state in sync when selectedUser or users change
  useEffect(() => {
    if (selectedUser) {
      const user = users.find(u => u.id === selectedUser.id);
      if (user) {
        setPosts(user.posts || []);
      }
    }
  }, [selectedUser, users]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with refresh */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">GraphQL Microservices Demo</h1>
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-xl font-semibold">Users</h2>
            </div>

            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium mb-3">Add New User</h3>
              <input
                type="text"
                placeholder="Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="mb-2"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="mb-3"
              />
              <button
                onClick={addUser}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <Plus size={16} />
                Add User
              </button>
            </div>

            <div className="space-y-3">
              {users.map(user => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedUser?.id === user.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {user.posts.length} post{user.posts.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete user ${user.name}?`)) {
                          deleteUser(user.id);
                        }
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-xl font-semibold">
                Posts {selectedUser && `- ${selectedUser.name}`}
              </h2>
            </div>

            {selectedUser ? (
              <>
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium mb-3">Add New Post</h3>
                  <input
                    type="text"
                    placeholder="Title"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    className="mb-2"
                  />
                  <textarea
                    placeholder="Content"
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    rows="3"
                    className="mb-3"
                  />
                  <button
                    onClick={addPost}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    <Plus size={16} />
                    Add Post
                  </button>
                </div>

                <div className="space-y-3">
                  {posts.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No posts yet</p>
                  ) : (
                    posts.map(post => (
                      <div key={post.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{post.title}</h3>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete post "${post.title}"?`)) {
                                deletePost(post.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                        <p className="text-sm text-gray-700">{post.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText size={48} className="mx-auto mb-4" style={{ opacity: 0.5 }} />
                <p>Select a user to view their posts</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}