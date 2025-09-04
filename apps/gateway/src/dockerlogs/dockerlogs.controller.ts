/**
 * Controller for docker logs logic
 */

import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import Docker = require('dockerode');

@ApiTags('Docker logs')
@Controller('v1/dockerlogs')
export class DockerLogController {
  private docker = new Docker({ socketPath: '/var/run/docker.sock' });

  @Get(':container')
  @ApiOperation({
    summary: 'Get logs from docker container (100 lines by default)',
  })
  @ApiParam({
    name: 'container',
    description: 'Name or ID of the docker container',
    required: true,
    example: 'api-gateway-app',
  })
  async streamLogsDefault(@Param('container') container: string, @Res() res) {
    return this.streamLogs(container, '100', res);
  }

  @Get(':container/:lines')
  @ApiOperation({
    summary: 'Get logs from docker container with specified number of lines',
  })
  @ApiParam({
    name: 'container',
    description: 'Name or ID of the docker container',
    required: true,
    example: 'api-gateway-app',
  })
  @ApiParam({
    name: 'lines',
    description: 'Number of lines to fetch from the logs (default is 100)',
    required: false,
    type: Number,
    example: 150,
  })
  async streamLogs(
    @Param('container') container: string,
    @Param('lines') lines: string = '100',
    @Res() res,
  ) {
    const linesNum = Number(lines) || 100;
    const dockerContainer = this.docker.getContainer(container);
    const logBuffer = await dockerContainer.logs({
      follow: false,
      stdout: true,
      stderr: true,
      tail: linesNum,
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(logBuffer.toString());
  }
}
