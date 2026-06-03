import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  private async assinarToken(usuario: { id: number; email: string; nome: string }) {
    const payload = { sub: usuario.id, email: usuario.email, nome: usuario.nome };
    const token = await this.jwt.signAsync(payload);
    return {
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
    };
  }

  async register(dto: RegisterDto) {
    const existente = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (existente) throw new ConflictException('E-mail já cadastrado');

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const usuario = await this.prisma.usuario.create({
      data: { nome: dto.nome, email: dto.email, senha: senhaHash },
    });

    return this.assinarToken(usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!usuario) throw new UnauthorizedException('Credenciais inválidas');

    const senhaOk = await bcrypt.compare(dto.senha, usuario.senha);
    if (!senhaOk) throw new UnauthorizedException('Credenciais inválidas');

    return this.assinarToken(usuario);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    // Não revelamos se o e-mail existe (boa prática), mas geramos token quando existir.
    if (!usuario) {
      return { mensagem: 'Se o e-mail existir, um token de recuperação foi gerado.' };
    }

    const token = randomBytes(4).toString('hex'); // 8 caracteres
    const exp = new Date(Date.now() + 1000 * 60 * 30); // 30 min

    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: { resetToken: token, resetTokenExp: exp },
    });

    // Em produção este token seria enviado por e-mail. Aqui devolvemos para fins didáticos.
    return {
      mensagem: 'Token de recuperação gerado. Use-o em /auth/reset-password.',
      token,
      expiraEm: exp,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!usuario || !usuario.resetToken || usuario.resetToken !== dto.token) {
      throw new BadRequestException('Token inválido');
    }
    if (!usuario.resetTokenExp || usuario.resetTokenExp < new Date()) {
      throw new BadRequestException('Token expirado');
    }

    const senhaHash = await bcrypt.hash(dto.novaSenha, 10);
    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: { senha: senhaHash, resetToken: null, resetTokenExp: null },
    });

    return { mensagem: 'Senha alterada com sucesso' };
  }
}
