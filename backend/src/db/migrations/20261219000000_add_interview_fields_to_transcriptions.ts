import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasTable = await knex.schema.hasTable('transcriptions');
  if (!hasTable) {
    console.warn('Migration 20261219000000: table transcriptions absente - skip.');
    return;
  }

  // 1. Ajout conditionnel des colonnes d'entretien
  const cols: string[] = [
    'is_interview',
    'participant_name',
    'interview_date',
    'interview_duration',
    'interview_location',
  ];
  const toAdd: string[] = [];
  for (const c of cols) {
    if (!(await knex.schema.hasColumn('transcriptions', c))) {
      toAdd.push(c);
    }
  }

  if (toAdd.length > 0) {
    await knex.schema.alterTable('transcriptions', (table) => {
      if (toAdd.includes('is_interview')) {
        table.boolean('is_interview').notNullable().defaultTo(false);
      }
      if (toAdd.includes('participant_name')) {
        table.string('participant_name').nullable();
      }
      if (toAdd.includes('interview_date')) {
        table.timestamp('interview_date').nullable();
      }
      if (toAdd.includes('interview_duration')) {
        table.integer('interview_duration').nullable();
      }
      if (toAdd.includes('interview_location')) {
        table.string('interview_location').nullable();
      }
    });
    console.log(`Migration 20261219000000: colonnes ajoutees: ${toAdd.join(', ')}`);
  }

  // 2. Backfill - transcriptions liees a un project_survey INTERVIEW
  const hasSurveys = await knex.schema.hasTable('project_surveys');
  if (hasSurveys) {
    const hasType = await knex.schema.hasColumn('project_surveys', 'survey_type');
    const hasLink = await knex.schema.hasColumn('project_surveys', 'interview_transcription_id');
    if (hasType && hasLink) {
      const subquery = knex('project_surveys')
        .where('survey_type', 'INTERVIEW')
        .whereNotNull('interview_transcription_id')
        .select('interview_transcription_id');
      const affected = await knex('transcriptions')
        .whereIn('id', subquery)
        .update({ is_interview: true });
      console.log(`Migration 20261219000000: ${affected} transcription(s) marquee(s) comme entretien.`);
    }
  }
}

export async function down(knex: Knex): Promise<void> {
  const hasTable = await knex.schema.hasTable('transcriptions');
  if (!hasTable) return;

  const cols: string[] = [
    'is_interview',
    'participant_name',
    'interview_date',
    'interview_duration',
    'interview_location',
  ];
  for (const c of cols) {
    if (await knex.schema.hasColumn('transcriptions', c)) {
      await knex.schema.alterTable('transcriptions', (table) => {
        table.dropColumn(c);
      });
    }
  }
}
