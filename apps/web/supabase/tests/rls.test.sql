begin;
select plan(5);
select has_table('public', 'audit_log', 'audit log exists');
select row_security_active('public.organizations'::regclass, 'organizations RLS is active');
select row_security_active('public.companies'::regclass, 'companies RLS is active');
select row_security_active('public.assessments'::regclass, 'assessments RLS is active');
select row_security_active('public.processes'::regclass, 'processes RLS is active');
select * from finish();
rollback;
