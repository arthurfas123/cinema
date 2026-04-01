import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@Injectable()
export class PedidoService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePedidoDto) {
    const ingressos = await this.prisma.ingresso.findMany({
      where: { id: { in: dto.ingressoIds } },
    });

    const lanches = await this.prisma.lancheCombo.findMany({
      where: { id: { in: dto.lancheIds } },
    });

    const totalIngressos = ingressos.reduce((soma, i) => soma + i.valorPago, 0);
    const totalLanches = lanches.reduce((soma, l) => soma + l.valorUnitario, 0);
    const valorTotal = totalIngressos + totalLanches;

    return this.prisma.pedido.create({
      data: {
        qtMesa: dto.qtMesa,
        valorTotal,
        ingressos: { create: dto.ingressoIds.map((id) => ({ ingressoId: id })) },
        lanches: { create: dto.lancheIds.map((id) => ({ lancheComboId: id })) },
      },
    });
  }

  findAll() {
    return this.prisma.pedido.findMany({ include: { ingressos: true, lanches: true } });
  }

  findOne(id: number) {
    return this.prisma.pedido.findUnique({ where: { id }, include: { ingressos: true, lanches: true } });
  }
}