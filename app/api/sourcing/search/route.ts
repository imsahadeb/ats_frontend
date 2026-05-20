import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get("provider") || "dice";
    const q = searchParams.get("q") || "*";
    const location = searchParams.get("location") || "";
    const workAuthorization = searchParams.get("workAuthorization") || "";

    const backendUrl = new URL("http://backend:5000/api/sourcing/search");
    backendUrl.searchParams.set("provider", provider);
    backendUrl.searchParams.set("q", q);
    if (location) backendUrl.searchParams.set("location", location);
    if (workAuthorization && workAuthorization !== "Any") {
      backendUrl.searchParams.set("workAuthorization", workAuthorization);
    }

    console.log(`[API PROXY] Querying NestJS Sourcing Search: ${backendUrl.toString()}`);

    const response = await fetch(backendUrl.toString(), {
      method: "GET",
      headers: {
        "Accept": "application/json",
      },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`NestJS Sourcing responded with status ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("[API PROXY] Sourcing search failed:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to fetch external candidates search results from core backend.",
        error: error.message || error,
      },
      { status: 500 }
    );
  }
}
