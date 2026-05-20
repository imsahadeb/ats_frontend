import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    console.log("[API PROXY] Fetching imported external candidates from NestJS core backend...");

    const response = await fetch("http://backend:5000/api/sourcing/imported", {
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
    console.error("[API PROXY] Fetching imported candidates failed:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to fetch imported external candidates list.",
        error: error.message || error,
      },
      { status: 500 }
    );
  }
}
