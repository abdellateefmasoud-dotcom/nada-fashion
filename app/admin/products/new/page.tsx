"use client";

import { useState } from "react";
import { createClient } from "../../../../lib/supabase/client";
import { useRouter } from "next/navigation";

export default function NewProductPage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [form, setForm] = useState({
    name_ar: "",
    name_en: "",
    description_ar: "",
    description_en: "",
    category: "عبايات",
    price_egp: "",
    price_aed: "",
    sizes: "S, M, L, XL",
    colors: "",
    stock: "0",
  });

  function updateField(name: string, value: string) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleImageChange(file: File | null) {
    setMessage("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("من فضلك اختر صورة صحيحة");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("حجم الصورة يجب ألا يزيد عن 5 ميجابايت");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    let uploadedPath = "";

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminError || !admin) {
        throw new Error("ليس لديك صلاحية إضافة المنتجات");
      }

      let imageUrl: string | null = null;

      if (selectedImage) {
        const extension =
          selectedImage.name.split(".").pop()?.toLowerCase() || "jpg";

        uploadedPath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(uploadedPath, selectedImage, {
            contentType: selectedImage.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error("فشل رفع الصورة: " + uploadError.message);
        }

        const { data } = supabase.storage
          .from("product-images")
          .getPublicUrl(uploadedPath);

        imageUrl = data.publicUrl;
      }

      const { error } = await supabase.from("products").insert({
        name_ar: form.name_ar.trim(),
        name_en: form.name_en.trim(),
        description_ar: form.description_ar.trim(),
        description_en: form.description_en.trim(),
        category: form.category,
        price_egp: Number(form.price_egp),
        price_aed: Number(form.price_aed),
        image_url: imageUrl,
        sizes: form.sizes.split(",").map((item) => item.trim()).filter(Boolean),
        colors: form.colors.split(",").map((item) => item.trim()).filter(Boolean),
        stock: Number(form.stock),
        is_active: true,
      });

      if (error) {
        throw new Error(error.message);
      }

      setMessage("تم إضافة المنتج والصورة بنجاح");
      router.push("/admin/products");
      router.refresh();

    } catch (error) {
      if (uploadedPath) {
        await supabase.storage
          .from("product-images")
          .remove([uploadedPath]);
      }

      setMessage(
        error instanceof Error ? error.message : "حدث خطأ أثناء إضافة المنتج"
      );
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { name: "name_ar", label: "اسم المنتج بالعربي", type: "text" },
    { name: "name_en", label: "اسم المنتج بالإنجليزي", type: "text" },
    { name: "price_egp", label: "السعر بالجنيه المصري", type: "number" },
    { name: "price_aed", label: "السعر بالدرهم الإماراتي", type: "number" },
    { name: "sizes", label: "المقاسات (افصل بينها بفاصلة)", type: "text" },
    { name: "colors", label: "الألوان (افصل بينها بفاصلة)", type: "text" },
    { name: "stock", label: "الكمية في المخزون", type: "number" },
  ];

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-6" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <a href="/admin/products" className="text-[#574638] underline">
          العودة إلى المنتجات
        </a>

        <h1 className="text-3xl font-bold text-[#574638] mt-6 mb-8">
          إضافة منتج جديد
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow p-6 space-y-5"
        >
          {fields.map((field) => (
            <div key={field.name}>
              <label className="block mb-2 font-medium text-gray-700">
                {field.label}
              </label>
              <input
                type={field.type}
                required={["name_ar", "name_en", "price_egp", "price_aed", "stock"].includes(field.name)}
                min={field.type === "number" ? "0" : undefined}
                step={field.name.startsWith("price_") ? "0.01" : "1"}
                value={form[field.name as keyof typeof form]}
                onChange={(e) => updateField(field.name, e.target.value)}
                className="w-full border border-[#d6c8b8] rounded-lg p-3 !text-[#574638] !bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#a68b70]"
              />
            </div>
          ))}

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              صورة المنتج
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleImageChange(e.target.files?.[0] || null)
              }
              className="w-full border border-[#d6c8b8] rounded-lg p-3 text-[#574638] bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#a68b70]"
            />

            <p className="text-sm text-gray-500 mt-2">
              اختر صورة من جهازك، بحد أقصى 5 ميجابايت.
            </p>

            {preview && (
              <img
                src={preview}
                alt="معاينة صورة المنتج"
                className="mt-4 w-48 h-60 object-cover rounded-xl border"
              />
            )}
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              وصف المنتج بالعربي
            </label>
            <textarea
              value={form.description_ar}
              onChange={(e) => updateField("description_ar", e.target.value)}
              className="w-full border border-[#d6c8b8] rounded-lg p-3 text-[#574638] bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#a68b70]"
              rows={3}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              وصف المنتج بالإنجليزي
            </label>
            <textarea
              value={form.description_en}
              onChange={(e) => updateField("description_en", e.target.value)}
              className="w-full border border-[#d6c8b8] rounded-lg p-3 text-[#574638] bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#a68b70]"
              rows={3}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              القسم
            </label>
            <select
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full border border-[#d6c8b8] rounded-lg p-3 text-[#574638] bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#a68b70]"
            >
              <option value="عبايات">عبايات</option>
              <option value="دريسات">دريسات</option>
              <option value="فساتين">فساتين</option>
            </select>
          </div>

          {message && (
            <p className="text-red-600 text-sm">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#574638] text-white p-4 rounded-lg disabled:opacity-50"
          >
            {loading ? "جاري الحفظ..." : "حفظ المنتج"}
          </button>
        </form>
      </div>
    </main>
  );
}