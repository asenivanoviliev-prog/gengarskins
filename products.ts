export type Category = 'Knives' | 'Gloves' | 'Pistols' | 'Rifles' | 'SMG' | 'Other';
export type Wear = 'Factory New' | 'Minimal Wear' | 'Field-Tested' | 'Well-Worn' | 'Battle-Scarred';

export type Product = {
  id: string;
  name: string;
  weapon: string;
  category: Category;
  price: number;
  floatValue: number;
  wear: Wear;
  quantity: number;
  image?: string;
  accent: string;
};

export const categories: Array<{ label: Category; icon: string }> = [
  { label: 'Knives', icon: '✦' },
  { label: 'Gloves', icon: '◈' },
  { label: 'Pistols', icon: '▰' },
  { label: 'Rifles', icon: '▰' },
  { label: 'SMG', icon: '⌁' },
  { label: 'Other', icon: '◆' },
];

export const catalogProducts: Product[] = [
  { id: 'seed-karambit', name: 'Karambit | Doppler', weapon: 'Phase 2', category: 'Knives', price: 14990, floatValue: 0.021, wear: 'Factory New', quantity: 1, accent: 'from-fuchsia-500/35 via-violet-800/20 to-black' },
  { id: 'seed-pandora', name: 'Sport Gloves | Pandora\'s Box', weapon: 'Premium gloves', category: 'Gloves', price: 8490, floatValue: 0.148, wear: 'Field-Tested', quantity: 2, accent: 'from-purple-500/40 via-fuchsia-950/30 to-black' },
  { id: 'seed-fuel', name: 'AK-47 | Fuel Injector', weapon: 'Powerful rifle', category: 'Rifles', price: 5790, floatValue: 0.071, wear: 'Minimal Wear', quantity: 3, accent: 'from-amber-500/25 via-orange-950/25 to-black' },
  { id: 'seed-dragon', name: 'AWP | Dragon Lore', weapon: 'Collector\'s piece', category: 'Rifles', price: 32990, floatValue: 0.018, wear: 'Factory New', quantity: 1, accent: 'from-orange-400/30 via-red-950/30 to-black' },
  { id: 'seed-howl', name: 'M4A4 | Howl', weapon: 'Contraband', category: 'Rifles', price: 24990, floatValue: 0.063, wear: 'Factory New', quantity: 1, accent: 'from-red-500/35 via-rose-950/30 to-black' },
  { id: 'seed-printstream', name: 'Desert Eagle | Printstream', weapon: 'High contrast', category: 'Pistols', price: 3990, floatValue: 0.108, wear: 'Minimal Wear', quantity: 4, accent: 'from-slate-300/30 via-slate-900/30 to-black' },
  { id: 'seed-hotrod', name: 'M4A1-S | Hot Rod', weapon: 'Liquid metal', category: 'Rifles', price: 7490, floatValue: 0.012, wear: 'Factory New', quantity: 1, accent: 'from-red-500/30 via-fuchsia-950/35 to-black' },
  { id: 'seed-butterfly', name: '★ Butterfly Knife | Fade', weapon: 'Fade 90%', category: 'Knives', price: 17990, floatValue: 0.024, wear: 'Factory New', quantity: 1, accent: 'from-amber-300/35 via-pink-700/25 to-black' },
  { id: 'seed-traitor', name: 'USP-S | The Traitor', weapon: 'Silent precision', category: 'Pistols', price: 2990, floatValue: 0.164, wear: 'Field-Tested', quantity: 5, accent: 'from-red-500/25 via-purple-900/30 to-black' },
  { id: 'seed-vogue', name: 'Glock-18 | Vogue', weapon: 'Pop art finish', category: 'Pistols', price: 1290, floatValue: 0.091, wear: 'Minimal Wear', quantity: 8, accent: 'from-pink-500/35 via-purple-900/30 to-black' },
  { id: 'seed-neon', name: 'MP9 | Starlight Protector', weapon: 'Neon finish', category: 'SMG', price: 890, floatValue: 0.121, wear: 'Minimal Wear', quantity: 6, accent: 'from-cyan-400/25 via-purple-900/35 to-black' },
  { id: 'seed-talon', name: 'Talon Knife | Marble Fade', weapon: 'Fire & Ice', category: 'Knives', price: 18990, floatValue: 0.031, wear: 'Factory New', quantity: 1, accent: 'from-cyan-400/25 via-blue-950/25 to-black' },
];
