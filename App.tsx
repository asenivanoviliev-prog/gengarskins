import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgePercent,
  BellRing,
  Building2,
  Check,
  CheckCircle2,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  Clock3,
  Copy,
  Gem,
  Heart,
  House,
  Languages,
  LayoutDashboard,
  LockKeyhole,
  LogIn,
  Menu,
  MessageCircle,
  Minus,
  Package,
  Plus,
  QrCode,
  Receipt,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  UserRound,
  Users,
  WalletCards,
  X,
  Zap,
} from 'lucide-react';
import { categories, catalogProducts, type Category, type Product } from '@/data/products';
import { adminEmail, supabase } from '@/lib/supabase';

type View = 'home' | 'catalog' | 'buyback' | 'account' | 'admin';
type Language = 'cs' | 'en' | 'bg';
type AuthMode = 'login' | 'signup';
type CartLine = { product: Product; quantity: number };

type Copy = {
  navHome: string;
  navSkins: string;
  navBuyback: string;
  navAccount: string;
  heroTitle: string;
  heroSub: string;
  heroAction: string;
  browse: string;
  featured: string;
  featuredSub: string;
  allSkins: string;
  search: string;
  filters: string;
  category: string;
  all: string;
  sort: string;
  newest: string;
  priceLow: string;
  priceHigh: string;
  noResults: string;
  add: string;
  inStock: string;
  float: string;
  checkout: string;
  cartEmpty: string;
  cartSub: string;
  total: string;
  continue: string;
  login: string;
  signup: string;
  email: string;
  password: string;
  name: string;
  buybackTitle: string;
  buybackSub: string;
  sendOffer: string;
  accountTitle: string;
  orders: string;
  noOrders: string;
};

const translations: Record<Language, Copy> = {
  cs: {
    navHome: 'Domů', navSkins: 'Skins', navBuyback: 'Výkup', navAccount: 'Účet', heroTitle: 'Tvůj inventář.\nTvoje pravidla.', heroSub: 'Prémiové CS2 skiny bez kompromisů. Bezpečný nákup, férové ceny a rychlé doručení.', heroAction: 'Prozkoumat kolekci', browse: 'Procházet všechny skiny', featured: 'Kurátorovaný výběr', featuredSub: 'Kousky, které právě září v komunitě.', allSkins: 'Všechny skiny', search: 'Hledat skin nebo kolekci...', filters: 'Filtry', category: 'Kategorie', all: 'Vše', sort: 'Řazení', newest: 'Doporučené', priceLow: 'Cena: od nejnižší', priceHigh: 'Cena: od nejvyšší', noResults: 'Nic jsme nenašli', add: 'Do košíku', inStock: 'skladem', float: 'Float', checkout: 'Objednávka', cartEmpty: 'Košík je zatím prázdný', cartSub: 'Vyber si skin z kolekce a vrať se sem.', total: 'Celkem', continue: 'Pokračovat k platbě', login: 'Přihlášení', signup: 'Vytvořit účet', email: 'E-mail', password: 'Heslo', name: 'Jméno', buybackTitle: 'Prodej nám své skiny', buybackSub: 'Pošli nabídku, my ji posoudíme a ozveme se ti s cenou.', sendOffer: 'Odeslat nabídku', accountTitle: 'Můj účet', orders: 'Historie objednávek', noOrders: 'Zatím tu nejsou žádné objednávky.',
  },
  en: {
    navHome: 'Home', navSkins: 'Skins', navBuyback: 'Sell skins', navAccount: 'Account', heroTitle: 'Your inventory.\nYour rules.', heroSub: 'Premium CS2 skins without compromise. Safe checkout, fair prices and fast delivery.', heroAction: 'Explore collection', browse: 'Browse all skins', featured: 'Curated selection', featuredSub: 'The pieces currently making waves in the community.', allSkins: 'All skins', search: 'Search a skin or collection...', filters: 'Filters', category: 'Category', all: 'All', sort: 'Sort by', newest: 'Recommended', priceLow: 'Price: low to high', priceHigh: 'Price: high to low', noResults: 'Nothing found', add: 'Add to cart', inStock: 'in stock', float: 'Float', checkout: 'Checkout', cartEmpty: 'Your cart is empty', cartSub: 'Pick a skin from the collection and come back here.', total: 'Total', continue: 'Continue to payment', login: 'Sign in', signup: 'Create account', email: 'Email', password: 'Password', name: 'Name', buybackTitle: 'Sell us your skins', buybackSub: 'Send an offer, we will review it and get back to you with a price.', sendOffer: 'Send offer', accountTitle: 'My account', orders: 'Order history', noOrders: 'There are no orders here yet.',
  },
  bg: {
    navHome: 'Начало', navSkins: 'Скинове', navBuyback: 'Изкупуване', navAccount: 'Профил', heroTitle: 'Твоят инвентар.\nТвоите правила.', heroSub: 'Премиум CS2 скинове без компромиси. Сигурно плащане, честни цени и бърза доставка.', heroAction: 'Разгледай колекцията', browse: 'Всички скинове', featured: 'Подбрана селекция', featuredSub: 'Най-желаните предложения в общността.', allSkins: 'Всички скинове', search: 'Търси скин или колекция...', filters: 'Филтри', category: 'Категория', all: 'Всички', sort: 'Сортиране', newest: 'Препоръчани', priceLow: 'Цена: ниска към висока', priceHigh: 'Цена: висока към ниска', noResults: 'Няма намерени резултати', add: 'В количката', inStock: 'налични', float: 'Float', checkout: 'Поръчка', cartEmpty: 'Количката е празна', cartSub: 'Избери скин от колекцията и се върни тук.', total: 'Общо', continue: 'Към плащане', login: 'Вход', signup: 'Създай профил', email: 'Имейл', password: 'Парола', name: 'Име', buybackTitle: 'Продай своите скинове', buybackSub: 'Изпрати оферта и ние ще я прегледаме.', sendOffer: 'Изпрати оферта', accountTitle: 'Моят профил', orders: 'История на поръчките', noOrders: 'Все още няма поръчки.',
  },
};

const money = (value: number) => new Intl.NumberFormat('cs-CZ', { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 }).format(value);

