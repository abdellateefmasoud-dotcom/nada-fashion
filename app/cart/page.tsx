"use client";

import { useState } from "react";

import Link from "next/link";
import { useLanguage } from "../../components/LanguageContext";
import { useCart } from "../../components/CartContext";

export default function CartPage() {
  const { lang } = useLanguage();
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();

  const isArabic = lang === "ar";

  const [market, setMarket] = useState<"EG" | "AE">("EG");
  const total = cart.reduce((sum, item) => {
    const price = market === "EG" ? item.price_egp : item.price_aed;
    return sum + price * item.quantity;
  }, 0);

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen bg-[#f8f5ef] text-[#332b25] px-6 py-16"
    >
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl text-center mb-12">
          {isArabic ? "سلة المشتريات" : "Shopping Cart"}
        </h1>

        <div className="flex justify-center gap-3 mb-10">
          <button
            onClick={() => setMarket("EG")}
            className={`px-5 py-2 border ${
              market === "EG" ? "bg-[#75604d] text-white" : ""
            }`}
          >
            مصر EGP
          </button>

          <button
            onClick={() => setMarket("AE")}
            className={`px-5 py-2 border ${
              market === "AE" ? "bg-[#75604d] text-white" : ""
            }`}
          >
            UAE AED
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-16 bg-[#eee7dd]">
            <p className="text-lg mb-6">
              {isArabic ? "سلتك فارغة حالياً" : "Your cart is empty"}
            </p>

            <Link
              href="/products"
              className="inline-block bg-[#75604d] text-white px-8 py-3"
            >
              {isArabic ? "تسوقي الآن" : "Shop Now"}
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-5">
              {cart.map((item) => {
                const price =
                  market === "EG" ? item.price_egp : item.price_aed;

                return (
                  <div
                    key={item.id}
                    className="bg-[#eee7dd] p-5 flex flex-col sm:flex-row gap-5 items-center"
                  >
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={isArabic ? item.name_ar : item.name_en}
                        className="w-28 h-32 object-cover"
                      />
                    )}

                    <div className="flex-1 text-center sm:text-start">
                      <h2 className="text-lg mb-2">
                        {isArabic ? item.name_ar : item.name_en}
                      </h2>

                      <p className="text-[#92775d]">
                        {price.toLocaleString("en-US")}{" "}
                        {market === "EG" ? "EGP" : "AED"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="border border-[#92775d] w-9 h-9 disabled:opacity-40"
                      >
                        -
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="border border-[#92775d] w-9 h-9"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-700 text-sm"
                    >
                      {isArabic ? "حذف" : "Remove"}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 bg-[#eee7dd] p-7">
  <div className="flex justify-between text-xl mb-6">
    <span>{isArabic ? "الإجمالي" : "Total"}</span>

    <strong>
      {total.toLocaleString("en-US")}{" "}
      {market === "EG" ? "EGP" : "AED"}
    </strong>
  </div>

  <Link
    href={`/checkout?market=${market}`}
    className="block w-full text-center bg-[#75604d] text-white py-4 rounded-lg hover:bg-[#574638] transition mb-5"
  >
    {isArabic ? "إتمام الطلب" : "Proceed to Checkout"}
  </Link>

  <button
    onClick={clearCart}
    className="text-red-700 text-sm underline"
  >
    {isArabic ? "إفراغ السلة" : "Clear Cart"}
  </button>
</div>
          </>
        )}
      </div>
    </main>
  );
}