import "server-only";

// Calls to the state manager's /api/v2/profile endpoint.

// Stored in the session token at sign-in; middleware routes on it.
//   whitelisted      linked and whitelisted: full access
//   not-whitelisted  linked, but not whitelisted
//   unlinked         no linked Minecraft profile (state manager returns 404)
//   error            lookup failed; we can't tell
export type ProfileStatus = 'whitelisted' | 'not-whitelisted' | 'unlinked' | 'error';

const profileUrl = () => process.env.SERVER_STATE_MANAGER_BASE_URL + '/api/v2/profile';

export async function fetchProfileStatus(cbAccessToken: string | undefined): Promise<ProfileStatus> {
    if (!cbAccessToken) return 'error';
    try {
        const response = await fetch(profileUrl(), {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${cbAccessToken}` },
            cache: 'no-store',
        });
        if (response.status === 404) {
            return 'unlinked';
        }
        if (!response.ok) {
            console.error('Profile lookup failed:', response.status, await response.text());
            return 'error';
        }
        const profile = (await response.json()) as { whitelisted?: unknown };
        return profile.whitelisted === true ? 'whitelisted' : 'not-whitelisted';
    } catch (error) {
        console.error('Profile lookup failed:', error);
        return 'error';
    }
}

// Fields of the state manager's profile response that this app uses.
export type LinkedProfile = {
    mcUsername?: string;
    linkedAt?: string;
    whitelisted?: boolean;
};

// The signed-in user's linked profile, or a reason it couldn't be loaded.
export async function fetchProfile(cbAccessToken: string): Promise<
    { profile: LinkedProfile; status?: undefined } | { profile?: undefined; status: 'unlinked' | 'error' }
> {
    try {
        const response = await fetch(profileUrl(), {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${cbAccessToken}` },
            cache: 'no-store',
        });
        if (response.status === 404) return { status: 'unlinked' };
        if (!response.ok) {
            console.error('Profile lookup failed:', response.status, await response.text());
            return { status: 'error' };
        }
        return { profile: (await response.json()) as LinkedProfile };
    } catch (error) {
        console.error('Profile lookup failed:', error);
        return { status: 'error' };
    }
}

// Links the signed-in CB user to the Minecraft account that owns `mcAccessToken`.
export async function linkProfile(cbAccessToken: string, mcAccessToken: string): Promise<{ ok: boolean; status: number; body: string }> {
    const response = await fetch(profileUrl(), {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${cbAccessToken}`,
            'X-Minecraft-Token': mcAccessToken,
        },
        cache: 'no-store',
    });
    return { ok: response.ok, status: response.status, body: await response.text() };
}
