"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

export default function LogoutButton() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("حدث خطأ أثناء تسجيل الخروج: " + error.message);
      setLoading(false);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="bg-red-700 text-white px-5 py-3 rounded-lg hover:bg-red-800 disabled:opacity-50"
    >
      {loading ? "جاري الخروج..." : "تسجيل الخروج"}
    </button>
  );
}