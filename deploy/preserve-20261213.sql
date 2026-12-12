-- One-off 9BTC upgrade from the 85-file production baseline. Run with writers stopped.
-- Preserve the original typed values and their keys outside the application's search path.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $$ BEGIN
  IF (SELECT count(*) FROM public.schema_migrations) <> 85 THEN
    RAISE EXCEPTION 'Unexpected 9BTC migration baseline';
  END IF;
END $$;
CREATE SCHEMA ninebtc_archive_20261213;
REVOKE ALL ON SCHEMA ninebtc_archive_20261213 FROM PUBLIC;
CREATE TABLE ninebtc_archive_20261213.admin_sessions AS SELECT id_hash, auth_claims FROM public.admin_sessions;
ALTER TABLE ninebtc_archive_20261213.admin_sessions ADD PRIMARY KEY (id_hash);
CREATE TABLE ninebtc_archive_20261213.admin_users AS SELECT id, feishu_union_id FROM public.admin_users;
ALTER TABLE ninebtc_archive_20261213.admin_users ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.sources AS SELECT id, first_party FROM public.sources;
ALTER TABLE ninebtc_archive_20261213.sources ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.stories AS SELECT id, action, frame, latest FROM public.stories;
ALTER TABLE ninebtc_archive_20261213.stories ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.facts AS SELECT id, version FROM public.facts;
ALTER TABLE ninebtc_archive_20261213.facts ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.deliveries AS SELECT id, origin FROM public.deliveries;
ALTER TABLE ninebtc_archive_20261213.deliveries ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.receipts AS SELECT id, origin FROM public.receipts;
ALTER TABLE ninebtc_archive_20261213.receipts ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.story_digests AS SELECT story_id, version, latest FROM public.story_digests;
ALTER TABLE ninebtc_archive_20261213.story_digests ADD PRIMARY KEY (story_id, version);
CREATE TABLE ninebtc_archive_20261213.reports AS SELECT id, model, origin FROM public.reports;
ALTER TABLE ninebtc_archive_20261213.reports ADD PRIMARY KEY (id);
CREATE TABLE ninebtc_archive_20261213.selected_ledger AS SELECT seq, visible_at FROM public.selected_ledger;
ALTER TABLE ninebtc_archive_20261213.selected_ledger ADD PRIMARY KEY (seq);
COMMIT;
