import { AgentClient } from "@21st-sdk/node";
import { NextResponse } from "next/server";

function getClient() {
  const apiKey = process.env.API_KEY_21ST;
  if (!apiKey) return null;
  return new AgentClient({ apiKey });
}

let cachedSandboxId: string | null = null;

export async function POST() {
  try {
    const client = getClient();
    if (!client) {
      return NextResponse.json(
        { error: "API_KEY_21ST is not configured" },
        { status: 500 },
      );
    }
    if (cachedSandboxId) {
      return NextResponse.json({ sandboxId: cachedSandboxId });
    }

    const sandbox = await client.sandboxes.create({ agent: "my-agent" });
    cachedSandboxId = sandbox.id;
    return NextResponse.json({ sandboxId: sandbox.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to create sandbox: ${message}` },
      { status: 500 },
    );
  }
}