function App() {
  const [language, setLanguage] = useState<Language>('cs');
  const [view, setView] = useState<View>('home');
  const [products, setProducts] = useState<Product[]>(catalogProducts);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [sort, setSort] = useState('newest');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'revolut' | 'bank'>('revolut');
  const [buybackSent, setBuybackSent] = useState(false);
  const [adminTab, setAdminTab] = useState('overview');
  const [buybackForm, setBuybackForm] = useState({ item: '', float: '', wear: 'Factory New', price: '' });
  const t = translations[language];

  useEffect(() => {
    if (!supabase) return;
    void supabase.from('products').select('*').eq('is_published', true).order('created_at', { ascending: false }).then(({ data }) => {
      if (data && data.length > 0) {
        setProducts(data.map((product) => ({
          id: product.id,
          name: product.name,
          weapon: product.subtitle ?? 'CS2 skin',
          category: product.category as Category,
          price: product.price,
          floatValue: product.float_value ?? 0,
          wear: product.wear,
          quantity: product.quantity,
          image: product.image_url ?? undefined,
          accent: 'from-fuchsia-500/30 via-purple-950/40 to-black',
        })));
      }
    });
    void supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUserEmail(session?.user.email ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesQuery = `${product.name} ${product.weapon}`.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
    if (sort === 'low') return [...result].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [activeCategory, products, query, sort]);

  const cartTotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const isAdmin = userEmail?.toLowerCase() === adminEmail;

  const goTo = (nextView: View) => {
    setView(nextView);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product) => {
    setCart((current) => {
      const line = current.find((item) => item.product.id === product.id);
      if (line) return current.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.quantity) } : item);
      return [...current, { product, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (id: string, amount: number) => {
    setCart((current) => current.flatMap((line) => {
      if (line.product.id !== id) return [line];
      const quantity = line.quantity + amount;
      return quantity > 0 && quantity <= line.product.quantity ? [{ ...line, quantity }] : quantity <= 0 ? [] : [line];
    }));
  };

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault();
    setAuthMessage('');
    if (!supabase) {
      setAuthMessage('Připojení k databázi není připravené.');
      return;
    }
    const result = authMode === 'login'
      ? await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword })
      : await supabase.auth.signUp({ email: authEmail, password: authPassword, options: { data: { display_name: authName } } });
    if (result.error) {
      setAuthMessage('Přihlášení se nepodařilo. Zkontroluj údaje a zkus to znovu.');
      return;
    }
    setAuthMessage(authMode === 'signup' ? 'Účet byl vytvořen. Můžeš pokračovat.' : 'Přihlášení proběhlo úspěšně.');
    if (authMode === 'login') setTimeout(() => setAuthOpen(false), 500);
  };

  const submitOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !userEmail) {
      setAuthOpen(true);
      setAuthMode('login');
      return;
    }
    const { error } = await supabase.rpc('create_order', {
      p_items: cart.map((line) => ({ product_id: line.product.id, quantity: line.quantity })),
      p_payment_method: paymentMethod,
    });
    if (error) return;
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
    goTo('account');
  };

  const submitBuyback = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !userEmail) {
      setAuthOpen(true);
      setAuthMode('login');
      return;
    }
    const { error } = await supabase.from('buyback_requests').insert({
      item_name: buybackForm.item,
      float_value: Number(buybackForm.float),
      wear: buybackForm.wear,
      expected_price: Number(buybackForm.price),
    });
    if (!error) setBuybackSent(true);
  };

  return (
    <div className="min-h-screen bg-[#07050d] text-white selection:bg-fuchsia-500/40">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-48 top-40 h-[520px] w-[520px] rounded-full bg-fuchsia-700/10 blur-[130px]" />
        <div className="absolute -right-48 top-[720px] h-[520px] w-[520px] rounded-full bg-violet-900/15 blur-[140px]" />
      </div>
      <Header t={t} language={language} setLanguage={setLanguage} view={view} goTo={goTo} cartCount={cartCount} setCartOpen={setCartOpen} userEmail={userEmail} setAuthOpen={setAuthOpen} mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} />
      <main className="relative z-10">
        {view === 'home' && <Home t={t} products={products} addToCart={addToCart} goTo={goTo} />}
        {view === 'catalog' && <Catalog t={t} products={filteredProducts} query={query} setQuery={setQuery} activeCategory={activeCategory} setActiveCategory={setActiveCategory} sort={sort} setSort={setSort} addToCart={addToCart} />}
        {view === 'buyback' && <Buyback t={t} form={buybackForm} setForm={setBuybackForm} onSubmit={submitBuyback} sent={buybackSent} />}
        {view === 'account' && <AccountLive t={t} userEmail={userEmail} setAuthOpen={setAuthOpen} />}
        {view === 'admin' && <AdminLive isAdmin={isAdmin} tab={adminTab} setTab={setAdminTab} products={products} setProducts={setProducts} />}
      </main>
      <Footer t={t} goTo={goTo} />
      {cartOpen && <CartDrawer t={t} cart={cart} total={cartTotal} setCartOpen={setCartOpen} updateQuantity={updateQuantity} remove={(id) => setCart((current) => current.filter((line) => line.product.id !== id))} openCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }} />}
      {checkoutOpen && <Checkout t={t} cart={cart} total={cartTotal} method={paymentMethod} setMethod={setPaymentMethod} onSubmit={submitOrder} close={() => setCheckoutOpen(false)} userEmail={userEmail} />}
      {authOpen && <AuthModal t={t} mode={authMode} setMode={setAuthMode} email={authEmail} setEmail={setAuthEmail} password={authPassword} setPassword={setAuthPassword} name={authName} setName={setAuthName} message={authMessage} onSubmit={submitAuth} close={() => setAuthOpen(false)} />}
    </div>
  );
}

type HeaderProps = { t: Copy; language: Language; setLanguage: (language: Language) => void; view: View; goTo: (view: View) => void; cartCount: number; setCartOpen: (open: boolean) => void; userEmail: string | null; setAuthOpen: (open: boolean) => void; mobileMenu: boolean; setMobileMenu: (open: boolean) => void };
function Header({ t, language, setLanguage, view, goTo, cartCount, setCartOpen, userEmail, setAuthOpen, mobileMenu, setMobileMenu }: HeaderProps) {
  const links: Array<{ label: string; view: View; icon: typeof House }> = [{ label: t.navHome, view: 'home', icon: House }, { label: t.navSkins, view: 'catalog', icon: Gem }, { label: t.navBuyback, view: 'buyback', icon: WalletCards }, { label: t.navAccount, view: 'account', icon: UserRound }];
  return <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09070f]/90 backdrop-blur-xl">
    <div className="mx-auto flex h-[74px] max-w-[1440px] items-center gap-5 px-5 lg:px-8">
      <button onClick={() => goTo('home')} className="group flex min-w-fit items-center gap-3 text-left"><div className="relative h-11 w-11 overflow-hidden rounded-xl border border-fuchsia-400/40 bg-black shadow-[0_0_22px_rgba(168,85,247,.3)]"><img src="/Messenger_creation_F05DA29D-8D62-4BE7-A668-675C0968E0E7.jpeg" alt="GengarSkins" className="h-full w-full object-cover" /></div><div className="hidden sm:block"><div className="font-display text-[19px] font-black tracking-[-0.04em] text-white">GENGAR<span className="text-fuchsia-400">SKINS</span></div><div className="text-[9px] font-semibold uppercase tracking-[0.25em] text-fuchsia-300/60">CS2 marketplace</div></div></button>
      <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">{links.map(({ label, view: linkView, icon: Icon }) => <button key={linkView} onClick={() => goTo(linkView)} className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${view === linkView ? 'bg-fuchsia-500/15 text-fuchsia-200 shadow-[inset_0_0_0_1px_rgba(217,70,239,.25)]' : 'text-white/55 hover:bg-white/5 hover:text-white'}`}><Icon size={15} />{label}</button>)}</nav>
      <div className="ml-auto flex items-center gap-2"><div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/50 xl:flex"><Languages size={15} className="text-fuchsia-300" /><select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="bg-transparent text-white/70 outline-none"><option className="bg-[#110b1b]" value="cs">CZ</option><option className="bg-[#110b1b]" value="en">EN</option><option className="bg-[#110b1b]" value="bg">BG</option></select></div><button aria-label="Cart" onClick={() => setCartOpen(true)} className="relative rounded-xl border border-white/10 p-2.5 text-white/70 transition hover:border-fuchsia-400/40 hover:text-white"><ShoppingCart size={18} />{cartCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold text-white">{cartCount}</span>}</button><button onClick={() => userEmail ? goTo('account') : setAuthOpen(true)} className="hidden items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium text-white/75 transition hover:border-fuchsia-400/40 hover:bg-fuchsia-500/10 hover:text-white sm:flex"><UserRound size={16} />{userEmail ? 'Profil' : t.login}</button><button className="rounded-xl border border-white/10 p-2.5 lg:hidden" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X size={18} /> : <Menu size={18} />}</button></div>
    </div>
    {mobileMenu && <div className="border-t border-white/10 bg-[#0d0915] px-5 py-3 lg:hidden">{links.map(({ label, view: linkView, icon: Icon }) => <button key={linkView} onClick={() => goTo(linkView)} className="flex w-full items-center gap-3 border-b border-white/5 py-3 text-left text-sm text-white/70"><Icon size={16} className="text-fuchsia-300" />{label}</button>)}<div className="flex items-center gap-2 py-3 text-sm text-white/60"><Languages size={16} /><select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="bg-transparent outline-none"><option className="bg-[#110b1b]" value="cs">Čeština</option><option className="bg-[#110b1b]" value="en">English</option><option className="bg-[#110b1b]" value="bg">Български</option></select></div></div>}
  </header>;
}

