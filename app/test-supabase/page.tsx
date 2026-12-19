"use client";

import { useEffect, useState } from "react";

export default function SupabaseTest() {
  const [status, setStatus] = useState("جاري اختبار الاتصال...");

  useEffect(() => {
    async function testConnection() {
      try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

        if (!url || !key) {
          setStatus("خطأ: بيانات Supabase غير موجودة في .env.local");
          return;
        }

        const response = await fetch(`${url}/auth/v1/health`, {
          headers: {
            apikey: key,
          },
        });

        if (response.ok) {
          setStatus("تم الاتصال بخدمة Supabase بنجاح!");
        } else {
          setStatus(`فشل الاتصال. HTTP Status: ${response.status}`);
        }
      } catch (error) {
        setStatus("حدث خطأ أثناء الاتصال بـ Supabase");
      }
    }

    testConnection();
  }, []);

  return (
    <main style={{ padding: "40px", direction: "rtl" }}>
      <h1>اختبار اتصال قاعدة البيانات</h1>
      <p>{status}</p>
    </main>
  );
}