-- NEXORA — Demo Seed Data (replace owner_id with a valid Supabase auth.users UUID)
DO $$
DECLARE
  v_owner_id UUID := '00000000-0000-0000-0000-000000000001';
  v_company_id UUID;
  v_fone_id UUID;
  v_gan_id UUID;
  v_cabo_id UUID;
BEGIN
  INSERT INTO public.companies (owner_id, name, segment, cnpj)
  VALUES (v_owner_id, 'NovaTech Store', 'Varejo de Eletronicos e Acessorios', '42.819.305/0001-74')
  RETURNING id INTO v_company_id;

  INSERT INTO public.products (company_id, sku, name, category, supplier, current_stock, min_stock, unit_cost, unit_price, lead_time_days, safety_buffer_days, target_coverage_days)
  VALUES
    (v_company_id, 'NX-AUD-001', 'Fone Bluetooth X', 'Audio', 'Distribuicao PulseTech', 12, 10, 89.90, 179.90, 5, 5, 14)
  RETURNING id INTO v_fone_id;

  INSERT INTO public.products (company_id, sku, name, category, supplier, current_stock, min_stock, unit_cost, unit_price, lead_time_days, safety_buffer_days, target_coverage_days)
  VALUES
    (v_company_id, 'NX-PWR-014', 'Carregador GaN 65W USB-C', 'Energia', 'VoltLine Importadora', 9, 8, 74.00, 159.90, 6, 4, 16)
  RETURNING id INTO v_gan_id;

  INSERT INTO public.products (company_id, sku, name, category, supplier, current_stock, min_stock, unit_cost, unit_price, lead_time_days, safety_buffer_days, target_coverage_days)
  VALUES
    (v_company_id, 'NX-CAB-022', 'Cabo USB-C Trancado 2m', 'Acessorios', 'VoltLine Importadora', 26, 15, 14.50, 39.90, 4, 4, 15)
  RETURNING id INTO v_cabo_id;

  -- 14 days of steady 3 units/day sales for Fone Bluetooth X
  INSERT INTO public.sales (company_id, product_id, quantity, unit_price, channel, sold_at)
  SELECT v_company_id, v_fone_id, 3, 179.90, 'WHATSAPP', now() - (gs || ' days')::interval
  FROM generate_series(0, 13) AS gs;

  INSERT INTO public.sales (company_id, product_id, quantity, unit_price, channel, sold_at)
  SELECT v_company_id, v_gan_id, 2, 159.90, 'ECOMMERCE', now() - (gs || ' days')::interval
  FROM generate_series(0, 13) AS gs;

  INSERT INTO public.sales (company_id, product_id, quantity, unit_price, channel, sold_at)
  SELECT v_company_id, v_cabo_id, 4, 39.90, 'BALCAO', now() - (gs || ' days')::interval
  FROM generate_series(0, 13) AS gs;
END $$;
