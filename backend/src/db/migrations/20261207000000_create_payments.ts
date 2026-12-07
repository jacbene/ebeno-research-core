// backend/src/db/migrations/20261207000000_create_payments.ts
import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasTable('payments')) return;

  await knex.schema.createTable('payments', (t) => {
    t.string('id').primary();
    t.string('userId').notNullable().index();
    t.string('plan').notNullable();
    t.integer('amount').notNullable();
    t.string('currency').defaultTo('XAF');
    t.string('provider').notNullable(); // 'startbutton' | 'dodo' | 'campay'
    t.string('reference').notNullable().unique();
    t.string('status').notNullable().defaultTo('pending'); // pending | completed | failed | refunded
    t.timestamp('completedAt').nullable();
    t.timestamp('createdAt').defaultTo(knex.fn.now());
    t.timestamp('updatedAt').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('payments');
}
