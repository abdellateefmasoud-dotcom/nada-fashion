"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageContext";

export default function Footer() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  return (
    <footer
      dir={isArabic ? "rtl" : "ltr"}
      className="bg-[#332b25] text-[#e9dfd2] px-6 py-12 text-center"
    >
      <h2 className="text-2xl tracking-[0.3em] mb-4">
        NADA FASHION
      </h2>

      <p className="text-sm text-[#c6b7a5] mb-6">
        {isArabic
          ? "أناقتك تبدأ من هنا"
          : "Your elegance starts here"}
      </p>

      <div className="flex justify-center gap-6 text-sm mb-8 flex-wrap">
        <Link href="/">
          {isArabic ? "الرئيسية" : "Home"}
        </Link>

        <Link href="/products">
          {isArabic ? "المجموعات" : "Collections"}
        </Link>

        <Link href="/cart">
          {isArabic ? "سلة المشتريات" : "Shopping Cart"}
        </Link>
      </div>

      <div className="mb-6">
        <Link
          href="/admin/login"
          className="text-xs text-[#c6b7a5] hover:text-white underline underline-offset-4"
        >
          {isArabic ? "دخول الإدارة" : "Admin Login"}
        </Link>
      </div>

      <div className="border-t border-[#75604d] pt-6 text-xs text-[#c6b7a5]">
        © 2026 NADA FASHION —{" "}
        {isArabic ? "جميع الحقوق محفوظة" : "All Rights Reserved"}
      </div>
    </footer>
  );
}