"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../../components/LanguageContext";
import { useCart } from "../../components/CartContext";
import { getProducts } from "../../lib/products";

type Product = {
  id: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  category: string;
  price_egp: number;
  price_aed: number;
  image_url: string | null;
  sizes: string[] | null;
  colors: string[] | null;
};

export default function ProductsPage() {
  const { lang } = useLanguage();
  const { addToCart } = useCart();
  const isArabic = lang === "ar";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [market, setMarket] = useState<"EG" | "AE">("EG");
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data as Product[]);
      } catch {
        setError(
          isArabic
            ? "حدث خطأ أثناء تحميل المنتجات."
            : "Error loading products."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  function handleAddToCart(product: Product) {
    addToCart({
      id: product.id,
      name_ar: product.name_ar,
      name_en: product.name_en,
      price_egp: product.price_egp,
      price_aed: product.price_aed,
      image_url: product.image_url,
    });

    setAddedId(product.id);

    setTimeout(() => {
      setAddedId("");
    }, 1800);
  }

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      lang={lang}
      className="min-h-screen bg-[#f8f5ef] text-[#332b25]"
    >
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <p className="text-[#92775d] tracking-[0.3em] text-xs mb-5">
          THE NADA COLLECTION
        </p>

        <h1 className="text-4xl md:text-5xl font-light mb-6">
          {isArabic ? "اكتشفي مجموعتنا" : "Discover Our Collection"}
        </h1>

        <div className="w-16 h-px bg-[#92775d] mx-auto mb-6" />

        <p className="text-[#75604d] text-sm leading-8 max-w-lg mx-auto">
          {isArabic
            ? "قطع مختارة بعناية تجمع بين الأناقة والبساطة لتمنحك إطلالة تعبر عنك."
            : "Carefully selected pieces that combine elegance and simplicity to express your style."}
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-5 mb-10">
          <h2 className="text-2xl">
            {isArabic ? "منتجاتنا" : "Our Products"}
          </h2>

          <div className="flex gap-2">
            <button
              onClick={() => setMarket("EG")}
              className={`px-5 py-2 border ${
                market === "EG"
                  ? "bg-[#75604d] text-white"
                  : "border-[#92775d] text-[#75604d]"
              }`}
            >
              مصر EGP
            </button>

            <button
              onClick={() => setMarket("AE")}
              className={`px-5 py-2 border ${
                market === "AE"
                  ? "bg-[#75604d] text-white"
                  : "border-[#92775d] text-[#75604d]"
              }`}
            >
              UAE AED
            </button>
          </div>
        </div>

        {loading && (
          <p className="text-center py-16 text-[#75604d]">
            {isArabic ? "جاري تحميل المنتجات..." : "Loading products..."}
          </p>
        )}

        {!loading && error && (
          <p className="text-center py-16 text-red-700">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="text-center py-16 text-[#75604d]">
            {isArabic ? "لا توجد منتجات حالياً." : "No products available."}
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-[#eee7dd] overflow-hidden"
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={isArabic ? product.name_ar : product.name_en}
                    className="w-full h-[380px] object-cover"
                  />
                ) : (
                  <div className="w-full h-[380px] bg-[#e5d9ca] flex items-center justify-center">
                    NADA FASHION
                  </div>
                )}

                <div className="p-6 text-center">
                  <h3 className="text-xl mb-3">
                    {isArabic ? product.name_ar : product.name_en}
                  </h3>

                  <p className="text-sm text-[#75604d] mb-4">
                    {isArabic
                      ? product.description_ar
                      : product.description_en}
                  </p>

                  <p className="text-lg text-[#92775d] mb-4">
                    {market === "EG"
                      ? `${Number(product.price_egp).toLocaleString("en-US")} EGP`
                      : `${Number(product.price_aed).toLocaleString("en-US")} AED`}
                  </p>

                  {product.sizes && product.sizes.length > 0 && (
                    <p className="text-sm mb-2">
                      {isArabic ? "المقاسات:" : "Sizes:"}{" "}
                      {product.sizes.join(" / ")}
                    </p>
                  )}

                  {product.colors && product.colors.length > 0 && (
                    <p className="text-sm text-[#75604d]">
                      {isArabic ? "الألوان:" : "Colors:"}{" "}
                      {product.colors.join(" / ")}
                    </p>
                  )}

                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full mt-6 bg-[#75604d] text-white py-3 hover:bg-[#5e4b3d] transition"
                  >
                    {addedId === product.id
                      ? isArabic
                        ? "تمت الإضافة ✓"
                        : "Added to Cart ✓"
                      : isArabic
                        ? "أضيفي إلى السلة"
                        : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}