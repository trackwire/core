type DriverFactory<Config, Driver> = (config: Config) => Driver | null;

export class DriverRegistry<Config extends { driver: string }, Driver> {
  private readonly factories = new Map<string, DriverFactory<Config, Driver>>();

  register(driver: string, create: DriverFactory<never, Driver>): void {
    this.factories.set(driver, create as DriverFactory<Config, Driver>);
  }

  resolve(config: Config): Driver | null {
    const create = this.factories.get(config.driver);
    if (create) return create(config);

    console.warn(`[tracking] Driver "${config.driver}" is not registered.`);
    return null;
  }
}
