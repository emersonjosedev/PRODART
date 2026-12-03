-- Dados inteiramente fictícios para demonstração acadêmica.
BEGIN;
INSERT OR IGNORE INTO artisans
  (id,name,craft,neighborhood,story,products_json,initials,color,participations,last_participation,consent_public,access_code_hash,is_demo)
VALUES
  ('ana','Ana Lúcia Santos','Cerâmica','Várzea','Peças em barro inspiradas nas fachadas e nos rios do Recife.','["vasos","utilitários"]','AL','#d87e55',1,'2026-07-12',1,'0964f483161e49fda0ad0a9b519699a83ec60b249872ceef75d4e8aa25e19891',1),
  ('joao','João Batista Lima','Madeira','Casa Amarela','Objetos esculpidos à mão com reaproveitamento de madeira.','["esculturas","decoração"]','JB','#7f9b78',0,NULL,1,'99b930b216b69993151a83a1fab837507c372d8d4564dc6ad2e4a7898f9d71dd',1),
  ('maria','Maria das Dores Silva','Têxtil','Afogados','Bordados e tramas que preservam memórias e técnicas locais.','["bordados","bolsas"]','MD','#d4a458',2,'2026-08-16',1,'12af8f4a009f4d06236b48811ae9a1952afdda5b0a268b2a75630d1559f6a5be',1),
  ('luiza','Luiza Ferreira','Joalheria','Boa Viagem','Acessórios autorais inspirados na paisagem costeira.','["brincos","colares"]','LF','#669a9a',1,'2026-06-14',1,'9ae78d9d98f302f0117c2d41f379a0600513aa59f569727ce74652be3c504140',1);

INSERT OR IGNORE INTO fairs
  (id,name,neighborhood,place,starts_on,ends_on,schedule,spots,deadline,map_x,map_y)
VALUES
  ('marco-zero','Feira do Marco Zero','Recife Antigo','Praça do Marco Zero',date('now','+8 days'),date('now','+9 days'),'10h às 18h',24,date('now','+6 days'),72,36),
  ('boa-vista','Encontro da Boa Vista','Boa Vista','Praça Maciel Pinheiro',date('now','+15 days'),date('now','+15 days'),'09h às 17h',18,date('now','+12 days'),28,58),
  ('casa-forte','Feira de Casa Forte','Casa Forte','Praça de Casa Forte',date('now','+22 days'),date('now','+22 days'),'09h às 16h',16,date('now','+19 days'),26,23),
  ('pina','Artes no Pina','Pina','Praça do Pina',date('now','+29 days'),date('now','+29 days'),'10h às 18h',20,date('now','+26 days'),76,74);

INSERT OR IGNORE INTO fair_categories (fair_id,craft) VALUES
  ('marco-zero','Cerâmica'),('marco-zero','Têxtil'),('marco-zero','Madeira'),('marco-zero','Joalheria'),
  ('boa-vista','Têxtil'),('boa-vista','Madeira'),('boa-vista','Joalheria'),
  ('casa-forte','Cerâmica'),('casa-forte','Madeira'),
  ('pina','Cerâmica'),('pina','Têxtil'),('pina','Joalheria');

INSERT OR IGNORE INTO fair_participants (fair_id,artisan_id) VALUES
  ('marco-zero','ana'),('marco-zero','maria'),('marco-zero','luiza'),
  ('boa-vista','joao'),('boa-vista','maria'),
  ('casa-forte','ana'),('casa-forte','joao'),
  ('pina','ana'),('pina','luiza');

INSERT OR IGNORE INTO edicts (id,fair_id,version,criteria_json) VALUES
  ('ed-marco-zero','marco-zero',1,'{"cadastro_regular":30,"rodizio":{"zero":30,"um":20,"dois_ou_mais":10},"categoria":25,"prazo":15,"observacao":"Critérios ilustrativos, sem validade oficial"}'),
  ('ed-boa-vista','boa-vista',1,'{"cadastro_regular":30,"rodizio":{"zero":30,"um":20,"dois_ou_mais":10},"categoria":25,"prazo":15,"observacao":"Critérios ilustrativos, sem validade oficial"}'),
  ('ed-casa-forte','casa-forte',1,'{"cadastro_regular":30,"rodizio":{"zero":30,"um":20,"dois_ou_mais":10},"categoria":25,"prazo":15,"observacao":"Critérios ilustrativos, sem validade oficial"}'),
  ('ed-pina','pina',1,'{"cadastro_regular":30,"rodizio":{"zero":30,"um":20,"dois_ou_mais":10},"categoria":25,"prazo":15,"observacao":"Critérios ilustrativos, sem validade oficial"}');
COMMIT;
