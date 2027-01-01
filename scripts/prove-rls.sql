-- Proves the tenant wall of SPEC 5.1 and four side effects that the design must handle. Runs on an empty throwaway database.
\set ON_ERROR_STOP off
\pset format unaligned
\pset tuples_only on
CREATE ROLE schoolos_owner LOGIN NOBYPASSRLS; CREATE ROLE schoolos_app LOGIN NOBYPASSRLS; CREATE ROLE schoolos_dispatcher LOGIN NOBYPASSRLS; CREATE ROLE schoolos_backup LOGIN BYPASSRLS;
GRANT CREATE, USAGE ON SCHEMA public TO schoolos_owner; GRANT USAGE ON SCHEMA public TO schoolos_app, schoolos_dispatcher, schoolos_backup;
SET ROLE schoolos_owner;
CREATE TABLE students (id int, school_id uuid NOT NULL, name text, PRIMARY KEY (id), UNIQUE (school_id, id));
CREATE TABLE single_fk (id int PRIMARY KEY, school_id uuid NOT NULL, student_id int REFERENCES students(id));
CREATE TABLE enrollments (id int PRIMARY KEY, school_id uuid NOT NULL, student_id int, FOREIGN KEY (school_id, student_id) REFERENCES students (school_id, id));
CREATE TABLE outbox_events (id int PRIMARY KEY, school_id uuid NOT NULL, sent_at timestamptz);
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['students','single_fk','enrollments','outbox_events'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t); EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
 EXECUTE format($p$CREATE POLICY tenant_isolation ON %I USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid) WITH CHECK (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid)$p$, t);
 EXECUTE format('GRANT SELECT, INSERT, UPDATE ON %I TO schoolos_app', t); EXECUTE format('GRANT SELECT ON %I TO schoolos_backup', t); END LOOP; END $$;
CREATE POLICY dispatch_read ON outbox_events FOR SELECT TO schoolos_dispatcher USING (true);
CREATE POLICY dispatch_mark ON outbox_events FOR UPDATE TO schoolos_dispatcher USING (true) WITH CHECK (true);
GRANT SELECT, UPDATE (sent_at) ON outbox_events TO schoolos_dispatcher;
\set a '''aaaaaaaa-0000-0000-0000-000000000001'''
\set b '''bbbbbbbb-0000-0000-0000-000000000002'''
SET ROLE schoolos_app;
BEGIN; SET LOCAL app.school_id = :a;
INSERT INTO students VALUES (1, :a, 'A1'); INSERT INTO outbox_events VALUES (1, :a); COMMIT;
BEGIN; SET LOCAL app.school_id = :b;
INSERT INTO students VALUES (2, :b, 'B1'); INSERT INTO outbox_events VALUES (2, :b);
SELECT '1 school B sees only its own rows: ' || (count(*) = 1 AND min(name) = 'B1') FROM students;
\echo 2 school B writes a row for school A (must be refused):
SAVEPOINT s; INSERT INTO students VALUES (3, :a, 'bad'); ROLLBACK TO s;
INSERT INTO single_fk VALUES (1, :b, 1);
SELECT '3 a single-column key lets B point at a student of A: ' || (count(*) = 1) FROM single_fk;
\echo 4 a composite key refuses the same link:
SAVEPOINT s; INSERT INTO enrollments VALUES (1, :b, 1); ROLLBACK TO s; COMMIT;
SELECT '5 after commit the setting is an empty string: ' || (current_setting('app.school_id', true) = '');
SELECT '6 without a school nobody sees a row, and no error: ' || (count(*) = 0) FROM students;
\echo 7 without NULLIF the same state raises an error:
SELECT current_setting('app.school_id', true)::uuid;
RESET ROLE; SET ROLE schoolos_owner;
WITH u AS (UPDATE students SET name = upper(name) || '-migrated' RETURNING 1) SELECT '8 a data migration as owner silently changes rows: ' || count(*) FROM u;
RESET ROLE; SET ROLE schoolos_app; SELECT '9 the app role sees waiting outbox events of all schools: ' || count(*) FROM outbox_events;
RESET ROLE; SET ROLE schoolos_dispatcher; SELECT '10 the dispatcher role sees: ' || count(*) FROM outbox_events;
\echo 11 the dispatcher cannot read students:
SELECT count(*) FROM students;
