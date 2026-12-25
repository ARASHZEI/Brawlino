CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY, owner TEXT, body TEXT, expires INTEGER);
CREATE INDEX IF NOT EXISTS recent ON posts(expires);
CREATE UNIQUE INDEX IF NOT EXISTS pertype ON posts(owner,json_extract(body,'$.kind'));
CREATE TABLE IF NOT EXISTS flags(id TEXT, reporter TEXT, PRIMARY KEY(id,reporter));
CREATE TABLE IF NOT EXISTS bans(owner TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS cups(id TEXT PRIMARY KEY,host TEXT UNIQUE,created INTEGER,rev INTEGER,body TEXT);
CREATE INDEX IF NOT EXISTS cups_date ON cups(created);
CREATE TABLE IF NOT EXISTS kudos(owner TEXT, voter TEXT,PRIMARY KEY(owner,voter));
CREATE TABLE IF NOT EXISTS samples(map TEXT,mode TEXT,stamp INTEGER,teams TEXT,PRIMARY KEY(map,mode,stamp,teams));
CREATE INDEX IF NOT EXISTS samples_age ON samples(stamp);

CREATE TABLE IF NOT EXISTS snapshots(k TEXT PRIMARY KEY, ts INTEGER, body TEXT);
