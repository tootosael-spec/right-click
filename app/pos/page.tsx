"use client";

import { useMemo, useState } from "react";
import { Barcode, Minus, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";

type Product = {
  id: number;
  name: string;
  barcode: string;
  price: number;
};

type CartItem = Product & { qty: number };

const demoProducts: Product[] = [
  { id: 1, name: "ماء شرب 600 مل", barcode: "628100000001", price: 1 },
  { id: 2, name: "حليب طويل الأجل", barcode: "628100000002", price: 6.5 },
  { id: 3, name: "خبز أبيض", barcode: "628100000003", price: 2 },
  { id: 4, name: "أرز 5 كيلو", barcode: "628100000004", price: 29.95 },
  { id: 5, name: "زيت طبخ", barcode: "628100000005", price: 12.75 },
  { id: 6, name: "سكر 2 كيلو", barcode: "628100000006", price: 8.5 }
];

const money = (value: number) =>
  new Intl.NumberFormat("ar-SA", { style: "currency", currency: "SAR" }).format(value);

export default function POSPage() {
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState("0");
  const [payment, setPayment] = useState<"CASH" | "MADA">("CASH");
  const [notice, setNotice] = useState("هذه واجهة تجريبية؛ المنتجات المعروضة أمثلة وليست مرتبطة بالمخزون بعد.");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return demoProducts;
    return demoProducts.filter((p) =>
      p.name.toLowerCase().includes(term) || p.barcode.includes(term)
    );
  }, [query]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountValue = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const total = Math.max(0, subtotal - discountValue);

  function add(product: Product) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
        : [...current, { ...product, qty: 1 }];
    });
  }

  function changeQty(id: number, delta: number) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item)
      .filter((item) => item.qty > 0));
  }

  function completeSale() {
    setNotice("لم يتم تسجيل عملية بيع: يلزم ربط قاعدة بيانات Supabase والتحقق من الوردية والمخزون أولاً.");
  }

  return (
    <main className="min-h-screen p-3 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div>
            <div className="text-xl font-black">Right Click <span className="text-sm font-bold text-slate-500">| نقطة البيع</span></div>
            <p className="mt-1 text-xs text-slate-500">واجهة أولية للتجربة — لا تحفظ مبيعات حقيقية</p>
          </div>
          <a href="/" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold">الرئيسية</a>
        </header>

        {notice && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">{notice}</div>}

        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.9fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center gap-2">
              <Search className="text-slate-400" size={20} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث باسم المنتج أو امسح الباركود..."
                className="min-h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-brand-green"
              />
              <Barcode className="hidden text-slate-400 sm:block" size={22} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <button key={product.id} onClick={() => add(product)} className="rounded-2xl border border-slate-200 p-4 text-right transition hover:border-brand-green hover:bg-emerald-50">
                  <span className="block font-bold">{product.name}</span>
                  <span className="mt-2 block text-sm text-slate-500">{product.barcode}</span>
                  <span className="mt-3 block text-lg font-black text-brand-green">{money(product.price)}</span>
                </button>
              ))}
              {filtered.length === 0 && <p className="p-6 text-sm text-slate-500">لا توجد منتجات مطابقة.</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-black"><ShoppingCart size={21} /> السلة</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{cart.reduce((n, item) => n + item.qty, 0)} منتجات</span>
            </div>

            <div className="min-h-48 space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{item.name}</p>
                    <p className="text-xs text-slate-500">{money(item.price)} × {item.qty}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button aria-label="زيادة الكمية" onClick={() => changeQty(item.id, 1)} className="rounded-lg bg-slate-100 p-2"><Plus size={15} /></button>
                    <span className="min-w-6 text-center font-bold">{item.qty}</span>
                    <button aria-label="تقليل الكمية" onClick={() => changeQty(item.id, -1)} className="rounded-lg bg-slate-100 p-2"><Minus size={15} /></button>
                    <button aria-label="حذف المنتج" onClick={() => setCart((items) => items.filter((p) => p.id !== item.id))} className="rounded-lg bg-red-50 p-2 text-red-600"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && <p className="py-12 text-center text-sm text-slate-400">السلة فارغة، اختر منتجاً للبدء.</p>}
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
              <label className="block text-sm font-bold">الخصم (ريال)
                <input type="number" min="0" max={subtotal} step="0.25" value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3" />
              </label>
              <div className="flex justify-between text-sm"><span>المجموع</span><b>{money(subtotal)}</b></div>
              <div className="flex justify-between text-sm"><span>الخصم</span><b>{money(discountValue)}</b></div>
              <div className="flex justify-between text-xl font-black"><span>الإجمالي</span><span className="text-brand-green">{money(total)}</span></div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setPayment("CASH")} className={`min-h-12 rounded-xl border font-bold ${payment === "CASH" ? "border-brand-green bg-emerald-50 text-brand-green" : "border-slate-200"}`}>نقدي</button>
                <button onClick={() => setPayment("MADA")} className={`min-h-12 rounded-xl border font-bold ${payment === "MADA" ? "border-brand-green bg-emerald-50 text-brand-green" : "border-slate-200"}`}>شبكة / مدى</button>
              </div>
              <button disabled={cart.length === 0} onClick={completeSale} className="min-h-14 w-full rounded-xl bg-brand-navy font-black text-white">إتمام البيع</button>
            </div>
          </section>
        </div>
        <footer className="py-6 text-center text-xs text-slate-400">Powered by Right Click</footer>
      </div>
    </main>
  );
}