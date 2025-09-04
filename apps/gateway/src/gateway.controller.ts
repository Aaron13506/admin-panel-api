import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { GatewayService } from './gateway.service';
import { ApiOperation, ApiQuery } from '@nestjs/swagger';
import { exec } from 'node:child_process';
import * as fs from 'fs';
import * as path from 'path';

@Controller()
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  /**
   * Root route for application
   * @returns The welcome message
   */
  @Get()
  getHello() {
    return this.gatewayService.getHello();
  }

  /**
   * Obtain a historical logs
   */
  @Get(`v1/logs/`)
  @ApiOperation({
    summary: 'Obtain a list of actions registered in application',
  })
  @ApiQuery({
    name: 'model_type',
    required: false,
    description: 'For filter actions by model types',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'The page number to list',
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    description: 'The number of items to display per page',
  })
  getHistoricalActions(
    @Query('model_type') model_type?: string,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
  ) {
    const filter: any = {};
    page = parseInt(page as any);
    pageSize = parseInt(pageSize as any);

    if (model_type) {
      filter.model_type = model_type;
    }

    return this.gatewayService.getHistoricalActions(filter, page, pageSize);
  }

  /**
   * Obtain the last git log
   * Usefull for know tha last git commit applied
   */
  @Get(`v1/git/lastlog`)
  @ApiOperation({
    summary: 'Obtain the last git log for know tha last git commit applied',
  })
  async GetLastGitLog(): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(
        'git log -1 --pretty=format:"%h - %an, %ar : %s"',
        (error, stdout, stderr) => {
          if (error) {
            reject(`Error fetching git log: ${stderr}`);
          } else {
            resolve(stdout);
          }
        },
      );
    });
  }

  /**
   * Obtain the last logs for the application
   */
  @Get(`v1/nest/logs`)
  @ApiOperation({
    summary: 'Obtain the last logs for the application',
  })
  @ApiQuery({
    name: 'lines',
    required: false,
    description:
      'The number of lines to fetch from the logs (default is 10, must be a positive integer)',
    type: Number,
    example: 20,
  })
  async GetAppLogs(@Query('lines') linesStr: string): Promise<any> {
    const lines = parseInt(linesStr, 10) || 10;

    if (lines <= 0) {
      throw new BadRequestException(
        'The "lines" parameter must be a positive integer number.',
      );
    }

    const logsDir = path.join(process.cwd(), 'logs');

    const files = fs.readdirSync(logsDir);
    if (!files.length) {
      return 'No logs files availables !';
    }

    const sortedFiles = files
      .map((file) => {
        const filePath = path.join(logsDir, file);
        return {
          file,
          mtime: fs.statSync(filePath).mtime.getTime(),
        };
      })
      .sort((a, b) => b.mtime - a.mtime);

    const lastLogFile = sortedFiles[0].file;
    const lastLogPath = path.join(logsDir, lastLogFile);

    try {
      return await this.tailFile(lastLogPath, lines);
    } catch (error) {
      throw new BadRequestException('Error reading log file: ' + error.message);
    }
  }

  /**
   * Tail a file to get the last N lines
   *
   * @param filePath The path to the file to tail
   * @param maxLines The maximum number of lines to return
   * @returns A promise that resolves to the last N lines of the file
   * @throws Error if the file cannot be read or does not exist
   */
  private tailFile(filePath: string, maxLines: number): Promise<string> {
    return new Promise((resolve, reject) => {
      try {
        const fileSize = fs.statSync(filePath).size;
        const bufferSize = 64 * 1024; // 64 KB chunks
        const buffer = Buffer.alloc(bufferSize);
        let position = fileSize;
        let remainder = '';
        let lines = [];

        const fd = fs.openSync(filePath, 'r');

        while (position > 0 && lines.length <= maxLines) {
          const readSize = Math.min(bufferSize, position);
          position -= readSize;
          fs.readSync(fd, buffer, 0, readSize, position);
          const chunk = buffer.slice(0, readSize).toString('utf8');
          remainder = chunk + remainder;

          const parts = remainder.split('\n');
          remainder = parts.shift() || '';
          lines = parts.concat(lines);
        }

        fs.closeSync(fd);

        if (remainder.length > 0) {
          lines.unshift(remainder);
        }

        lines = lines.slice(-maxLines).reverse();

        resolve(lines.join('\n'));
      } catch (error) {
        reject(error);
      }
    });
  }
}
