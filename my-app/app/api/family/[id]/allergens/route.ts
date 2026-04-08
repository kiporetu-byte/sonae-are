import { createClient } from "../../../../../src/lib/supabase/server";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PUT(req: Request, { params }: Params) {
  try {
    console.log("PUT /api/family/[id]/allergens called");

    const { id } = await params;
    console.log("member id:", id);

    const supabase = await createClient();

    const body = await req.json();
    console.log("body:", body);

    const allergens = Array.isArray(body.allergens) ? body.allergens : [];

    const normalizedAllergens = allergens
      .map((item: unknown) => String(item).trim())
      .filter((item: string) => item.length > 0);

    const uniqueAllergens = [...new Set(normalizedAllergens)];

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    console.log("user:", user);
    console.log("userError:", userError);

    if (userError || !user) {
      return Response.json(
        { data: null, error: "未認証です。" },
        { status: 401 }
      );
    }

    const { data: member, error: memberError } = await supabase
      .from("family_members")
      .select("id, user_id")
      .eq("id", id)
      .single();

    console.log("member:", member);
    console.log("memberError:", memberError);

    if (memberError || !member) {
      return Response.json(
        { data: null, error: "家族メンバーが見つかりません。" },
        { status: 404 }
      );
    }

    if (member.user_id !== user.id) {
      return Response.json(
        { data: null, error: "権限がありません。" },
        { status: 403 }
      );
    }

    const { error: deleteError } = await supabase
      .from("member_allergens")
      .delete()
      .eq("family_member_id", id);

    console.log("deleteError:", deleteError);

    if (deleteError) {
      return Response.json(
        { data: null, error: deleteError.message },
        { status: 500 }
      );
    }

    if (uniqueAllergens.length === 0) {
      return Response.json(
        { data: [], error: null },
        { status: 200 }
      );
    }

    const rows = uniqueAllergens.map((allergenName) => ({
      family_member_id: id,
      allergen_name: allergenName,
    }));

    console.log("rows:", rows);

    const { data, error } = await supabase
      .from("member_allergens")
      .insert(rows)
      .select();

    console.log("insert error:", error);
    console.log("insert data:", data);

    if (error) {
      return Response.json(
        { data: null, error: error.message },
        { status: 500 }
      );
    }

    return Response.json(
      { data, error: null },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/family/[id]/allergens error:", error);
    return Response.json(
      { data: null, error: "サーバーエラー" },
      { status: 500 }
    );
  }
}