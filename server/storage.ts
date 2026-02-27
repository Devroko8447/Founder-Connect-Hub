import { db, pool } from "./db";
import { eq, or } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import {
  users, communities, communityMembers, posts, comments, likes, messages, notifications,
  type User, type InsertUser, type Community, type InsertCommunity, type CommunityMember,
  type InsertCommunityMember, type Post, type InsertPost, type Comment, type InsertComment,
  type Like, type InsertLike, type Message, type InsertMessage, type Notification, type InsertNotification
} from "@shared/schema";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: session.Store;
  
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Communities
  createCommunity(community: InsertCommunity): Promise<Community>;
  getCommunity(id: number): Promise<Community | undefined>;
  getAllCommunities(): Promise<Community[]>;
  joinCommunity(member: InsertCommunityMember): Promise<CommunityMember>;
  getCommunityMembers(communityId: number): Promise<(CommunityMember & { user: User })[]>;

  // Posts
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: number): Promise<Post | undefined>;
  getAllPosts(communityId?: number): Promise<(Post & { author: User })[]>;
  deletePost(id: number): Promise<void>;

  // Interactions
  createComment(comment: InsertComment): Promise<Comment>;
  getComments(postId: number): Promise<Comment[]>;
  createLike(like: InsertLike): Promise<Like>;
  
  // Messages & Notifications
  createMessage(msg: InsertMessage): Promise<Message>;
  getMessages(communityId?: number, receiverId?: number): Promise<Message[]>;
  createNotification(notif: InsertNotification): Promise<Notification>;
  getNotifications(userId: number): Promise<Notification[]>;
  markNotificationRead(id: number): Promise<Notification>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createCommunity(insertComm: InsertCommunity): Promise<Community> {
    const [comm] = await db.insert(communities).values(insertComm).returning();
    return comm;
  }

  async getCommunity(id: number): Promise<Community | undefined> {
    const [comm] = await db.select().from(communities).where(eq(communities.id, id));
    return comm;
  }

  async getAllCommunities(): Promise<Community[]> {
    return await db.select().from(communities);
  }

  async joinCommunity(member: InsertCommunityMember): Promise<CommunityMember> {
    const [m] = await db.insert(communityMembers).values(member).returning();
    return m;
  }

  async getCommunityMembers(communityId: number): Promise<(CommunityMember & { user: User })[]> {
    const members = await db.select({
      member: communityMembers,
      user: users
    }).from(communityMembers)
      .leftJoin(users, eq(communityMembers.userId, users.id))
      .where(eq(communityMembers.communityId, communityId));

    return members.map(m => ({ ...m.member, user: m.user! }));
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [p] = await db.insert(posts).values(post).returning();
    return p;
  }

  async getPost(id: number): Promise<Post | undefined> {
    const [p] = await db.select().from(posts).where(eq(posts.id, id));
    return p;
  }

  async getAllPosts(communityId?: number): Promise<(Post & { author: User })[]> {
    const query = db.select({
      post: posts,
      author: users
    }).from(posts)
      .leftJoin(users, eq(posts.authorId, users.id));

    const results = await (communityId 
      ? query.where(eq(posts.communityId, communityId)) 
      : query.where(or(eq(posts.privacy, "public"), eq(posts.privacy, "private")))); 
    
    const filteredResults = communityId 
      ? results.filter(r => r.post.communityId === communityId)
      : results.filter(r => r.post.communityId === null);
      
    return filteredResults.map(r => ({ ...r.post, author: r.author! }));
  }

  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [c] = await db.insert(comments).values(comment).returning();
    return c;
  }

  async getComments(postId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.postId, postId));
  }

  async createLike(like: InsertLike): Promise<Like> {
    const [l] = await db.insert(likes).values(like).returning();
    return l;
  }

  async createMessage(msg: InsertMessage): Promise<Message> {
    const [m] = await db.insert(messages).values(msg).returning();
    return m;
  }

  async getMessages(communityId?: number, receiverId?: number): Promise<Message[]> {
    let query = db.select().from(messages);
    if (communityId) {
      query = query.where(eq(messages.communityId, communityId)) as any;
    } else if (receiverId) {
      query = query.where(or(eq(messages.receiverId, receiverId), eq(messages.senderId, receiverId))) as any;
    }
    return await query;
  }

  async createNotification(notif: InsertNotification): Promise<Notification> {
    const [n] = await db.insert(notifications).values(notif).returning();
    return n;
  }

  async getNotifications(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId));
  }

  async markNotificationRead(id: number): Promise<Notification> {
    const [n] = await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id)).returning();
    return n;
  }
}

export const storage = new DatabaseStorage();
