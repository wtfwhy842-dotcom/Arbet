import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, real, boolean, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  role: text('role').default('user').notNull(), // 'user' or 'admin'
  plan: text('plan').default('free').notNull(), // 'free', 'premium', 'pro'
  createdAt: timestamp('created_at').defaultNow(),
});

export const bookmakers = pgTable('bookmakers', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  url: text('url'),
  isActive: boolean('is_active').default(true).notNull(),
});

export const sports = pgTable('sports', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  isActive: boolean('is_active').default(true).notNull(),
});

export const leagues = pgTable('leagues', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  sportId: integer('sport_id').references(() => sports.id).notNull(),
});

export const teams = pgTable('teams', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  sportId: integer('sport_id').references(() => sports.id).notNull(),
});

export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  sportId: integer('sport_id').references(() => sports.id).notNull(),
  leagueId: integer('league_id').references(() => leagues.id),
  homeTeamId: integer('home_team_id').references(() => teams.id).notNull(),
  awayTeamId: integer('away_team_id').references(() => teams.id).notNull(),
  startTime: timestamp('start_time').notNull(),
  status: text('status').default('upcoming').notNull(),
});

export const arbitrageOpps = pgTable('arbitrage_opps', {
  id: serial('id').primaryKey(),
  sport: text('sport').notNull(),
  league: text('league'),
  match: text('match').notNull(),
  market: text('market').notNull(), // e.g., 'Moneyline', 'Over/Under'
  
  bookmaker1Id: integer('bookmaker1_id').references(() => bookmakers.id).notNull(),
  odds1: real('odds1').notNull(),
  
  bookmaker2Id: integer('bookmaker2_id').references(() => bookmakers.id).notNull(),
  odds2: real('odds2').notNull(),
  
  profitPercentage: real('profit_percentage').notNull(),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const alerts = pgTable('alerts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  minProfit: real('min_profit').notNull(),
  sport: text('sport'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const systemLogs = pgTable('system_logs', {
  id: serial('id').primaryKey(),
  level: text('level').notNull(), // 'info', 'warn', 'error'
  message: text('message').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const apiKeys = pgTable('api_keys', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  key: text('key').notNull().unique(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  alerts: many(alerts),
  apiKeys: many(apiKeys),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  user: one(users, {
    fields: [alerts.userId],
    references: [users.id],
  }),
}));
