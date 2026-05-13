// Mock data
const mockUser = { id: 1, email: 'user@example.com', name: 'Test User' };
const mockToken = 'mock-jwt-token-xyz123';

const mockDocuments = [
  { id: 1, title: 'Welcome Document', content: 'This is a sample document', version: 1, updatedAt: new Date().toISOString() },
  { id: 2, title: 'Getting Started', content: 'Learn how to use DocVault', version: 2, updatedAt: new Date().toISOString() }
];

// Mock API responses with delays to simulate network
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const authAPI = {
  login: async (data) => {
    await delay();
    if (data.email && data.password) {
      return { data: { user: mockUser, token: mockToken } };
    }
    throw { response: { data: { message: 'Invalid credentials' } } };
  },
  
  register: async (data) => {
    await delay();
    return { data: { user: { id: 1, email: data.email }, token: mockToken } };
  },
  
  updateProfile: async (data) => {
    await delay();
    return { data: { ...mockUser, ...data } };
  },
  
  changePassword: async () => {
    await delay();
    return { data: { message: 'Password changed successfully' } };
  }
};

export const docsAPI = {
  getAll: async () => {
    await delay();
    return { data: mockDocuments };
  },
  
  getOne: async (id) => {
    await delay();
    const doc = mockDocuments.find(d => d.id === parseInt(id)) || mockDocuments[0];
    return { data: doc };
  },
  
  create: async (data) => {
    await delay();
    const newDoc = { id: Date.now(), ...data, version: 1, updatedAt: new Date().toISOString() };
    mockDocuments.push(newDoc);
    return { data: newDoc };
  },
  
  update: async (id, data) => {
    await delay();
    const doc = mockDocuments.find(d => d.id === parseInt(id));
    const updated = { ...doc, ...data, version: (doc?.version || 1) + 1 };
    return { data: updated };
  },
  
  delete: async (id) => {
    await delay();
    return { data: { message: `Document ${id} deleted` } };
  },
  
  getVersions: async (id) => {
    await delay();
    return { data: [
      { version: 1, timestamp: new Date().toISOString(), author: 'You' },
      { version: 2, timestamp: new Date().toISOString(), author: 'You' }
    ]};
  },
  
  compare: async (id, v1, v2) => {
    await delay();
    return { data: { differences: [], v1, v2 } };
  },
  
  restore: async (docId, versionId) => {
    await delay();
    return { data: { message: `Restored to version ${versionId}` } };
  }
};

export default {
  post: () => Promise.resolve({ data: {} }),
  get: () => Promise.resolve({ data: {} }),
  put: () => Promise.resolve({ data: {} }),
  delete: () => Promise.resolve({ data: {} })
};