type HomeProps = { t: Copy; products: Product[]; addToCart: (product: Product) => void; goTo: (view: View) => void };
function Home({ t, products, addToCart, goTo }: HomeProps) {
  return <div>
    <section className="mx-auto max-w-[1440px] px-5 pt-5 lg:px-8"><div className="relative min-h-[390px] overflow-hidden rounded-[28px] border border-fuchsia-400/20 bg-[#120a1d] shadow-[0_25px_90px_rgba(91,33,182,.18)] sm:min-h-[430px]"><img src="/Messenger_creation_8FAA85E0-1C32-44C0-B662-E9863594C694.jpeg" alt="GengarSkins collection" className="absolute inset-0 h-full w-full object-cover object-center opacity-75" /><div className="absolute inset-0 bg-gradient-to-r from-[#0b0612] via-[#0d0616]/70 to-transparent" /><div className="absolute inset-0 bg-gradient-to-t from-[#0b0612]/85 via-transparent to-transparent" /><div className="relative flex min-h-[390px] max-w-xl flex-col justify-center px-7 py-12 sm:min-h-[430px] sm:px-14"><div className="mb-5 flex w-fit items-center gap-2 rounded-full border border-fuchsia-300/30 bg-black/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-fuchsia-200 backdrop-blur-sm"><Sparkles size={12} /> The dark side of CS2</div><h1 className="whitespace-pre-line font-display text-5xl font-black leading-[.92] tracking-[-0.06em] text-white sm:text-7xl">{t.heroTitle}</h1><p className="mt-6 max-w-md text-sm leading-6 text-white/65 sm:text-base">{t.heroSub}</p><div className="mt-8 flex flex-wrap gap-3"><button onClick={() => goTo('catalog')} className="group flex items-center gap-3 rounded-xl bg-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-[0_0_28px_rgba(217,70,239,.3)] transition hover:bg-fuchsia-400">{t.heroAction}<ArrowRight size={16} className="transition group-hover:translate-x-1" /></button><button onClick={() => goTo('buyback')} className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white">{t.navBuyback}</button></div></div><div className="absolute bottom-5 right-6 hidden items-center gap-5 text-xs text-white/60 md:flex"><span className="flex items-center gap-2"><Zap size={15} className="text-fuchsia-300" /> Fast delivery</span><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-fuchsia-300" /> Secure purchase</span><span className="flex items-center gap-2"><Gem size={15} className="text-fuchsia-300" /> Curated quality</span></div></div></section>
    <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-8"><div className="mb-7 flex items-end justify-between gap-4"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">GENGAR SELECTS</p><h2 className="font-display text-3xl font-black tracking-[-0.04em] text-white sm:text-4xl">{t.featured}</h2><p className="mt-2 text-sm text-white/45">{t.featuredSub}</p></div><button onClick={() => goTo('catalog')} className="hidden items-center gap-2 text-sm font-semibold text-fuchsia-300 transition hover:text-fuchsia-200 sm:flex">{t.browse}<ArrowRight size={15} /></button></div><div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{products.slice(0, 5).map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} />)}</div><button onClick={() => goTo('catalog')} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-semibold text-white/65 transition hover:border-fuchsia-400/30 hover:bg-white/5 hover:text-white sm:hidden">{t.browse}<ArrowRight size={15} /></button></section>
  </div>;
}

function ProductCard({ product, addToCart }: { product: Product; addToCart: (product: Product) => void }) {
  return <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#100b18]/90 transition duration-300 hover:-translate-y-1 hover:border-fuchsia-400/35 hover:shadow-[0_14px_45px_rgba(168,85,247,.15)]"><div className={`relative aspect-[1.5] overflow-hidden bg-gradient-to-br ${product.accent}`}>{product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105" /> : <div className="absolute inset-0 flex items-center justify-center"><div className="relative h-20 w-36 rotate-[-8deg] rounded-[45%] border-2 border-white/15 bg-gradient-to-r from-white/10 to-fuchsia-400/20 shadow-[0_0_35px_rgba(217,70,239,.2)]"><div className="absolute right-4 top-5 h-2 w-2 rounded-full bg-fuchsia-200 shadow-[0_0_12px_#e879f9]" /><div className="absolute bottom-2 left-4 h-1 w-20 rounded-full bg-white/10" /></div></div>}<button className="absolute right-2.5 top-2.5 rounded-lg border border-white/10 bg-black/25 p-2 text-white/40 backdrop-blur transition hover:text-fuchsia-300"><Heart size={14} /></button><div className="absolute bottom-2.5 left-2.5 rounded-md bg-black/50 px-2 py-1 text-[10px] font-semibold text-white/70 backdrop-blur">{product.category}</div></div><div className="p-3.5"><h3 className="truncate text-sm font-semibold text-white/90">{product.name}</h3><p className="mt-1 truncate text-[11px] text-white/40">{product.weapon} · {product.wear}</p><div className="mt-3 flex items-end justify-between gap-2"><div><div className="font-display text-lg font-bold text-white">{money(product.price)}</div><div className="mt-0.5 text-[10px] text-white/35">{product.floatValue.toFixed(3)} float · {product.quantity} skladem</div></div><button aria-label={`Add ${product.name}`} onClick={() => addToCart(product)} className="rounded-lg bg-fuchsia-500 p-2.5 text-white shadow-[0_0_18px_rgba(217,70,239,.22)] transition hover:bg-fuchsia-400"><ShoppingCart size={15} /></button></div></div></article>;
}

type CatalogProps = { t: Copy; products: Product[]; query: string; setQuery: (value: string) => void; activeCategory: Category | 'All'; setActiveCategory: (value: Category | 'All') => void; sort: string; setSort: (value: string) => void; addToCart: (product: Product) => void };
function Catalog({ t, products, query, setQuery, activeCategory, setActiveCategory, sort, setSort, addToCart }: CatalogProps) {
  return <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-10 lg:px-8"><div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">MARKETPLACE / {t.navSkins.toUpperCase()}</p><h1 className="font-display text-4xl font-black tracking-[-0.05em] sm:text-5xl">{t.allSkins}</h1><p className="mt-2 text-sm text-white/45">{products.length} curated items available right now.</p></div><div className="flex flex-col gap-2 sm:flex-row"><div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 sm:min-w-[280px]"><Search size={16} className="text-white/35" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30" /></div><div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white/55"><SlidersHorizontal size={15} className="text-fuchsia-300" /><select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent outline-none"><option className="bg-[#110b1b]" value="newest">{t.newest}</option><option className="bg-[#110b1b]" value="low">{t.priceLow}</option><option className="bg-[#110b1b]" value="high">{t.priceHigh}</option></select></div></div></div><div className="mb-8 flex gap-2 overflow-x-auto pb-1"><button onClick={() => setActiveCategory('All')} className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition ${activeCategory === 'All' ? 'bg-fuchsia-500 text-white' : 'border border-white/10 bg-white/[0.03] text-white/55 hover:text-white'}`}>{t.all}</button>{categories.map(({ label }) => <button key={label} onClick={() => setActiveCategory(label)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${activeCategory === label ? 'bg-fuchsia-500 text-white' : 'border border-white/10 bg-white/[0.03] text-white/55 hover:text-white'}`}>{label}</button>)}</div>{products.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{products.map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} />)}</div> : <div className="rounded-2xl border border-dashed border-white/15 py-24 text-center"><Search className="mx-auto text-white/20" size={30} /><h2 className="mt-4 font-display text-2xl font-bold">{t.noResults}</h2><p className="mt-2 text-sm text-white/40">Try a different search or category.</p></div>}</section>;
}

