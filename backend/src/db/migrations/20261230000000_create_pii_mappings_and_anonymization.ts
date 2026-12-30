import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // ===================================================================
  // 1. Table pii_mappings — pseudonymisation (placeholder <-> valeur)
  // ===================================================================
  if (!(await knex.schema.hasTable('pii_mappings'))) {
    await knex.schema.createTable('pii_mappings', (table) => {
      table.string('id').primary();
      table.string('project_id').notNullable();
      table.string('placeholder').notNullable();       // ex: [PARTICIPANT_A]
      table.text('entity_value').notNullable();         // valeur originale (en clair, acces projet)
      table.string('entity_type').notNullable();        // Person, Place, Phone, Email, Organization...
      table.string('created_by').nullable();            // user_id qui a cree le mapping
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.index(['project_id']);
      table.unique(['project_id', 'placeholder']);
    });
    console.log('Migration 20261230000000: table pii_mappings creee.');
  }

  // ===================================================================
  // 2. Colonnes anonymisation sur field_notes
  // ===================================================================
  if (!(await knex.schema.hasColumn('field_notes', 'is_anonymized'))) {
    await knex.schema.alterTable('field_notes', (t) => {
      t.boolean('is_anonymized').notNullable().defaultTo(false);
    });
  }
  if (!(await knex.schema.hasColumn('field_notes', 'anonymized_text'))) {
    await knex.schema.alterTable('field_notes', (t) => {
      t.text('anonymized_text').nullable();
    });
  }
  if (!(await knex.schema.hasColumn('field_notes', 'anonymized_at'))) {
    await knex.schema.alterTable('field_notes', (t) => {
      t.timestamp('anonymized_at').nullable();
    });
  }

  // ===================================================================
  // 3. Colonnes anonymisation sur transcriptions
  // ===================================================================
  if (!(await knex.schema.hasColumn('transcriptions', 'is_anonymized'))) {
    await knex.schema.alterTable('transcriptions', (t) => {
      t.boolean('is_anonymized').notNullable().defaultTo(false);
    });
  }
  if (!(await knex.schema.hasColumn('transcriptions', 'anonymized_text'))) {
    await knex.schema.alterTable('transcriptions', (t) => {
      t.text('anonymized_text').nullable();
    });
  }
  if (!(await knex.schema.hasColumn('transcriptions', 'anonymized_at'))) {
    await knex.schema.alterTable('transcriptions', (t) => {
      t.timestamp('anonymized_at').nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  // Drop columns (field_notes + transcriptions)
  for (const tbl of ['field_notes', 'transcriptions']) {
    if (await knex.schema.hasTable(tbl)) {
      for (const col of ['is_anonymized', 'anonymized_text', 'anonymized_at']) {
        if (await knex.schema.hasColumn(tbl, col)) {
          await knex.schema.alterTable(tbl, (t) => { t.dropColumn(col); });
        }
      }
    }
  }
  await knex.schema.dropTableIfExists('pii_mappings');
}
