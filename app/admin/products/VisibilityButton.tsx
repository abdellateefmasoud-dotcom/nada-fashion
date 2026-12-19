"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

export default function VisibilityButton({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function toggleVisibility() {
    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      console.log("CURRENT USER:", user?.id);

      if (!user) {
        router.push("/admin/login");
        return;
      }

      const { data: admin } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!admin) {
        throw new Error("ليس لديك صلاحية تنفيذ هذا الإجراء");
      }
      
      const { error } = await supabase
        .from("products")
        .update({ is_active: !isActive })
        .eq("id", productId);

      if (error) throw error;

      router.refresh();
    } catch (error: any) {
  console.error("Visibility Error:", error);

  setMessage(
    error?.message ||
    error?.details ||
    error?.hint ||
    JSON.stringify(error) ||
    "حدث خطأ غير معروف"
  );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={toggleVisibility}
        disabled={loading}
        className={`w-full py-3 rounded-lg text-white disabled:opacity-50 ${
          isActive
            ? "bg-red-700 hover:bg-red-800"
            : "bg-green-700 hover:bg-green-800"
        }`}
      >
        {loading
          ? "جاري التنفيذ..."
          : isActive
          ? "إخفاء المنتج"
          : "إظهار المنتج"}
      </button>

      {message && (
        <p className="text-red-600 text-sm mt-2">{message}</p>
      )}
    </div>
  );
}