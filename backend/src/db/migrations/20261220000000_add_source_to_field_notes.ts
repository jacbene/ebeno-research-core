import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasTable = await knex.schema.hasTable('field_notes');
  if (!hasTable) {
    console.warn('Migration 20261220000000: table field_notes absente - skip.');
    return;
  }

  const hasSourceType = await knex.schema.hasColumn('field_notes', 'source_type');
  const hasSourceRef = await knex.schema.hasColumn('field_notes', 'source_reference_id');

  if (!hasSourceType || !hasSourceRef) {
    await knex.schema.alterTable('field_notes', (table) => {
      if (!hasSourceType) table.string('source_type').nullable();
      if (!hasSourceRef) table.string('source_reference_id').nullable();
    });
    console.log('Migration 20261220000000: colonnes ajoutees (source_type, source_reference_id).');
  }
}

export async function down(knex: Knex): Promise<void> {
  const hasTable = await knex.schema.hasTable('field_notes');
  if (!hasTable) return;

  if (await knex.schema.hasColumn('field_notes', 'source_type')) {
    await knex.schema.alterTable('field_notes', (table) => {
      table.dropColumn('source_type');
    });
  }
  if (await knex.schema.hasColumn('field_notes', 'source_reference_id')) {
    await knex.schema.alterTable('field_notes', (table) => {
      table.dropColumn('source_reference_id');
    });
  }
}
