import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Proxies the state manager's /api/v2/profile endpoint using the CB access token from the session.
// Responses (status + body) are passed through as-is so the test page can show them.

async function forward(req: NextRequest, method: 'GET' | 'POST', extraHeaders: Record<string, string> = {}) {
    const baseUrl = process.env.SERVER_STATE_MANAGER_BASE_URL;
    const token = await getToken({ req });

    const url = baseUrl + '/api/v2/profile';
    const headers: Record<string, string> = {
        'Authorization': `Bearer ${token?.accessToken}`,
        ...extraHeaders,
    };
    const response = await fetch(url, {
        method,
        headers,
        cache: 'no-store',
    });

    const body = await response.text();
    if (!response.ok) {
        console.error('Server state manager error:', response.status, {
            body,
            wwwAuthenticate: response.headers.get('www-authenticate'),
        });
    }

    const result = new NextResponse(body, {
        status: response.status,
        headers: { 'Content-Type': response.headers.get('content-type') ?? 'text/plain' },
    });
    const wwwAuthenticate = response.headers.get('www-authenticate');
    if (wwwAuthenticate) {
        result.headers.set('www-authenticate', wwwAuthenticate);
    }
    // TEST ONLY: expose which scopes the CB access token carries, to debug 401/403s.
    result.headers.set('x-debug-cb-token-scope', tokenScopes(token?.accessToken as string | undefined));
    result.headers.set('x-debug-upstream-request', JSON.stringify({
        method,
        url,
        headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k, redact(v)])),
    }));
    return result;
}

// Keep enough of a token to compare against Bruno without exposing it whole.
function redact(value: string): string {
    return value.length > 40 ? `${value.slice(0, 20)}...${value.slice(-8)} (${value.length} chars)` : value;
}

function tokenScopes(accessToken: string | undefined): string {
    if (!accessToken) return '(no CB access token in session)';
    const parts = accessToken.split('.');
    if (parts.length !== 3) return '(CB access token is not a JWT)';
    try {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
        const scope = payload.scope ?? payload.scp;
        if (!scope) return '(no scope/scp claim in CB access token)';
        return Array.isArray(scope) ? scope.join(' ') : String(scope);
    } catch {
        return '(could not decode CB access token)';
    }
}

export async function GET(req: NextRequest) {
    return forward(req, 'GET');
}

// Link profile. The caller supplies the Minecraft access token in X-Minecraft-Token.
export async function POST(req: NextRequest) {
    const mcToken = req.headers.get('x-minecraft-token');
    if (!mcToken) {
        return NextResponse.json({ error: 'Missing X-Minecraft-Token header' }, { status: 400 });
    }
    return forward(req, 'POST', { 'X-Minecraft-Token': mcToken });
}