type BuybackProps = { t: Copy; form: { item: string; float: string; wear: string; price: string }; setForm: (form: { item: string; float: string; wear: string; price: string }) => void; onSubmit: (event: FormEvent) => void; sent: boolean };
function Buyback({ t, form, setForm, onSubmit, sent }: BuybackProps) {
  return <section className="mx-auto grid max-w-[1120px] gap-8 px-5 pb-24 pt-12 lg:grid-cols-[.9fr_1.1fr] lg:px-8"><div className="relative overflow-hidden rounded-3xl border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-900/40 via-[#180d27] to-[#0b0710] p-8 sm:p-12"><div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-[70px]" /><WalletCards className="text-fuchsia-300" size={30} /><p className="mt-8 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">GENGAR BUYBACK</p><h1 className="mt-3 whitespace-pre-line font-display text-4xl font-black leading-[.95] tracking-[-0.05em] sm:text-6xl">{t.buybackTitle}</h1><p className="mt-6 max-w-sm text-sm leading-6 text-white/55">{t.buybackSub}</p><div className="mt-10 space-y-4 text-sm text-white/65"><div className="flex gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300">1</span><span>Vyplň parametry svého itemu.</span></div><div className="flex gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300">2</span><span>Admin nabídku posoudí.</span></div><div className="flex gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300">3</span><span>Po schválení se domluvíme na předání.</span></div></div></div><form onSubmit={onSubmit} className="rounded-3xl border border-white/10 bg-[#100b18] p-6 sm:p-9"><div className="mb-7 flex items-center justify-between"><div><h2 className="font-display text-2xl font-bold">{t.sendOffer}</h2><p className="mt-1 text-xs text-white/40">Odhadovaná nabídka není závazná.</p></div><ShieldCheck className="text-fuchsia-300" size={24} /></div>{sent ? <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center"><CheckCircle2 className="mx-auto text-emerald-300" size={30} /><h3 className="mt-3 font-semibold">Nabídka odeslána</h3><p className="mt-2 text-sm text-white/50">Jakmile ji admin posoudí, uvidíš stav ve svém účtu.</p></div> : <div className="space-y-4"><Field label="Název skinu"><input required value={form.item} onChange={(event) => setForm({ ...form, item: event.target.value })} placeholder="např. AK-47 | Redline" /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Float"><input required type="number" min="0" max="1" step="0.001" value={form.float} onChange={(event) => setForm({ ...form, float: event.target.value })} placeholder="0.145" /></Field><Field label="Stav"><select value={form.wear} onChange={(event) => setForm({ ...form, wear: event.target.value })}><option>Factory New</option><option>Minimal Wear</option><option>Field-Tested</option><option>Well-Worn</option><option>Battle-Scarred</option></select></Field></div><Field label="Tvoje představa o ceně"><input required type="number" min="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="CZK" /></Field><button className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-500 py-3.5 text-sm font-bold transition hover:bg-fuchsia-400">{t.sendOffer}<ArrowRight size={16} /></button></div>}</form></section>;
}

function Account({ t, userEmail, setAuthOpen }: { t: Copy; userEmail: string | null; setAuthOpen: (open: boolean) => void }) {
  if (!userEmail) return <section className="mx-auto max-w-xl px-5 pb-24 pt-20 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300"><LockKeyhole size={28} /></div><h1 className="mt-6 font-display text-4xl font-black">{t.accountTitle}</h1><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/45">Přihlas se a spravuj objednávky, výkupní nabídky i své údaje na jednom místě.</p><button onClick={() => setAuthOpen(true)} className="mt-7 rounded-xl bg-fuchsia-500 px-6 py-3 text-sm font-bold transition hover:bg-fuchsia-400">{t.login}</button></section>;
  return <section className="mx-auto max-w-[1120px] px-5 pb-24 pt-12 lg:px-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">MEMBER AREA</p><h1 className="font-display text-4xl font-black tracking-[-0.05em]">{t.accountTitle}</h1><p className="mt-2 text-sm text-white/45">{userEmail}</p></div><div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300"><CheckCircle2 size={14} /> Ověřený účet</div></div><div className="mt-10 grid gap-5 sm:grid-cols-3"><div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><Package className="text-fuchsia-300" size={20} /><p className="mt-5 text-2xl font-bold">0</p><p className="mt-1 text-xs text-white/40">Aktivní objednávky</p></div><div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><WalletCards className="text-fuchsia-300" size={20} /><p className="mt-5 text-2xl font-bold">0 Kč</p><p className="mt-1 text-xs text-white/40">Celkem utraceno</p></div><div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><BellRing className="text-fuchsia-300" size={20} /><p className="mt-5 text-2xl font-bold">0</p><p className="mt-1 text-xs text-white/40">Výkupní nabídky</p></div></div><div className="mt-8 rounded-2xl border border-white/10 bg-[#100b18] p-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{t.orders}</h2><Receipt className="text-white/25" size={20} /></div><div className="py-16 text-center"><Clock3 className="mx-auto text-white/20" size={28} /><p className="mt-4 text-sm text-white/40">{t.noOrders}</p></div></div></section>;
}

function Admin({ isAdmin, tab, setTab, products, setProducts }: { isAdmin: boolean; tab: string; setTab: (tab: string) => void; products: Product[]; setProducts: (products: Product[]) => void }) {
  const items = [{ id: 'overview', label: 'Přehled', icon: LayoutDashboard }, { id: 'products', label: 'Skins', icon: Gem }, { id: 'orders', label: 'Objednávky', icon: Receipt }, { id: 'customers', label: 'Zákazníci', icon: Users }, { id: 'settings', label: 'Nastavení', icon: Settings2 }];
  if (!isAdmin) return <section className="mx-auto max-w-xl px-5 pb-24 pt-24 text-center"><LockKeyhole className="mx-auto text-fuchsia-300" size={38} /><h1 className="mt-5 font-display text-3xl font-black">Přístup odepřen</h1><p className="mt-3 text-sm text-white/45">Tato část je dostupná pouze pro správce obchodu.</p></section>;
  return <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-8 lg:px-8"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">GENGAR CONTROL ROOM</p><h1 className="font-display text-4xl font-black tracking-[-0.05em]">Administrace</h1></div><div className="flex items-center gap-2 rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-3 py-2 text-xs font-semibold text-fuchsia-200"><ShieldCheck size={14} /> Serverově chráněno</div></div><div className="grid gap-6 lg:grid-cols-[220px_1fr]"><aside className="h-fit rounded-2xl border border-white/10 bg-[#100b18] p-2">{items.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${tab === id ? 'bg-fuchsia-500/15 text-fuchsia-200' : 'text-white/50 hover:bg-white/5 hover:text-white'}`}><Icon size={16} />{label}</button>)}</aside><div>{tab === 'overview' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><AdminStat title="Tržby" value="—" hint="Zatím bez potvrzených plateb" icon={WalletCards} /><AdminStat title="Objednávky" value="—" hint="Čekají na první data" icon={Receipt} /><AdminStat title="Produkty" value={String(products.length)} hint="V katalogu" icon={Gem} /><AdminStat title="Výkup" value="—" hint="Nové žádosti" icon={BadgePercent} /><div className="rounded-2xl border border-white/10 bg-[#100b18] p-6 sm:col-span-2 xl:col-span-4"><h2 className="font-display text-xl font-bold">Centrum aktivit</h2><div className="mt-10 flex flex-col items-center justify-center py-10 text-center"><ChartNoAxesCombined className="text-white/20" size={32} /><p className="mt-4 text-sm text-white/40">Statistiky se zobrazí po prvních skutečných objednávkách.</p></div></div></div>}{tab === 'products' && <ProductAdmin products={products} setProducts={setProducts} />}{tab === 'orders' && <AdminEmpty title="Správa objednávek" icon={Receipt} text="Žádné objednávky zatím nebyly vytvořeny." />}{tab === 'customers' && <AdminEmpty title="Zákazníci" icon={Users} text="Seznam zákazníků se načte z databáze po přihlášení uživatelů." />}{tab === 'settings' && <AdminSettings />}</div></div></section>;
}

function AdminStat({ title, value, hint, icon: Icon }: { title: string; value: string; hint: string; icon: typeof Gem }) { return <div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><Icon size={20} className="text-fuchsia-300" /><p className="mt-5 font-display text-3xl font-black">{value}</p><p className="mt-1 text-sm font-semibold">{title}</p><p className="mt-1 text-[11px] text-white/35">{hint}</p></div>; }
function AdminEmpty({ title, icon: Icon, text }: { title: string; icon: typeof Receipt; text: string }) { return <div className="rounded-2xl border border-white/10 bg-[#100b18] p-6"><h2 className="font-display text-2xl font-bold">{title}</h2><div className="py-24 text-center"><Icon className="mx-auto text-white/20" size={32} /><p className="mt-4 text-sm text-white/40">{text}</p></div></div>; }
function ProductAdmin({ products, setProducts }: { products: Product[]; setProducts: (products: Product[]) => void }) { const [newName, setNewName] = useState(''); const [newPrice, setNewPrice] = useState(''); const addProduct = (event: FormEvent) => { event.preventDefault(); if (!newName || !newPrice) return; setProducts([{ id: `local-${Date.now()}`, name: newName, weapon: 'Nový produkt', category: 'Other', price: Number(newPrice), floatValue: 0, wear: 'Factory New', quantity: 1, accent: 'from-fuchsia-500/30 via-purple-950/30 to-black' }, ...products]); setNewName(''); setNewPrice(''); }; return <div className="space-y-5"><div className="flex items-center justify-between"><div><h2 className="font-display text-2xl font-bold">Katalog skinů</h2><p className="mt-1 text-sm text-white/40">Přidávej a upravuj dostupné položky.</p></div><button className="flex items-center gap-2 rounded-xl bg-fuchsia-500 px-4 py-2.5 text-sm font-bold transition hover:bg-fuchsia-400"><Upload size={15} /> Nahrát obrázek</button></div><form onSubmit={addProduct} className="grid gap-3 rounded-2xl border border-white/10 bg-[#100b18] p-4 sm:grid-cols-[1fr_160px_auto]"><input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Název skinu" className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm outline-none focus:border-fuchsia-400/50" /><input value={newPrice} onChange={(event) => setNewPrice(event.target.value)} type="number" placeholder="Cena v Kč" className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm outline-none focus:border-fuchsia-400/50" /><button className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold hover:bg-white/15"><Plus size={15} /> Přidat</button></form><div className="overflow-hidden rounded-2xl border border-white/10 bg-[#100b18]"><div className="hidden grid-cols-[1fr_130px_130px_100px] gap-4 border-b border-white/10 px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-white/35 sm:grid"><span>Produkt</span><span>Kategorie</span><span>Cena</span><span>Sklad</span></div>{products.slice(0, 8).map((product) => <div key={product.id} className="grid gap-2 border-b border-white/5 px-5 py-4 last:border-0 sm:grid-cols-[1fr_130px_130px_100px] sm:items-center sm:gap-4"><div className="flex items-center gap-3"><div className="h-9 w-12 rounded-lg bg-gradient-to-br from-fuchsia-500/20 to-black" /><div><p className="text-sm font-semibold">{product.name}</p><p className="text-[11px] text-white/35">{product.wear} · {product.floatValue.toFixed(3)}</p></div></div><span className="text-xs text-white/50">{product.category}</span><span className="font-semibold">{money(product.price)}</span><span className="text-xs text-white/50">{product.quantity} ks</span></div>)}</div></div>; }
function AdminSettings() { return <div className="rounded-2xl border border-white/10 bg-[#100b18] p-6"><h2 className="font-display text-2xl font-bold">Platební údaje</h2><p className="mt-1 text-sm text-white/40">Tyto informace se zobrazí zákazníkům při nezaplacené objednávce.</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Číslo účtu"><input defaultValue="Bude doplněno administrátorem" /></Field><Field label="Název účtu"><input defaultValue="GENGARSKINS" /></Field><Field label="Revolut tag"><input defaultValue="@bmwcls3" /></Field><Field label="Kontaktní e-mail"><input defaultValue={adminEmail} /></Field></div><button className="mt-5 rounded-xl bg-fuchsia-500 px-5 py-3 text-sm font-bold">Uložit nastavení</button></div>; }

function CartDrawer({ t, cart, total, setCartOpen, updateQuantity, remove, openCheckout }: { t: Copy; cart: CartLine[]; total: number; setCartOpen: (open: boolean) => void; updateQuantity: (id: string, amount: number) => void; remove: (id: string) => void; openCheckout: () => void }) { return <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"><button aria-label="Close cart" className="absolute inset-0 cursor-default" onClick={() => setCartOpen(false)} /><aside className="relative flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0e0915] p-5 shadow-2xl"><div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-fuchsia-300/70">YOUR LOADOUT</p><h2 className="mt-1 font-display text-2xl font-bold">{t.checkout}</h2></div><button onClick={() => setCartOpen(false)} className="rounded-lg p-2 text-white/50 hover:bg-white/5 hover:text-white"><X size={18} /></button></div>{cart.length ? <><div className="flex-1 space-y-3 overflow-y-auto py-5">{cart.map((line) => <div key={line.product.id} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"><div className={`h-16 w-20 rounded-lg bg-gradient-to-br ${line.product.accent}`} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{line.product.name}</p><p className="mt-1 text-xs text-white/40">{money(line.product.price)}</p><div className="mt-2 flex items-center gap-2"><button onClick={() => updateQuantity(line.product.id, -1)} className="rounded-md bg-white/10 p-1 text-white/60"><Minus size={12} /></button><span className="min-w-4 text-center text-xs">{line.quantity}</span><button onClick={() => updateQuantity(line.product.id, 1)} className="rounded-md bg-white/10 p-1 text-white/60"><Plus size={12} /></button></div></div><button onClick={() => remove(line.product.id)} className="self-start p-1 text-white/25 hover:text-red-300"><Trash2 size={15} /></button></div>)}</div><div className="border-t border-white/10 pt-5"><div className="flex items-center justify-between text-sm text-white/50"><span>{t.total}</span><span className="font-display text-2xl font-bold text-white">{money(total)}</span></div><button onClick={openCheckout} className="mt-5 w-full rounded-xl bg-fuchsia-500 py-3.5 text-sm font-bold transition hover:bg-fuchsia-400">{t.continue}</button><p className="mt-3 text-center text-[10px] text-white/30">Platba zůstane čekající, dokud ji admin nepotvrdí.</p></div></> : <div className="flex flex-1 flex-col items-center justify-center text-center"><ShoppingCart className="text-white/20" size={36} /><h3 className="mt-5 font-display text-xl font-bold">{t.cartEmpty}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-white/40">{t.cartSub}</p></div>}</aside></div>; }

function Checkout({ t, cart, total, method, setMethod, onSubmit, close, userEmail }: { t: Copy; cart: CartLine[]; total: number; method: 'revolut' | 'bank'; setMethod: (method: 'revolut' | 'bank') => void; onSubmit: (event: FormEvent) => void; close: () => void; userEmail: string | null }) { return <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#100b18] p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-fuchsia-300/70">SECURE CHECKOUT</p><h2 className="mt-1 font-display text-3xl font-black">{t.checkout}</h2></div><button onClick={close} className="rounded-lg p-2 text-white/50 hover:bg-white/5 hover:text-white"><X size={18} /></button></div><div className="mt-7 grid gap-3 sm:grid-cols-2"><button onClick={() => setMethod('revolut')} className={`rounded-2xl border p-4 text-left transition ${method === 'revolut' ? 'border-fuchsia-400/50 bg-fuchsia-500/10' : 'border-white/10 bg-white/[0.02]'}`}><QrCode className="text-fuchsia-300" size={21} /><p className="mt-4 font-semibold">Revolut QR</p><p className="mt-1 text-xs text-white/40">Naskenuj QR kód a odešli přesnou částku.</p></button><button onClick={() => setMethod('bank')} className={`rounded-2xl border p-4 text-left transition ${method === 'bank' ? 'border-fuchsia-400/50 bg-fuchsia-500/10' : 'border-white/10 bg-white/[0.02]'}`}><Building2 className="text-fuchsia-300" size={21} /><p className="mt-4 font-semibold">Bankovní převod</p><p className="mt-1 text-xs text-white/40">Údaje k platbě se zobrazí po odeslání.</p></button></div><div className="mt-5 grid gap-5 sm:grid-cols-[180px_1fr]">{method === 'revolut' ? <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1a] p-3"><img src="/Screenshot_20261206-011159.jpg" alt="Revolut payment QR" className="w-full rounded-xl" /></div> : <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm"><p className="text-xs uppercase tracking-widest text-white/35">Bankovní účet</p><p className="mt-3 font-mono text-white/85">Bude doplněno adminem</p><p className="mt-4 text-xs uppercase tracking-widest text-white/35">Variabilní symbol</p><p className="mt-3 font-mono text-white/85">Objednávka se vygeneruje</p></div>}<div><div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><div className="flex items-center justify-between text-sm text-white/45"><span>E-mail</span><span className="text-white/80">{userEmail ?? 'Nepřihlášený účet'}</span></div><div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4"><span className="text-sm text-white/45">{t.total}</span><span className="font-display text-2xl font-bold">{money(total)}</span></div></div><form onSubmit={onSubmit}><button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-500 py-3.5 text-sm font-bold transition hover:bg-fuchsia-400">Odeslat objednávku <ArrowRight size={16} /></button></form><p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-white/35"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-fuchsia-300" /> Objednávka bude vedena jako nezaplacená do ručního potvrzení platby administrátorem.</p></div></div></div></div>; }

function AuthModal({ t, mode, setMode, email, setEmail, password, setPassword, name, setName, message, onSubmit, close }: { t: Copy; mode: AuthMode; setMode: (mode: AuthMode) => void; email: string; setEmail: (value: string) => void; password: string; setPassword: (value: string) => void; name: string; setName: (value: string) => void; message: string; onSubmit: (event: FormEvent) => void; close: () => void }) { return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"><div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#100b18] p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between"><div><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-fuchsia-500/15 text-fuchsia-300"><UserRound size={21} /></div><h2 className="mt-5 font-display text-3xl font-black">{mode === 'login' ? t.login : t.signup}</h2><p className="mt-2 text-sm text-white/40">Bezpečný přístup do tvého Gengar účtu.</p></div><button onClick={close} className="rounded-lg p-2 text-white/50 hover:bg-white/5 hover:text-white"><X size={18} /></button></div><form onSubmit={onSubmit} className="mt-7 space-y-4">{mode === 'signup' && <Field label={t.name}><input required value={name} onChange={(event) => setName(event.target.value)} /></Field>}<Field label={t.email}><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></Field><Field label={t.password}><input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field>{message && <p className="rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/10 p-3 text-sm text-fuchsia-200">{message}</p>}<button className="flex w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-500 py-3.5 text-sm font-bold transition hover:bg-fuchsia-400">{mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}{mode === 'login' ? t.login : t.signup}</button></form><button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="mt-5 flex w-full items-center justify-center gap-1 text-xs text-white/40 hover:text-white">{mode === 'login' ? 'Nemáš účet?' : 'Už účet máš?'} <span className="font-semibold text-fuchsia-300">{mode === 'login' ? t.signup : t.login}</span></button></div></div>; }

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block"><span className="mb-2 block text-xs font-semibold text-white/55">{label}</span><div className="[&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-white/10 [&_input]:bg-white/[0.03] [&_input]:px-3 [&_input]:py-3 [&_input]:text-sm [&_input]:text-white [&_input]:outline-none [&_input]:transition [&_input]:focus:border-fuchsia-400/50 [&_select]:w-full [&_select]:rounded-xl [&_select]:border [&_select]:border-white/10 [&_select]:bg-[#160d21] [&_select]:px-3 [&_select]:py-3 [&_select]:text-sm [&_select]:text-white [&_select]:outline-none">{children}</div></label>; }

function Footer({ t, goTo }: { t: Copy; goTo: (view: View) => void }) { return <footer className="border-t border-white/10 bg-[#09070e]"><div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8"><div><div className="font-display text-xl font-black">GENGAR<span className="text-fuchsia-400">SKINS</span></div><p className="mt-3 max-w-xs text-sm leading-6 text-white/40">Prémiový marketplace pro hráče, kteří chtějí, aby jejich inventář mluvil za ně.</p><div className="mt-5 flex gap-2"><a href="https://wa.me/420720186147" target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 p-2.5 text-white/50 transition hover:border-fuchsia-400/40 hover:text-fuchsia-300"><MessageCircle size={16} /></a><a href="https://discord.com" target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 p-2.5 text-white/50 transition hover:border-fuchsia-400/40 hover:text-fuchsia-300"><Copy size={16} /></a></div></div><div><p className="text-xs font-bold uppercase tracking-widest text-white/70">Marketplace</p><div className="mt-4 space-y-3 text-sm text-white/40"><button onClick={() => goTo('catalog')} className="block hover:text-white">{t.navSkins}</button><button onClick={() => goTo('buyback')} className="block hover:text-white">{t.navBuyback}</button><button onClick={() => goTo('account')} className="block hover:text-white">{t.navAccount}</button></div></div><div><p className="text-xs font-bold uppercase tracking-widest text-white/70">Kontakt</p><div className="mt-4 space-y-3 text-sm text-white/40"><p>WhatsApp: +420 720 186 147</p><p>Discord: prosuto_kokoto</p><p>gengarskins@gmail.com</p></div></div><div><p className="text-xs font-bold uppercase tracking-widest text-white/70">Bezpečný nákup</p><p className="mt-4 flex gap-2 text-sm leading-6 text-white/40"><ShieldCheck className="mt-1 shrink-0 text-fuchsia-300" size={16} /> Platby potvrzuje ručně administrátor. Nikdy nezobrazujeme falešná potvrzení.</p></div></div><div className="border-t border-white/10 px-5 py-5 text-center text-[11px] text-white/25">© 2026 GENGARSKINS · CS2 marketplace</div></footer>; }

type LiveOrder = { id: string; total_amount: number; payment_status: string; status: string; created_at: string; user_id?: string };
type CustomerRow = { id: string; email: string; display_name: string; created_at: string };

function AccountLive({ t, userEmail, setAuthOpen }: { t: Copy; userEmail: string | null; setAuthOpen: (open: boolean) => void }) {
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!supabase || !userEmail) { setLoading(false); return; }
    let active = true;
    void (async () => {
      const { data: userResult } = await supabase.auth.getUser();
      if (!userResult.user) { setLoading(false); return; }
      const { data } = await supabase.from('orders').select('id,total_amount,payment_status,status,created_at').eq('user_id', userResult.user.id).order('created_at', { ascending: false });
      if (active) { setOrders((data as LiveOrder[] | null) ?? []); setLoading(false); }
    })();
    return () => { active = false; };
  }, [userEmail]);
  if (!userEmail) return <section className="mx-auto max-w-xl px-5 pb-24 pt-20 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300"><LockKeyhole size={28} /></div><h1 className="mt-6 font-display text-4xl font-black">{t.accountTitle}</h1><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/45">Přihlas se a spravuj objednávky, výkupní nabídky i své údaje na jednom místě.</p><button onClick={() => setAuthOpen(true)} className="mt-7 rounded-xl bg-fuchsia-500 px-6 py-3 text-sm font-bold transition hover:bg-fuchsia-400">{t.login}</button></section>;
  const paidTotal = orders.filter((order) => order.payment_status === 'paid').reduce((sum, order) => sum + Number(order.total_amount), 0);
  return <section className="mx-auto max-w-[1120px] px-5 pb-24 pt-12 lg:px-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">MEMBER AREA</p><h1 className="font-display text-4xl font-black tracking-[-0.05em]">{t.accountTitle}</h1><p className="mt-2 text-sm text-white/45">{userEmail}</p></div><div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300"><CheckCircle2 size={14} /> Ověřený účet</div></div><div className="mt-10 grid gap-5 sm:grid-cols-3"><div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><Package className="text-fuchsia-300" size={20} /><p className="mt-5 text-2xl font-bold">{orders.filter((order) => !['completed', 'cancelled'].includes(order.status)).length}</p><p className="mt-1 text-xs text-white/40">Aktivní objednávky</p></div><div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><WalletCards className="text-fuchsia-300" size={20} /><p className="mt-5 text-2xl font-bold">{money(paidTotal)}</p><p className="mt-1 text-xs text-white/40">Potvrzené platby</p></div><div className="rounded-2xl border border-white/10 bg-[#100b18] p-5"><BellRing className="text-fuchsia-300" size={20} /><p className="mt-5 text-2xl font-bold">0</p><p className="mt-1 text-xs text-white/40">Výkupní nabídky</p></div></div><div className="mt-8 rounded-2xl border border-white/10 bg-[#100b18] p-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{t.orders}</h2><Receipt className="text-white/25" size={20} /></div>{loading ? <div className="py-16 text-center text-sm text-white/35">Načítám objednávky…</div> : orders.length === 0 ? <div className="py-16 text-center"><Clock3 className="mx-auto text-white/20" size={28} /><p className="mt-4 text-sm text-white/40">{t.noOrders}</p></div> : <div className="mt-5 space-y-3">{orders.map((order) => <div key={order.id} className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center"><div><p className="font-mono text-xs text-white/45">#{order.id.slice(0, 8).toUpperCase()}</p><p className="mt-1 text-sm font-semibold">{new Date(order.created_at).toLocaleDateString('cs-CZ')}</p></div><div className="flex items-center gap-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${order.payment_status === 'paid' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>{order.payment_status === 'paid' ? 'Zaplaceno' : 'Čeká na platbu'}</span><span className="font-display text-lg font-bold">{money(Number(order.total_amount))}</span></div></div>)}</div>}</div></section>;
}

function AdminLive({ isAdmin, tab, setTab, products, setProducts }: { isAdmin: boolean; tab: string; setTab: (tab: string) => void; products: Product[]; setProducts: (products: Product[]) => void }) {
  const items = [{ id: 'overview', label: 'Přehled', icon: LayoutDashboard }, { id: 'products', label: 'Skins', icon: Gem }, { id: 'orders', label: 'Objednávky', icon: Receipt }, { id: 'customers', label: 'Zákazníci', icon: Users }, { id: 'settings', label: 'Nastavení', icon: Settings2 }];
  if (!isAdmin) return <section className="mx-auto max-w-xl px-5 pb-24 pt-24 text-center"><LockKeyhole className="mx-auto text-fuchsia-300" size={38} /><h1 className="mt-5 font-display text-3xl font-black">Přístup odepřen</h1><p className="mt-3 text-sm text-white/45">Tato část je dostupná pouze pro správce obchodu.</p></section>;
  return <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-8 lg:px-8"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-300/70">GENGAR CONTROL ROOM</p><h1 className="font-display text-4xl font-black tracking-[-0.05em]">Administrace</h1></div><div className="flex items-center gap-2 rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-3 py-2 text-xs font-semibold text-fuchsia-200"><ShieldCheck size={14} /> Serverově chráněno</div></div><div className="grid gap-6 lg:grid-cols-[220px_1fr]"><aside className="h-fit rounded-2xl border border-white/10 bg-[#100b18] p-2">{items.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${tab === id ? 'bg-fuchsia-500/15 text-fuchsia-200' : 'text-white/50 hover:bg-white/5 hover:text-white'}`}><Icon size={16} />{label}</button>)}</aside><div>{tab === 'overview' && <AdminOverview products={products} />}{tab === 'products' && <AdminProductsLive products={products} setProducts={setProducts} />}{tab === 'orders' && <AdminOrdersLive />}{tab === 'customers' && <CustomersLive />}{tab === 'settings' && <AdminSettingsLive />}</div></div></section>;
}

