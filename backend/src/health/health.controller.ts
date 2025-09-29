import { Controller, Get } from '@nestjs/common';
import { ApiHealthCheck } from './decorators/health-swagger.decorators';

@Controller('health')
export class HealthController {
  @ApiHealthCheck()
  @Get()
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'web-push-backend',
    };
  }
}
