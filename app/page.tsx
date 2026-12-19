"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../components/LanguageContext";
import { getProducts } from "../lib/products";

type Product = {
  id: string;
  name_ar: string;
  name_en: string;
  price_egp: number;
  price_aed: number;
  image_url: string | null;
};

export default function Home() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      const data = await getProducts();
      setProducts(data.slice(0, 3));
      setLoading(false);
    }

    loadProducts();
  }, []);

  const t = {
    collections: isArabic ? "تسوقي حسب القسم" : "Shop by Category",
    abayas: isArabic ? "العبايات" : "Abayas",
    dresses: isArabic ? "الدريسات" : "Dresses",
    gowns: isArabic ? "الفساتين" : "Gowns",
    picks: isArabic ? "اختيارات ندى" : "NADA Selection",
    order: isArabic ? "اطلبي عبر واتساب" : "Order on WhatsApp",
    description: isArabic
      ? "اكتشفي مجموعة من العبايات والفساتين المصممة بعناية لأجلك"
      : "Discover a collection of abayas and dresses carefully designed for you.",
    slogan: isArabic ? "أناقتك .. حكاية" : "Your Style, Your Story",
    slogan2: isArabic ? "تستحق أن تُروى" : "Worth Telling",
    shop: isArabic ? "تسوقي الآن" : "Shop Now",
    contactText: isArabic
      ? "اختاري إطلالتك المميزة ودعينا نهتم بالباقي."
      : "Choose your special look and let us take care of the rest.",
    whatsapp: isArabic ? "تواصلي معنا عبر واتساب" : "Contact Us on WhatsApp",
    support: isArabic ? "دعم متواصل" : "Continuous Support",
    shipping: isArabic ? "شحن سريع" : "Fast Shipping",
    payment: isArabic ? "دفع آمن" : "Secure Payment",
  };

  const categories = [
    {
      name: t.abayas,
      image: "photo-1585487000160-6ebcfceb0d03",
    },
    {
      name: t.dresses,
      image: "photo-1595777457583-95e059d581b8",
    },
    {
      name: t.gowns,
      image: "photo-1594633312681-425c7b97ccd1",
    },
  ];

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      lang={lang}
      className="min-h-screen bg-[#f8f5ef] text-[#332b25]"
    >
     {/* Main Hero */}
      <section
        id="home"
        className="relative min-h-[620px] overflow-hidden bg-[#e9dfd2]"
      >
        <img
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1800"
          alt="NADA Fashion"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/35" />

        {/* Keep physical positioning independent from text direction */}
        <div
          dir="ltr"
          className={`absolute inset-0 z-10 flex flex-row items-center px-5 md:px-10 lg:px-14 ${
            isArabic ? "justify-end" : "justify-start"
          }`}
        >
          <div
            dir={isArabic ? "rtl" : "ltr"}
            className={`w-full max-w-[340px] text-white ${
              isArabic ? "text-right" : "text-left"
            }`}
          >
            <div className="mb-4">
              <h1 className="font-serif text-5xl font-semibold tracking-[0.10em] md:text-6xl">
                NADA
              </h1>

              <p className="mt-1 text-xl tracking-[0.35em]">
                Fashion
              </p>

              <div
                className={`mt-4 h-[2px] w-20 bg-[#e9d2b6] ${
                  isArabic ? "mr-0" : "ml-0"
                }`}
              />
            </div>

            <h2 className="mb-3 text-2xl font-semibold leading-relaxed md:text-3xl">
              {t.slogan}
              <br />
              {t.slogan2}
            </h2>

            <p className="mb-5 text-sm leading-7 md:text-base">
              {t.description}
            </p>

            <a
              href="/products"
              className="inline-flex items-center gap-3 rounded-lg bg-[#75452e] px-7 py-3 text-sm text-white shadow-lg transition hover:bg-[#593522]"
            >
              <span>{t.shop}</span>
              <span aria-hidden="true">🛒</span>
            </a>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 text-xs md:text-sm">
              <div className="flex items-center gap-2">
                <span className="text-lg">♧</span>
                <span>{t.support}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-lg">🚚</span>
                <span>{t.shipping}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-lg">✓</span>
                <span>{t.payment}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs tracking-[4px] text-[#92775d]">
            OUR COLLECTIONS
          </p>
          <h2 className="text-3xl">{t.collections}</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {categories.map((item) => (
            <a
              href="/products"
              key={item.name}
              className="group relative h-[380px] overflow-hidden bg-[#e5d9ca]"
            >
              <img
                src={`https://images.unsplash.com/${item.image}?w=700`}
                alt={item.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />

              <div className="absolute inset-0 flex items-end justify-center bg-black/20 pb-10">
                <span className="border border-white px-10 py-3 text-xl text-white">
                  {item.name}
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="bg-[#eee7dd] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-xs tracking-[4px] text-[#92775d]">
              SELECTED FOR YOU
            </p>
            <h2 className="text-3xl">{t.picks}</h2>
          </div>

          {loading ? (
            <p className="py-10 text-center">
              {isArabic ? "جاري تحميل المنتجات..." : "Loading products..."}
            </p>
          ) : products.length === 0 ? (
            <p className="py-10 text-center">
              {isArabic ? "لا توجد منتجات حالياً" : "No products available"}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 md:grid-cols-3">
              {products.map((product) => {
                const name = isArabic ? product.name_ar : product.name_en;
                const price = isArabic
                  ? `${Number(product.price_egp).toLocaleString("en-US")} ج.م`
                  : `EGP ${Number(product.price_egp).toLocaleString("en-US")}`;

                return (
                  <div key={product.id} className="bg-[#f8f5ef] pb-6">
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={name}
                        className="h-[380px] w-full object-cover"
                      />
                    )}

                    <div className="px-5 pt-5 text-center">
                      <h3 className="mb-3 text-lg">{name}</h3>
                      <p className="mb-5 text-[#92775d]">{price}</p>

                      <a
                        href={`https://wa.me/201019596494?text=${encodeURIComponent(
                          isArabic
                            ? `مرحباً، أريد الاستفسار عن ${name}`
                            : `Hello, I would like to ask about ${name}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block border border-[#92775d] px-7 py-3 text-sm hover:bg-[#75604d] hover:text-white"
                      >
                        {t.order}
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-10 text-center">
            <a
              href="/products"
              className="inline-block bg-[#75604d] px-9 py-4 text-white"
            >
              {isArabic ? "عرض كل المنتجات" : "View All Products"}
            </a>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="px-6 py-20 text-center">
        <h2 className="mb-5 text-3xl">NADA Fashion</h2>
        <p className="mb-7 text-[#75604d]">{t.contactText}</p>

        <a
          href="https://wa.me/201019596494"
          target="_blank"
          rel="noreferrer"
          className="inline-block bg-[#75604d] px-9 py-4 text-white"
        >
          {t.whatsapp}
        </a>
      </section>
    </main>
  );
}