function AdminOverview({ products }: { products: Product[] }) { return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><AdminStat title="Tržby" value="—" hint="Zatím bez potvrzených plateb" icon={WalletCards} /><AdminStat title="Objednávky" value="—" hint="Čekají na první data" icon={Receipt} /><AdminStat title="Produkty" value={String(products.length)} hint="V katalogu" icon={Gem} /><AdminStat title="Výkup" value="—" hint="Nové žádosti" icon={BadgePercent} /><div className="rounded-2xl border border-white/10 bg-[#100b18] p-6 sm:col-span-2 xl:col-span-4"><h2 className="font-display text-xl font-bold">Centrum aktivit</h2><div className="mt-10 flex flex-col items-center justify-center py-10 text-center"><ChartNoAxesCombined className="text-white/20" size={32} /><p className="mt-4 text-sm text-white/40">Statistiky se zobrazí po prvních skutečných objednávkách.</p></div></div></div>; }

function AdminProductsLive({ products, setProducts }: { products: Product[]; setProducts: (products: Product[]) => void }) {
  const [newName, setNewName] = useState(''); const [newPrice, setNewPrice] = useState(''); const [newQuantity, setNewQuantity] = useState('1'); const [message, setMessage] = useState('');
  const addProduct = async (event: FormEvent) => { event.preventDefault(); if (!newName || !newPrice) return; if (!supabase) { setMessage('Databáze není připojená.'); return; } const { data, error } = await supabase.from('products').insert({ name: newName, subtitle: 'CS2 skin', category: 'Other', price: Number(newPrice), float_value: 0, wear: 'Factory New', quantity: Number(newQuantity), is_published: true }).select().maybeSingle(); if (error || !data) { setMessage('Produkt se nepodařilo uložit.'); return; } setProducts([{ id: data.id, name: data.name, weapon: data.subtitle, category: data.category as Category, price: data.price, floatValue: data.float_value, wear: data.wear, quantity: data.quantity, accent: 'from-fuchsia-500/30 via-purple-950/30 to-black' }, ...products]); setNewName(''); setNewPrice(''); setNewQuantity('1'); setMessage('Produkt byl uložen.'); };
  const updateProduct = async (product: Product, field: 'price' | 'quantity', value: string) => { const numericValue = Number(value); if (!supabase || !Number.isFinite(numericValue) || numericValue < 0) return; const column = field === 'price' ? 'price' : 'quantity'; const { error } = await supabase.from('products').update({ [column]: numericValue }).eq('id', product.id); if (!error) setProducts(products.map((item) => item.id === product.id ? { ...item, [field]: numericValue } : item)); };
  const deleteProduct = async (product: Product) => { if (supabase) { const { error } = await supabase.from('products').delete().eq('id', product.id); if (error) return; } setProducts(products.filter((item) => item.id !== product.id)); };
  return <div className="space-y-5"><div className="flex items-center justify-between"><div><h2 className="font-display text-2xl font-bold">Katalog skinů</h2><p className="mt-1 text-sm text-white/40">Přidávej a upravuj dostupné položky.</p></div><label className="flex cursor-pointer items-center gap-2 rounded-xl bg-fuchsia-500 px-4 py-2.5 text-sm font-bold transition hover:bg-fuchsia-400"><Upload size={15} /> Nahrát obrázek<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" /></label></div><form onSubmit={addProduct} className="grid gap-3 rounded-2xl border border-white/10 bg-[#100b18] p-4 sm:grid-cols-[1fr_150px_100px_auto]"><input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Název skinu" className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm outline-none focus:border-fuchsia-400/50" /><input value={newPrice} onChange={(event) => setNewPrice(event.target.value)} type="number" min="1" placeholder="Cena v Kč" className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm outline-none focus:border-fuchsia-400/50" /><input value={newQuantity} onChange={(event) => setNewQuantity(event.target.value)} type="number" min="0" placeholder="Sklad" className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm outline-none focus:border-fuchsia-400/50" /><button className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold hover:bg-white/15"><Plus size={15} /> Přidat</button></form>{message && <p className="text-sm text-fuchsia-200">{message}</p>}<div className="overflow-hidden rounded-2xl border border-white/10 bg-[#100b18]"><div className="hidden grid-cols-[1fr_120px_120px_90px_40px] gap-4 border-b border-white/10 px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-white/35 sm:grid"><span>Produkt</span><span>Kategorie</span><span>Cena</span><span>Sklad</span><span /></div>{products.slice(0, 12).map((product) => <div key={product.id} className="grid gap-2 border-b border-white/5 px-5 py-4 last:border-0 sm:grid-cols-[1fr_120px_120px_90px_40px] sm:items-center sm:gap-4"><div className="flex items-center gap-3"><div className="h-9 w-12 rounded-lg bg-gradient-to-br from-fuchsia-500/20 to-black" /><div><p className="text-sm font-semibold">{product.name}</p><p className="text-[11px] text-white/35">{product.wear} · {product.floatValue.toFixed(3)}</p></div></div><span className="text-xs text-white/50">{product.category}</span><input defaultValue={product.price} onBlur={(event) => void updateProduct(product, 'price', event.target.value)} className="w-24 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-sm outline-none" /><input defaultValue={product.quantity} onBlur={(event) => void updateProduct(product, 'quantity', event.target.value)} className="w-16 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-sm outline-none" /><button aria-label={`Delete ${product.name}`} onClick={() => void deleteProduct(product)} className="text-white/25 hover:text-red-300"><Trash2 size={15} /></button></div>)}</div></div>;
}

function AdminOrdersLive() {
  const [orders, setOrders] = useState<LiveOrder[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (!supabase) { setLoading(false); return; } void supabase.from('orders').select('id,total_amount,payment_status,status,created_at,user_id').order('created_at', { ascending: false }).then(({ data }) => { setOrders((data as LiveOrder[] | null) ?? []); setLoading(false); }); }, []);
  const updateOrder = async (order: LiveOrder, paymentStatus: string, status: string) => { if (!supabase) return; const { error } = await supabase.from('orders').update({ payment_status: paymentStatus, status }).eq('id', order.id); if (!error) setOrders(orders.map((item) => item.id === order.id ? { ...item, payment_status: paymentStatus, status } : item)); };
  return <div className="rounded-2xl border border-white/10 bg-[#100b18] p-6"><div className="flex items-center justify-between"><div><h2 className="font-display text-2xl font-bold">Správa objednávek</h2><p className="mt-1 text-sm text-white/40">Platby potvrzuj až po skutečném přijetí.</p></div><Receipt className="text-fuchsia-300" size={22} /></div>{loading ? <p className="py-20 text-center text-sm text-white/35">Načítám objednávky…</p> : orders.length === 0 ? <p className="py-20 text-center text-sm text-white/35">Žádné objednávky zatím nebyly vytvořeny.</p> : <div className="mt-6 space-y-3">{orders.map((order) => <div key={order.id} className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 md:flex-row md:items-center md:justify-between"><div><p className="font-mono text-xs text-white/45">#{order.id.slice(0, 8).toUpperCase()}</p><p className="mt-1 text-sm font-semibold">{new Date(order.created_at).toLocaleString('cs-CZ')}</p><p className="mt-1 text-xs text-white/35">{order.user_id}</p></div><div className="flex flex-wrap items-center gap-3"><span className="font-display text-xl font-bold">{money(Number(order.total_amount))}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${order.payment_status === 'paid' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>{order.payment_status === 'paid' ? 'Zaplaceno' : 'Nezaplaceno'}</span>{order.payment_status !== 'paid' && <button onClick={() => void updateOrder(order, 'paid', 'paid')} className="rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25">Potvrdit platbu</button>}{order.status !== 'completed' && <button onClick={() => void updateOrder(order, order.payment_status, 'completed')} className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-white/70 transition hover:bg-white/15">Dokončit</button>}</div></div>)}</div>}</div>;
}

