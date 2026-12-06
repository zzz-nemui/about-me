type SiteDocument = Record<string, unknown>;

type Snapshot = {
  revision: number;
  document: SiteDocument;
};

type SnapshotRow = {
  revision: number;
  content: string;
};

type Database = {
  prepare(sql: string): {
    bind(...values: (number | string)[]): { first<T>(): Promise<T | null> };
    first<T>(): Promise<T | null>;
  };
};

export class SiteContentStore {
  private readonly database: Database;

  constructor(database: Database) {
    this.database = database;
  }

  async readDraft(): Promise<Snapshot | null> {
    const row = await this.database.prepare(
      'SELECT draft_revision AS revision, draft_content AS content FROM site_content WHERE id = 1',
    ).first<SnapshotRow>();
    return row && { revision: row.revision, document: JSON.parse(row.content) };
  }

  async readPublished(): Promise<Snapshot | null> {
    const row = await this.database.prepare(
      'SELECT published_revision AS revision, published_content AS content FROM site_content WHERE id = 1 AND published_revision IS NOT NULL',
    ).first<SnapshotRow>();
    return row && { revision: row.revision, document: JSON.parse(row.content) };
  }

  async saveDraft(document: SiteDocument, expectedRevision: number): Promise<number | null> {
    const content = JSON.stringify(document);
    const statement = expectedRevision === 0
      ? this.database.prepare(`
          INSERT INTO site_content (id, draft_revision, draft_content)
          VALUES (1, 1, ?)
          ON CONFLICT (id) DO NOTHING
          RETURNING draft_revision AS revision
        `).bind(content)
      : this.database.prepare(`
          UPDATE site_content
          SET draft_content = ?, draft_revision = draft_revision + 1
          WHERE id = 1 AND draft_revision = ?
          RETURNING draft_revision AS revision
        `).bind(content, expectedRevision);

    const row = await statement.first<{ revision: number }>();
    return row?.revision ?? null;
  }

  async publish(expectedRevision: number): Promise<boolean> {
    const row = await this.database.prepare(`
      UPDATE site_content
      SET published_content = draft_content, published_revision = draft_revision
      WHERE id = 1 AND draft_revision = ?
      RETURNING published_revision
    `).bind(expectedRevision).first<{ published_revision: number }>();
    return row !== null;
  }
}
