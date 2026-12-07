import { NextResponse } from "next/server";
import { searchMovies, TmdbError } from "../../../../services/tmdb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const criteria = searchParams.get("criteria") ?? "";
  try {
    const data = await searchMovies(criteria, 1);
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof TmdbError ? error.message : "Search failed. Try again.";
    const status = error instanceof TmdbError ? error.status : 500;
    return NextResponse.json({ message }, { status });
  }
}
