import { afterEach, describe, expect, it, vi } from 'vitest';
import { DomScriptLoader } from '../src';

function scriptWith(key: string): HTMLScriptElement | null {
  return document.head.querySelector(`script[data-key="${key}"]`);
}

describe('DomScriptLoader', () => {
  afterEach(() => {
    document.head.innerHTML = '';
  });

  it('runs beforeLoad at once and appends the script after the trigger', async () => {
    const loader = new DomScriptLoader();
    const beforeLoad = vi.fn();
    let release!: () => void;
    const trigger = new Promise<void>(resolve => (release = resolve));

    loader.load({ key: 'a', src: 'https://example.com/a.js', attributes: { 'data-key': 'a' }, beforeLoad }, trigger);

    expect(beforeLoad).toHaveBeenCalledOnce();
    await Promise.resolve();
    expect(scriptWith('a')).toBeNull();

    release();
    await trigger;
    await Promise.resolve();
    expect(scriptWith('a')?.src).toBe('https://example.com/a.js');
  });

  it('renders data attributes as strings and other booleans as presence', async () => {
    const loader = new DomScriptLoader();

    loader.load({
      key: 'b',
      src: 'https://example.com/b.js',
      attributes: { 'data-key': 'b', 'data-auto-track': false, 'data-performance': true, 'crossorigin': false, 'defer': true, 'data-tag': undefined },
    });
    await Promise.resolve();

    const element = scriptWith('b')!;
    expect(element.getAttribute('data-auto-track')).toBe('false');
    expect(element.getAttribute('data-performance')).toBe('true');
    expect(element.hasAttribute('crossorigin')).toBe(false);
    expect(element.getAttribute('defer')).toBe('');
    expect(element.hasAttribute('data-tag')).toBe(false);
  });

  it('loads each key once', async () => {
    const loader = new DomScriptLoader();
    const script = { key: 'c', src: 'https://example.com/c.js', attributes: { 'data-key': 'c' } };

    loader.load(script);
    loader.load(script);
    await Promise.resolve();

    expect(document.head.querySelectorAll('script[data-key="c"]')).toHaveLength(1);
  });

  it('calls onLoad when the script loads', async () => {
    const loader = new DomScriptLoader();
    const onLoad = vi.fn();

    loader.load({ key: 'd', src: 'https://example.com/d.js', attributes: { 'data-key': 'd' }, onLoad });
    await Promise.resolve();
    scriptWith('d')!.dispatchEvent(new Event('load'));

    expect(onLoad).toHaveBeenCalledOnce();
  });
});
