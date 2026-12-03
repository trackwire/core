import type { Script, ScriptLoader } from '../contracts/ScriptLoader';

export class DomScriptLoader implements ScriptLoader {
  private readonly keys = new Set<string>();

  load(script: Script, trigger: Promise<void> = Promise.resolve()): void {
    if (this.keys.has(script.key)) return;

    this.keys.add(script.key);
    script.beforeLoad?.();
    void trigger.then(() => document.head.appendChild(createElement(script)));
  }
}

function createElement({ src, attributes = {}, onLoad }: Script): HTMLScriptElement {
  const element = document.createElement('script');
  element.async = true;
  element.src = src;

  for (const [name, value] of Object.entries(attributes)) {
    const attribute = attributeValue(name, value);
    if (attribute !== null) element.setAttribute(name, attribute);
  }

  if (onLoad) element.addEventListener('load', onLoad, { once: true });

  return element;
}

function attributeValue(name: string, value: string | boolean | undefined): string | null {
  if (value === undefined) return null;
  if (typeof value === 'string' || name.startsWith('data-')) return String(value);

  return value ? '' : null;
}
