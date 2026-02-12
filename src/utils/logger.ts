import fs from 'fs';
import path from 'path';

// 确保日志目录存在
const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

export class Logger {
  private static formatTime(): string {
    return new Date().toISOString();
  }

  private static writeLog(level: string, message: string, data?: any): void {
    const timestamp = this.formatTime();
    const logMessage = `[${timestamp}] [${level}] ${message}`;
    
    if (data) {
      console.log(logMessage, data);
    } else {
      console.log(logMessage);
    }

    // 写入文件
    const logFile = path.join(logDir, `${new Date().toISOString().split('T')[0]}.log`);
    const fileMessage = data ? `${logMessage} ${JSON.stringify(data)}\n` : `${logMessage}\n`;
    
    fs.appendFileSync(logFile, fileMessage);
  }

  static info(message: string, data?: any): void {
    this.writeLog('INFO', message, data);
  }

  static error(message: string, data?: any): void {
    this.writeLog('ERROR', message, data);
  }

  static warn(message: string, data?: any): void {
    this.writeLog('WARN', message, data);
  }

  static debug(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      this.writeLog('DEBUG', message, data);
    }
  }
}