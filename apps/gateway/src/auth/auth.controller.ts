import { Body, Controller, Inject, Post, Request } from '@nestjs/common';
import { ClientProxy, NatsRecordBuilder } from '@nestjs/microservices';
import * as nats from 'nats';
import { firstValueFrom } from 'rxjs';
import { RefreshDto } from './dto/refresh.dto';
import { SignInDto } from './dto/sign-in.dto';
import { Public } from './decorators/auth.public.decorator';
import { LoginDto } from './dto/login.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('authentication')
@Controller('v1/admin/auth')
export class AuthController {
  constructor(@Inject('AUTH_SERVICE') private client: ClientProxy) {}

  @Post('login')
  @Public()
  async login(@Body() model: SignInDto, @Request() req: any) {
    console.log('login', model);
    const headers = req.natsHeaders as nats.MsgHdrs;
    const data = new NatsRecordBuilder(model).setHeaders(headers).build();
    return await firstValueFrom(this.client.send<LoginDto>('auth.login', data));
  }

  @Post('refresh-token')
  async refresh(@Body() refreshDto: RefreshDto) {
    return await firstValueFrom(
      this.client.send<{ access_token: string; refresh_token?: string }>(
        'auth.refresh',
        refreshDto,
      ),
    );
  }
}
