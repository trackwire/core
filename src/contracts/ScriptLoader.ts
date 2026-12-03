export type ScriptAttributes = Record<string, string | boolean | undefined>;

export interface Script {
  key: string
  src: string
  attributes?: ScriptAttributes
  beforeLoad?: () => void
  onLoad?: () => void
}

export interface ScriptLoader {
  load: (script: Script, trigger?: Promise<void>) => void
}
