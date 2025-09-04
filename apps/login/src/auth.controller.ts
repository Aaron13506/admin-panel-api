import { Body, Controller } from '@nestjs/common';
import { Ctx, MessagePattern, NatsContext } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { RefreshDto } from './dtos/refresh.dto';
import { ValidateLoginDto } from './dtos/validateLogin.dto';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern('auth.login')
  async loginUser(@Body() loginDto: LoginDto, @Ctx() context: NatsContext) {
    const headers = context.getHeaders();
    return await this.authService.signIn(loginDto, headers);
  }

  @MessagePattern('auth.refresh')
  async refreshToken(
    @Body() refreshDto: RefreshDto,
    @Ctx() context: NatsContext,
  ) {
    const headers = context.getHeaders();
    return await this.authService.refreshAccessToken(refreshDto, headers);
  }

  @MessagePattern('auth.revoke')
  async revokeToken(@Body() refreshDto: RefreshDto) {
    return await this.authService.revokeToken(refreshDto.refresh_token);
  }

  @MessagePattern('auth.validate')
  async validateLogin(@Body() model: ValidateLoginDto) {
    return await this.authService.validateLogin(model);
  }
}
