import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessaoDto } from './dto/create-sessao.dto';
import { UpdateSessaoDto } from './dto/update-sessao.dto';

@Injectable()
export class SessaoService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSessaoDto) {
    const filme = await this.prisma.filme.findUnique({ where: { id: dto.filmeId } });
    if (!filme) throw new BadRequestException('Filme não encontrado');

    const novoInicio = new Date(dto.horarioExibicao);
    const novoFim = new Date(novoInicio.getTime() + filme.duracao * 60000);

    const sessoesNaSala = await this.prisma.sessao.findMany({
      where: { salaId: dto.salaId },
      include: { filme: true },
    });

    for (const sessao of sessoesNaSala) {
      const existenteInicio = new Date(sessao.horarioExibicao);
      const existenteFim = new Date(existenteInicio.getTime() + sessao.filme.duracao * 60000);
      if (novoInicio < existenteFim && novoFim > existenteInicio) {
        throw new BadRequestException('Conflito de horário nessa sala');
      }
    }

    return this.prisma.sessao.create({
      data: {
        horarioExibicao: novoInicio,
        valorIngresso: dto.valorIngresso,
        filmeId: dto.filmeId,
        salaId: dto.salaId,
      },
    });
  }

  findAll() {
    return this.prisma.sessao.findMany({ include: { filme: true, sala: true } });
  }

  findOne(id: number) {
    return this.prisma.sessao.findUnique({ where: { id }, include: { filme: true, sala: true } });
  }

  update(id: number, dto: UpdateSessaoDto) {
    return this.prisma.sessao.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.sessao.delete({ where: { id } });
  }
}