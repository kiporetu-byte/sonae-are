import { createClient } from "../../../src/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("family_members")
    .select("*");

  if (error) {
    return Response.json({ data: null, error: error.message }, { status: 500 });
  }

  return Response.json({ data, error: null }, { status: 200 });
}

export async function POST(req: Request) {
  const supabase = await createClient();

  const body = await req.json();
  const { role, age_group, notes } = body;

  if (!role || !age_group) {
    return Response.json(
      { data: null, error: "role と age_group は必須です。" },
      { status: 400 }
    );
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return Response.json(
      { data: null, error: "未認証です。" },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("family_members")
    .insert([
      {
        user_id: user.id,
        role,
        age_group,
        notes: notes ?? null,
      },
    ])
    .select()
    .single();

  if (error) {
    return Response.json({ data: null, error: error.message }, { status: 500 });
  }

  return Response.json({ data, error: null }, { status: 201 });
}

const handleAddFamily = async () => {
  const res = await fetch("/api/family", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role: "父",
      age_group: "adult",
      notes: "小麦アレルギー",
    }),
  });

  const data = await res.json();
  console.log("result:", data);

};