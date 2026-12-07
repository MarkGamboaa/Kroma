import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContent = vi.fn();
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

const { handleVibe } = await import('../../functions/api/vibe');
let env: { GEMINI_API_KEY?: string } = {};
const { fetchAiTheme } = await import('./aiVibe');
const { findNamedColor } = await import('./colorNames');
const { generateThemeFromPrompt } = await import('./vibeEngine');

const post = (body: unknown, ip = '1.1.1.1') =>
  handleVibe(
    new Request('http://x/api/vibe', {
      method: 'POST',
      headers: { 'cf-connecting-ip': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env
  );

const aiTheme = {
  name: 'Calm Clinic',
  summary: 'Soft teal for trust, rounded corners for a friendly feel.',
  primaryHue: 190,
  primaryChroma: 0.12,
  neutralTint: 0.01,
  harmony: 'analogous',
  customAccentHue: 220,
  displayFont: 'Manrope',
  bodyFont: 'Inter',
  monoFont: 'JetBrains Mono',
  baseFontSize: 16,
  typeRatio: 1.2,
  radiusBase: 14,
  spacingScale: 1.05,
};

describe('/api/vibe', () => {
  beforeEach(() => {
    env = { GEMINI_API_KEY: 'test-key' };
    generateContent.mockReset();
  });

  it('rejects bad input before calling Gemini', async () => {
    expect((await post('not json')).status).toBe(400);
    expect((await post({ prompt: '   ' })).status).toBe(400);
    expect((await post({ prompt: 'x'.repeat(201) })).status).toBe(400);
    expect((await post({ prompt: 42 })).status).toBe(400);
    expect(generateContent).not.toHaveBeenCalled();
  });

  it('returns 503 when no API key is set, so the app falls back', async () => {
    env = {};
    expect((await post({ prompt: 'cozy bakery' })).status).toBe(503);
  });

  it('returns the theme Gemini produced, asking for JSON with the schema', async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify(aiTheme) });
    const res = await post({ prompt: 'calm dentist for kids' }, '2.2.2.2');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(aiTheme);
    const { config, contents } = generateContent.mock.calls[0][0];
    expect(config.responseMimeType).toBe('application/json');
    expect(config.responseJsonSchema.properties.displayFont.enum).toContain('Manrope');
    expect(contents).toContain('calm dentist for kids');
  });

  it('returns 502 when Gemini fails or answers badly', async () => {
    generateContent.mockRejectedValue(new Error('quota'));
    expect((await post({ prompt: 'a' }, '3.3.3.3')).status).toBe(502);
    generateContent.mockResolvedValue({ text: 'not json' });
    expect((await post({ prompt: 'a' }, '3.3.3.3')).status).toBe(502);
  });

  it('limits each visitor to 20 requests an hour', async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify(aiTheme) });
    for (let i = 0; i < 20; i++) expect((await post({ prompt: 'a' }, '9.9.9.9')).status).toBe(200);
    expect((await post({ prompt: 'a' }, '9.9.9.9')).status).toBe(429);
    expect((await post({ prompt: 'a' }, '8.8.8.8')).status).toBe(200);
  });
});

describe('fetchAiTheme', () => {
  afterEach(() => vi.unstubAllGlobals());
  const respond = (body: unknown, ok = true) =>
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }));

  it('returns a cleaned theme and the summary', async () => {
    respond(aiTheme);
    const result = await fetchAiTheme('calm dentist');
    expect(result?.summary).toBe(aiTheme.summary);
    expect(result?.config).toMatchObject({ primaryHue: 190, displayFont: 'Manrope', radiusBase: 14 });
  });

  it('snaps values to the controls and drops fonts Kroma cannot load', async () => {
    respond({ ...aiTheme, typeRatio: 1.21, radiusBase: 23.6, displayFont: 'Comic Sans', evil: '<x>' });
    const { config } = (await fetchAiTheme('x'))!;
    expect(config.typeRatio).toBe(1.2);
    expect(config.radiusBase).toBe(20);
    expect(config).not.toHaveProperty('displayFont');
    expect(config).not.toHaveProperty('evil');
  });

  it('returns null on errors so the local engine takes over', async () => {
    respond({ error: 'rate limited' }, false);
    expect(await fetchAiTheme('x')).toBeNull();
    respond({ summary: 'no colors' });
    expect(await fetchAiTheme('x')).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await fetchAiTheme('x')).toBeNull();
  });
});

describe('color names', () => {
  it('finds the longest named color and skips mode words', () => {
    expect(findNamedColor(['sage', 'studio'])?.name).toBe('sage');
    expect(findNamedColor(['dark', 'mode'])).toBeNull();
    expect(findNamedColor(['law', 'firm'])).toBeNull();
  });

  it('lets the local engine use named colors, but keeps basic color words', () => {
    const sage = generateThemeFromPrompt('sage wellness', findNamedColor);
    expect(sage.matchedKeywords).toContain('sage');
    expect(sage.config.primaryHue).toBeGreaterThan(110);
    expect(sage.config.primaryHue).toBeLessThan(150);
    expect(generateThemeFromPrompt('purple', findNamedColor).config.primaryHue).toBe(305);
  });
});
