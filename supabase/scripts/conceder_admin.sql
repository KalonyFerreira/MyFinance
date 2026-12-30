-- Concede o papel de administrador a UMA conta. Execute no SQL Editor do Supabase.
-- O campo app_metadata só pode ser alterado no servidor: o navegador não consegue se promover a admin.
-- Depois, saia e entre de novo no app para o novo papel valer.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'kalonyferreira@gmail.com';

-- Para remover o papel:
-- update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = 'kalonyferreira@gmail.com';
