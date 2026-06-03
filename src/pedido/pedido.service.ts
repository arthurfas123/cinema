import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';

const INCLUDE_COMPLETO = {
  ingressos: { include: { ingresso: true } },
  lanches: { include: { lancheCombo: true } },
};

@Injectable()
export class PedidoService {
  constructor(private prisma: PrismaService) {}

  /**
   * Cria o pedido de forma ATÔMICA: dentro de uma única transação valida a
   * sessão, capacidade e assentos, cria os ingressos e o pedido. Se qualquer
   * etapa falhar, tudo é desfeito (rollback) — assim nunca sobram ingressos
   * órfãos no banco.
   */
  async create(dto: CreatePedidoDto) {
    const lancheIds = Array.from(new Set(dto.lancheIds ?? []));

    return this.prisma.$transaction(async (tx) => {
      const sessao = await tx.sessao.findUnique({
        where: { id: dto.sessaoId },
        include: { sala: true, ingressos: true },
      });
      if (!sessao) throw new BadRequestException('Sessão não encontrada');

      // Assentos pedidos (ignorando ingressos sem assento definido)
      const assentosPedidos = dto.ingressos
        .map((i) => i.assento)
        .filter((a): a is string => !!a);

      // Não pode repetir assento dentro do mesmo pedido
      const vistos = new Set<string>();
      for (const a of assentosPedidos) {
        if (vistos.has(a)) throw new BadRequestException(`Assento ${a} repetido no pedido`);
        vistos.add(a);
      }

      // Capacidade da sala
      if (sessao.ingressos.length + dto.ingressos.length > sessao.sala.capacidade) {
        throw new BadRequestException(
          `Sessão lotada! Capacidade: ${sessao.sala.capacidade} | Vendidos: ${sessao.ingressos.length}`,
        );
      }

      // Conflito com assentos já vendidos
      const ocupados = new Set(
        sessao.ingressos.map((i) => i.assento).filter((a): a is string => !!a),
      );
      for (const a of assentosPedidos) {
        if (ocupados.has(a)) throw new BadRequestException(`Assento ${a} já está ocupado`);
      }

      // Valida lanches/combos
      const lanches = lancheIds.length
        ? await tx.lancheCombo.findMany({ where: { id: { in: lancheIds } } })
        : [];
      if (lanches.length !== lancheIds.length) {
        throw new BadRequestException('Lanche/combo inválido');
      }

      // Cria os ingressos da compra
      const ingressoIds: number[] = [];
      for (const ing of dto.ingressos) {
        const criado = await tx.ingresso.create({
          data: {
            sessaoId: dto.sessaoId,
            tipo: ing.tipo,
            valorPago: ing.valorPago,
            assento: ing.assento,
          },
        });
        ingressoIds.push(criado.id);
      }

      const totalIngressos = dto.ingressos.reduce((s, i) => s + i.valorPago, 0);
      const totalLanches = lanches.reduce((s, l) => s + l.valorUnitario, 0);

      return tx.pedido.create({
        data: {
          qtMesa: dto.qtMesa ?? dto.ingressos.length,
          valorTotal: totalIngressos + totalLanches,
          ingressos: { create: ingressoIds.map((id) => ({ ingressoId: id })) },
          lanches: { create: lancheIds.map((id) => ({ lancheComboId: id })) },
        },
        include: INCLUDE_COMPLETO,
      });
    });
  }

  findAll() {
    return this.prisma.pedido.findMany({ include: INCLUDE_COMPLETO });
  }

  findOne(id: number) {
    return this.prisma.pedido.findUnique({ where: { id }, include: INCLUDE_COMPLETO });
  }
}
