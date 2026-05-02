import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { primaryKey } from "drizzle-orm/gel-core";

export const users = pgTable("users", {
    id: text("id").primaryKey(),
    email: text("email").notNull()
})