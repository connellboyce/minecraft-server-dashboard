export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { ENTRA_PKCE_COOKIE, ENTRA_SCOPE, EntraFlowPurpose, entraAuthorizeUrl, entraRedirectUri, generatePkce } from "@/lib/entra";

// Starts the Entra authorization code + PKCE flow.
// ?purpose=link runs the real linking flow; anything else is the /entra-test flow.
export async function GET(req: NextRequest) {
    const clientId = process.env.AZURE_CLIENT_ID;
    if (!clientId) {
        return NextResponse.json({ error: "AZURE_CLIENT_ID is not set" }, { status: 500 });
    }

    const purpose: EntraFlowPurpose = req.nextUrl.searchParams.get("purpose") === "link" ? "link" : "test";
    const redirectUri = entraRedirectUri();
    const { verifier, challenge, state } = generatePkce();

    const url = new URL(entraAuthorizeUrl());
    url.search = new URLSearchParams({
        client_id: clientId,
        response_type: "code",
        redirect_uri: redirectUri,
        response_mode: "query",
        scope: ENTRA_SCOPE,
        state,
        code_challenge: challenge,
        code_challenge_method: "S256",
        prompt: "select_account",
    }).toString();

    const response = NextResponse.redirect(url);
    response.cookies.set(ENTRA_PKCE_COOKIE, JSON.stringify({ state, verifier, purpose }), {
        httpOnly: true,
        sameSite: "lax", // must survive the top-level redirect back from Microsoft
        secure: redirectUri.startsWith("https://"),
        path: "/",
        maxAge: 10 * 60,
    });
    return response;
}
