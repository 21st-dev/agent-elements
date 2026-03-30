import { AgentClient } from "@21st-sdk/node";
import { NextRequest, NextResponse } from "next/server";

function getClient() {
  const apiKey = process.env.API_KEY_21ST;
  if (!apiKey) return null;
  return new AgentClient({ apiKey });
}

export async function GET(req: NextRequest) {
  const sandboxId = req.nextUrl.searchParams.get("sandboxId");
  if (!sandboxId) {
    return NextResponse.json({ error: "sandboxId required" }, { status: 400 });
  }

  try {
    const client = getClient();
    if (!client) {
      return NextResponse.json(
        { error: "API_KEY_21ST is not configured" },
        { status: 500 },
      );
    }
    const threads = await client.threads.list({ sandboxId });
    return NextResponse.json(threads);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to list threads: ${message}` },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const { sandboxId, name } = await req.json();
  if (!sandboxId) {
    return NextResponse.json({ error: "sandboxId required" }, { status: 400 });
  }

  try {
    const client = getClient();
    if (!client) {
      return NextResponse.json(
        { error: "API_KEY_21ST is not configured" },
        { status: 500 },
      );
    }
    const thread = await client.threads.create({ sandboxId, name });
    return NextResponse.json(thread);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to create thread: ${message}` },
      { status: 500 },
    );
  }
}
