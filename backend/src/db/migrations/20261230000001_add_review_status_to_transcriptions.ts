import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('transcriptions'))) {
    console.warn('Migration 20261230000001: table transcriptions absente - skip.');
    return;
  }

  // 1. Ajout colonnes review
  const cols: string[] = ['review_status', 'validated_at', 'validated_by'];
  const toAdd: string[] = [];
  for (const c of cols) {
    if (!(await knex.schema.hasColumn('transcriptions', c))) toAdd.push(c);
  }
  if (toAdd.length > 0) {
    await knex.schema.alterTable('transcriptions', (t) => {
      if (toAdd.includes('review_status')) t.string('review_status').nullable();
      if (toAdd.includes('validated_at')) t.timestamp('validated_at').nullable();
      if (toAdd.includes('validated_by')) t.string('validated_by').nullable();
    });
    console.log(`Migration 20261230000001: colonnes ajoutees: ${toAdd.join(', ')}`);
  }

  // 2. Backfill : les transcriptions COMPLETED existantes -> VALIDATED
  const updated = await knex('transcriptions')
    .where({ status: 'COMPLETED' })
    .whereNull('review_status')
    .update({ review_status: 'VALIDATED' });
  console.log(`Migration 20261230000001: ${updated} transcription(s) legacy marquee(s) VALIDATED.`);
}

export async function down(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable('transcriptions'))) return;
  for (const c of ['review_status', 'validated_at', 'validated_by']) {
    if (await knex.schema.hasColumn('transcriptions', c)) {
      await knex.schema.alterTable('transcriptions', (t) => { t.dropColumn(c); });
    }
  }
}
