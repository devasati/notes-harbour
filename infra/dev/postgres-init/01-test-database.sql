-- Runs once, when the PostgreSQL container creates its data folder for the first time.
-- A second, separate database for the automatic tests, so tests never touch your local data.
CREATE DATABASE notes_harbour_test OWNER notes;
