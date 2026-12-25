-- NEXORA — Proactive Intelligence System
-- Migration 001: Initial Schema for NEXORA STOCK MVP (PostgreSQL / Supabase)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Companies (Multi-tenant root entity)
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL, -- References auth.users(id) on Supabase
  name TEXT NOT NULL,
  segment TEXT NOT NULL,
  cnpj TEXT,
  currency TEXT NOT NULL DEFAULT 'BRL',
  default_lead_time_days INTEGER NOT NULL DEFAULT 5 CHECK (default_lead_time_days >= 1),
  default_safety_days INTEGER NOT NULL DEFAULT 4 CHECK (default_safety_days >= 0),
  default_target_coverage_days INTEGER NOT NULL DEFAULT 14 CHECK (default_target_coverage_days >= 3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Products & Inventory
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  supplier TEXT NOT NULL DEFAULT 'Fornecedor Padrao',
  current_stock INTEGER NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  min_stock INTEGER NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
  unit_cost NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  lead_time_days INTEGER NOT NULL DEFAULT 5 CHECK (lead_time_days >= 1),
  safety_buffer_days INTEGER NOT NULL DEFAULT 4 CHECK (safety_buffer_days >= 0),
  target_coverage_days INTEGER NOT NULL DEFAULT 14 CHECK (target_coverage_days >= 3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, sku)
);

CREATE INDEX IF NOT EXISTS idx_products_company_id ON public.products(company_id);

-- 3. Sales History (drives deterministic velocity calculations)
CREATE TABLE IF NOT EXISTS public.sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  total_amount NUMERIC(12, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  channel TEXT NOT NULL DEFAULT 'BALCAO' CHECK (channel IN ('BALCAO', 'WHATSAPP', 'ECOMMERCE', 'MARKETPLACE')),
  sold_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sales_company_sold_at ON public.sales(company_id, sold_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_product_sold_at ON public.sales(product_id, sold_at DESC);

-- 4. Proactive Operational Alerts
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  module TEXT NOT NULL DEFAULT 'STOCK' CHECK (module IN ('STOCK', 'CLIENTS', 'FINANCE', 'GUARD', 'BRAIN')),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  severity TEXT NOT NULL CHECK (severity IN ('CRITICAL', 'WARNING', 'INFO')),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'ACKNOWLEDGED', 'RESOLVED')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  recommended_action TEXT NOT NULL,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  acknowledged_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_alerts_company_status ON public.alerts(company_id, status, created_at DESC);

-- 5. Automatic updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_companies_updated_at ON public.companies;
CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Row-Level Security (Supabase Auth ready)
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "companies_owner_all" ON public.companies
  FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "products_company_owner_all" ON public.products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = products.company_id AND c.owner_id = auth.uid()
    )
  );

CREATE POLICY "sales_company_owner_all" ON public.sales
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = sales.company_id AND c.owner_id = auth.uid()
    )
  );

CREATE POLICY "alerts_company_owner_all" ON public.alerts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = alerts.company_id AND c.owner_id = auth.uid()
    )
  );
