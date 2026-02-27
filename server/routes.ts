import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./auth";
import passport from "passport";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const { hashPassword } = setupAuth(app);

  // Middlewares
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    next();
  };

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const existing = await storage.getUserByUsername(req.body.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const hashedPassword = await hashPassword(req.body.password);
      const user = await storage.createUser({ ...req.body, password: hashedPassword });
      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        const { password, ...safeUser } = user;
        res.status(201).json(safeUser);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    const { password, ...safeUser } = req.user as any;
    res.status(200).json(safeUser);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.status(200).send();
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not logged in" });
    const { password, ...safeUser } = req.user as any;
    res.status(200).json(safeUser);
  });

  app.put(api.auth.updateProfile.path, requireAuth, async (req, res) => {
    try {
      const updates = api.auth.updateProfile.input.parse(req.body);
      const user = await storage.updateUser((req.user as any).id, updates);
      const { password, ...safeUser } = user;
      res.status(200).json(safeUser);
    } catch (e) {
      res.status(400).json({ message: "Invalid updates" });
    }
  });

  // Users
  app.get(api.users.list.path, requireAuth, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users.map(u => {
      const { password, ...safe } = u;
      return safe;
    }));
  });

  app.get(api.users.get.path, requireAuth, async (req, res) => {
    const user = await storage.getUser(Number(req.params.id));
    if (!user) return res.status(404).json({ message: "Not found" });
    const { password, ...safe } = user;
    res.json(safe);
  });

  // Communities
  app.get(api.communities.list.path, requireAuth, async (req, res) => {
    const comms = await storage.getAllCommunities();
    res.json(comms);
  });

  app.post(api.communities.create.path, requireAuth, async (req, res) => {
    try {
      const parsed = api.communities.create.input.parse(req.body);
      const comm = await storage.createCommunity(parsed);
      await storage.joinCommunity({ communityId: comm.id, userId: (req.user as any).id, role: 'admin' });
      res.status(201).json(comm);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.communities.get.path, requireAuth, async (req, res) => {
    const comm = await storage.getCommunity(Number(req.params.id));
    if (!comm) return res.status(404).json({ message: "Not found" });
    res.json(comm);
  });

  app.post(api.communities.join.path, requireAuth, async (req, res) => {
    try {
      const member = await storage.joinCommunity({ communityId: Number(req.params.id), userId: (req.user as any).id, role: 'member' });
      res.status(200).json(member);
    } catch (e) {
      res.status(400).json({ message: "Failed to join" });
    }
  });

  app.get(api.communities.members.path, requireAuth, async (req, res) => {
    const members = await storage.getCommunityMembers(Number(req.params.id));
    res.json(members.map(m => ({
      ...m,
      user: { id: m.user.id, username: m.user.username, fullName: m.user.fullName, avatarUrl: m.user.avatarUrl }
    })));
  });

  // Posts
  app.get(api.posts.list.path, requireAuth, async (req, res) => {
    const communityId = req.query.communityId ? Number(req.query.communityId) : undefined;
    const posts = await storage.getAllPosts(communityId);
    res.json(posts.map(p => ({
      ...p,
      author: { id: p.author.id, username: p.author.username, fullName: p.author.fullName, avatarUrl: p.author.avatarUrl }
    })));
  });

  app.post(api.posts.create.path, requireAuth, async (req, res) => {
    try {
      const parsed = api.posts.create.input.parse(req.body);
      const post = await storage.createPost({ ...parsed, originalCreator: true });
      res.status(201).json(post);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.posts.get.path, requireAuth, async (req, res) => {
    const post = await storage.getPost(Number(req.params.id));
    if (!post) return res.status(404).json({ message: "Not found" });
    res.json(post);
  });

  app.delete(api.posts.delete.path, requireAuth, async (req, res) => {
    const post = await storage.getPost(Number(req.params.id));
    if (!post || post.authorId !== (req.user as any).id) return res.status(403).json({ message: "Unauthorized" });
    await storage.deletePost(post.id);
    res.status(204).send();
  });

  app.get(api.posts.comments.path, requireAuth, async (req, res) => {
    const comments = await storage.getComments(Number(req.params.id));
    res.json(comments);
  });

  app.post(api.posts.addComment.path, requireAuth, async (req, res) => {
    try {
      const parsed = api.posts.addComment.input.parse(req.body);
      const comment = await storage.createComment({ 
        postId: Number(req.params.id), 
        authorId: (req.user as any).id, 
        content: parsed.content 
      });
      const post = await storage.getPost(Number(req.params.id));
      if (post && post.authorId !== (req.user as any).id) {
        await storage.createNotification({
          userId: post.authorId,
          type: 'comment',
          content: `${(req.user as any).username} commented on your post`
        });
      }
      res.status(201).json(comment);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.posts.like.path, requireAuth, async (req, res) => {
    try {
      const like = await storage.createLike({ postId: Number(req.params.id), userId: (req.user as any).id });
      res.status(200).json(like);
    } catch (e) {
      res.status(400).json({ message: "Failed" });
    }
  });

  // Messages
  app.get(api.messages.list.path, requireAuth, async (req, res) => {
    const communityId = req.query.communityId ? Number(req.query.communityId) : undefined;
    const receiverId = req.query.receiverId ? Number(req.query.receiverId) : undefined;
    const messages = await storage.getMessages(communityId, receiverId);
    res.json(messages);
  });

  app.post(api.messages.send.path, requireAuth, async (req, res) => {
    try {
      const parsed = api.messages.send.input.parse(req.body);
      const msg = await storage.createMessage(parsed);
      res.status(201).json(msg);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Notifications
  app.get(api.notifications.list.path, requireAuth, async (req, res) => {
    const notifications = await storage.getNotifications((req.user as any).id);
    res.json(notifications);
  });

  app.patch(api.notifications.markRead.path, requireAuth, async (req, res) => {
    try {
      const n = await storage.markNotificationRead(Number(req.params.id));
      res.status(200).json(n);
    } catch (e) {
      res.status(400).json({ message: "Failed" });
    }
  });

  // Example seed data (call manually if needed or automatically on start)
  async function seedDatabase() {
    try {
      const users = await storage.getAllUsers();
      if (users.length === 0) {
        const hashed = await hashPassword("password123");
        const admin = await storage.createUser({
          username: "admin",
          password: hashed,
          fullName: "Admin Founder",
          skills: ["React", "Node.js", "Marketing"],
          startupIdea: "A platform for founders.",
          ideaPrivacy: "public",
        });
        const c1 = await storage.createCommunity({
          name: "SaaS Builders",
          description: "A community for B2B SaaS creators.",
          isPrivate: false,
          creatorId: admin.id
        });
        await storage.joinCommunity({ communityId: c1.id, userId: admin.id, role: "admin" });
        await storage.createPost({
          content: "Welcome to FoundersBond! Feel safe sharing your ideas here.",
          authorId: admin.id,
          privacy: "public",
          originalCreator: true,
        });
      }
    } catch (err) {
      console.error("Seed failed:", err);
    }
  }

  // Call seed without blocking startup
  seedDatabase().catch(console.error);

  return httpServer;
}
