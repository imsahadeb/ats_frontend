import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { provider, externalId } = body;

    if (!provider || !externalId) {
      return NextResponse.json(
        { status: "error", message: "Missing required fields: provider and externalId" },
        { status: 400 }
      );
    }

    console.log(`[API PROXY] Triggering NestJS Sourcing Import for Provider=${provider} | ExternalId=${externalId}`);

    const response = await fetch("http://backend:5000/api/sourcing/download", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ provider, externalId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`NestJS Sourcing Import responded with status ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("[API PROXY] Sourcing import failed:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to download and import candidate from external board.",
        error: error.message || error,
      },
      { status: 500 }
    );
  }
}
