"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../lib/supabase/client";

export default function EditProductPage() {
  const supabase = createClient();
  const router = useRouter();
  const params = useParams();

  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    sizes: "",
    colors: "",
    stock: "",
    is_active: true,
    image_url: "",
  });

  useEffect(() => {
    async function loadProduct() {
      const { data: { user } } = await supabase.auth.getUser();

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
        router.push("/");
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (error || !data) {
        setMessage("لم يتم العثور على المنتج");
        setLoading(false);
        return;
      }

      setForm({
        name_ar: data.name_ar || "",
        name_en: data.name_en || "",
        description_ar: data.description_ar || "",
        description_en: data.description_en || "",
        category: data.category || "عبايات",
        price_egp: String(data.price_egp ?? 0),
        price_aed: String(data.price_aed ?? 0),
        sizes: data.sizes?.join(", ") || "",
        colors: data.colors?.join(", ") || "",
        stock: String(data.stock ?? 0),
        is_active: data.is_active,
        image_url: data.image_url || "",
      });

      setPreview(data.image_url || "");
      setLoading(false);
    }

    loadProduct();
  }, [productId]);

  function updateField(name: string, value: string | boolean) {
    setForm((previous) => ({ ...previous, [name]: value }));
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

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    let uploadedPath = "";

    try {
      const { data: { user } } = await supabase.auth.getUser();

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
        throw new Error("ليس لديك صلاحية تعديل المنتجات");
      }

      let imageUrl = form.image_url;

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

      const { error } = await supabase
        .from("products")
        .update({
          name_ar: form.name_ar.trim(),
          name_en: form.name_en.trim(),
          description_ar: form.description_ar.trim(),
          description_en: form.description_en.trim(),
          category: form.category,
          price_egp: Number(form.price_egp),
          price_aed: Number(form.price_aed),
          image_url: imageUrl || null,
          sizes: form.sizes.split(",").map((item) => item.trim()).filter(Boolean),
          colors: form.colors.split(",").map((item) => item.trim()).filter(Boolean),
          stock: Number(form.stock),
          is_active: form.is_active,
        })
        .eq("id", productId);

      if (error) throw new Error(error.message);

      setMessage("تم تحديث المنتج بنجاح");

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      if (uploadedPath) {
        await supabase.storage.from("product-images").remove([uploadedPath]);
      }

      setMessage(
        error instanceof Error ? error.message : "حدث خطأ أثناء التعديل"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="p-10 text-center">جاري تحميل بيانات المنتج...</p>;
  }

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-6" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <a href="/admin/products" className="text-[#574638] underline">
          العودة إلى المنتجات
        </a>

        <h1 className="text-3xl font-bold text-[#574638] mt-6 mb-8">
          تعديل المنتج
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow p-6 space-y-5"
        >
          {[
            { name: "name_ar", label: "اسم المنتج بالعربي", type: "text" },
            { name: "name_en", label: "اسم المنتج بالإنجليزي", type: "text" },
            { name: "price_egp", label: "السعر بالجنيه المصري", type: "number" },
            { name: "price_aed", label: "السعر بالدرهم الإماراتي", type: "number" },
            { name: "sizes", label: "المقاسات (افصل بينها بفاصلة)", type: "text" },
            { name: "colors", label: "الألوان (افصل بينها بفاصلة)", type: "text" },
            { name: "stock", label: "الكمية في المخزون", type: "number" },
          ].map((field) => (
            <div key={field.name}>
              <label className="block mb-2 font-medium text-gray-700">
                {field.label}
              </label>

              <input
                type={field.type}
                required
                min={field.type === "number" ? "0" : undefined}
                step={field.name.startsWith("price_") ? "0.01" : "1"}
                value={form[field.name as keyof typeof form] as string}
                onChange={(e) => updateField(field.name, e.target.value)}
                className="w-full border rounded-lg p-3"
              />
            </div>
          ))}

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              القسم
            </label>

            <select
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="عبايات">عبايات</option>
              <option value="دريسات">دريسات</option>
              <option value="فساتين">فساتين</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              وصف المنتج بالعربي
            </label>

            <textarea
              value={form.description_ar}
              onChange={(e) => updateField("description_ar", e.target.value)}
              className="w-full border rounded-lg p-3"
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
              className="w-full border rounded-lg p-3"
              rows={3}
            />
          </div>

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
              className="w-full border rounded-lg p-3"
            />

            {preview && (
              <img
                src={preview}
                alt="معاينة المنتج"
                className="mt-4 w-48 h-60 object-cover rounded-xl border"
              />
            )}
          </div>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => updateField("is_active", e.target.checked)}
            />
            المنتج متاح للبيع
          </label>

          {message && <p className="text-red-600 text-sm">{message}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#574638] text-white p-4 rounded-lg disabled:opacity-50"
          >
            {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
        </form>
      </div>
    </main>
  );
}