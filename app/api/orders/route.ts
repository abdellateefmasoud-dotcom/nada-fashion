import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      customer_name,
      phone,
      country,
      city,
      address,
      currency,
      items,
    } = body;

    if (
      !customer_name ||
      !phone ||
      !country ||
      !city ||
      !address ||
      !["EGP", "AED"].includes(currency) ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "Invalid order details" },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration is missing" },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const productIds = items.map(
      (item: { product_id: string }) => item.product_id
    );

    if (
      productIds.some(
        (id: string) =>
          typeof id !== "string" ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      ) ||
      new Set(productIds).size !== productIds.length
    ) {
      return NextResponse.json(
        { error: "Invalid product IDs" },
        { status: 400 }
      );
    }

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name_ar, price_egp, price_aed, is_active")
      .in("id", productIds);

    console.log("Received IDs:", productIds);
    console.log("Products Error:", productsError);
    console.log("Found Products:", products);

    if (productsError) {
      return NextResponse.json(
        { error: "Database product lookup failed", details: productsError.message },
        { status: 500 }
      );
    }

    if (!products || products.length !== items.length) {
      return NextResponse.json(
        {
          error: "Product ID mismatch",
          received: productIds,
          found: products?.map((p) => p.id) || [],
        },
        { status: 400 }
      );
    }

    if (products.some((product) => !product.is_active)) {
      return NextResponse.json(
        { error: "One or more products are inactive" },
        { status: 400 }
      );
    }

    let total = 0;

    const orderItems = items.map(
      (item: { product_id: string; quantity: number }) => {
        const product = products.find(
          (p) => p.id === item.product_id
        );

        const quantity = Number(item.quantity);

        if (
          !product ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 20
        ) {
          throw new Error("Invalid item");
        }

        const price =
          currency === "EGP"
            ? product.price_egp
            : product.price_aed;

        total += Number(price) * quantity;

        return {
          product_id: product.id,
          product_name: product.name_ar,
          quantity,
          unit_price: price,
        };
      }
    );

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_name,
        phone,
        country,
        city,
        address,
        currency,
        total,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order Save Error:", orderError);

      return NextResponse.json(
        { error: "Could not save order", details: orderError?.message },
        { status: 500 }
      );
    }

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(
        orderItems.map((item) => ({
          ...item,
          order_id: order.id,
        }))
      );

    if (itemsError) {
      console.error("Order Items Error:", itemsError);

      await supabase
        .from("orders")
        .delete()
        .eq("id", order.id);

      return NextResponse.json(
        { error: "Could not save order items", details: itemsError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order_id: order.id,
      total,
    });
  } catch (error) {
    console.error("API Error:", error);

    return NextResponse.json(
      { error: "Invalid order request" },
      { status: 400 }
    );
  }
}