export class Logger {
  private context: string;
  constructor(context: string) {
    this.context = context;
  }
  info(message: string, ...args: any[]) {
    console.log(`[INFO] [${this.context}] ${message}`, ...args);
  }
  warn(message: string, ...args: any[]) {
    console.warn(`[WARN] [${this.context}] ${message}`, ...args);
  }
  error(message: string, ...args: any[]) {
    console.error(`[ERROR] [${this.context}] ${message}`, ...args);
  }
}
