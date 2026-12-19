"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageContext";

export default function Header() {
  const { lang, setLang } = useLanguage();
  const isArabic = lang === "ar";

  return (
    <header
      dir={isArabic ? "rtl" : "ltr"}
      className="bg-[#f5e9da] text-[#503222]"
    >
      <div className="bg-[#96705a] px-4 py-3 text-center text-xs text-white">
        {isArabic
          ? "شحن سريع لجميع أنحاء مصر والإمارات ✦ أزياء محتشمة بتصميم عصري"
          : "Fast delivery across Egypt & UAE ✦ Modern Modest Fashion"}
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-4">

        <Link
          href="/"
          className="order-1 text-3xl font-serif font-semibold tracking-[0.12em]"
        >
          NADA
          <span className="block text-center text-xs tracking-[0.35em]">
            Fashion
          </span>
        </Link>

        <nav className="order-2 flex flex-wrap items-center justify-center gap-5 text-sm md:gap-8">
          <Link href="/" className="hover:text-[#96705a]">
            {isArabic ? "الرئيسية" : "Home"}
          </Link>

          <Link href="/products" className="hover:text-[#96705a]">
            {isArabic ? "المنتجات" : "Products"}
          </Link>

          <Link href="/cart" className="hover:text-[#96705a]">
            {isArabic ? "السلة" : "Cart"}
          </Link>

          <Link href="/account" className="hover:text-[#96705a]">
            {isArabic ? "حسابي" : "My Account"}
          </Link>
        </nav>

        <button
          onClick={() => setLang(isArabic ? "en" : "ar")}
          className="order-3 rounded border border-[#b99b7d] px-4 py-2 text-xs transition hover:bg-[#e9d8c5]"
        >
          {isArabic ? "English" : "العربية"}
        </button>
      </div>

      <div className="border-b border-[#e3d2bf]" />
    </header>
  );
}