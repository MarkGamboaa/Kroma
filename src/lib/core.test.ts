import { describe, expect, it } from 'vitest';
import {
  THEME_PRESETS,
  decodeConfigFromHash,
  encodeConfigToHash,
  sanitizeConfig,
} from '../store/useTokenStore';
import {
  exportCssVariables,
  exportScss,
  exportShadcn,
  exportTailwindV4,
  exportW3cJson,
} from './exporters';
import { RAMP_STEPS, generateDesignSystem, hexToOklchControls } from './tokens';
import { MOOD_CHIPS, blendMoods, generateThemeFromPrompt } from './vibeEngine';

const hashOf = (obj: unknown) =>
  '#theme=' + btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

describe('share link', () => {
  it.each(THEME_PRESETS)('round-trips preset $id', ({ config }) => {
    expect(decodeConfigFromHash('#theme=' + encodeConfigToHash(config))).toEqual(config);
  });

  it('round-trips non-ASCII names', () => {
    const config = { ...THEME_PRESETS[0].config, name: 'Café 東京' };
    expect(decodeConfigFromHash('#theme=' + encodeConfigToHash(config))?.name).toBe('Café 東京');
  });

  it('rejects garbage', () => {
    expect(decodeConfigFromHash('#theme=!!!')).toBeNull();
    expect(decodeConfigFromHash('#theme=bm90IGpzb24')).toBeNull(); // "not json"
    expect(decodeConfigFromHash(hashOf({ primaryHue: '10', primaryChroma: 0.1 }))).toBeNull();
    expect(decodeConfigFromHash(hashOf([1, 2]))).toBeNull();
  });
});

describe('sanitizeConfig', () => {
  it('clamps numbers and drops bad types, unknown keys and NaN', () => {
    const out = sanitizeConfig({
      primaryHue: 999,
      primaryChroma: -1,
      radiusBase: 'abc',
      typeRatio: 0,
      spacingScale: null,
      harmony: 'nope',
      evil: '<script>',
    });
    expect(out).toEqual({ primaryHue: 360, primaryChroma: 0, typeRatio: 1.05 });
  });

  it('keeps unlisted plain font names but rejects ones that would break CSS', () => {
    const out = sanitizeConfig({
      primaryHue: 1,
      primaryChroma: 0.1,
      displayFont: 'Some Old Font',
      bodyFont: 'x"; } body { display:none',
      monoFont: '',
    });
    expect(out?.displayFont).toBe('Some Old Font');
    expect(out).not.toHaveProperty('bodyFont');
    expect(out).not.toHaveProperty('monoFont');
  });

  it('strips comment terminators and newlines from the name', () => {
    const out = sanitizeConfig({ primaryHue: 1, primaryChroma: 0.1, name: 'A */ b\n{}' });
    expect(out?.name).toBe('A  b{}');
    expect(exportCssVariables({ ...THEME_PRESETS[0].config, ...out }, generateDesignSystem(THEME_PRESETS[0].config))).not.toContain('*/ b');
  });
});

describe('design system', () => {
  it.each(THEME_PRESETS)('$id produces valid ramps and readable body text', ({ config }) => {
    const system = generateDesignSystem(config);
    for (const ramp of Object.values(system.ramps)) {
      for (const step of RAMP_STEPS) expect(ramp[step].hex).toMatch(/^#[0-9a-f]{6}$/i);
    }
    for (const mode of ['light', 'dark'] as const) {
      expect(system.contrast[mode].find((c) => c.id === 'body-canvas')?.passesNormal).toBe(true);
    }
  });
});

describe('exporters', () => {
  it.each(THEME_PRESETS)('$id output is stable', ({ id, config }) => {
    const system = generateDesignSystem(config);
    const json = exportW3cJson(config, system);
    expect(() => JSON.parse(json)).not.toThrow();
    expect({
      css: exportCssVariables(config, system),
      cssHex: exportCssVariables(config, system, false),
      tailwind: exportTailwindV4(config, system),
      scss: exportScss(config, system),
      shadcn: exportShadcn(config, system),
      json,
    }).toMatchSnapshot(id);
  });
});

describe('vibe engine', () => {
  const matched = (p: string) => generateThemeFromPrompt(p).matchedKeywords;
  const cfg = (p: string) => generateThemeFromPrompt(p).config;

  it('matches whole words only, allowing simple plurals', () => {
    expect(matched('nice bakery')).toEqual(['bakery']);
    expect(matched('price tracker')).not.toContain('ice');
    expect(matched('team dashboard')).toEqual(['dashboard']);
    expect(matched('funeral home')).not.toContain('fun');
    expect(matched('indoor plants')).toContain('plant');
  });

  it('lets color words and hex codes set the main color', () => {
    expect(cfg('purple').primaryHue).toBe(305);
    expect(cfg('cozy blue cafe').primaryHue).toBe(255);
    expect(cfg('#ff6600 studio').primaryHue).toBe(hexToOklchControls('#ff6600')!.h);
    expect(cfg('brand #f60').primaryHue).toBe(hexToOklchControls('#f60')!.h);
    expect(matched('bad decade')).toEqual([]); // hex-looking words without # are not colors
  });

  it('turns a second, different color into the accent instead of averaging', () => {
    const red = cfg('red bank');
    expect(red.primaryHue).toBe(27);
    expect(red.harmony).toBe('custom');
    expect(red.customAccentHue).toBe(245); // the bank keyword's blue
    expect(cfg('matcha cafe')).toMatchObject({ primaryHue: 144, customAccentHue: 48 });
  });

  it('blends moods with the lead mood color and the next different mood as accent', () => {
    const [a, b] = ['editorial', 'fintech'].map((id) => MOOD_CHIPS.find((m) => m.id === id)!);
    const result = blendMoods([a.id, b.id]);
    expect(result.config).toMatchObject({ primaryHue: a.hue, harmony: 'custom', customAccentHue: b.hue });
    expect(blendMoods([a.id]).config.primaryHue).toBe(a.hue);
  });

  it('says what it understood, and says so when it understood nothing', () => {
    expect(generateThemeFromPrompt('matcha cafe').summary).toBe('Matched: matcha, cafe');
    expect(generateThemeFromPrompt('zzqx').summary).toMatch(/Didn't recognize/);
  });

  it('is deterministic and produces valid configs', () => {
    for (const prompt of ['calm fintech', 'loud gaming brand', 'zzqx', '日本のカフェ']) {
      const a = generateThemeFromPrompt(prompt);
      expect(generateThemeFromPrompt(prompt)).toEqual(a);
      expect(sanitizeConfig({ primaryHue: 0, primaryChroma: 0, ...a.config })).toMatchObject(a.config);
    }
  });

  it('blends moods into valid configs', () => {
    const result = blendMoods(MOOD_CHIPS.slice(0, 3).map((m) => m.id));
    expect(sanitizeConfig({ primaryHue: 0, primaryChroma: 0, ...result.config })).toMatchObject(result.config);
    expect(blendMoods([]).config).toEqual({});
  });
});

describe('randomize', () => {
  it('only produces configs that survive a share link unchanged', async () => {
    const { useTokenStore } = await import('../store/useTokenStore');
    for (let i = 0; i < 200; i++) {
      useTokenStore.getState().randomize();
      const config = useTokenStore.getState().config;
      expect(decodeConfigFromHash('#theme=' + encodeConfigToHash(config))).toEqual(config);
    }
  });
});
