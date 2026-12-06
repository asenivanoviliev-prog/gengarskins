/*
# Create GENGARSKINS marketplace foundation

1. Purpose
- Adds the durable data model for the GENGARSKINS CS2 marketplace.
- Keeps customer-owned data isolated by authenticated user.
- Keeps administrator actions protected by a server-side email check for gengarskins@gmail.com.

2. New tables and columns
- `profiles`: customer display name and email, created automatically from Supabase Auth.
- `products`: catalog name, category, price, float, wear, image URL, stock and publication state.
- `store_settings`: editable bank and Revolut payment details.
- `orders`: customer, payment method/status, order status and server-calculated total.
- `order_items`: immutable order lines with the price captured at checkout.
- `buyback_requests`: customer skin offers and admin review state.
- `notification_events`: durable email notification outbox records.

3. Security
- Enables RLS on every new public table.
- Public users can only read published products and payment instructions.
- Authenticated customers can access only their own profile, orders, order items and buyback requests.
- Only the fixed administrator email can manage products, orders, settings, customers and buyback decisions.
- Customer profile writes are limited to display name; roles and ownership are never client-writable.
- Adds a private server-side `create_order` function that validates stock, looks up prices and calculates the total before inserting anything.
- Creates the `skin-images` storage bucket with public reads and administrator-only writes.

4. Important notes
- Orders begin with `payment_status = unpaid` and are never marked paid by the customer checkout flow.
- The database function is the source of truth for order totals; browser-provided totals are ignored.
- The migration is idempotent and safe to replay on a fresh database.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('Knives', 'Gloves', 'Pistols', 'Rifles', 'SMG', 'Other')),
  price numeric(12,2) NOT NULL CHECK (price > 0),
  float_value numeric(8,6) CHECK (float_value IS NULL OR (float_value >= 0 AND float_value <= 1)),
  wear text NOT NULL CHECK (wear IN ('Factory New', 'Minimal Wear', 'Field-Tested', 'Well-Worn', 'Battle-Scarred')),
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  image_url text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.store_settings (
  id text PRIMARY KEY DEFAULT 'default',
  bank_name text NOT NULL DEFAULT '',
  bank_account text NOT NULL DEFAULT '',
  bank_iban text NOT NULL DEFAULT '',
  revolut_tag text NOT NULL DEFAULT '@bmwcls3',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  payment_method text NOT NULL CHECK (payment_method IN ('revolut', 'bank')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  status text NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'processing', 'completed', 'cancelled')),
  total_amount numeric(12,2) NOT NULL CHECK (total_amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(12,2) NOT NULL CHECK (unit_price > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.buyback_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  float_value numeric(8,6) NOT NULL CHECK (float_value >= 0 AND float_value <= 1),
  wear text NOT NULL CHECK (wear IN ('Factory New', 'Minimal Wear', 'Field-Tested', 'Well-Worn', 'Battle-Scarred')),
  expected_price numeric(12,2) NOT NULL CHECK (expected_price > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  admin_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  locale text NOT NULL DEFAULT 'cs',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

CREATE INDEX IF NOT EXISTS products_publication_idx ON public.products (is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS products_category_idx ON public.products (category);
CREATE INDEX IF NOT EXISTS orders_user_idx ON public.orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS buyback_user_idx ON public.buyback_requests (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS notification_events_unsent_idx ON public.notification_events (sent_at) WHERE sent_at IS NULL;

CREATE OR REPLACE FUNCTION public.is_gengarskins_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(coalesce(auth.jwt() ->> 'email', '')) = 'gengarskins@gmail.com';
$$;

REVOKE EXECUTE ON FUNCTION public.is_gengarskins_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_gengarskins_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_gengarskins_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, coalesce(NEW.raw_user_meta_data ->> 'display_name', ''))
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_gengarskins ON auth.users;
CREATE TRIGGER on_auth_user_created_gengarskins
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_gengarskins_user();

CREATE OR REPLACE FUNCTION public.create_order(p_items jsonb, p_payment_method text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_price numeric(12,2);
  v_stock integer;
  v_total numeric(12,2) := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  IF p_payment_method NOT IN ('revolut', 'bank') THEN
    RAISE EXCEPTION 'Invalid payment method';
  END IF;
  IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item ->> 'product_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::integer;
    IF v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 20 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;
    SELECT price, quantity INTO v_price, v_stock
    FROM public.products
    WHERE id = v_product_id AND is_published = true
    FOR UPDATE;
    IF v_price IS NULL OR v_stock < v_quantity THEN
      RAISE EXCEPTION 'Product unavailable';
    END IF;
    v_total := v_total + (v_price * v_quantity);
  END LOOP;

  INSERT INTO public.orders (user_id, payment_method, total_amount)
  VALUES (v_user_id, p_payment_method, v_total)
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item ->> 'product_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::integer;
    SELECT price INTO v_price FROM public.products WHERE id = v_product_id;
    INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
    VALUES (v_order_id, v_product_id, v_quantity, v_price);
    UPDATE public.products SET quantity = quantity - v_quantity, updated_at = now() WHERE id = v_product_id;
  END LOOP;

  INSERT INTO public.notification_events (user_id, order_id, event_type, payload)
  VALUES (v_user_id, v_order_id, 'order_created', jsonb_build_object('total_amount', v_total, 'payment_method', p_payment_method));
  RETURN v_order_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_order(jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb, text) TO authenticated;

INSERT INTO public.store_settings (id, revolut_tag)
VALUES ('default', '@bmwcls3')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyback_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_events ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT UPDATE ON public.store_settings TO authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (display_name) ON public.profiles TO authenticated;
GRANT SELECT, UPDATE ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.buyback_requests TO authenticated;
GRANT SELECT ON public.notification_events TO authenticated;

DROP POLICY IF EXISTS "Public can view published products" ON public.products;
CREATE POLICY "Public can view published products" ON public.products FOR SELECT TO anon, authenticated USING (is_published = true OR public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can insert products" ON public.products;
CREATE POLICY "Admin can insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can update products" ON public.products;
CREATE POLICY "Admin can update products" ON public.products FOR UPDATE TO authenticated USING (public.is_gengarskins_admin()) WITH CHECK (public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can delete products" ON public.products;
CREATE POLICY "Admin can delete products" ON public.products FOR DELETE TO authenticated USING (public.is_gengarskins_admin());

DROP POLICY IF EXISTS "Customers can view own profile" ON public.profiles;
CREATE POLICY "Customers can view own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Customers can update own display name" ON public.profiles;
CREATE POLICY "Customers can update own display name" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid() OR public.is_gengarskins_admin()) WITH CHECK (id = auth.uid() OR public.is_gengarskins_admin());

DROP POLICY IF EXISTS "Public can read payment settings" ON public.store_settings;
CREATE POLICY "Public can read payment settings" ON public.store_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin can update payment settings" ON public.store_settings;
CREATE POLICY "Admin can update payment settings" ON public.store_settings FOR UPDATE TO authenticated USING (public.is_gengarskins_admin()) WITH CHECK (public.is_gengarskins_admin());

DROP POLICY IF EXISTS "Customers can view own orders" ON public.orders;
CREATE POLICY "Customers can view own orders" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can update orders" ON public.orders;
CREATE POLICY "Admin can update orders" ON public.orders FOR UPDATE TO authenticated USING (public.is_gengarskins_admin()) WITH CHECK (public.is_gengarskins_admin());

DROP POLICY IF EXISTS "Customers can view own order items" ON public.order_items;
CREATE POLICY "Customers can view own order items" ON public.order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND (orders.user_id = auth.uid() OR public.is_gengarskins_admin())));

DROP POLICY IF EXISTS "Customers can view own buybacks" ON public.buyback_requests;
CREATE POLICY "Customers can view own buybacks" ON public.buyback_requests FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Customers can create own buybacks" ON public.buyback_requests;
CREATE POLICY "Customers can create own buybacks" ON public.buyback_requests FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Admin can update buybacks" ON public.buyback_requests;
CREATE POLICY "Admin can update buybacks" ON public.buyback_requests FOR UPDATE TO authenticated USING (public.is_gengarskins_admin()) WITH CHECK (public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can delete buybacks" ON public.buyback_requests;
CREATE POLICY "Admin can delete buybacks" ON public.buyback_requests FOR DELETE TO authenticated USING (public.is_gengarskins_admin());

DROP POLICY IF EXISTS "Admin can view notification events" ON public.notification_events;
CREATE POLICY "Admin can view notification events" ON public.notification_events FOR SELECT TO authenticated USING (public.is_gengarskins_admin());

INSERT INTO storage.buckets (id, name, public)
VALUES ('skin-images', 'skin-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public can view skin images" ON storage.objects;
CREATE POLICY "Public can view skin images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'skin-images');
DROP POLICY IF EXISTS "Admin can upload skin images" ON storage.objects;
CREATE POLICY "Admin can upload skin images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'skin-images' AND public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can update skin images" ON storage.objects;
CREATE POLICY "Admin can update skin images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'skin-images' AND public.is_gengarskins_admin()) WITH CHECK (bucket_id = 'skin-images' AND public.is_gengarskins_admin());
DROP POLICY IF EXISTS "Admin can delete skin images" ON storage.objects;
CREATE POLICY "Admin can delete skin images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'skin-images' AND public.is_gengarskins_admin());
