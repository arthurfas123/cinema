import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIngressoDto } from './dto/create-ingresso.dto';

@Injectable()
export class IngressoService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateIngressoDto) {
    const sessao = await this.prisma.sessao.findUnique({
      where: { id: dto.sessaoId },
      include: { sala: true, ingressos: true },
    });

    if (!sessao) throw new BadRequestException('Sessão não encontrada');

    if (sessao.ingressos.length >= sessao.sala.capacidade) {
      throw new BadRequestException(
        `Sessão lotada! Capacidade: ${sessao.sala.capacidade} | Vendidos: ${sessao.ingressos.length}`,
      );
    }

    return this.prisma.ingresso.create({ data: dto });
  }

  findAll() {
    return this.prisma.ingresso.findMany({ include: { sessao: true } });
  }

  findOne(id: number) {
    return this.prisma.ingresso.findUnique({ where: { id }, include: { sessao: true } });
  }
}