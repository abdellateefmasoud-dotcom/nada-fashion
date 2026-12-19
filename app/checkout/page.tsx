"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../components/LanguageContext";
import { useCart } from "../../components/CartContext";

export default function CheckoutPage() {
  const { lang } = useLanguage();
  const { cart, clearCart } = useCart();
  const isArabic = lang === "ar";

  const [market, setMarket] = useState<"EG" | "AE">("EG");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");

  const total = cart.reduce((sum, item) => {
    const price = market === "EG" ? item.price_egp : item.price_aed;
    return sum + price * item.quantity;
  }, 0);

  async function handleSubmit() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_name: name.trim(),
          phone: phone.trim(),
          country: market === "EG" ? "Egypt" : "UAE",
          city: city.trim(),
          address: address.trim(),
          currency: market === "EG" ? "EGP" : "AED",
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();
      console.log("ORDER API RESPONSE:", result);

      if (!response.ok) {
        throw new Error(result.error || "Order failed");
      }

      setOrderId(result.order_id);
      clearCart();
    } catch (err) {
        console.error("Checkout Error:", err);

    setError(
    err instanceof Error
      ? err.message
      : "Unknown error"
  );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen bg-[#f8f5ef] text-[#332b25] px-6 py-16"
    >
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl text-center mb-10">
          {isArabic ? "إتمام الطلب" : "Checkout"}
        </h1>

        {orderId ? (
          <div className="bg-[#eee7dd] p-10 text-center">
            <h2 className="text-2xl mb-4">
              {isArabic ? "تم تسجيل طلبك بنجاح!" : "Your order was saved!"}
            </h2>
            <p className="mb-4">
              {isArabic ? "رقم الطلب:" : "Order number:"}
            </p>
            <p className="text-sm break-all text-[#92775d] mb-8">
              {orderId}
            </p>
            <Link href="/products" className="bg-[#75604d] text-white px-8 py-3">
              {isArabic ? "العودة للتسوق" : "Continue Shopping"}
            </Link>
          </div>
        ) : cart.length === 0 ? (
          <div className="text-center bg-[#eee7dd] p-10">
            <p className="mb-6">
              {isArabic ? "السلة فارغة حالياً" : "Your cart is empty"}
            </p>
            <Link href="/products" className="text-[#92775d] underline">
              {isArabic ? "العودة للتسوق" : "Back to shopping"}
            </Link>
          </div>
        ) : (
          <div className="bg-[#eee7dd] p-7 space-y-6">
            <div>
              <label className="block mb-2">
                {isArabic ? "الدولة" : "Country"}
              </label>
              <select
                value={market}
                onChange={(e) => setMarket(e.target.value as "EG" | "AE")}
                className="w-full p-3 bg-white border border-[#d6c8b8]"
              >
                <option value="EG">مصر - EGP</option>
                <option value="AE">الإمارات - AED</option>
              </select>
            </div>

            <div>
              <label className="block mb-2">
                {isArabic ? "الاسم بالكامل" : "Full Name"}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-white border border-[#d6c8b8]"
                placeholder={isArabic ? "اكتب اسمك" : "Enter your name"}
              />
            </div>

            <div>
              <label className="block mb-2">
                {isArabic ? "رقم الهاتف / واتساب" : "Phone / WhatsApp"}
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                className="w-full p-3 bg-white border border-[#d6c8b8]"
                placeholder="+20..."
              />
            </div>

            <div>
              <label className="block mb-2">
                {isArabic ? "المدينة" : "City"}
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-3 bg-white border border-[#d6c8b8]"
              />
            </div>

            <div>
              <label className="block mb-2">
                {isArabic ? "العنوان بالتفصيل" : "Full Address"}
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={4}
                className="w-full p-3 bg-white border border-[#d6c8b8]"
              />
            </div>

            <div className="border-t border-[#d6c8b8] pt-5">
              <div className="flex justify-between text-xl">
                <span>{isArabic ? "الإجمالي" : "Total"}</span>
                <strong>
                  {total.toLocaleString("en-US")} {market === "EG" ? "EGP" : "AED"}
                </strong>
              </div>
            </div>

            {error && (
              <p className="text-red-700 text-sm">{error}</p>
            )}

            <button
              type="button"
              disabled={
                loading ||
                !name.trim() ||
                !phone.trim() ||
                !city.trim() ||
                !address.trim()
              }
              onClick={handleSubmit}
              className="w-full bg-[#75604d] text-white py-4 disabled:opacity-40"
            >
              {loading
                ? isArabic ? "جاري تسجيل الطلب..." : "Saving Order..."
                : isArabic ? "تأكيد الطلب" : "Confirm Order"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}