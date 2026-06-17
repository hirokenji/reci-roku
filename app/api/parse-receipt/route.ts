import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM_PROMPT = `あなたは日本のレシートを読み取る専門アシスタントです。
画像から以下の情報を抽出し、厳密なJSON形式のみで返答してください。説明文やマークダウンのコードブロックは一切付けないでください。

出力するJSONの形式:
{
  "storeName": "店名（チェーン店名と支店名を含む。わからなければ空文字）",
  "date": "YYYY-MM-DD形式の日付。レシートに記載がなければ今日の日付は不明として空文字",
  "items": [{"name": "商品名", "amount": 数値（税込価格、整数）}],
  "total": 合計金額（数値、整数）,
  "paymentMethod": "支払い方法（クレジット、PayPay、QUICPay、現金、Suicaなど。記載がなければ空文字）",
  "notes": "備考。商品が多い場合は主要なものを一言でまとめてもよい"
}

ルール:
- 金額は税込みの最終的な金額を使う
- 商品名は省略せずレシートの表記をできるだけ活かす
- 数値はすべて整数（小数点やカンマなし）
- 読み取れない項目は空文字または空配列にする
- 必ずJSONのみを返す`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mediaType, apiKey } = body as {
      imageBase64: string;
      mediaType: string;
      apiKey: string;
    };

    if (!apiKey) {
      return NextResponse.json(
        { error: "Anthropic APIキーが設定されていません。設定画面から登録してください。" },
        { status: 400 },
      );
    }
    if (!imageBase64) {
      return NextResponse.json({ error: "画像がありません。" }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType as
                  | "image/jpeg"
                  | "image/png"
                  | "image/webp"
                  | "image/gif",
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: "このレシートを読み取って、指定したJSON形式で返してください。",
            },
          ],
        },
      ],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";

    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "");

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "レシートの読み取り結果を解析できませんでした。もう一度撮影してください。" },
        { status: 502 },
      );
    }

    return NextResponse.json({ result: parsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "不明なエラー";
    return NextResponse.json({ error: `解析中にエラーが発生しました: ${message}` }, { status: 500 });
  }
}
