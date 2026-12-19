import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "./LogoutButton";
import { connection } from "next/server";

export default async function AdminPage() {
    await connection();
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

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      customer_name,
      phone,
      country,
      city,
      address,
      currency,
      total,
      status,
      created_at,
      order_items (
        id,
        product_name,
        quantity,
        unit_price
      )
    `)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-bold text-[#574638]">
          NADA Fashion
        </h1>

        <div className="flex flex-wrap justify-between items-center gap-4">
  <p className="text-gray-600 mt-2">
    لوحة إدارة المتجر
  </p>

  <LogoutButton />
</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">

  <a
    href="/admin/products"
    className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition"
  >
    <h2 className="text-xl font-bold text-[#574638]">
      إدارة المنتجات
    </h2>
    <p className="text-gray-500 mt-2">
      إضافة وتعديل وحذف المنتجات
    </p>
  </a>

  <div className="bg-white rounded-xl shadow p-6">
    <h2 className="text-xl font-bold text-[#574638]">
      إدارة الطلبات
    </h2>
    <p className="text-gray-500 mt-2">
      متابعة طلبات العملاء
    </p>
  </div>

</div>
        <div className="bg-white rounded-xl shadow p-6 mt-8">
          <h2 className="text-2xl font-bold text-[#574638] mb-6">
            طلبات العملاء
          </h2>

          {error && (
            <p className="text-red-600">
              حدث خطأ أثناء تحميل الطلبات: {error.message}
            </p>
          )}

          {!error && (!orders || orders.length === 0) && (
            <p className="text-gray-500">
              لا توجد طلبات حتى الآن.
            </p>
          )}

          {orders?.map((order) => (
            <div
              key={order.id}
              className="border rounded-xl p-5 mb-5"
            >
              <div className="flex flex-wrap justify-between gap-3 mb-4">
                <h3 className="font-bold text-lg text-[#574638]">
                  طلب رقم: {order.id.slice(0, 8)}
                </h3>

                <span className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-gray-700">
                <p>العميل: {order.customer_name}</p>
                <p>الهاتف: {order.phone}</p>
                <p>الدولة: {order.country}</p>
                <p>المدينة: {order.city}</p>
                <p>العنوان: {order.address}</p>
                <p>
                  التاريخ: {new Date(order.created_at).toLocaleString("ar-EG")}
                </p>
              </div>

              <div className="border-t mt-4 pt-4">
                <h4 className="font-bold mb-3">المنتجات:</h4>

                {order.order_items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-3 text-sm mb-2"
                  >
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>

                    <span>
                      {(Number(item.unit_price) * item.quantity).toFixed(2)}{" "}
                      {order.currency}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t mt-4 pt-4 font-bold text-[#574638]">
                الإجمالي: {order.total} {order.currency}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}