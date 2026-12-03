import type { Script, ScriptLoader } from '../contracts/ScriptLoader';

export class FakeScriptLoader implements ScriptLoader {
  readonly scripts = new Map<string, { script: Script, trigger?: Promise<void> }>();

  load(script: Script, trigger?: Promise<void>): void {
    script.beforeLoad?.();
    this.scripts.set(script.key, { script, trigger });
  }

  finish(key: string): void {
    this.scripts.get(key)?.script.onLoad?.();
  }
}
