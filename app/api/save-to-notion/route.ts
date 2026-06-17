import { Client } from "@notionhq/client";
import { NextRequest, NextResponse } from "next/server";
import type { ParsedReceipt, AppSettings } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { receipt, category, settings } = body as {
      receipt: ParsedReceipt;
      category: string;
      settings: AppSettings;
    };

    if (!settings?.notionApiKey || !settings?.notionDatabaseId) {
      return NextResponse.json(
        { error: "Notionの設定が未完了です。設定画面でAPIキーとデータベースIDを登録してください。" },
        { status: 400 },
      );
    }

    const notion = new Client({ auth: settings.notionApiKey });

    const titleText =
      receipt.items.length > 0
        ? `${receipt.items[0].name}${receipt.items.length > 1 ? ` 他${receipt.items.length - 1}点` : ""}（${receipt.storeName || "店舗不明"}）`
        : `${receipt.storeName || "店舗不明"}での購入`;

    const memoText = [
      receipt.storeName,
      receipt.items.map((i) => i.name).join("・"),
      receipt.paymentMethod,
      receipt.notes,
    ]
      .filter(Boolean)
      .join(" / ");

    const properties: Record<string, unknown> = {
      [settings.titlePropertyName]: {
        title: [{ text: { content: titleText.slice(0, 200) } }],
      },
      [settings.pricePropertyName]: {
        number: receipt.total || 0,
      },
      [settings.memoPropertyName]: {
        rich_text: [{ text: { content: memoText.slice(0, 1900) } }],
      },
    };

    if (receipt.date) {
      properties[settings.datePropertyName] = {
        date: { start: receipt.date },
      };
    }

    if (category) {
      properties[settings.categoryPropertyName] = {
        select: { name: category },
      };
    }

    const response = await notion.pages.create({
      parent: { database_id: settings.notionDatabaseId },
      properties: properties as Parameters<
        typeof notion.pages.create
      >[0]["properties"],
    });

    return NextResponse.json({ ok: true, pageId: response.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "不明なエラー";
    return NextResponse.json(
      { error: `Notionへの登録に失敗しました: ${message}` },
      { status: 500 },
    );
  }
}
