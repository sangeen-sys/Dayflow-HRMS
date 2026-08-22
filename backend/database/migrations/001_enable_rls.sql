ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;


-- Employees can view their own profile
CREATE POLICY "employees_can_view_own_profile"
ON public.employees
FOR SELECT
USING (
    user_id = auth.uid()
);


-- Helper function to check the current user's role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role
    FROM public.employees
    WHERE user_id = auth.uid()
    LIMIT 1;
$$;


-- Helper function to get the current user's employee ID
CREATE OR REPLACE FUNCTION public.get_my_employee_id()
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT id
    FROM public.employees
    WHERE user_id = auth.uid()
    LIMIT 1;
$$;


-- Restrict helper functions to authenticated users
REVOKE ALL ON FUNCTION public.get_my_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_my_employee_id() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_employee_id() TO authenticated;


-- HR and Admin can view all employee profiles
CREATE POLICY "hr_admin_can_view_all_employees"
ON public.employees
FOR SELECT
USING (
    public.get_my_role() IN ('hr', 'admin')
);


-- Employees can view only their own attendance
CREATE POLICY "employees_can_view_own_attendance"
ON public.attendance
FOR SELECT
USING (
    employee_id = public.get_my_employee_id()
);


-- HR and Admin can view all attendance records
CREATE POLICY "hr_admin_can_view_all_attendance"
ON public.attendance
FOR SELECT
USING (
    public.get_my_role() IN ('hr', 'admin')
);


-- Employees can create their own attendance record
CREATE POLICY "employees_can_insert_own_attendance"
ON public.attendance
FOR INSERT
WITH CHECK (
    employee_id = public.get_my_employee_id()
);


-- Employees can update their own attendance record
CREATE POLICY "employees_can_update_own_attendance"
ON public.attendance
FOR UPDATE
USING (
    employee_id = public.get_my_employee_id()
)
WITH CHECK (
    employee_id = public.get_my_employee_id()
);


-- HR and Admin can create attendance records
CREATE POLICY "hr_admin_can_insert_attendance"
ON public.attendance
FOR INSERT
WITH CHECK (
    public.get_my_role() IN ('hr', 'admin')
);


-- HR and Admin can update attendance records
CREATE POLICY "hr_admin_can_update_attendance"
ON public.attendance
FOR UPDATE
USING (
    public.get_my_role() IN ('hr', 'admin')
)
WITH CHECK (
    public.get_my_role() IN ('hr', 'admin')
);