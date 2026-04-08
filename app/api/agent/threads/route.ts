import { AgentClient } from "@21st-sdk/node";
import { NextRequest, NextResponse } from "next/server";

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
    const details = formatAgentError(error);
    console.error("Failed to list threads", {
      sandboxId,
      status: details.status,
      code: details.code,
      message: details.message,
    });
    return NextResponse.json(
      {
        error: `Failed to list threads: ${details.message}`,
        status: details.status,
        code: details.code,
      },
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
    const details = formatAgentError(error);
    console.error("Failed to create thread", {
      sandboxId,
      status: details.status,
      code: details.code,
      message: details.message,
    });
    return NextResponse.json(
      {
        error: `Failed to create thread: ${details.message}`,
        status: details.status,
        code: details.code,
      },
      { status: 500 },
    );
  }
}
