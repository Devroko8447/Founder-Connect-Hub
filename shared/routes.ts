import { z } from 'zod';
import { 
  insertUserSchema, insertCommunitySchema, insertPostSchema, insertCommentSchema, insertMessageSchema,
  users, communities, communityMembers, posts, comments, likes, messages, notifications 
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<Omit<typeof users.$inferSelect, "password">>(),
        401: errorSchemas.unauthorized,
      }
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<Omit<typeof users.$inferSelect, "password">>(),
        400: errorSchemas.validation,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: { 200: z.void() }
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: { 200: z.custom<Omit<typeof users.$inferSelect, "password">>(), 401: errorSchemas.unauthorized }
    },
    updateProfile: {
      method: 'PUT' as const,
      path: '/api/auth/profile' as const,
      input: insertUserSchema.partial(),
      responses: { 200: z.custom<Omit<typeof users.$inferSelect, "password">>() }
    }
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users' as const,
      responses: { 200: z.array(z.custom<Omit<typeof users.$inferSelect, "password">>()) }
    },
    get: {
      method: 'GET' as const,
      path: '/api/users/:id' as const,
      responses: { 200: z.custom<Omit<typeof users.$inferSelect, "password">>() }
    }
  },
  communities: {
    list: {
      method: 'GET' as const,
      path: '/api/communities' as const,
      responses: { 200: z.array(z.custom<typeof communities.$inferSelect>()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/communities' as const,
      input: insertCommunitySchema,
      responses: { 201: z.custom<typeof communities.$inferSelect>() }
    },
    get: {
      method: 'GET' as const,
      path: '/api/communities/:id' as const,
      responses: { 200: z.custom<typeof communities.$inferSelect>(), 404: errorSchemas.notFound }
    },
    join: {
      method: 'POST' as const,
      path: '/api/communities/:id/join' as const,
      responses: { 200: z.custom<typeof communityMembers.$inferSelect>() }
    },
    members: {
      method: 'GET' as const,
      path: '/api/communities/:id/members' as const,
      responses: { 200: z.array(z.custom<typeof communityMembers.$inferSelect & { user: any }>()) }
    }
  },
  posts: {
    list: {
      method: 'GET' as const,
      path: '/api/posts' as const,
      input: z.object({ communityId: z.string().optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof posts.$inferSelect & { author?: Omit<typeof users.$inferSelect, "password"> }>()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/posts' as const,
      input: insertPostSchema,
      responses: { 201: z.custom<typeof posts.$inferSelect>() }
    },
    get: {
      method: 'GET' as const,
      path: '/api/posts/:id' as const,
      responses: { 200: z.custom<typeof posts.$inferSelect>(), 404: errorSchemas.notFound }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/posts/:id' as const,
      responses: { 204: z.void() }
    },
    comments: {
      method: 'GET' as const,
      path: '/api/posts/:id/comments' as const,
      responses: { 200: z.array(z.custom<typeof comments.$inferSelect>()) }
    },
    addComment: {
      method: 'POST' as const,
      path: '/api/posts/:id/comments' as const,
      input: z.object({ content: z.string() }),
      responses: { 201: z.custom<typeof comments.$inferSelect>() }
    },
    like: {
      method: 'POST' as const,
      path: '/api/posts/:id/like' as const,
      responses: { 200: z.custom<typeof likes.$inferSelect>() }
    }
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/messages' as const,
      input: z.object({ communityId: z.string().optional(), receiverId: z.string().optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof messages.$inferSelect>()) }
    },
    send: {
      method: 'POST' as const,
      path: '/api/messages' as const,
      input: insertMessageSchema,
      responses: { 201: z.custom<typeof messages.$inferSelect>() }
    }
  },
  notifications: {
    list: {
      method: 'GET' as const,
      path: '/api/notifications' as const,
      responses: { 200: z.array(z.custom<typeof notifications.$inferSelect>()) }
    },
    markRead: {
      method: 'PATCH' as const,
      path: '/api/notifications/:id/read' as const,
      responses: { 200: z.custom<typeof notifications.$inferSelect>() }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}