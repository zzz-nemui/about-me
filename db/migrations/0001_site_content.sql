CREATE TABLE site_content (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  draft_revision INTEGER NOT NULL CHECK (draft_revision > 0),
  draft_content TEXT NOT NULL CHECK (json_type(draft_content) = 'object'),
  published_revision INTEGER,
  published_content TEXT,
  CHECK (
    (published_revision IS NULL AND published_content IS NULL)
    OR (
      published_revision IS NOT NULL
      AND published_revision BETWEEN 1 AND draft_revision
      AND published_content IS NOT NULL
      AND json_type(published_content) = 'object'
    )
  )
) STRICT;
