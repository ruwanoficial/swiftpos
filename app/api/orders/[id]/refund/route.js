import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request, { params }) {
  try {
    const { id: orderId } = await params;
    const supabase = await createClient();
    const admin = createAdminClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: profile } = await supabase
      .from("users").select("shop_id, id").eq("id", user.id).single();

    if(!profile?.shop_id)return NextResponse.json({error:"No shop assigned"},{status:403})
    const {items,reason,restock}=await request.json()
    if(!Array.isArray(items)||!items.length||items.some(i=>!Number.isInteger(i.quantity)||i.quantity<=0))return NextResponse.json({error:"Check the selected quantities."},{status:400})
    const {data,error}=await admin.rpc("pos_refund",{
      p_shop:profile.shop_id,p_user:user.id,p_order:orderId,p_items:items,p_reason:reason??null,p_restock:restock===true
    })
    if(error)throw error
    return NextResponse.json(data)
  }catch(error){
    console.error("Refund error",error.code)
    return NextResponse.json({error:error.code==="P0001"?error.message:"Could not confirm refund. Reload the order before retrying."},{status:409})
  }
}