function CustomersLive() { const [customers, setCustomers] = useState<CustomerRow[]>([]); useEffect(() => { if (!supabase) return; void supabase.from('profiles').select('id,email,display_name,created_at').order('created_at', { ascending: false }).then(({ data }) => setCustomers((data as CustomerRow[] | null) ?? [])); }, []); return <div className="rounded-2xl border border-white/10 bg-[#100b18] p-6"><h2 className="font-display text-2xl font-bold">Zákazníci</h2><p className="mt-1 text-sm text-white/40">Přehled registrovaných účtů.</p>{customers.length === 0 ? <p className="py-20 text-center text-sm text-white/35">Zatím nejsou registrovaní žádní zákazníci.</p> : <div className="mt-6 space-y-2">{customers.map((customer) => <div key={customer.id} className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold">{customer.display_name || 'Bez jména'}</p><p className="mt-1 text-xs text-white/40">{customer.email}</p></div><p className="text-xs text-white/35">{new Date(customer.created_at).toLocaleDateString('cs-CZ')}</p></div>)}</div>}</div>; }

function AdminSettingsLive() { const [settings, setSettings] = useState({ bank_name: '', bank_account: '', bank_iban: '', revolut_tag: '@bmwcls3' }); const [saved, setSaved] = useState(false); useEffect(() => { if (!supabase) return; void supabase.from('store_settings').select('bank_name,bank_account,bank_iban,revolut_tag').eq('id', 'default').maybeSingle().then(({ data }) => { if (data) setSettings(data); }); }, []); const save = async () => { if (!supabase) return; const { error } = await supabase.from('store_settings').update({ ...settings, updated_at: new Date().toISOString() }).eq('id', 'default'); if (!error) setSaved(true); }; return <div className="rounded-2xl border border-white/10 bg-[#100b18] p-6"><h2 className="font-display text-2xl font-bold">Platební údaje</h2><p className="mt-1 text-sm text-white/40">Tyto informace se zobrazí zákazníkům při nezaplacené objednávce.</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Název banky"><input value={settings.bank_name} onChange={(event) => setSettings({ ...settings, bank_name: event.target.value })} /></Field><Field label="Číslo účtu"><input value={settings.bank_account} onChange={(event) => setSettings({ ...settings, bank_account: event.target.value })} /></Field><Field label="IBAN"><input value={settings.bank_iban} onChange={(event) => setSettings({ ...settings, bank_iban: event.target.value })} /></Field><Field label="Revolut tag"><input value={settings.revolut_tag} onChange={(event) => setSettings({ ...settings, revolut_tag: event.target.value })} /></Field></div><div className="mt-5 flex items-center gap-4"><button onClick={() => void save()} className="rounded-xl bg-fuchsia-500 px-5 py-3 text-sm font-bold">Uložit nastavení</button>{saved && <span className="flex items-center gap-1 text-xs text-emerald-300"><Check size={14} /> Uloženo</span>}</div></div>; }

export default App;
