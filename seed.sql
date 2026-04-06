INSERT INTO users (id, current_lp, rank_tier, created_at, updated_at) VALUES ('user-1', 0, 'BRONZE', 1700000000, 1700000000);
INSERT INTO seasons (id, name, start_date, end_date) VALUES ('season-1', 'Season 1', 1700000000, 1800000000);
INSERT INTO tasks (id, user_id, title, difficulty, status, created_at, updated_at) VALUES 
('task-A', 'user-1', 'バナナと鶏胸肉の買い出しに行く', 'LOW', 'TODO', 1700000000, 1700000000),
('task-B', 'user-1', 'コーヒーを淹れて25分間の集中作業', 'MEDIUM', 'TODO', 1700000000, 1700000000),
('task-C', 'user-1', '『たった一人の熱狂』を1章読み進める', 'HIGH', 'TODO', 1700000000, 1700000000),
('task-D', 'user-1', 'ビオフェルミンの在庫補充と記録', 'LOW', 'TODO', 1700000000, 1700000000);