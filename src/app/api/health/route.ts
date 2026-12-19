import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/config/env";
import { siteConfig } from "@/config/site";
import { pingDatabase } from "@/lib/db";

export async function GET() {
  const configured = isDatabaseConfigured();
  const connected = configured ? await pingDatabase() : false;

  return NextResponse.json(
    {
      status: !configured || connected ? "ok" : "degraded",
      app: siteConfig.name,
      version: siteConfig.version,
      timestamp: new Date().toISOString(),
      database: {
        driver: "mysql",
        configured,
        connected,
      },
    },
    { status: 200 }
  );
}
