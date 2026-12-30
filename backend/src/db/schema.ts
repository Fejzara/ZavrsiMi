import { pgTable, text, timestamp, uuid, integer, doublePrecision, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    ime: text("ime"),
    prezime: text("prezime"),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().
    $onUpdate(() => new Date()),
    admin: boolean("admin").default(false),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  budget: integer("budget").notNull(),
  status: text("status").notNull().default("open"),
  category: text("category"),
  location: text("location"),
  latitude: doublePrecision("latitude"),   // dodaj ovo
  longitude: doublePrecision("longitude"), // dodaj ovo
  dueDate: timestamp("due_date"),
  posterId: text("poster_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  assignedTo: text("assigned_to")
    .references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const offers = pgTable("offers", {
    id: uuid("id").defaultRandom().primaryKey(),
    taskId: uuid("task_id")
        .notNull()
        .references(() => tasks.id, { onDelete: "cascade" }),
    workerId: text("worker_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    price: integer("price").notNull(),
    message: text("message"),
    status: text("status").default("pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
    id: uuid("id").defaultRandom().primaryKey(),
    taskId: uuid("task_id")
        .notNull()
        .references(() => tasks.id, { onDelete: "cascade" }),
    reviewerId: text("reviewer_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    revieweeId: text("reviewee_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
    id: uuid("id").defaultRandom().primaryKey(),
    taskId: uuid("task_id")
        .notNull()
        .references(() => tasks.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    receiverId: text("receiver_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const badges = pgTable("badges", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    icon: text("icon"),
});

export const userBadges = pgTable("user_badges", {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    badgeId: uuid("badge_id")
        .notNull()
        .references(() => badges.id, { onDelete: "cascade" }),
    earnedAt: timestamp("earned_at").notNull().defaultNow(),
});


export const usersRelations = relations(users, ({ many }) => ({
    postedTasks: many(tasks, { relationName: "poster" }),
    assignedTasks: many(tasks, { relationName: "assignedTo" }),
    offers: many(offers),
    sentMessages: many(messages, { relationName: "sender" }),
    receivedMessages: many(messages, { relationName: "receiver" }),
    reviewsGiven: many(reviews, { relationName: "reviewer" }),
    reviewsReceived: many(reviews, { relationName: "reviewee" }),
    badges: many(userBadges),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
    poster: one(users, {
        fields: [tasks.posterId],
        references: [users.id],
        relationName: "poster",
    }),
    assignedTo: one(users, {
        fields: [tasks.assignedTo],
        references: [users.id],
        relationName: "assignedTo",
    }),
    offers: many(offers),
    messages: many(messages),
    reviews: many(reviews),
}));

export const offersRelations = relations(offers, ({ one }) => ({
    task: one(tasks, {
        fields: [offers.taskId],
        references: [tasks.id],
    }),
    worker: one(users, {
        fields: [offers.workerId],
        references: [users.id],
    }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
    task: one(tasks, {
        fields: [messages.taskId],
        references: [tasks.id],
    }),
    sender: one(users, {
        fields: [messages.senderId],
        references: [users.id],
        relationName: "sender",
    }),
    receiver: one(users, {
        fields: [messages.receiverId],
        references: [users.id],
        relationName: "receiver",
    }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
    task: one(tasks, {
        fields: [reviews.taskId],
        references: [tasks.id],
    }),
    reviewer: one(users, {
        fields: [reviews.reviewerId],
        references: [users.id],
        relationName: "reviewer",
    }),
    reviewee: one(users, {
        fields: [reviews.revieweeId],
        references: [users.id],
        relationName: "reviewee",
    }),
}));

export const badgesRelations = relations(badges, ({ many }) => ({
    users: many(userBadges),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
    user: one(users, {
        fields: [userBadges.userId],
        references: [users.id],
    }),
    badge: one(badges, {
        fields: [userBadges.badgeId],
        references: [badges.id],
    }),
}));

 

export type User= typeof users.$inferSelect;
export type NewUser= typeof users.$inferInsert;

export type Task= typeof tasks.$inferSelect;
export type NewTask= typeof tasks.$inferInsert;

export type Offer= typeof offers.$inferSelect;
export type NewOffer= typeof offers.$inferInsert;

export type Review= typeof reviews.$inferSelect;
export type NewReview= typeof reviews.$inferInsert;

export type Message= typeof messages.$inferSelect;
export type NewMessage= typeof messages.$inferInsert;

export type Badge= typeof badges.$inferSelect;
export type NewBadge= typeof badges.$inferInsert;

export type UserBadge= typeof userBadges.$inferSelect;
export type NewUserBadge= typeof userBadges.$inferInsert;










