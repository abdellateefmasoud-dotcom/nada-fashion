import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import VisibilityButton from "./VisibilityButton";

export default async function AdminProductsPage() {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {}
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) redirect("/");

  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">

        <a href="/admin" className="text-[#574638] underline">
          العودة إلى لوحة الإدارة
        </a>

        <div className="flex flex-wrap justify-between items-center gap-4 mt-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#574638]">
              إدارة المنتجات
            </h1>
            <p className="text-gray-500 mt-2">
              جميع منتجات NADA Fashion
            </p>
          </div>

          <a
            href="/admin/products/new"
            className="bg-[#574638] text-white px-6 py-3 rounded-lg"
          >
            + إضافة منتج جديد
          </a>
        </div>

        {error && (
          <p className="text-red-600">حدث خطأ: {error.message}</p>
        )}

        {!error && (!products || products.length === 0) && (
          <div className="bg-white p-8 rounded-xl text-center">
            لا توجد منتجات حالياً.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products?.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow overflow-hidden"
            >
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name_ar}
                  className="w-full h-56 object-cover"
                />
              )}

              <div className="p-5">
                <h2 className="font-bold text-lg text-[#574638]">
                  {product.name_ar}
                </h2>

                <p className="text-gray-500">{product.name_en}</p>

                <div className="mt-4 space-y-2 text-sm">
                  <p>السعر في مصر: {product.price_egp} جنيه</p>
                  <p>السعر في الإمارات: {product.price_aed} درهم</p>
                  <p>المخزون: {product.stock}</p>
                  <p>المقاسات: {product.sizes?.join(" - ") || "غير محدد"}</p>
                  <p>الألوان: {product.colors?.join(" - ") || "غير محدد"}</p>
                </div>

                <div className="mt-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      product.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {product.is_active ? "متاح للبيع" : "مخفي"}
                  </span>
                </div>

                <a
  href={`/admin/products/edit/${product.id}`}
  className="block mt-5 text-center bg-[#574638] text-white py-3 rounded-lg hover:bg-[#75604d] transition"
>
  تعديل المنتج
</a>

<VisibilityButton
  productId={product.id}
  isActive={product.is_active}
/>
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}