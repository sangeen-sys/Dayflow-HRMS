CREATE TABLE public.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,

    employee_id TEXT UNIQUE NOT NULL,

    email TEXT UNIQUE NOT NULL,

    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,

    phone TEXT,
    address TEXT,

    date_of_birth DATE,
    gender TEXT,

    profile_picture_url TEXT,

    department TEXT,
    job_title TEXT,
    joining_date DATE,

    role TEXT NOT NULL DEFAULT 'employee'
        CHECK (role IN ('employee', 'hr', 'admin')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


CREATE TABLE public.attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES public.employees(id)
        ON DELETE CASCADE,

    date DATE NOT NULL,

    check_in TIMESTAMPTZ,
    check_out TIMESTAMPTZ,

    status TEXT NOT NULL DEFAULT 'absent'
        CHECK (status IN ('present', 'absent', 'half_day', 'leave')),

    total_hours NUMERIC(5,2),

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (employee_id, date)
);

CREATE TABLE public.leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES public.employees(id)
        ON DELETE CASCADE,

    leave_type TEXT NOT NULL
        CHECK (leave_type IN ('paid', 'sick', 'unpaid')),

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,

    remarks TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),

    reviewed_by UUID
        REFERENCES public.employees(id)
        ON DELETE SET NULL,

    reviewer_comment TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CHECK (end_date >= start_date)
);

CREATE TABLE public.payroll (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES public.employees(id)
        ON DELETE CASCADE,

    basic_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
    allowances NUMERIC(12,2) NOT NULL DEFAULT 0,
    deductions NUMERIC(12,2) NOT NULL DEFAULT 0,
    net_salary NUMERIC(12,2) NOT NULL DEFAULT 0,

    effective_from DATE NOT NULL,

    updated_by UUID
        REFERENCES public.employees(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.employee_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES public.employees(id)
        ON DELETE CASCADE,

    document_name TEXT NOT NULL,
    document_type TEXT,
    document_url TEXT NOT NULL,

    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);