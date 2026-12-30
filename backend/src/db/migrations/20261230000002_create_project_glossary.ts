import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('project_glossary'))) {
    await knex.schema.createTable('project_glossary', (table) => {
      table.string('id').primary();
      table.string('project_id').notNullable();
      table.text('entity_value').notNullable();
      table.string('entity_type').notNullable();   // Person | Place | Language | Organization | Term
      table.string('language').nullable();         // fr | en | es | pt | ar (utile pour Term)
      table.jsonb('aliases').nullable();           // ["Mvog Amougou", "Mvog-Amougou"]
      table.string('created_by').nullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.unique(['project_id', 'entity_value', 'entity_type']);
      table.index(['project_id']);
    });
    console.log('Migration 20261230000002: table project_glossary creee.');
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('project_glossary');
}
