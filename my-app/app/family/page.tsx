"use client";

import { useState } from "react";

export default function FamilyPage() {
  const [message, setMessage] = useState("");
  const [familyList, setFamilyList] = useState<any[]>([]);

  const handleAddFamily = async () => {
    try {
      setMessage("送信中...");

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

      if (!res.ok) {
        setMessage(`エラー: ${data.error ?? "登録に失敗しました"}`);
        return;
      }

      setMessage("家族を追加しました");
    } catch (error) {
      console.error("fetch error:", error);
      setMessage("通信エラーが発生しました");
    }
  };

  const handleGetFamily = async () => {
    try {
      setMessage("取得中...");

      const res = await fetch("/api/family");
      const data = await res.json();

      if (!res.ok) {
        setMessage(`エラー: ${data.error ?? "取得に失敗しました"}`);
        return;
      }

      setFamilyList(data.data ?? []);
      setMessage("家族一覧を取得しました");
    } catch (error) {
      console.error("fetch error:", error);
      setMessage("通信エラーが発生しました");
    }
  };

  const handleSaveAllergens = async (familyMemberId: string) => {
    try {
      console.log("save button clicked", familyMemberId);
      setMessage("アレルゲン保存中...");

      const res = await fetch(`/api/family/${familyMemberId}/allergens`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          allergens: ["小麦", "卵"],
        }),
      });

      const data = await res.json();

      console.log("status:", res.status);
      console.log("allergen result:", data);

      if (!res.ok) {
        setMessage(`エラー: ${data.error ?? "保存に失敗しました"}`);
        return;
      }

      setMessage("アレルゲンを保存しました");
      await handleGetFamily();
    } catch (error) {
      console.error("save allergens error:", error);
      setMessage("通信エラーが発生しました");
    }
  };

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Family Page</h1>

      <div className="mt-4 flex gap-3">
        <button
          onClick={handleAddFamily}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          家族を追加
        </button>

        <button
          onClick={handleGetFamily}
          className="rounded bg-green-600 px-4 py-2 text-white"
        >
          家族一覧を取得
        </button>
      </div>

      {message && <p className="mt-4">{message}</p>}

      <ul className="mt-4 space-y-2">
        {familyList.map((member) => (
          <li key={member.id} className="rounded border p-3">
            <p>続柄: {member.role}</p>
            <p>年齢区分: {member.age_group}</p>
            <p>メモ: {member.notes ?? "なし"}</p>
            <p>アレルゲン: {member.allergens?.join(", ") || "なし"}</p>

            <button
              onClick={() => handleSaveAllergens(member.id)}
              className="rounded bg-orange-600 px-3 py-1 text-white"
            >
              アレルゲン保存
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}