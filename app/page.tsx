import Link from "next/link";
import { ArrowLeft, Barcode, CreditCard, ShieldCheck, Store } from "lucide-react";

const features = [
  { icon: Barcode, title: "بيع سريع", text: "بحث بالاسم أو الباركود وإضافة المنتجات للسلة." },
  { icon: CreditCard, title: "طرق دفع واضحة", text: "تسجيل المدفوعات النقدية أو الشبكة." },
  { icon: ShieldCheck, title: "إدارة ورديات", text: "فتح الوردية وإغلاقها ومراجعة النقد." }
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-navy text-white">
              <Store size={25} />
            </div>
            <div>
              <div className="text-lg font-black tracking-wide">Right Click</div>
              <div className="text-sm text-slate-500">رايت كليك</div>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">نظام نقاط البيع</span>
        </header>

        <section className="mt-8 rounded-[2rem] bg-brand-navy px-6 py-10 text-white sm:px-10 sm:py-14">
          <p className="text-sm font-bold text-emerald-300">Right Click POS</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-black leading-tight sm:text-5xl">
            الكاشير أسرع، ومتابعة المبيعات أوضح.
          </h1>
          <p className="mt-4 max-w-xl leading-8 text-slate-200">
            منصة نقاط بيع عربية مصممة لتسهيل عمليات البقالة اليومية من شاشة واحدة.
          </p>
          <Link
            href="/pos"
            className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-2xl bg-brand-green px-6 py-3 font-black text-white transition hover:brightness-110"
          >
            الدخول إلى نقطة البيع
            <ArrowLeft size={20} />
          </Link>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-brand-green">
                <Icon size={22} />
              </div>
              <h2 className="font-black">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">{text}</p>
            </article>
          ))}
        </section>

        <footer className="py-8 text-center text-xs text-slate-400">
          Powered by Right Click
        </footer>
      </div>
    </main>
  );
}