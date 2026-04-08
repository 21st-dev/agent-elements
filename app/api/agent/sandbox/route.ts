import { AgentClient } from "@21st-sdk/node";
import { NextResponse } from "next/server";

function getClient() {
  const apiKey = process.env.API_KEY_21ST;
  if (!apiKey) return null;
  return new AgentClient({ apiKey });
}

function formatAgentError(error: unknown) {
  if (!error || typeof error !== "object") {
    return { message: "Unknown error" };
  }

  const err = error as {
    message?: string;
    code?: string;
    status?: number;
    response?: {
      status?: number;
      data?: { message?: string; error?: string; code?: string };
    };
  };

  const status = err.response?.status ?? err.status;
  const code = err.response?.data?.code ?? err.code;
  const detail =
    err.response?.data?.message ?? err.response?.data?.error ?? err.message;

  return {
    message: detail || "Unknown error",
    status,
    code,
  };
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
    const details = formatAgentError(error);
    console.error("Failed to create sandbox", {
      status: details.status,
      code: details.code,
      message: details.message,
    });
    return NextResponse.json(
      {
        error: `Failed to create sandbox: ${details.message}`,
        status: details.status,
        code: details.code,
      },
      { status: 500 },
    );
  }
}
